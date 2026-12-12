import {checkDependency} from './commitment-series.ts';
import type {SQLiteDatabase} from 'expo-sqlite';
import {conflicts,occupied,validateSession,validateDependencies,type Session,type Task,type Status} from './domain.ts';
import {migrateJourneys,replaceJourneyLinks,linkAspiration} from './journey-repository.ts';
import {assertTransition} from './lifecycle.ts';
import {migrateArchive} from './archive-repository.ts';
import type {Memory} from './archive.ts';
export type {Memory} from './archive.ts';
export {saveMemory} from './archive-repository.ts';
export async function migrate(db:SQLiteDatabase){
 const schema=await db.getFirstAsync<{user_version:number}>('PRAGMA user_version');if((schema?.user_version??0)>6)throw new Error('These records need a newer version of Zenith. Update the app before opening them.');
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
`);
  const sessionColumns=await tx.getAllAsync<{name:string}>('PRAGMA table_info(sessions)');
  if(!sessionColumns.some(c=>c.name==='completedAt'))await tx.execAsync('ALTER TABLE sessions ADD COLUMN completedAt INTEGER');
  await migrateArchive(tx);
  await migrateJourneys(tx);
  if(!sessionColumns.some(c=>c.name==="details"))await tx.execAsync("ALTER TABLE sessions ADD COLUMN details TEXT NOT NULL DEFAULT '{}'");
  const taskColumns=await tx.getAllAsync<{name:string}>("PRAGMA table_info(tasks)");
  if(!taskColumns.some(c=>c.name==="dependencies"))await tx.execAsync("ALTER TABLE tasks ADD COLUMN dependencies TEXT NOT NULL DEFAULT '[]'");
  if(!taskColumns.some(c=>c.name==="deadlineOptions"))await tx.execAsync("ALTER TABLE tasks ADD COLUMN deadlineOptions TEXT");
  for(const [name,definition] of Object.entries({allDay:'INTEGER NOT NULL DEFAULT 0',seriesId:'TEXT',dependsOn:'TEXT',subtask:"TEXT NOT NULL DEFAULT ''",subtaskDone:'INTEGER NOT NULL DEFAULT 0'}))if(!sessionColumns.some(c=>c.name===name))await tx.execAsync('ALTER TABLE sessions ADD COLUMN '+name+' '+definition);
  await tx.execAsync("PRAGMA user_version=6");
 });
}
export async function listSessions(db:SQLiteDatabase){return (await db.getAllAsync<Session&{details?:string}>('SELECT * FROM sessions ORDER BY start,id')).map(({details,...base})=>{const extra=JSON.parse(details??'{}');return {...base,recurrence:extra.recurrence??null,allDay:extra.allDay??Boolean(base.allDay),subtasks:extra.subtasks??(base.subtask?[{id:base.id+'-legacy-step',title:base.subtask,completed:Boolean(base.subtaskDone)}]:[])} as Session;});}
export async function putSession(db:SQLiteDatabase,s:Session,expectedRevision?:number,journeyIds?:string[],aspirationId?:string){
 validateSession(s);
 await db.withExclusiveTransactionAsync(async tx=>storeSession(tx,s,expectedRevision,journeyIds,aspirationId));
}
async function storeSession(tx:SQLiteDatabase,s:Session,expectedRevision?:number,journeyIds?:string[],aspirationId?:string){
  const existing=await tx.getFirstAsync<Session>('SELECT * FROM sessions WHERE approvalKey=?',s.approvalKey);
  const byId=await tx.getFirstAsync<Session>('SELECT * FROM sessions WHERE id=?',s.id);
  if(byId&&byId.approvalKey!==s.approvalKey)throw new Error('Plan identity does not match.');
  if(expectedRevision===undefined&&existing){if(existing.id!==s.id)throw new Error('This approval has already been used.');return;}
  if(expectedRevision!==undefined&&(!existing||existing.id!==s.id||existing.revision!==expectedRevision))throw new Error('This plan changed. Open it again before saving.');
  if(existing)assertTransition(existing.status,s.status);else if(s.status!=='planned')throw new Error('A new commitment must begin as planned.');
  s={...s,seriesId:s.seriesId??existing?.seriesId??null,dependsOn:s.dependsOn===undefined?existing?.dependsOn??null:s.dependsOn,subtask:s.subtask??existing?.subtask??'',subtaskDone:s.subtaskDone??existing?.subtaskDone??0};
  const completedAt=s.status==='completed'?(existing?.status==='completed'?existing.completedAt??null:Date.now()):null;
  const all=await listSessions(tx);
  checkDependency(s,all,existing);
  if(s.status!=='abandoned'&&s.status!=='paused'){
   const collisions=conflicts(occupied(s),all,s.id);
   if(collisions.length)throw new Error('Conflicts with '+collisions.map(x=>x.title).join(', ')+'. Choose another time.');
  }
  await tx.runAsync('INSERT INTO sessions(id,title,start,end,kind,status,activityId,taskId,buffer,dimension,revision,approvalKey,completedAt,details,allDay,seriesId,dependsOn,subtask,subtaskDone) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET title=excluded.title,start=excluded.start,end=excluded.end,kind=excluded.kind,status=excluded.status,activityId=excluded.activityId,taskId=excluded.taskId,buffer=excluded.buffer,dimension=excluded.dimension,revision=excluded.revision,completedAt=excluded.completedAt,details=excluded.details,allDay=excluded.allDay,seriesId=excluded.seriesId,dependsOn=excluded.dependsOn,subtask=excluded.subtask,subtaskDone=excluded.subtaskDone',
   s.id,s.title.trim(),s.start,s.end,s.kind,s.status,s.activityId,s.taskId,s.buffer,s.dimension,(expectedRevision??0)+1,s.approvalKey,completedAt,JSON.stringify({allDay:s.allDay??false,recurrence:s.recurrence??null,subtasks:s.subtasks??[]}),s.allDay?1:0,s.recurrence?.seriesId??s.seriesId??null,s.dependsOn??null,s.subtask??'',s.subtaskDone?1:0);
  if(s.taskId&&(s.status==='started'||s.status==='completed')){const tasks=await listTasks(tx),task=tasks.find(t=>t.id===s.taskId);if(task?.dependencyIds?.some(id=>!tasks.find(t=>t.id===id)?.completed))throw new Error("Finish this task's prerequisites before starting or completing its session.");}
  if(journeyIds)await replaceJourneyLinks(tx,'session',s.id,journeyIds);
  if(aspirationId)await linkAspiration(tx,aspirationId,s.id,journeyIds);
}
export async function putSessionSeries(db:SQLiteDatabase,sessions:Session[],journeyIds?:string[]){if(sessions.length<2||sessions.length>30||new Set(sessions.map(s=>s.id)).size!==sessions.length||new Set(sessions.map(s=>s.approvalKey)).size!==sessions.length||sessions.some((s,i)=>!s.recurrence||s.recurrence.seriesId!==sessions[0]!.id||s.recurrence.frequency!==sessions[0]!.recurrence?.frequency||s.recurrence.count!==sessions.length||s.recurrence.index!==i))throw new Error('Review every occurrence before saving.');sessions.forEach(validateSession);await db.withExclusiveTransactionAsync(async tx=>{for(const s of sessions)await storeSession(tx,s,undefined,journeyIds);});}
export async function changeStatus(db:SQLiteDatabase,s:Session,status:Status){await putSession(db,{...s,status,completedAt:status==='completed'?(s.completedAt??Date.now()):null},s.revision);}
export const listTasks=async(db:SQLiteDatabase)=>(await db.getAllAsync<Omit<Task,"deadlineOptions">&{dependencies?:string;deadlineOptions?:string|null}>('SELECT * FROM tasks ORDER BY deadline,id')).map(({dependencies,deadlineOptions,...t})=>({...t,dependencyIds:JSON.parse(dependencies??'[]') as string[],deadlineOptions:deadlineOptions?JSON.parse(deadlineOptions) as Task['deadlineOptions']:null}));
export async function putTask(db:SQLiteDatabase,t:Task){
 if(!t.title.trim()||t.title.length>160||!Number.isInteger(t.importance)||t.importance<1||t.importance>3||(t.deadline!==null&&!Number.isFinite(t.deadline)))throw new Error('Check task title, importance and deadline.');
 await db.withExclusiveTransactionAsync(async tx=>{validateDependencies(t,await listTasks(tx));await tx.runAsync('INSERT INTO tasks(id,title,deadline,importance,completed,dependencies,deadlineOptions) VALUES(?,?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET title=excluded.title,deadline=excluded.deadline,importance=excluded.importance,completed=excluded.completed,dependencies=excluded.dependencies,deadlineOptions=excluded.deadlineOptions',t.id,t.title.trim(),t.deadline,t.importance,t.completed?1:0,JSON.stringify(t.dependencyIds??[]),t.deadlineOptions?JSON.stringify(t.deadlineOptions):null);});
}
export const savedItems=(db:SQLiteDatabase)=>db.getAllAsync<{activity_id:string}>('SELECT activity_id FROM saved_items');
export async function setSaved(db:SQLiteDatabase,id:string,saved:boolean){if(saved)await db.runAsync('INSERT OR IGNORE INTO saved_items VALUES(?,?)',id,new Date().toISOString());else await db.runAsync('DELETE FROM saved_items WHERE activity_id=?',id);}
export const listMemories=(db:SQLiteDatabase)=>db.getAllAsync<Memory>('SELECT * FROM memories ORDER BY occurred_on DESC,id DESC');
export async function deleteMemory(db:SQLiteDatabase,id:number){await db.withExclusiveTransactionAsync(async tx=>{await tx.runAsync('DELETE FROM memories WHERE id=?',id);await tx.runAsync('DELETE FROM capture_drafts WHERE key=?','edit-'+id);});}
export const setFavourite=(db:SQLiteDatabase,id:number,value:boolean)=>db.runAsync('UPDATE memories SET favourite=? WHERE id=?',value?1:0,id);
export async function readPreference<T>(db:SQLiteDatabase,key:string,fallback:T):Promise<T>{const row=await db.getFirstAsync<{value:string}>('SELECT value FROM preferences WHERE key=?',key);return row?JSON.parse(row.value) as T:fallback;}
export async function writePreference(db:SQLiteDatabase,key:string,value:unknown){await db.runAsync('INSERT INTO preferences VALUES(?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value',key,JSON.stringify(value));}
export const saveDraft=(db:SQLiteDatabase,key:string,value:string)=>db.runAsync('INSERT INTO capture_drafts VALUES(?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value',key,value);
export const readDraft=(db:SQLiteDatabase,key:string)=>db.getFirstAsync<{value:string}>('SELECT value FROM capture_drafts WHERE key=?',key);
export const clearDraft=(db:SQLiteDatabase,key:string)=>db.runAsync('DELETE FROM capture_drafts WHERE key=?',key);

export async function putWeeklyCommitments(db:SQLiteDatabase,sessions:Session[],journeyIds:string[]){if(sessions.length<2||sessions.length>12)throw new Error('Choose two to twelve occurrences.');sessions.forEach(validateSession);await db.withExclusiveTransactionAsync(async tx=>{for(const s of sessions)await storeSession(tx,s,undefined,journeyIds);});}
export async function updateSettings(db:SQLiteDatabase,patch:Record<string,unknown>){await db.withExclusiveTransactionAsync(async tx=>{const current=await readPreference<Record<string,unknown>>(tx,'settings',{});await writePreference(tx,'settings',{...current,...patch});});}
