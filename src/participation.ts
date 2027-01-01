import {atLocal,localDate,shiftDay,type Session} from './domain.ts';
import type {Memory} from './archive.ts';

export function participationMetrics(sessions:Session[],memories:Memory[],now:number,days:number|null){
 const end=localDate(new Date(now)),start=days===null?null:shiftDay(end,1-days);
 const from=start===null?-Infinity:atLocal(start,'00:00');
 const participation=sessions.filter(s=>s.kind==='experience'&&s.status==='completed'&&s.completedAt!=null&&s.completedAt>=from&&s.completedAt<=now);
 const domains=new Map<string,number>(),byDay=new Map<string,number>();
 for(const s of participation){
  const date=localDate(new Date(s.completedAt!));
  byDay.set(date,(byDay.get(date)??0)+1);
  if(s.dimension!=='Neutral')domains.set(s.dimension,(domains.get(s.dimension)??0)+1);
 }
 const reflections=memories.filter(m=>(m.kind==='reflection'||m.kind==='goal reflection')&&m.body.trim()&&(!start||m.occurred_on>=start)&&m.occurred_on<=end);
 return {start,end,participation,reflections,domains:[...domains],days:[...byDay].sort(([a],[b])=>a.localeCompare(b))};
}
