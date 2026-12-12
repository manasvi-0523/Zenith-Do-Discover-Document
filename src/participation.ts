import {localDate,type Session} from './domain.ts';
import type {Memory} from './archive.ts';
export function measureParticipation(sessions:Session[],memories:Memory[],from:number,to:number){
 if(!Number.isFinite(from)||!Number.isFinite(to)||to<from)throw new Error('Choose a valid measurement period.');
 const records=sessions.filter(s=>s.kind==='experience'&&s.status==='completed'&&s.completedAt!=null&&s.completedAt>=from&&s.completedAt<=to);
 const reflections=memories.filter(m=>['reflection','goal reflection'].includes(m.kind)&&m.body.trim()&&m.occurred_on>=localDate(new Date(from))&&m.occurred_on<=localDate(new Date(to)));
 const distribution=Object.entries(records.reduce<Record<string,number>>((acc,s)=>{if(s.dimension!=='Neutral')acc[s.dimension]=(acc[s.dimension]??0)+1;return acc;},{})).map(([domain,count])=>({domain,count})).sort((a,b)=>b.count-a.count||a.domain.localeCompare(b.domain));
 return {records,reflections,completed:records.length,days:new Set(records.map(s=>localDate(new Date(s.completedAt!)))).size,domains:distribution.length,distribution};
}

export function participationMetrics(sessions:Session[],memories:Memory[],now:number,days:number|null){const end=localDate(new Date(now)),start=days===null?null:localDate(new Date(new Date(now).getFullYear(),new Date(now).getMonth(),new Date(now).getDate()-days+1)),from=start===null?0:new Date(start+'T00:00:00').getTime(),m=measureParticipation(sessions,memories,from,now),byDay=new Map<string,number>();for(const s of m.records){const date=localDate(new Date(s.completedAt!));byDay.set(date,(byDay.get(date)??0)+1);}return {start,end,participation:m.records,reflections:m.reflections,domains:m.distribution.map(d=>[d.domain,d.count] as [string,number]),days:[...byDay].sort(([a],[b])=>a.localeCompare(b))};}
