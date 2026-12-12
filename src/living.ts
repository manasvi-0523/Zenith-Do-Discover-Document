import {activities,rankActivities,type Activity} from './catalog.ts';
import {atLocal,dayWindow,freeGaps,localDate,overlaps,priority,shiftDay,type Interval,type Session,type Task} from './domain.ts';

export const minimumHomeWindowMinutes=45;
export type DayState='morning'|'opportunity'|'busy'|'upcoming'|'completed'|'evening'|'weekend'|'no-feasible'|'offline';
export type LivingPreferences={from:string;to:string;buffer:number;availabilityConfirmed:boolean;interests:string[];dismissed:string;energy?:'low'|'steady'|'open'};
export type Possibility={activity:Activity;gap:Interval;start:number;totalMinutes:number;reason:string};
export function dayBounds(date:string):Interval{return {start:atLocal(date,'00:00'),end:atLocal(shiftDay(date,1),'00:00')};}
export function sessionsOnDay(sessions:Session[],date:string){const bounds=dayBounds(date);return sessions.filter(s=>overlaps(s,bounds)).sort((a,b)=>a.start-b.start||a.id.localeCompare(b.id));}
export function weekDays(date:string){const day=new Date(atLocal(date,'12:00')).getDay(),monday=shiftDay(date,-((day+6)%7));return Array.from({length:7},(_,i)=>shiftDay(monday,i));}

export function possibilities(sessions:Session[],p:LivingPreferences,now:number,saved:string[]=[],onlyGap?:Interval,date=localDate(new Date(now))):Possibility[]{
 if(!p.availabilityConfirmed||p.dismissed===date)return [];
 let available:Interval;try{available=dayWindow(date,p.from,p.to);}catch{return [];}
 const gaps=freeGaps(available,sessions,now),options:Possibility[]=[];
 for(const gap of gaps){
  if((gap.end-gap.start)/60000<minimumHomeWindowMinutes)continue;
  if(onlyGap&&(gap.start<onlyGap.start||gap.end>onlyGap.end))continue;
  // Round forward, so a review never proposes an activity beginning in the past.
  const start=Math.ceil((Math.max(gap.start,now+60000)+p.buffer*60000)/300000)*300000;
  for(const activity of rankActivities({interests:p.interests,gentle:p.energy==='low'},gap,p.buffer)){
   if(start+activity.minutes*60000+p.buffer*60000>gap.end)continue;
   options.push({activity,gap,start,totalMinutes:activity.minutes+2*p.buffer,reason:(saved.includes(activity.id)?'From your bucket list. ':p.interests.includes(activity.dimension)?'A little '+activity.dimension.toLowerCase()+' time, as you chose. ':'Something different to try. ')+activity.minutes+' minutes plus '+(2*p.buffer)+' minutes for travel and preparation fit your confirmed window.'});
  }
 }
 return options.sort((a,b)=>a.gap.start-b.gap.start||Number(saved.includes(b.activity.id))-Number(saved.includes(a.activity.id))||Number(p.interests.includes(b.activity.dimension))-Number(p.interests.includes(a.activity.dimension))||a.activity.id.localeCompare(b.activity.id));
}

export function prioritySummary(tasks:Task[],now:number){
 const end=dayBounds(localDate(new Date(now))).end;
 const relevant=tasks.filter(t=>!t.completed&&(t.importance>=2||(t.deadline!==null&&t.deadline<end)));
 const task=priority(relevant,now),urgent=relevant.filter(t=>t.deadline!==null&&t.deadline<end);
 return {task,urgentCount:urgent.length,overdue:task?.deadline!==null&&task?.deadline!==undefined&&task.deadline<now};
}

export function homeContext(input:{now:number;sessions:Session[];preferences:LivingPreferences;saved?:string[];documentedSessionIds?:string[];offline?:boolean}){
 const {now,sessions,preferences:p}=input,date=localDate(new Date(now)),hour=new Date(now).getHours(),day=new Date(now).getDay();
 const today=sessionsOnDay(sessions,date).filter(s=>s.status!=='abandoned'&&s.status!=='paused');
 const upcoming=today.find(s=>s.kind==='experience'&&s.status!=='completed'&&s.end>now&&s.start-now<=90*60000);
 const completed=today.filter(s=>s.kind==='experience'&&s.status==='completed'&&s.completedAt&&s.completedAt<=now&&now-s.completedAt<=6*3600000&&!input.documentedSessionIds?.includes(s.id)).sort((a,b)=>(b.completedAt??0)-(a.completedAt??0))[0];
 const options=possibilities(sessions,p,now,input.saved),active=today.find(s=>s.status!=='completed'&&s.start<=now&&s.end>now);
 let state:DayState;
 if(input.offline)state='offline';
 else if(upcoming)state='upcoming';
 else if(completed)state='completed';
 else if(hour>=20)state='evening';
 else if(active||(!options.length&&today.some(s=>s.end>now)))state='busy';
 else if(!options.length)state='no-feasible';
 else if(day===0||day===6)state='weekend';
 else if(hour<12)state='morning';
 else state='opportunity';
 return {state,upcoming,completed,active,options,today};
}

export const dayCopy:Record<DayState,{eyebrow:string;heading:string;quote:string}>={
 morning:{eyebrow:'A FRESH PAGE',heading:'Let the day unfold.',quote:'A little intention. A little room for surprise.'},
 opportunity:{eyebrow:'A LITTLE POSSIBILITY',heading:'There’s room for a detour.',quote:'Some of the best parts of a day are unplanned.'},
 busy:{eyebrow:'ONE THING AT A TIME',heading:'Your day has a rhythm.',quote:'You don’t have to fill every little space.'},
 upcoming:{eyebrow:'SOMETHING TO LOOK FORWARD TO',heading:'A moment is getting closer.',quote:'Give yourself time to arrive, not just get there.'},
 completed:{eyebrow:'ONE FOR YOUR STORY',heading:'That was a little living.',quote:'Keep a detail before the day carries it away.'},
 evening:{eyebrow:'LET THE DAY SETTLE',heading:'What stayed with you?',quote:'Even an ordinary day leaves something behind.'},
 weekend:{eyebrow:'TAKE THE SCENIC ROUTE',heading:'A little more possibility.',quote:'Leave a small corner of the weekend for curiosity.'},
 'no-feasible':{eyebrow:'SPACE TO BE',heading:'The space is yours.',quote:'A quiet day belongs in your story, too.'},
 offline:{eyebrow:'HERE, EVEN OFFLINE',heading:'Your day is still here.',quote:'Some moments need a little less connection.'},
};

export function timelineScale(window:Interval,pixelsPerMinute=1.8){
 if(!Number.isFinite(pixelsPerMinute)||pixelsPerMinute<=0||window.end<=window.start)throw new Error('Choose a valid timeline scale.');
 return {height:(window.end-window.start)/60000*pixelsPerMinute,y:(time:number)=>(Math.max(window.start,Math.min(window.end,time))-window.start)/60000*pixelsPerMinute};
}
export function scheduleWindow(date:string,p:Pick<LivingPreferences,'from'|'to'>,sessions:Session[],tasks:Task[]=[]):Interval{
 const bounds=dayBounds(date);let window:Interval;try{window=dayWindow(date,p.from,p.to);}catch{window=dayWindow(date);}
 const times=sessionsOnDay(sessions,date).filter(s=>!s.allDay&&s.status!=='abandoned'&&s.status!=='paused').flatMap(s=>[s.start-s.buffer*60000,s.end+s.buffer*60000]);
 times.push(...tasks.filter(t=>!t.completed&&t.deadline!==null&&t.deadline>=bounds.start&&t.deadline<bounds.end).map(t=>t.deadline!));
 const start=Math.max(bounds.start,Math.min(window.start,...times)),end=Math.min(bounds.end,Math.max(window.end,...times));
 return {start,end};
}
export function activityForSession(session:Session){return activities.find(a=>a.id===session.activityId);}
