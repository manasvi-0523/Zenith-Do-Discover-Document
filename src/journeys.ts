import type {Memory} from './archive.ts';
import {localDate,type Session} from './domain.ts';
export type Journey={id:string;title:string;intention:string;dimension:string;created_at:string;cover_memory_id:number|null};
export type JourneyMemory={journey_id:string;memory_id:number};
export type JourneySession={journey_id:string;session_id:string};
export type Milestone={id:string;journey_id:string;title:string;completed:number;completed_at:string|null;created_at:string};
export type Aspiration={id:string;journey_id:string;title:string;planned_session_id:string|null;created_at:string};
export type Chapter={type:'memory';memory:Memory;date:string}|{type:'experience';session:Session;date:string};
/** A completed commitment with memories is represented by its original memories, once each. */
export function journeyChapters(memories:Memory[],sessions:Session[]):Chapter[]{
 const documented=new Set(memories.map(m=>m.session_id).filter(Boolean));
 const chapters:Chapter[]=[...memories.map(memory=>({type:'memory' as const,memory,date:memory.occurred_on})),...sessions.filter(s=>s.status==='completed'&&!documented.has(s.id)).map(session=>({type:'experience' as const,session,date:localDate(new Date(session.completedAt??session.end))}))];
 return chapters.sort((a,b)=>b.date.localeCompare(a.date)||(a.type==='memory'&&b.type==='memory'?b.memory.id-a.memory.id: a.type==='memory'?-1:b.type==='memory'?1:a.session.id.localeCompare(b.session.id)));
}
