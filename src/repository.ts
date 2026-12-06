import type {SQLiteDatabase} from 'expo-sqlite';
import {conflicts,occupied,validateSession,validDate,type Session,type Task,type Status} from './domain.ts';
export type Memory={id:number;body:string;occurred_on:string;created_at:string;kind:string;favourite:number;session_id:string|null;collection:string};
export async function migrate(db:SQLiteDatabase){
 await db.execAsync('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');
 await db.withExclusiveTransactionAsync(async tx=>{
  await tx.execAsync(`CREATE TABLE IF NOT EXISTS memories (id INTEGER PRIMARY KEY AUTOINCREMENT, body TEXT NOT NULL CHECK(length(trim(body))>0), occurred_on TEXT NOT NULL, created_at TEXT NOT NULL);`);
  const columns=await tx.getAllAsync<{name:string}>('PRAGMA table_info(memories)');
  for(const [name,definition] of Object.entries({kind:"TEXT NOT NULL DEFAULT 'memory'",favourite:'INTEGER NOT NULL DEFAULT 0',session_id:'TEXT',collection:"TEXT NOT NULL DEFAULT ''",capture_key:"TEXT"})){
   if(!columns.some(c=>c.name===name))await tx.execAsync('ALTER TABLE memories ADD COLUMN '+name+' '+definition);
  }
  await tx.execAsync(`
   CREATE UNIQUE INDEX IF NOT EXISTS memory_capture_key ON memories(capture_key) WHERE capture_key IS NOT NULL;
   CREATE INDEX IF NOT EXISTS memory_date ON memories(occurred_on DESC,id DESC);
   CREATE TABLE IF NOT EXISTS tasks(id TEXT PRIMARY KEY,title TEXT NOT NULL,deadline INTEGER,importance INTEGER NOT NULL,completed INTEGER NOT NULL DEFAULT 0);
   CREATE TABLE IF NOT EXISTS sessions(id TEXT PRIMARY KEY,title TEXT NOT NULL,start INTEGER NOT NULL,end INTEGER NOT NULL,kind TEXT NOT NULL,status TEXT NOT NULL,activityId TEXT,taskId TEXT REFERENCES tasks(id) ON DELETE SET NULL,buffer INTEGER NOT NULL,dimension TEXT NOT NULL,revision INTEGER NOT NULL,approvalKey TEXT NOT NULL UNIQUE,completedAt INTEGER,CHECK(end>start));
   CREATE INDEX IF NOT EXISTS session_start ON sessions(start,end);
   CREATE TABLE IF NOT EXISTS saved_items(activity_id TEXT PRIMARY KEY,created_at TEXT NOT NULL);
   CREATE TABLE IF NOT EXISTS preferences(key TEXT PRIMARY KEY,value TEXT NOT NULL);
   CREATE TABLE IF NOT EXISTS capture_drafts(key TEXT PRIMARY KEY,value TEXT NOT NULL);
   PRAGMA user_version = 2;`);
  const sessionColumns=await tx.getAllAsync<{name:string}>('PRAGMA table_info(sessions)');
  if(!sessionColumns.some(c=>c.name==='completedAt'))await tx.execAsync('ALTER TABLE sessions ADD COLUMN completedAt INTEGER');
 });
}
export async function listSessions(db:SQLiteDatabase){return db.getAllAsync<Session>('SELECT * FROM sessions ORDER BY start,id');}
export async function putSession(db:SQLiteDatabase,s:Session,expectedRevision?:number){
 validateSession(s);
 await db.withExclusiveTransactionAsync(async tx=>{
  const existing=await tx.getFirstAsync<Session>('SELECT * FROM sessions WHERE approvalKey=?',s.approvalKey);
  const byId=await tx.getFirstAsync<Session>('SELECT * FROM sessions WHERE id=?',s.id);
  if(byId&&byId.approvalKey!==s.approvalKey)throw new Error('Plan identity does not match.');
  if(expectedRevision===undefined&&existing){if(existing.id!==s.id)throw new Error('This approval has already been used.');return;}
  if(expectedRevision!==undefined&&(!existing||existing.id!==s.id||existing.revision!==expectedRevision))throw new Error('This plan changed. Open it again before saving.');
  const all=await tx.getAllAsync<Session>('SELECT * FROM sessions');
  if(s.status!=='abandoned'&&s.status!=='paused'){
   const collisions=conflicts(occupied(s),all,s.id);
   if(collisions.length)throw new Error('Conflicts with '+collisions.map(x=>x.title).join(', ')+'. Choose another time.');
  }
  await tx.runAsync('INSERT INTO sessions(id,title,start,end,kind,status,activityId,taskId,buffer,dimension,revision,approvalKey,completedAt) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET title=excluded.title,start=excluded.start,end=excluded.end,kind=excluded.kind,status=excluded.status,activityId=excluded.activityId,taskId=excluded.taskId,buffer=excluded.buffer,dimension=excluded.dimension,revision=excluded.revision,completedAt=excluded.completedAt',
   s.id,s.title.trim(),s.start,s.end,s.kind,s.status,s.activityId,s.taskId,s.buffer,s.dimension,(expectedRevision??0)+1,s.approvalKey,s.completedAt??null);
 });
}
export async function changeStatus(db:SQLiteDatabase,s:Session,status:Status){await putSession(db,{...s,status,completedAt:status==='completed'?(s.completedAt??Date.now()):null},s.revision);}
export const listTasks=(db:SQLiteDatabase)=>db.getAllAsync<Task>('SELECT * FROM tasks ORDER BY deadline,id');
export async function putTask(db:SQLiteDatabase,t:Task){
 if(!t.title.trim()||t.title.length>160||!Number.isInteger(t.importance)||t.importance<1||t.importance>3||(t.deadline!==null&&!Number.isFinite(t.deadline)))throw new Error('Check task title, importance and deadline.');
 await db.runAsync('INSERT INTO tasks(id,title,deadline,importance,completed) VALUES(?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET title=excluded.title,deadline=excluded.deadline,importance=excluded.importance,completed=excluded.completed',t.id,t.title.trim(),t.deadline,t.importance,t.completed?1:0);
}
export const savedItems=(db:SQLiteDatabase)=>db.getAllAsync<{activity_id:string}>('SELECT activity_id FROM saved_items');
export async function setSaved(db:SQLiteDatabase,id:string,saved:boolean){if(saved)await db.runAsync('INSERT OR IGNORE INTO saved_items VALUES(?,?)',id,new Date().toISOString());else await db.runAsync('DELETE FROM saved_items WHERE activity_id=?',id);}
export async function saveMemory(db:SQLiteDatabase,m:{body:string;date:string;kind:string;sessionId?:string|null;id?:number;collection?:string;captureKey?:string}){
 if(!m.body.trim()||m.body.length>10000)throw new Error('Write 1–10,000 characters.');
 if(!validDate(m.date))throw new Error('Choose a real date (YYYY-MM-DD).');
 if((m.collection??'').length>80)throw new Error('Collection name must be at most 80 characters.');
 if(m.id){await db.runAsync('UPDATE memories SET body=?,occurred_on=?,kind=?,collection=? WHERE id=?',m.body.trim(),m.date,m.kind,m.collection??'',m.id);}
 else await db.runAsync('INSERT INTO memories(body,occurred_on,created_at,kind,session_id,collection,capture_key) VALUES(?,?,?,?,?,?,?) ON CONFLICT DO NOTHING',m.body.trim(),m.date,new Date().toISOString(),m.kind,m.sessionId??null,m.collection??'',m.captureKey??null);
}
export const listMemories=(db:SQLiteDatabase)=>db.getAllAsync<Memory>('SELECT * FROM memories ORDER BY occurred_on DESC,id DESC LIMIT 1000');
export const deleteMemory=(db:SQLiteDatabase,id:number)=>db.runAsync('DELETE FROM memories WHERE id=?',id);
export const setFavourite=(db:SQLiteDatabase,id:number,value:boolean)=>db.runAsync('UPDATE memories SET favourite=? WHERE id=?',value?1:0,id);
export async function readPreference<T>(db:SQLiteDatabase,key:string,fallback:T):Promise<T>{const row=await db.getFirstAsync<{value:string}>('SELECT value FROM preferences WHERE key=?',key);return row?JSON.parse(row.value) as T:fallback;}
export async function writePreference(db:SQLiteDatabase,key:string,value:unknown){await db.runAsync('INSERT INTO preferences VALUES(?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value',key,JSON.stringify(value));}
export const saveDraft=(db:SQLiteDatabase,key:string,value:string)=>db.runAsync('INSERT INTO capture_drafts VALUES(?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value',key,value);
export const readDraft=(db:SQLiteDatabase,key:string)=>db.getFirstAsync<{value:string}>('SELECT value FROM capture_drafts WHERE key=?',key);
export const clearDraft=(db:SQLiteDatabase,key:string)=>db.runAsync('DELETE FROM capture_drafts WHERE key=?',key);
