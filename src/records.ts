import type {SQLiteDatabase} from 'expo-sqlite';
import {saveMemory} from './repository';
export {migrate,listMemories,deleteMemory,type Memory} from './repository';
export {localDate} from './domain';
export const addMemory=(db:SQLiteDatabase,body:string,date:string)=>saveMemory(db,{body,date,kind:'memory'});
