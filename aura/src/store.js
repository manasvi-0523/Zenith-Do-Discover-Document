import { DatabaseSync } from 'node:sqlite';
import { randomUUID } from 'node:crypto';
import { InputError } from './domain.js';

export function blankState() {
  return { goals: [], tasks: [], commitments: [], memory: [], context: null, active: null, sessions: [] };
}

export function conflict(message) {
  return new InputError(message, 409, 'conflict');
}

export function missing() {
  return new InputError('Record not found.', 404, 'not_found');
}

export function openStore(filename) {
  const db = new DatabaseSync(filename);
  db.exec('PRAGMA busy_timeout = 2000; PRAGMA journal_mode = WAL;');
  const version = db.prepare('PRAGMA user_version').get().user_version;
  if (version > 1) {
    db.close();
    throw new Error('The database requires a newer AURA version.');
  }
  db.exec(`
    BEGIN IMMEDIATE;
    CREATE TABLE IF NOT EXISTS state (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      revision INTEGER NOT NULL,
      data TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS proposals (
      id TEXT PRIMARY KEY, revision INTEGER NOT NULL, expires INTEGER NOT NULL,
      status TEXT NOT NULL, action TEXT NOT NULL, result TEXT
    );
    CREATE INDEX IF NOT EXISTS proposal_status_expiry ON proposals(status, expires);
    INSERT OR IGNORE INTO state VALUES (1, 0, '${JSON.stringify(blankState())}');
    PRAGMA user_version = 1;
    COMMIT;
  `);
  const read = () => {
    const row = db.prepare('SELECT revision, data FROM state WHERE id = 1').get();
    return { revision: row.revision, state: JSON.parse(row.data) };
  };
  const write = (revision, state) => {
    db.prepare('UPDATE state SET revision = ?, data = ? WHERE id = 1').run(revision + 1, JSON.stringify(state));
  };

  function transaction(operation) {
    db.exec('BEGIN IMMEDIATE');
    try {
      const result = operation();
      db.exec('COMMIT');
      return result;
    } catch (error) {
      db.exec('ROLLBACK');
      throw error;
    }
  }

  function mutate(expected, operation) {
    return transaction(() => {
      const {revision, state} = read();
      if (expected !== revision) throw conflict('AURA state changed. Refresh and retry.');
      const result = operation(state);
      write(revision, state);
      return {revision: revision + 1, result};
    });
  }

  function propose(expected, action, now, expires, operation = () => {}) {
    return transaction(() => {
      const {revision, state} = read();
      if (expected !== revision) throw conflict('AURA state changed. Refresh and retry.');
      operation(state);
      db.prepare('DELETE FROM proposals WHERE expires <= ? AND status = ?').run(now, 'pending');
      const count = db.prepare('SELECT COUNT(*) AS count FROM proposals WHERE status = ?').get('pending').count;
      if (count >= 200) throw new InputError('Too many pending proposals. Wait for expiry or reject one.', 429, 'too_many_proposals');
      const id = randomUUID();
      db.prepare('INSERT INTO proposals VALUES (?, ?, ?, ?, ?, NULL)')
        .run(id, revision, expires, 'pending', JSON.stringify(action));
      return {id, revision, expires, status: 'pending', action};
    });
  }

  function resolve(id, decision, now, apply) {
    return transaction(() => {
      const row = db.prepare('SELECT * FROM proposals WHERE id = ?').get(id);
      if (!row) throw missing();
      const status = decision === 'approve' ? 'approved' : 'rejected';
      if (row.status !== 'pending') {
        if (row.status !== status) throw conflict('This proposal already has a different decision.');
        return JSON.parse(row.result);
      }

      const {revision, state} = read();
      let result = {id, status, revision};
      if (decision === 'approve') {
        if (row.expires <= now || revision !== row.revision) {
          throw conflict('This proposal expired or its context changed. Request a fresh proposal.');
        }
        const record = apply(state, JSON.parse(row.action));
        write(revision, state);
        result = {...result, revision: revision + 1, record};
      }

      // Keep receipts for retry, but remove the proposed text after it is resolved.
      db.prepare('UPDATE proposals SET status = ?, action = ?, result = ? WHERE id = ?')
        .run(status, '{}', JSON.stringify(result), id);
      return result;
    });
  }

  return {read, mutate, propose, resolve, close: () => db.close()};
}
