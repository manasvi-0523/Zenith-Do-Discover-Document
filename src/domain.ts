import type {DeadlineOptions} from './deadline-rules.ts';
export const kinds = ['experience','event','session','rest','buffer'] as const;
export type Kind = typeof kinds[number];
export const statuses = ['planned','started','paused','completed','abandoned'] as const;
export type Status = typeof statuses[number];
export type Interval = { start: number; end: number };
export type Subtask = {id:string;title:string;completed:boolean};
export type Recurrence = {seriesId:string;frequency:'daily'|'weekly';count:number;index:number};
export type Session = Interval & { id: string; title: string; kind: Kind; status: Status; activityId: string | null; taskId: string | null; buffer: number; dimension: string; revision: number; approvalKey: string; completedAt?: number | null; allDay?:boolean|number;seriesId?:string|null;dependsOn?:string|null;subtask?:string;subtaskDone?:number; recurrence?:Recurrence|null; subtasks?:Subtask[] };
export type Task = { id: string; title: string; deadline: number | null; importance: number; completed: number; dependencyIds?:string[]; deadlineOptions?:DeadlineOptions|null };
export function localDate(date = new Date()) { return [date.getFullYear(),String(date.getMonth()+1).padStart(2,'0'),String(date.getDate()).padStart(2,'0')].join('-'); }
export function validDate(value: string) {
 if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
 const [y,m,d] = value.split('-').map(Number);
 const date = new Date(y!,m!-1,d!,12);
 return date.getFullYear() === y && date.getMonth()+1 === m && date.getDate() === d;
}
export function atLocal(date: string, time: string): number {
 if (!validDate(date) || !/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) throw new Error('Use a real date and a 24-hour time (HH:MM).');
 const [y,m,d] = date.split('-').map(Number), [h,min] = time.split(':').map(Number);
 const result = new Date(y!,m!-1,d!,h!,min!);
 if (result.getHours() !== h || result.getMinutes() !== min) throw new Error('This local time does not exist because the clock changes. Choose another time.');
 return result.getTime();
}
export function dayWindow(date: string, from = '07:00', to = '23:00'): Interval {
 const start=atLocal(date,from), end=atLocal(date,to);
 if(end<=start) throw new Error('Availability must end after it starts.');
 return {start,end};
}
export function validateInterval(i: Interval) {
 if(!Number.isFinite(i.start)||!Number.isFinite(i.end)||i.end<=i.start||i.end-i.start>48*3600000) throw new Error('End must follow start, within 48 hours.');
}
export function overlaps(a: Interval,b: Interval) { return a.start < b.end && b.start < a.end; }
export function occupied(s: Session): Interval { return {start:s.start-s.buffer*60000,end:s.end+s.buffer*60000}; }
export function conflicts(candidate: Interval, sessions: Session[], ignoreId?: string) {
 validateInterval(candidate);
 return sessions.filter(s=>s.id!==ignoreId && s.status!=='abandoned' && s.status!=='paused' && overlaps(candidate,occupied(s)));
}
export function freeGaps(window: Interval, sessions: Session[], now = window.start): Interval[] {
 validateInterval(window);
 let cursor=Math.max(window.start,now);
 if(cursor>=window.end)return [];
 const busy=sessions.filter(s=>s.status!=='abandoned'&&s.status!=='paused').map(occupied).filter(s=>overlaps(s,window)).sort((a,b)=>a.start-b.start);
 const result:Interval[]=[];
 for(const i of busy){const start=Math.max(window.start,i.start),end=Math.min(window.end,i.end);if(start>cursor)result.push({start:cursor,end:start});cursor=Math.max(cursor,end);}
 if(cursor<window.end)result.push({start:cursor,end:window.end});
 return result;
}
export function validateSession(s: Session) {
 validateInterval(s);
 if(!s.title.trim()||s.title.length>160||!kinds.includes(s.kind)||!statuses.includes(s.status)||!Number.isInteger(s.buffer)||s.buffer<0||s.buffer>120||!s.approvalKey)throw new Error('Check the title, type and buffer.');
 if(s.allDay&&(s.buffer!==0||s.start!==atLocal(localDate(new Date(s.start)),'00:00')||s.end!==atLocal(shiftDay(localDate(new Date(s.start)),1),'00:00')))throw new Error('An all-day commitment must reserve exactly one local day without a buffer.');
 if(s.subtasks){if(!Array.isArray(s.subtasks)||s.subtasks.length>20||new Set(s.subtasks.map(x=>x.id)).size!==s.subtasks.length||s.subtasks.some(x=>!x.id||!x.title.trim()||x.title.length>160||typeof x.completed!=='boolean'))throw new Error('Use up to 20 distinct subtasks, each with a title.');}
 if(s.recurrence){const r=s.recurrence;if(!r.seriesId||!['daily','weekly'].includes(r.frequency)||!Number.isInteger(r.count)||r.count<2||r.count>30||!Number.isInteger(r.index)||r.index<0||r.index>=r.count)throw new Error('Check the recurrence. Use 2–30 occurrences.');}
}
export function priority(tasks:Task[], now=Date.now()) {
 return tasks.filter(t=>!t.completed).sort((a,b)=>{
 const score=(t:Task)=>t.importance*10+(t.deadline===null?0:Math.max(0,100-(t.deadline-now)/3600000));
 return score(b)-score(a)||a.id.localeCompare(b.id);
 })[0];
}
export function timeLabel(ms:number){return new Date(ms).toLocaleTimeString(undefined,{hour:'2-digit',minute:'2-digit'});}
export function shiftDay(date:string,amount:number){const d=new Date(atLocal(date,'12:00'));d.setDate(d.getDate()+amount);return localDate(d);}

// Finite, explicitly approved occurrences keep conflicts and individual edits concrete.
export function expandRecurrence(base:Session,frequency:'daily'|'weekly',count:number):Session[]{
 if(!['daily','weekly'].includes(frequency)||!Number.isInteger(count)||count<2||count>30)throw new Error('Choose 2–30 daily or weekly occurrences.');
 const clock=(ms:number)=>{const d=new Date(ms);return String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0');};
 return Array.from({length:count},(_,index)=>{
  const offset=index*(frequency==='weekly'?7:1),id=index?base.id+'-repeat-'+index:base.id;
  const s:Session={...base,id,approvalKey:index?base.approvalKey+'-repeat-'+index:base.approvalKey,start:atLocal(shiftDay(localDate(new Date(base.start)),offset),clock(base.start)),end:atLocal(shiftDay(localDate(new Date(base.end)),offset),clock(base.end)),recurrence:{seriesId:base.id,frequency,count,index}};
  validateSession(s);return s;
 });
}

export function validateDependencies(task:Task,tasks:Task[]){
 const ids=task.dependencyIds??[];
 if(!Array.isArray(ids)||ids.length>30||new Set(ids).size!==ids.length||ids.some(id=>typeof id!=='string'||!tasks.some(t=>t.id===id)))throw new Error('Choose existing, distinct prerequisite tasks.');
 const all=new Map(tasks.map(t=>[t.id,t]));all.set(task.id,task);
 const visiting=new Set<string>(),done=new Set<string>();
 function visit(id:string){if(visiting.has(id))throw new Error('Task dependencies cannot contain a cycle.');if(done.has(id))return;visiting.add(id);for(const next of all.get(id)?.dependencyIds??[])visit(next);visiting.delete(id);done.add(id);}
 visit(task.id);
 if(task.completed&&ids.some(id=>!all.get(id)?.completed))throw new Error('Complete prerequisite tasks before completing this task.');
}
