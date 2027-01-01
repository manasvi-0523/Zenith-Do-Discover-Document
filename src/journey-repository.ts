import type {SQLiteDatabase} from 'expo-sqlite';
import {categories} from './archive.ts';
import type {Journey,JourneyMemory,JourneySession,Milestone,Aspiration} from './journeys.ts';
type SQL=Pick<SQLiteDatabase,'execAsync'|'getAllAsync'|'getFirstAsync'|'runAsync'>;
export async function migrateJourneys(tx:SQL){
 await tx.execAsync(`
 CREATE TABLE IF NOT EXISTS journeys(id TEXT PRIMARY KEY,title TEXT NOT NULL,intention TEXT NOT NULL DEFAULT '',dimension TEXT NOT NULL,created_at TEXT NOT NULL,cover_memory_id INTEGER REFERENCES memories(id) ON DELETE SET NULL);
 CREATE TABLE IF NOT EXISTS journey_memories(journey_id TEXT NOT NULL REFERENCES journeys(id) ON DELETE CASCADE,memory_id INTEGER NOT NULL REFERENCES memories(id) ON DELETE CASCADE,PRIMARY KEY(journey_id,memory_id));
 CREATE INDEX IF NOT EXISTS journey_memory_lookup ON journey_memories(memory_id,journey_id);
 CREATE TABLE IF NOT EXISTS journey_sessions(journey_id TEXT NOT NULL REFERENCES journeys(id) ON DELETE CASCADE,session_id TEXT NOT NULL REFERENCES sessions(id) ON DELETE CASCADE,PRIMARY KEY(journey_id,session_id));
 CREATE INDEX IF NOT EXISTS journey_session_lookup ON journey_sessions(session_id,journey_id);
 CREATE TABLE IF NOT EXISTS journey_milestones(id TEXT PRIMARY KEY,journey_id TEXT NOT NULL REFERENCES journeys(id) ON DELETE CASCADE,title TEXT NOT NULL,completed INTEGER NOT NULL DEFAULT 0 CHECK(completed IN(0,1)),completed_at TEXT,created_at TEXT NOT NULL);
 CREATE TABLE IF NOT EXISTS journey_aspirations(id TEXT PRIMARY KEY,journey_id TEXT NOT NULL REFERENCES journeys(id) ON DELETE CASCADE,title TEXT NOT NULL,planned_session_id TEXT REFERENCES sessions(id) ON DELETE SET NULL,created_at TEXT NOT NULL);`);
 const v=await tx.getFirstAsync<{user_version:number}>('PRAGMA user_version');if((v?.user_version??0)<4)await tx.execAsync('PRAGMA user_version=4');
}
export const listJourneys=(db:SQLiteDatabase)=>db.getAllAsync<Journey>('SELECT * FROM journeys ORDER BY created_at DESC,id');
export const listJourneyMemories=(db:SQLiteDatabase)=>db.getAllAsync<JourneyMemory>('SELECT * FROM journey_memories');
export const listJourneySessions=(db:SQLiteDatabase)=>db.getAllAsync<JourneySession>('SELECT * FROM journey_sessions');
export const listMilestones=(db:SQLiteDatabase)=>db.getAllAsync<Milestone>('SELECT * FROM journey_milestones ORDER BY created_at,id');
export const listAspirations=(db:SQLiteDatabase)=>db.getAllAsync<Aspiration>('SELECT * FROM journey_aspirations ORDER BY created_at,id');
const validId=(id:string)=>/^[a-zA-Z0-9_-]{1,100}$/.test(id);
export async function putJourney(db:SQLiteDatabase,j:{id:string;title:string;intention:string;dimension:string}){
 if(!validId(j.id)||!j.title.trim()||j.title.length>100||j.intention.length>1000||!categories.includes(j.dimension as typeof categories[number]))throw new Error('Choose a title (1–100 characters), intention (up to 1,000) and category.');
 await db.runAsync('INSERT INTO journeys(id,title,intention,dimension,created_at) VALUES(?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET title=excluded.title,intention=excluded.intention,dimension=excluded.dimension',j.id,j.title.trim(),j.intention.trim(),j.dimension,new Date().toISOString());
}
export const deleteJourney=(db:SQLiteDatabase,id:string)=>db.runAsync('DELETE FROM journeys WHERE id=?',id);
export async function replaceJourneyLinks(tx:SQL,entity:'memory'|'session',id:number|string,ids:string[]){
 if(ids.length>20||new Set(ids).size!==ids.length)throw new Error('Choose up to 20 different Journeys.');
 for(const journeyId of ids)if(!await tx.getFirstAsync('SELECT id FROM journeys WHERE id=?',journeyId))throw new Error('A selected Journey is no longer available.');
 const table=entity==='memory'?'journey_memories':'journey_sessions',column=entity==='memory'?'memory_id':'session_id';
 await tx.runAsync('DELETE FROM '+table+' WHERE '+column+'=?',id);
 for(const journeyId of ids)await tx.runAsync('INSERT INTO '+table+'(journey_id,'+column+') VALUES(?,?)',journeyId,id);
 if(entity==='memory')await tx.runAsync('UPDATE journeys SET cover_memory_id=NULL WHERE cover_memory_id=? AND id NOT IN(SELECT journey_id FROM journey_memories WHERE memory_id=?)',id,id);
}
export async function setJourneyCover(db:SQLiteDatabase,id:string,memoryId:number){
 if(!await db.getFirstAsync('SELECT 1 FROM journey_memories j JOIN memory_photos p ON p.memory_id=j.memory_id WHERE j.journey_id=? AND j.memory_id=?',id,memoryId))throw new Error('Choose a photograph from a chapter in this Journey.');
 await db.runAsync('UPDATE journeys SET cover_memory_id=? WHERE id=?',memoryId,id);
}
export async function putMilestone(db:SQLiteDatabase,m:{id:string;journeyId:string;title:string;completed:boolean}){
 if(!validId(m.id)||!m.title.trim()||m.title.length>160)throw new Error('Write a milestone of 1–160 characters.');
 const old=await db.getFirstAsync<Milestone>('SELECT * FROM journey_milestones WHERE id=?',m.id);
 if(old&&old.journey_id!==m.journeyId)throw new Error('This milestone belongs to a different Journey.');
 await db.runAsync('INSERT INTO journey_milestones(id,journey_id,title,completed,completed_at,created_at) VALUES(?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET title=excluded.title,completed=excluded.completed,completed_at=excluded.completed_at',m.id,m.journeyId,m.title.trim(),m.completed?1:0,m.completed?(old?.completed_at??new Date().toISOString()):null,new Date().toISOString());
}
export const deleteMilestone=(db:SQLiteDatabase,id:string)=>db.runAsync('DELETE FROM journey_milestones WHERE id=?',id);
export async function putAspiration(db:SQLiteDatabase,a:{id:string;journeyId:string;title:string}){
 if(!validId(a.id)||!a.title.trim()||a.title.length>160)throw new Error('Write a bucket-list idea of 1–160 characters.');
 const old=await db.getFirstAsync<Aspiration>('SELECT * FROM journey_aspirations WHERE id=?',a.id);if(old&&old.journey_id!==a.journeyId)throw new Error('This idea belongs to a different Journey.');
 await db.runAsync('INSERT INTO journey_aspirations(id,journey_id,title,created_at) VALUES(?,?,?,?) ON CONFLICT(id) DO UPDATE SET title=excluded.title',a.id,a.journeyId,a.title.trim(),new Date().toISOString());
}
export const deleteAspiration=(db:SQLiteDatabase,id:string)=>db.runAsync('DELETE FROM journey_aspirations WHERE id=?',id);
export async function linkAspiration(tx:SQL,id:string,sessionId:string,journeyIds?:string[]){
 const a=await tx.getFirstAsync<Aspiration>('SELECT * FROM journey_aspirations WHERE id=?',id);
 if(!a||!journeyIds?.includes(a.journey_id))throw new Error('Keep this idea linked to its Journey before approving.');
 await tx.runAsync('UPDATE journey_aspirations SET planned_session_id=? WHERE id=?',sessionId,id);
}
