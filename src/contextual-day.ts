import type {Session} from './domain.ts';
export type DayMood='morning'|'opportunity'|'busy'|'upcoming'|'completed'|'evening'|'weekend'|'quiet'|'offline';
export function contextualDay(input:{now:number;sessions:Session[];hasOpportunity:boolean;availabilityConfirmed:boolean;offline?:boolean}):DayMood{
 const {now,sessions,hasOpportunity,availabilityConfirmed,offline}=input;
 if(offline)return 'offline';
 const current=new Date(now),hour=current.getHours();
 if(sessions.some(s=>s.kind==='experience'&&s.status==='planned'&&s.start>=now&&s.start-now<=60*60000))return 'upcoming';
 if(sessions.some(s=>s.kind==='experience'&&s.status==='completed'&&(s.completedAt??s.end)<=now&&now-(s.completedAt??s.end)<=90*60000))return 'completed';
 if(sessions.some(s=>(s.status==='planned'||s.status==='started')&&s.start<=now&&s.end>now))return 'busy';
 if(hour>=19)return 'evening';
 if(hour<11)return 'morning';
 if((current.getDay()===0||current.getDay()===6)&&hasOpportunity)return 'weekend';
 if(hasOpportunity)return 'opportunity';
 return availabilityConfirmed?'quiet':'busy';
}
export const dayCopy:Record<DayMood,{quote:string;icon:'sunny-outline'|'partly-sunny-outline'|'moon-outline'|'sparkles-outline'|'cloud-outline'|'checkmark-circle-outline'|'compass-outline'|'cloud-offline-outline';caption:string}> = {
 morning:{quote:'Begin with something that matters.',icon:'sunny-outline',caption:'Morning intention'},
 opportunity:{quote:'A little space can change the shape of a day.',icon:'partly-sunny-outline',caption:'Room to explore'},
 busy:{quote:'A full day deserves a little breathing room.',icon:'cloud-outline',caption:'At your own pace'},
 upcoming:{quote:'Something to look forward to.',icon:'sparkles-outline',caption:'Coming up'},
 completed:{quote:'Keep what you want to remember.',icon:'checkmark-circle-outline',caption:'A moment worth keeping'},
 evening:{quote:'What is worth carrying into tomorrow?',icon:'moon-outline',caption:'Evening reflection'},
 weekend:{quote:'Follow a little curiosity today.',icon:'compass-outline',caption:'Weekend exploration'},
 quiet:{quote:'Not every space needs to be filled.',icon:'cloud-outline',caption:'Room for choice'},
 offline:{quote:'Your day is still yours.',icon:'cloud-offline-outline',caption:'Photo unavailable'}
};
