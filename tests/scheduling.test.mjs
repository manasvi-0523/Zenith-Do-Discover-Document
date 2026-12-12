import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {atLocal,expandRecurrence,freeGaps,shiftDay} from '../src/domain.ts';
import {migrate,listSessions,putSession,putSessionSeries,changeStatus,listTasks,putTask} from '../src/repository.ts';
function fixture(){const native=new DatabaseSync(':memory:');const db={execAsync:async sql=>native.exec(sql),runAsync:async(sql,...args)=>native.prepare(sql).run(...args),getFirstAsync:async(sql,...args)=>native.prepare(sql).get(...args)??null,getAllAsync:async(sql,...args)=>native.prepare(sql).all(...args),withExclusiveTransactionAsync:async fn=>{native.exec('BEGIN IMMEDIATE');try{await fn(db);native.exec('COMMIT');}catch(e){native.exec('ROLLBACK');throw e;}}};return {db,native};}
const date='2026-12-11',sample=(id,day=date)=>({id,title:id,start:atLocal(day,'09:00'),end:atLocal(day,'10:00'),kind:'session',status:'planned',activityId:null,taskId:null,buffer:5,dimension:'Intellectual',revision:0,approvalKey:id});

test('recurring approval is atomic when a later occurrence conflicts',async()=>{
 const {db,native}=fixture();try{await migrate(db);await putSession(db,sample('protected',shiftDay(date,2)));
  await assert.rejects(putSessionSeries(db,expandRecurrence(sample('repeat'),'daily',3)),/Conflicts/);
  assert.deepEqual((await listSessions(db)).map(s=>s.id),['protected']);
 }finally{native.close();}
});
test('recurring approval is idempotent; rescheduling and cancelling change only one occurrence',async()=>{
 const {db,native}=fixture();try{await migrate(db);const series=expandRecurrence(sample('repeat'),'weekly',3);await putSessionSeries(db,series);await putSessionSeries(db,series);
  let sessions=await listSessions(db);assert.equal(sessions.length,3);const second=sessions[1],originalThird=sessions[2];
  await putSession(db,{...second,start:second.start+3600000,end:second.end+3600000},second.revision);
  const first=(await listSessions(db))[0];await changeStatus(db,first,'abandoned');sessions=await listSessions(db);
  assert.equal(sessions[1].start,second.start+3600000);assert.deepEqual(sessions[2],originalThird);assert.equal(sessions[0].status,'abandoned');
  assert.ok(sessions.every(s=>s.recurrence.count===3));
 }finally{native.close();}
});
test('all-day occupancy and subtasks persist without implicitly completing a task',async()=>{
 const {db,native}=fixture();try{await migrate(db);await putTask(db,{id:'task',title:'Project',importance:2,deadline:null,completed:0});
  await putSession(db,{...sample('all-day'),start:atLocal(date,'00:00'),end:atLocal(shiftDay(date,1),'00:00'),allDay:true,buffer:0,taskId:'task',subtasks:[{id:'step',title:'Read',completed:false}]});
  let session=(await listSessions(db))[0];assert.equal(session.allDay,true);assert.equal(freeGaps({start:session.start,end:session.end},[session]).length,0);
  await putSession(db,{...session,subtasks:[{...session.subtasks[0],completed:true}]},session.revision);session=(await listSessions(db))[0];
  await changeStatus(db,session,'completed');await migrate(db);session=(await listSessions(db))[0];assert.equal(session.subtasks[0].completed,true);assert.equal((await listTasks(db))[0].completed,0);
 }finally{native.close();}
});
test('dependency enforcement survives persistence and guards starting and completing sessions',async()=>{
 const {db,native}=fixture();try{await migrate(db);const a={id:'a',title:'Prepare',importance:2,deadline:null,completed:0},b={id:'b',title:'Build',importance:2,deadline:null,completed:0,dependencyIds:['a']};
  await putTask(db,a);await putTask(db,b);await putSession(db,{...sample('work'),taskId:'b'});let session=(await listSessions(db))[0];
  await assert.rejects(changeStatus(db,session,'started'),/prerequisites/);await assert.rejects(putTask(db,{...b,completed:1}),/prerequisite/);
  await putTask(db,{...a,completed:1});await changeStatus(db,session,'started');session=(await listSessions(db))[0];await changeStatus(db,session,'completed');
  assert.equal((await listTasks(db)).find(t=>t.id==='b').completed,0);assert.deepEqual((await listTasks(db)).find(t=>t.id==='b').dependencyIds,['a']);
 }finally{native.close();}
});
