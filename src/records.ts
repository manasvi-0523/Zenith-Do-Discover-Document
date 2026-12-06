import type {SQLiteDatabase} from 'expo-sqlite';
export async function migrate(db:SQLiteDatabase){await db.execAsync('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON; CREATE TABLE IF NOT EXISTS memories (id INTEGER PRIMARY KEY AUTOINCREMENT, body TEXT NOT NULL CHECK(length(trim(body)) > 0), occurred_on TEXT NOT NULL, created_at TEXT NOT NULL);');}
export type Memory={id:number;body:string;occurred_on:string;created_at:string};
export async function addMemory(db:SQLiteDatabase,body:string,date:string){const text=body.trim();if(!text||text.length>10000)throw new Error('Enter a note of 1–10,000 characters.');if(!/^\d{4}-\d{2}-\d{2}$/.test(date))throw new Error('Invalid date');await db.runAsync('INSERT INTO memories (body,occurred_on,created_at) VALUES (?,?,?)',text,date,new Date().toISOString());}
export const listMemories=(db:SQLiteDatabase)=>db.getAllAsync<Memory>('SELECT id,body,occurred_on,created_at FROM memories ORDER BY occurred_on DESC,id DESC LIMIT 100');
export const deleteMemory=(db:SQLiteDatabase,id:number)=>db.runAsync('DELETE FROM memories WHERE id = ?',id);
export function localDate(){const now=new Date();return [now.getFullYear(),String(now.getMonth()+1).padStart(2,'0'),String(now.getDate()).padStart(2,'0')].join('-');}
