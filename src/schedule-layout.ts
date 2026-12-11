import {atLocal,shiftDay,overlaps,occupied,freeGaps,type Interval,type Session} from './domain.ts';
export type Placement={session:Session;start:number;end:number;top:number;height:number;lane:number;columns:number};
export type Timeline={window:Interval;height:number;events:Placement[];buffers:Interval[];gaps:Interval[];y:(time:number)=>number};
/** One linear time scale for events, rails, buffers and current time. No theme-dependent geometry. */
export function timelineLayout(date:string,availability:Interval,sessions:Session[],pixelsPerMinute=1.25):Timeline{
 if(!Number.isFinite(pixelsPerMinute)||pixelsPerMinute<=0)throw new Error('Timeline scale must be positive.');
 const day={start:atLocal(date,'00:00'),end:atLocal(shiftDay(date,1),'00:00')};
 const visible=sessions.filter(s=>s.status!=='abandoned'&&overlaps(s,day)).sort((a,b)=>a.start-b.start||a.id.localeCompare(b.id));
 const protectedSessions=sessions.filter(s=>s.status!=='abandoned'&&s.status!=='paused'&&overlaps(occupied(s),day));
 const window={start:Math.max(day.start,Math.min(availability.start,...visible.map(s=>s.start-s.buffer*60000))),end:Math.min(day.end,Math.max(availability.end,...visible.map(s=>s.end+s.buffer*60000)))};
 const y=(time:number)=>(Math.min(window.end,Math.max(window.start,time))-window.start)/60000*pixelsPerMinute;
 const events:Placement[]=visible.filter(s=>!s.allDay).map(session=>{const start=Math.max(window.start,session.start),end=Math.min(window.end,session.end);return {session,start,end,top:y(start),height:y(end)-y(start),lane:0,columns:1};});
 // Connected overlap groups share columns so pre-existing or paused plans remain readable.
 let group:Placement[]=[],until=-Infinity;
 const finish=()=>{const ends:number[]=[];for(const event of group){let lane=ends.findIndex(end=>end<=event.start);if(lane<0)lane=ends.length;ends[lane]=event.end;event.lane=lane;}for(const event of group)event.columns=ends.length;group=[];};
 for(const event of events){if(group.length&&event.start>=until)finish();group.push(event);until=group.length===1?event.end:Math.max(until,event.end);}finish();
 const proposed=protectedSessions.filter(s=>s.buffer>0).flatMap(s=>{
  const padded=occupied(s);
  return [{start:Math.max(window.start,padded.start),end:Math.min(window.end,s.start)},{start:Math.max(window.start,s.end),end:Math.min(window.end,padded.end)}];
 }).filter(i=>i.end>i.start);
 // Buffer stripes never cover real events. Merge duplicate padding shared by adjacent plans.
 const merged:Interval[]=[];for(const i of proposed.sort((a,b)=>a.start-b.start)){const previous=merged[merged.length-1];if(previous&&i.start<=previous.end)previous.end=Math.max(previous.end,i.end);else merged.push({...i});}
 const buffers:Interval[]=[];for(const buffer of merged){let pieces=[buffer];for(const event of events){pieces=pieces.flatMap(p=>!overlaps(p,event)?[p]:[{start:p.start,end:Math.min(p.end,event.start)},{start:Math.max(p.start,event.end),end:p.end}].filter(i=>i.end>i.start));}buffers.push(...pieces);}
 return {window,height:y(window.end),events,buffers,gaps:freeGaps(availability,protectedSessions),y};
}
export function mondayOf(date:string){const weekday=new Date(atLocal(date,'12:00')).getDay();return shiftDay(date,-((weekday+6)%7));}
export function dayDescription(gaps:Interval[],confirmed:boolean){
 if(!confirmed)return 'Open spaces in your records · availability unconfirmed.';
 const longest=Math.max(0,...gaps.map(g=>(g.end-g.start)/60000));
 return longest>=60?'Room for something unhurried.':longest>=20?'A full day, with a little room to breathe.':'A closely planned day. Protect a little rest.';
}
