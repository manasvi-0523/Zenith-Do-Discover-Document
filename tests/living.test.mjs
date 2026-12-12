import test from 'node:test';
import assert from 'node:assert/strict';
import {atLocal,localDate,occupied,overlaps,expandRecurrence,validateDependencies} from '../src/domain.ts';
import {dayBounds,homeContext,possibilities,prioritySummary,scheduleWindow,timelineScale,weekDays} from '../src/living.ts';

const date='2026-12-11',now=atLocal(date,'14:00');
const p={from:'07:00',to:'23:00',buffer:5,availabilityConfirmed:true,interests:['Creative'],dismissed:''};
const s=(id,start,end,extra={})=>({id,title:id,start:atLocal(date,start),end:atLocal(date,end),buffer:5,kind:'event',status:'planned',activityId:null,taskId:null,dimension:'Neutral',revision:0,approvalKey:id,...extra});
const task=(id,extra={})=>({id,title:id,deadline:null,importance:2,completed:0,...extra});

test('Home requires a real 45-minute window even when a shorter activity fits',()=>{
 assert.equal(possibilities([],{...p,from:'14:00',to:'14:44'},now).length,0);
 assert.ok(possibilities([],{...p,from:'14:00',to:'14:45'},now).length>0);
 assert.equal(possibilities([],{...p,availabilityConfirmed:false},now).length,0);
 assert.equal(possibilities([],{...p,dismissed:date},now).length,0);
});
test('recommendations include preparation both sides and never overlap protected time',()=>{
 const sessions=[s('class','14:00','15:00'),s('rest','16:30','18:00',{kind:'rest',buffer:15})];
 const options=possibilities(sessions,p,now);
 assert.ok(options.length>0);
 for(const o of options){
  const interval={start:o.start-p.buffer*60000,end:o.start+(o.activity.minutes+p.buffer)*60000};
  assert.ok(interval.start>=o.gap.start&&interval.end<=o.gap.end);
  assert.ok(sessions.every(s=>!overlaps(interval,occupied(s))));
 }
 assert.equal(possibilities([],{...p,buffer:20,from:'14:00',to:'14:45'},now).length,0);
});
test('chosen interests, saved experiences and self-reported low energy affect actual candidates',()=>{
 const options=possibilities([],p,now,['sketch']);assert.equal(options[0].activity.id,'sketch');
 assert.ok(possibilities([],{...p,energy:'low'},now).every(o=>o.activity.effort==='gentle'));
});
test('all nine Home states resolve from recorded context, with no calendar mutations',()=>{
 const input={now,sessions:[],preferences:p};
 const examples=[
  ['morning',{now:atLocal(date,'09:00')}],['opportunity',{}],
  ['busy',{sessions:[s('class','13:30','16:00')]}],
  ['upcoming',{sessions:[s('pottery','15:00','16:00',{kind:'experience'})]}],
  ['completed',{sessions:[s('walk','12:00','13:00',{kind:'experience',status:'completed',completedAt:atLocal(date,'13:20')})]}],
  ['evening',{now:atLocal(date,'21:00')}],['weekend',{now:atLocal('2026-12-12','10:00')}],
  ['no-feasible',{preferences:{...p,availabilityConfirmed:false}}],['offline',{offline:true}],
 ];
 for(const [expected,patch]of examples){const value={...input,...patch},before=JSON.stringify(value);assert.equal(homeContext(value).state,expected);assert.equal(JSON.stringify(value),before);}
});
test('documented completions stop prompting; confirmed upcoming experiences outrank new suggestions',()=>{
 const completed=s('done','12:00','13:00',{kind:'experience',status:'completed',completedAt:atLocal(date,'13:20')});
 assert.equal(homeContext({now,sessions:[completed],preferences:p,documentedSessionIds:['done']}).state,'opportunity');
 assert.equal(homeContext({now,sessions:[s('next','14:30','15:30',{kind:'experience'})],preferences:{...p,dismissed:date}}).state,'upcoming');
});
test('priority supports none, one, multiple, overdue and completed without showing a task list',()=>{
 assert.equal(prioritySummary([],now).task,undefined);
 const a=task('overdue',{deadline:now-60000}),b=task('due',{deadline:now+3600000});
 assert.equal(prioritySummary([a],now).task.id,'overdue');
 const multiple=prioritySummary([a,b],now);assert.equal(multiple.urgentCount,2);assert.equal(multiple.overdue,true);
 assert.equal(prioritySummary([{...a,completed:1}],now).task,undefined);
 assert.equal(prioritySummary([task('low',{importance:1})],now).task,undefined);
});
test('timeline preserves equal time distances and actual elapsed durations',()=>{
 const window=dayBounds(date),scale=timelineScale(window,1.8),a=atLocal(date,'09:00'),b=atLocal(date,'10:00'),c=atLocal(date,'12:00');
 assert.equal(scale.y(b)-scale.y(a),108);assert.equal(scale.y(c)-scale.y(b),216);
 assert.equal(scale.y(window.start-60000),0);assert.equal(scale.y(window.end+60000),scale.height);
 assert.throws(()=>timelineScale(window,0));
});
test('calendar includes early commitments, late deadlines, and a stable Monday-first week',()=>{
 const window=scheduleWindow(date,p,[s('early','03:00','04:00')],[task('deadline',{deadline:atLocal(date,'23:59')})]);
 assert.equal(window.start,atLocal(date,'02:55'));assert.equal(window.end,atLocal(date,'23:59'));
 const days=weekDays(date);assert.equal(days[0],'2026-12-07');assert.equal(days[6],'2026-12-13');assert.deepEqual(weekDays('2026-12-09'),days);
 assert.ok(possibilities([],p,now,[],undefined,'2026-12-12').every(o=>localDate(new Date(o.start))==='2026-12-12'));
});
test('recurrence follows local clock through DST and rejects nonexistent local occurrences',()=>{
 const old=process.env.TZ??Intl.DateTimeFormat().resolvedOptions().timeZone;process.env.TZ='America/New_York';
 try{
  const base={...s('series','09:00','10:00'),start:atLocal('2026-03-07','09:00'),end:atLocal('2026-03-07','10:00')};
  const series=expandRecurrence(base,'daily',3);
  assert.ok(series.every(s=>new Date(s.start).getHours()===9));assert.equal(series[1].start-series[0].start,23*3600000);
  assert.throws(()=>expandRecurrence({...base,start:atLocal('2026-03-07','02:30'),end:atLocal('2026-03-07','03:30')},'daily',3));
 }finally{if(old)process.env.TZ=old;else delete process.env.TZ;}
});
test('dependencies reject cycles and prevent premature overall task completion',()=>{
 const a=task('a'),b=task('b',{dependencyIds:['a']});
 assert.throws(()=>validateDependencies({...a,dependencyIds:['b']},[a,b]),/cycle/);
 assert.throws(()=>validateDependencies({...b,completed:1},[a,b]),/prerequisite/);
 assert.doesNotThrow(()=>validateDependencies({...b,completed:1},[{...a,completed:1},b]));
});
