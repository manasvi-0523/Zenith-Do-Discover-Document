import test from 'node:test';
import assert from 'node:assert/strict';
import {adapter,sample} from './repository.test.mjs';
import {migrate,putTask,putSession} from '../src/repository.ts';
import {startPilot,stopPilot,deletePilot,saveEstimate,proposeMobile,decideMobile,exportPilot,readPilotConsent} from '../src/aura-pilot.ts';
import {clearOrdinaryRecords,readLocalExport} from '../src/local-export.ts';
const now=Date.parse('2027-01-02T09:00:00Z');
test('mobile pilot uses real task effort and frozen scorer, logs decisions once, excludes private text',async()=>{
 const {db,native}=adapter();try{
 await migrate(db);
 await putTask(db,{id:'private-task-1',title:'Synthetic private title',importance:3,deadline:null,completed:0});
 await putTask(db,{id:'private-task-2',title:'Too tiring',importance:3,deadline:now,completed:0});
 await assert.rejects(proposeMobile(db,30,1,now),/not active/);
 await startPilot(db,now);
 assert.equal(await proposeMobile(db,30,1,now),null);
 await saveEstimate(db,{task_id:'private-task-1',minutes:10,energy:0},now);
 await saveEstimate(db,{task_id:'private-task-2',minutes:15,energy:2},now);
 const p=await proposeMobile(db,30,1,now);
 assert.equal(p.suggestion.taskId,'private-task-1');
 assert.equal(p.suggestion.score,15);
 await decideMobile(db,p,'accept','none',now);
 await decideMobile(db,p,'accept','none',now);
 await assert.rejects(decideMobile(db,p,'skip','none',now),/already/);
 const p2=await proposeMobile(db,30,1,now);
 await decideMobile(db,p2,'skip','wrong_task',now);
 const text=await exportPilot(db),events=JSON.parse(text).events;
 assert.equal(events.length,2);assert.equal(events[0].decision,'accept');assert.equal(events[1].skipReason,'wrong_task');
 assert.ok(!text.includes('private-task'));assert.ok(!text.includes('Synthetic private title'));
 assert.ok(!(await readLocalExport(db)).includes('aura-pilot-v1'));
 await stopPilot(db);await assert.rejects(proposeMobile(db,30,1,now),/not active/);
 await deletePilot(db);assert.equal(JSON.parse(await exportPilot(db)).events.length,0);assert.equal(await readPilotConsent(db),null);
 }finally{native.close();}
});
test('mobile acceptance rechecks protected commitments and expiration; pilot data stays account scoped',async()=>{
 const a=adapter(),b=adapter();try{
 await migrate(a.db);await migrate(b.db);await startPilot(a.db,now);
 await putTask(a.db,{id:'one',title:'One',importance:2,deadline:null,completed:0});
 await saveEstimate(a.db,{task_id:'one',minutes:15,energy:1},now);
 const p=await proposeMobile(a.db,30,1,now);
 await putSession(a.db,sample('meeting',now+5*60000,now+20*60000,{buffer:0}));
 await assert.rejects(decideMobile(a.db,p,'accept','none',now),/no longer current/);
 await decideMobile(a.db,p,'skip','not_now',now);
 assert.equal(await proposeMobile(a.db,30,1,now),null);
 assert.equal(JSON.parse(await exportPilot(b.db)).events.length,0);
 assert.equal(await readPilotConsent(b.db),null);
 await assert.rejects(proposeMobile(a.db,30,1,now+7*86400000),/not active/);
 await clearOrdinaryRecords(a.db);assert.equal(await readPilotConsent(a.db),null);assert.equal(JSON.parse(await exportPilot(a.db)).events.length,0);
 }finally{a.native.close();b.native.close();}
});
