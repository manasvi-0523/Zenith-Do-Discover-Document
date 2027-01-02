import {randomUUID} from 'node:crypto';
import {InputError, choice, integer, object, string, instant, overlap, evaluate, minute, energyLevels} from './domain.js';
import {conflict, missing} from './store.js';

const energy = value => energyLevels.indexOf(choice(value, 'energy', energyLevels));
const find = (records, id) => {
  const record = records.find(item => item.id === id);
  if (!record) throw missing();
  return record;
};
const newRecord = fields => ({id: randomUUID(), ...fields});
const optionalInstant = (value, label) => value == null ? null : instant(value, label);

export function taskFields(value) {
  const p = object(value, ['goalId', 'title', 'nextStep', 'minutes', 'energy', 'priority', 'deadline', 'dependencies', 'obstacle']);
  const dependencies = p.dependencies ?? [];
  if (!Array.isArray(dependencies) || dependencies.length > 12 || new Set(dependencies).size !== dependencies.length) {
    throw new InputError('Supply up to 12 distinct dependency IDs.');
  }
  return {
    goalId: string(p.goalId, 'Goal ID', 50), title: string(p.title, 'Title', 120),
    nextStep: string(p.nextStep, 'Next step', 240), minutes: integer(p.minutes, 'Minutes', 1, 180),
    energy: energy(p.energy), priority: integer(p.priority, 'Priority', 1, 5),
    deadline: optionalInstant(p.deadline, 'Deadline'), dependencies: dependencies.map(id => string(id, 'Dependency ID', 50)),
    obstacle: string(p.obstacle, 'Obstacle', 240, false)
  };
}

function checkTask(state, fields, id) {
  find(state.goals, fields.goalId);
  const byId = new Map(state.tasks.map(item => [item.id, item]));
  const visited = new Set();
  const queue = [...fields.dependencies];
  while (queue.length) {
    const dependency = queue.pop();
    if (dependency === id) throw conflict('Task dependencies cannot form a cycle.');
    if (visited.has(dependency)) continue;
    const task = byId.get(dependency);
    if (!task) throw missing();
    visited.add(dependency);
    queue.push(...task.dependencies);
  }
}

function createTask(state, fields) {
  const task = newRecord({...fields, checkpoint: '', deferUntil: null, deferReason: '', done: false});
  state.tasks.push(task);
  return task;
}

function memoryFields(state, value) {
  const {kind, value: raw} = object(value, ['kind', 'value']);
  choice(kind, 'memory kind', ['max_focus_minutes', 'prefer_short_tasks', 'preferred_goal']);
  if (kind === 'preferred_goal') {
    const goalId = string(raw, 'Preferred goal ID', 50);
    find(state.goals, goalId);
    return {kind, value: goalId};
  }
  return {kind, value: kind === 'max_focus_minutes' ? integer(raw, 'Focus limit', 1, 180) : choice(raw, 'short task preference', [true, false])};
}

function upsertMemory(state, fields) {
  const existing = state.memory.find(item => item.kind === fields.kind);
  if (existing) return Object.assign(existing, fields);
  const record = newRecord(fields);
  state.memory.push(record);
  return record;
}

const operations = {
  save_goal(state, raw) {
    const p = object(raw, ['id', 'title', 'priority']);
    const fields = {title: string(p.title, 'Title', 120), priority: integer(p.priority, 'Priority', 1, 5)};
    if (p.id !== undefined) return Object.assign(find(state.goals, p.id), fields);
    const record = newRecord(fields);
    state.goals.push(record);
    return record;
  },
  save_task(state, raw) {
    const p = object(raw, ['id', 'goalId', 'title', 'nextStep', 'minutes', 'energy', 'priority', 'deadline', 'dependencies', 'obstacle']);
    const {id, ...rest} = p;
    const fields = taskFields(rest);
    checkTask(state, fields, id);
    if (id !== undefined) return Object.assign(find(state.tasks, id), fields);
    return createTask(state, fields);
  },
  complete_task(state, raw) {
    const {id} = object(raw, ['id']);
    if (state.active?.taskId === id) throw conflict('End the active session before completing this task.');
    const task = find(state.tasks, id);
    task.done = true;
    return task;
  },
  postpone_task(state, raw, now) {
    const {id, until, reason} = object(raw, ['id', 'until', 'reason']);
    const task = find(state.tasks, id);
    if (task.done || state.active?.taskId === id) throw conflict('Only an open task without an active session can be postponed.');
    const deferUntil = instant(until, 'Postponement');
    if (deferUntil <= now) throw new InputError('Postponement must end in the future.');
    return Object.assign(task, {deferUntil, deferReason: string(reason, 'Reason', 240)});
  },
  set_context(state, raw, now) {
    const {minutes, energy: level, focusGoalId} = object(raw, ['minutes', 'energy', 'focusGoalId']);
    const focus = focusGoalId == null ? null : string(focusGoalId, 'Focus goal ID', 50);
    if (focus !== null) find(state.goals, focus);
    state.context = {until: now + integer(minutes, 'Minutes', 0, 720) * minute, energy: energy(level), ...(focus === null ? {} : {focusGoalId: focus})};
    return state.context;
  },
  add_commitment(state, raw, now) {
    const p = object(raw, ['title', 'start', 'end']);
    const start = instant(p.start, 'Start');
    const end = instant(p.end, 'End');
    if (end <= start || end <= now) throw new InputError('Commitment must end after its start and the current time.');
    if (state.commitments.some(item => overlap(start, end, item.start, item.end)) ||
        (state.active?.plannedEnd > now && overlap(start, end, now, state.active.plannedEnd))) {
      throw conflict('This commitment overlaps an existing commitment or the remaining session window.');
    }
    const record = newRecord({title: string(p.title, 'Title', 120), start, end});
    state.commitments.push(record);
    state.commitments.sort((a, b) => a.start - b.start);
    return record;
  },
  remove_commitment(state, raw) {
    const {id} = object(raw, ['id']);
    const item = find(state.commitments, id);
    state.commitments = state.commitments.filter(record => record.id !== id);
    return {id: item.id};
  },
  end_session(state, raw, now) {
    const {id, outcome, checkpoint} = object(raw, ['id', 'outcome', 'checkpoint']);
    const session = state.active;
    if (!session || session.id !== id) throw missing();
    choice(outcome, 'session outcome', ['pause', 'finish']);
    const task = find(state.tasks, session.taskId);
    task.checkpoint = string(checkpoint, 'Checkpoint', 240, outcome === 'pause');
    const record = {...session, endedAt: now, outcome};
    state.sessions.push(record);
    state.active = null;
    return record;
  },
  edit_memory(state, raw) {
    const {id, value} = object(raw, ['id', 'value']);
    const memory = find(state.memory, id);
    return Object.assign(memory, memoryFields(state, {kind: memory.kind, value}));
  },
  delete_memory(state, raw) {
    const {id} = object(raw, ['id']);
    find(state.memory, id);
    state.memory = state.memory.filter(item => item.id !== id);
    return {id};
  }
};

function proposalPreview(action) {
  if (action.type === 'start_session') return action.suggestion;
  return action.fields;
}

export function createService(store, {clock = Date.now, provider} = {}) {
  function approval(id, raw) {
    const {decision} = object(raw, ['decision']);
    choice(decision, 'decision', ['approve', 'reject']);
    const now = clock();
    return store.resolve(id, decision, now, (state, action) => {
      const {type, fields, suggestion} = action;
      if (type === 'remember') return {id: upsertMemory(state, fields).id};
      if (type === 'create_task') {
        checkTask(state, fields);
        return {id: createTask(state, fields).id};
      }
      const fresh = evaluate(state, now).suggestion;
      if (fresh?.taskId !== suggestion.taskId || fresh.title !== suggestion.title || fresh.minutes !== suggestion.minutes) {
        throw conflict('Your available time or best action changed. Request a fresh proposal.');
      }
      state.active = newRecord({taskId: fresh.taskId, start: now, plannedEnd: now + fresh.minutes * minute, title: fresh.title});
      return {id: state.active.id};
    });
  }

  async function proposal(raw) {
    const {revision, type, payload} = object(raw, ['revision', 'type', 'payload']);
    integer(revision, 'Revision', 0, Number.MAX_SAFE_INTEGER);
    choice(type, 'proposal type', ['start_session', 'remember', 'draft_task']);
    const current = store.read();
    if (revision !== current.revision) throw conflict('AURA state changed. Refresh and retry.');
    let action;
    let validate;
    if (type === 'remember') action = {type, fields: memoryFields(current.state, payload)};
    else if (type === 'draft_task') {
      const p = object(payload, ['goalId', 'intent', 'syntheticConsent']);
      find(current.state.goals, p.goalId);
      const intent = string(p.intent, 'Synthetic intention', 600);
      if (p.syntheticConsent !== true) throw new InputError('Confirm synthetic input before using the external model.');
      const draft = await provider.draft(intent);
      const fields = taskFields({...draft, goalId: p.goalId, priority: 3});
      action = {type: 'create_task', fields};
      validate = state => checkTask(state, fields);
    } else {
      object(payload, []);
      const suggestion = evaluate(current.state, clock()).suggestion;
      if (!suggestion) throw conflict('No feasible next action is available.');
      action = {type, suggestion};
    }
    const now = clock();
    const saved = store.propose(revision, action, now, now + 5 * minute, validate);
    const {id, expires, status} = saved;
    return {id, revision, expires, status, type: action.type, preview: proposalPreview(action)};
  }

  return {
    snapshot() {
      const {state, revision} = store.read();
      const now = clock();
      return {state, revision, asOf: now, today: evaluate(state, now), model: provider.available ? 'configured' : 'disabled'};
    },
    command(raw) {
      const {revision, type, payload} = object(raw, ['revision', 'type', 'payload']);
      integer(revision, 'Revision', 0, Number.MAX_SAFE_INTEGER);
      if (typeof type !== 'string' || !Object.hasOwn(operations, type)) throw new InputError('Unknown command.');
      const now = clock();
      return store.mutate(revision, state => operations[type](state, payload, now));
    },
    proposal,
    approval
  };
}
