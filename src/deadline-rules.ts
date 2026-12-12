import {atLocal,localDate,shiftDay,timeLabel,validDate,type Task} from './domain.ts';

export type DeadlineOptions={day:string|null;morning:number|null;final:boolean};
export type ReminderPreferences={enabled:boolean;quiet:boolean;quietFrom:string;quietTo:string};
export const reminderDefaults:ReminderPreferences={enabled:false,quiet:true,quietFrom:'22:00',quietTo:'07:00'};
export const minute=60_000;
const hour=60*minute;
const leadTimes=[['day',24*hour],['hour',hour],['final',15*minute]] as const;
const clockPattern=/^(?:[01]\d|2[0-3]):[0-5]\d$/;
export type ReminderKind='day'|'hour'|'final'|'morning'|'snooze';
export type DeadlineReminder={taskId:string;kind:ReminderKind;at:number;deadline:number;title:string;body:string;snooze:boolean};

export function parseDeadline(day:string,time:string,final:boolean):{deadline:number|null;deadlineOptions:DeadlineOptions|null}{
 day=day.trim();time=time.trim();
 if(!day){if(time)throw new Error('Add a date before setting a deadline time.');return {deadline:null,deadlineOptions:null};}
 if(time)return {deadline:atLocal(day,time),deadlineOptions:{day:null,morning:null,final}};
 return {deadline:atLocal(shiftDay(day,1),'00:00')-1,deadlineOptions:{day,morning:atLocal(day,'09:00'),final:false}};
}

export function deadlineOptions(task:Task):DeadlineOptions|null{
 if(task.deadline===null)return null;
 if(task.deadlineOptions)return task.deadlineOptions;
 // The previous task editor stored a date-only deadline at 23:59.
 const date=new Date(task.deadline);
 if(date.getHours()===23&&date.getMinutes()===59){
  const day=localDate(date);
  return {day,morning:atLocal(day,'09:00'),final:false};
 }
 return {day:null,morning:null,final:false};
}

export function deadlineLabel(task:Task){
 if(task.deadline===null)return '';
 const opts=deadlineOptions(task);
 if(opts?.day&&validDate(opts.day))return new Date(atLocal(opts.day,'12:00')).toLocaleDateString();
 return new Date(task.deadline).toLocaleString();
}

export function validQuietHours(from:string,to:string){return clockPattern.test(from)&&clockPattern.test(to)&&from!==to;}
function endOfQuiet(at:number,prefs:ReminderPreferences){
 const {quiet,quietFrom,quietTo}=prefs;
 if(!quiet||!validQuietHours(quietFrom,quietTo))return at;
 const d=new Date(at),time=d.toTimeString().slice(0,5),overnight=quietFrom>quietTo;
 if(!(overnight?(time>=quietFrom||time<quietTo):(time>=quietFrom&&time<quietTo)))return at;
 const endDay=overnight&&time>=quietFrom?shiftDay(localDate(d),1):localDate(d);
 // Date#setHours rolls a nonexistent local clock time past the DST gap.
 const end=new Date(atLocal(endDay,'12:00'));
 const [h,m]=quietTo.split(':').map(Number);
 return end.setHours(h!,m!,0,0);
}

function makeReminder(task:Task,kind:ReminderKind,at:number,prefs:ReminderPreferences):DeadlineReminder{
 const deadline=task.deadline!,dateOnly=Boolean(deadlineOptions(task)?.day);
 return {taskId:task.id,kind,at,deadline,title:task.title+(dateOnly?' is due today':' is due soon'),
  body:dateOnly?'Open Zenith to review this task.':'Due '+new Date(deadline).toLocaleDateString()+' at '+timeLabel(deadline)+'.',
  snooze:at+15*minute<deadline&&endOfQuiet(at+15*minute,prefs)===at+15*minute};
}

export function planDeadlineReminders(task:Task,prefs:ReminderPreferences,now:number,keepDeferred=false):DeadlineReminder[]{
 const due=task.deadline,options=deadlineOptions(task);
 if(!prefs.enabled||task.completed||due===null||due<=now||!options)return [];
 const candidates:ReadonlyArray<readonly [ReminderKind,number]>=options.day
  ?(options.morning===null?[]:[['morning',options.morning]])
  :leadTimes.filter(([kind])=>kind!=='final'||options.final).map(([kind,lead])=>[kind,due-lead] as const);
 const picked=new Map<number,ReminderKind>();
 for(const [kind,at] of candidates) {
  const adjusted=endOfQuiet(at,prefs);
  if((at>now||keepDeferred)&&adjusted>now&&adjusted<due)picked.set(adjusted,kind);
 }
 return Array.from(picked,([at,kind])=>makeReminder(task,kind,at,prefs)).sort((a,b)=>a.at-b.at);
}

export function oneOffDeadlineReminder(task:Task,prefs:ReminderPreferences,now:number,delay=15*minute):DeadlineReminder|null{
 const at=now+delay;
 if(!prefs.enabled||task.completed||task.deadline===null||at>=task.deadline||endOfQuiet(at,prefs)!==at)return null;
 if(planDeadlineReminders(task,prefs,now).some(r=>r.at<=at+5*minute))return null;
 return makeReminder(task,'snooze',at,prefs);
}
