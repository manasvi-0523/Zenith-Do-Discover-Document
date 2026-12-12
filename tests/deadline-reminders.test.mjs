import test from 'node:test';
import assert from 'node:assert/strict';
import {adapter} from './repository.test.mjs';
import {migrate,putTask,listTasks} from '../src/repository.ts';
import {atLocal} from '../src/domain.ts';
import {deadlineLabel,minute,parseDeadline,planDeadlineReminders,oneOffDeadlineReminder,reminderDefaults,validQuietHours} from '../src/deadline-rules.ts';

const prefs={...reminderDefaults,enabled:true,quiet:false};
const quiet={...prefs,quiet:true,quietFrom:'22:00',quietTo:'07:00'};
const d1='2026-12-14',d2='2026-12-15';
const a=(d,t)=>atLocal(d,t);
const task=(day=d2,time='17:00',final=false)=>({id:'report',title:'Submit report',importance:2,completed:0,...parseDeadline(day,time,final)});
const schedule=(t,p=prefs,now=a(d1,'00:00'))=>planDeadlineReminders(t,p,now).map(r=>[r.kind,r.at]);

test('a timed task schedules 24h and 1h; 15m is opt-in',()=>{
 assert.deepEqual(schedule(task()),[['day',a(d1,'17:00')],['hour',a(d2,'16:00')]]);
 assert.deepEqual(schedule(task(d2,'17:00',true)).at(-1),['final',a(d2,'16:45')]);
});

test('calendar-only deadlines get one local 9 AM reminder and display no invented time',()=>{
 const report=task(d2,'',true);
 assert.deepEqual(schedule(report),[['morning',a(d2,'09:00')]]);
 assert.equal(deadlineLabel(report),new Date(a(d2,'12:00')).toLocaleDateString());
 assert.deepEqual(schedule(task('','')),[]);
 assert.throws(()=>parseDeadline('','10:00',false),/date/);
 assert.throws(()=>parseDeadline('2026-02-30','10:00',false),/real date/);
 assert.deepEqual(schedule({...report,deadline:a(d2,'23:59'),deadlineOptions:null}),[['morning',a(d2,'09:00')]]);
 assert.equal(schedule(task(d2,'23:59')).length,2);
});

test('missed alerts do not backfill and preferences, completion and due changes update the plan',()=>{
 assert.deepEqual(schedule(task(),prefs,a(d2,'16:01')),[]);
 assert.deepEqual(schedule(task(d2,'17:00',true),prefs,a(d2,'16:01')),[['final',a(d2,'16:45')]]);
 assert.deepEqual(schedule(task(),{...prefs,enabled:false}),[]);
 assert.deepEqual(schedule({...task(),completed:1}),[]);
 assert.deepEqual(schedule(task(d2,'18:00')),[['day',a(d1,'18:00')],['hour',a(d2,'17:00')]]);
});

test('quiet hours defer before the deadline, deduplicate, and skip when it is too late',()=>{
 assert.equal(validQuietHours('22:00','07:00'),true);
 assert.equal(validQuietHours('22:00','22:00'),false);
 assert.equal(validQuietHours('25:00','07:00'),false);
 const report=task(d2,'07:10',true);
 assert.deepEqual(schedule(report,quiet),[['day',a(d1,'07:10')],['final',a(d2,'07:00')]]);
 assert.deepEqual(schedule(task(d2,'06:30'),quiet),[['day',a(d1,'07:00')]]);
 assert.deepEqual(schedule(report,quiet,a(d2,'06:56')),[]);
 assert.deepEqual(planDeadlineReminders(report,quiet,a(d2,'06:56'),true).map(r=>r.at),[a(d2,'07:00')]);
 assert.deepEqual(schedule(task(d2,'14:10',true),{...quiet,quietFrom:'12:00',quietTo:'14:00'}),[['day',a(d1,'14:10')],['final',a(d2,'14:00')]]);
});

test('a snooze or quick reminder never moves the deadline or overlaps the next alert',()=>{
 const report=task(),now=a(d2,'16:10');
 const r=oneOffDeadlineReminder(report,prefs,now);
 assert.equal(r.kind,'snooze');
 assert.equal(r.at,now+15*minute);
 assert.equal(r.deadline,report.deadline);
 assert.equal(oneOffDeadlineReminder(report,prefs,a(d2,'16:45')),null);
 assert.equal(oneOffDeadlineReminder(task(d2,'17:00',true),prefs,a(d2,'16:29')),null);
 assert.equal(oneOffDeadlineReminder(task(d2,'23:00'),quiet,a(d2,'21:56'),5*minute),null);
 assert.equal(oneOffDeadlineReminder(report,prefs,a(d2,'16:51'),5*minute).at,a(d2,'16:56'));
});

test('the migration preserves old rows, while new deadline data survives edit and completion',async()=>{
 const {db,native}=adapter();
 try{
  await migrate(db);
  native.exec('ALTER TABLE tasks DROP COLUMN deadlineOptions');
  await db.runAsync('INSERT INTO tasks(id,title,deadline,importance,completed,dependencies) VALUES (?,?,?,?,?,?)','old','Legacy task',a(d2,'23:59'),2,0,'[]');
  await migrate(db);
  await putTask(db,task(d2,'17:00',true));
  let rows=await listTasks(db);
  assert.equal(rows.length,2);
  assert.deepEqual(schedule(rows.find(t=>t.id==='old')),[['morning',a(d2,'09:00')]]);
  const added=rows.find(t=>t.id==='report');
  assert.equal(added.deadlineOptions.final,true);
  await putTask(db,{...added,completed:1});
  rows=await listTasks(db);
  const complete=rows.find(t=>t.id==='report');
  assert.equal(complete.deadlineOptions.final,true);
  assert.deepEqual(schedule(complete),[]);
 }finally{native.close();}
});
