import type {SQLiteDatabase} from 'expo-sqlite';
import {conflicts,occupied,validateSession,type Session,type Task,type Status} from './domain.ts';
import {migrateJourneys,replaceJourneyLinks,linkAspiration} from './journey-repository.ts';
import {assertTransition} from './lifecycle.ts';
import {migrateArchive} from './archive-repository.ts';
import {checkDependency} from './commitment-series.ts';
import type {Memory} from './archive.ts';
export type {Memory} from './archive.ts';
export {saveMemory} from './archive-repository.ts';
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
   CREATE TABLE IF NOT EXISTS aura_pilot_estimates(task_id TEXT PRIMARY KEY, minutes INTEGER NOT NULL CHECK(minutes BETWEEN 1 AND 180), energy INTEGER NOT NULL CHECK(energy BETWEEN 0 AND 2));
   CREATE TABLE IF NOT EXISTS aura_pilot_feedback(id TEXT PRIMARY KEY, day INTEGER NOT NULL CHECK(day BETWEEN 1 AND 7), decision TEXT NOT NULL CHECK(decision IN ('accept','skip')), details TEXT NOT NULL);
`);
  const sessionColumns=await tx.getAllAsync<{name:string}>('PRAGMA table_info(sessions)');
  if(!sessionColumns.some(c=>c.name==='completedAt'))await tx.execAsync('ALTER TABLE sessions ADD COLUMN completedAt INTEGER');
  await migrateArchive(tx);
  await migrateJourneys(tx);
  const version=await tx.getFirstAsync<{user_version:number}>('PRAGMA user_version');
  if((version?.user_version??0)<5){
   for(const [name,definition] of Object.entries({allDay:'INTEGER NOT NULL DEFAULT 0',seriesId:'TEXT',dependsOn:'TEXT',subtask:"TEXT NOT NULL DEFAULT ''",subtaskDone:'INTEGER NOT NULL DEFAULT 0'})){
    if(!sessionColumns.some(column=>column.name===name))await tx.execAsync('ALTER TABLE sessions ADD COLUMN '+name+' '+definition);
   }
   await tx.execAsync('PRAGMA user_version=5;');
  }
 });
}
export async function listSessions(db:SQLiteDatabase){return db.getAllAsync<Session>('SELECT * FROM sessions ORDER BY start,id');}
export async function putSession(db:SQLiteDatabase,s:Session,expectedRevision?:number,journeyIds?:string[],aspirationId?:string){
 await db.withExclusiveTransactionAsync(async tx=>{await writeSession(tx,s,expectedRevision,journeyIds,aspirationId);});
}
export async function putWeeklyCommitments(db:SQLiteDatabase,sessions:Session[],journeyIds:string[]){
 if(sessions.length<2||sessions.length>12)throw new Error('Choose two to twelve occurrences.');
 await db.withExclusiveTransactionAsync(async tx=>{
  for(const session of sessions)await writeSession(tx,session,undefined,journeyIds);
 });
}
async function writeSession(tx:Pick<SQLiteDatabase,'getFirstAsync'|'getAllAsync'|'runAsync'|'execAsync'>,s:Session,expectedRevision?:number,journeyIds?:string[],aspirationId?:string){
  validateSession(s);
  const existing=await tx.getFirstAsync<Session>('SELECT * FROM sessions WHERE approvalKey=?',s.approvalKey);
  const byId=await tx.getFirstAsync<Session>('SELECT * FROM sessions WHERE id=?',s.id);
  if(byId&&byId.approvalKey!==s.approvalKey)throw new Error('Plan identity does not match.');
  if(expectedRevision===undefined&&existing){if(existing.id!==s.id)throw new Error('This approval has already been used.');return;}
  if(expectedRevision!==undefined&&(!existing||existing.id!==s.id||existing.revision!==expectedRevision))throw new Error('This plan changed. Open it again before saving.');
  if(existing)assertTransition(existing.status,s.status);else if(s.status!=='planned')throw new Error('A new commitment must begin as planned.');
  const completedAt=s.status==='completed'?(existing?.status==='completed'?existing.completedAt??null:Date.now()):null;
  const all=await tx.getAllAsync<Session>('SELECT * FROM sessions');
  checkDependency(s,all,existing);
  if(s.status!=='abandoned'&&s.status!=='paused'){
   const collisions=conflicts(occupied(s),all,s.id);
   if(collisions.length)throw new Error('Conflicts with '+collisions.map(x=>x.title).join(', ')+'. Choose another time.');
  }
  await tx.runAsync('INSERT INTO sessions(id,title,start,end,kind,status,activityId,taskId,buffer,dimension,revision,approvalKey,completedAt,allDay,seriesId,dependsOn,subtask,subtaskDone) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET title=excluded.title,start=excluded.start,end=excluded.end,kind=excluded.kind,status=excluded.status,activityId=excluded.activityId,taskId=excluded.taskId,buffer=excluded.buffer,dimension=excluded.dimension,revision=excluded.revision,completedAt=excluded.completedAt,allDay=excluded.allDay,seriesId=excluded.seriesId,dependsOn=excluded.dependsOn,subtask=excluded.subtask,subtaskDone=excluded.subtaskDone',
   s.id,s.title.trim(),s.start,s.end,s.kind,s.status,s.activityId,s.taskId,s.buffer,s.dimension,(expectedRevision??0)+1,s.approvalKey,completedAt,s.allDay??0,s.seriesId??null,s.dependsOn??null,s.subtask?.trim()??'',s.subtaskDone?1:0);
  if(journeyIds)await replaceJourneyLinks(tx,'session',s.id,journeyIds);
  if(aspirationId)await linkAspiration(tx,aspirationId,s.id,journeyIds);
}
export async function changeStatus(db:SQLiteDatabase,s:Session,status:Status){await putSession(db,{...s,status,completedAt:status==='completed'?(s.completedAt??Date.now()):null},s.revision);}
export const listTasks=(db:SQLiteDatabase)=>db.getAllAsync<Task>('SELECT * FROM tasks ORDER BY deadline,id');
export async function putTask(db:SQLiteDatabase,t:Task){
 if(!t.title.trim()||t.title.length>160||!Number.isInteger(t.importance)||t.importance<1||t.importance>3||(t.deadline!==null&&!Number.isFinite(t.deadline)))throw new Error('Check task title, importance and deadline.');
 await db.runAsync('INSERT INTO tasks(id,title,deadline,importance,completed) VALUES(?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET title=excluded.title,deadline=excluded.deadline,importance=excluded.importance,completed=excluded.completed',t.id,t.title.trim(),t.deadline,t.importance,t.completed?1:0);
}
export const savedItems=(db:SQLiteDatabase)=>db.getAllAsync<{activity_id:string}>('SELECT activity_id FROM saved_items');
export async function setSaved(db:SQLiteDatabase,id:string,saved:boolean){if(saved)await db.runAsync('INSERT OR IGNORE INTO saved_items VALUES(?,?)',id,new Date().toISOString());else await db.runAsync('DELETE FROM saved_items WHERE activity_id=?',id);}
export const listMemories=(db:SQLiteDatabase)=>db.getAllAsync<Memory>('SELECT * FROM memories ORDER BY occurred_on DESC,id DESC LIMIT 1000');
export async function deleteMemory(db:SQLiteDatabase,id:number){await db.withExclusiveTransactionAsync(async tx=>{await tx.runAsync('DELETE FROM memories WHERE id=?',id);await tx.runAsync('DELETE FROM capture_drafts WHERE key=?','edit-'+id);});}
export const setFavourite=(db:SQLiteDatabase,id:number,value:boolean)=>db.runAsync('UPDATE memories SET favourite=? WHERE id=?',value?1:0,id);
export async function readPreference<T>(db:SQLiteDatabase,key:string,fallback:T):Promise<T>{const row=await db.getFirstAsync<{value:string}>('SELECT value FROM preferences WHERE key=?',key);return row?JSON.parse(row.value) as T:fallback;}
export async function writePreference(db:SQLiteDatabase,key:string,value:unknown){await db.runAsync('INSERT INTO preferences VALUES(?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value',key,JSON.stringify(value));}
export const saveDraft=(db:SQLiteDatabase,key:string,value:string)=>db.runAsync('INSERT INTO capture_drafts VALUES(?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value',key,value);
export const readDraft=(db:SQLiteDatabase,key:string)=>db.getFirstAsync<{value:string}>('SELECT value FROM capture_drafts WHERE key=?',key);
export const clearDraft=(db:SQLiteDatabase,key:string)=>db.runAsync('DELETE FROM capture_drafts WHERE key=?',key);

/** Update a single settings field without overwriting another setting from a stale render. */
export async function updateSettings(db:SQLiteDatabase,patch:Record<string,unknown>){
 await db.withExclusiveTransactionAsync(async tx=>{
  const current=await readPreference<Record<string,unknown>>(tx,'settings',{});
  await writePreference(tx,'settings',{...current,...patch});
 });
}
