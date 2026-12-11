export const kinds = ['experience','event','session','rest','buffer'] as const;
export type Kind = typeof kinds[number];
export const statuses = ['planned','started','paused','completed','abandoned'] as const;
export type Status = typeof statuses[number];
export type Interval = { start: number; end: number };
export type Session = Interval & { id: string; title: string; kind: Kind; status: Status; activityId: string | null; taskId: string | null; buffer: number; dimension: string; revision: number; approvalKey: string; completedAt?: number | null; allDay?: number; seriesId?: string | null; dependsOn?: string | null; subtask?: string; subtaskDone?: number };
export type Task = { id: string; title: string; deadline: number | null; importance: number; completed: number };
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
 if((s.subtask?.length??0)>120||s.allDay&&!(['event','rest'].includes(s.kind)&&s.buffer===0))throw new Error('Check the all-day commitment or subtask.');
 if(!s.title.trim()||s.title.length>160||!kinds.includes(s.kind)||!statuses.includes(s.status)||!Number.isInteger(s.buffer)||s.buffer<0||s.buffer>120||!s.approvalKey)throw new Error('Check the title, type and buffer.');
}
export function priority(tasks:Task[], now=Date.now()) {
 return tasks.filter(t=>!t.completed).sort((a,b)=>{
 const score=(t:Task)=>t.importance*10+(t.deadline===null?0:Math.max(0,100-(t.deadline-now)/3600000));
 return score(b)-score(a)||a.id.localeCompare(b.id);
 })[0];
}
export function timeLabel(ms:number){return new Date(ms).toLocaleTimeString(undefined,{hour:'2-digit',minute:'2-digit'});}
export function shiftDay(date:string,amount:number){const d=new Date(atLocal(date,'12:00'));d.setDate(d.getDate()+amount);return localDate(d);}
