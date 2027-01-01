import test from 'node:test';
import assert from 'node:assert/strict';
import {adapter,sample} from './repository.test.mjs';
import {atLocal,dayWindow,freeGaps} from '../src/domain.ts';
import {weeklyOccurrences} from '../src/commitment-series.ts';
import {migrate,putSession,putWeeklyCommitments,listSessions,changeStatus,saveMemory,updateSettings,readPreference} from '../src/repository.ts';
import {listPhotos} from '../src/archive-repository.ts';
import {timelineLayout} from '../src/schedule-layout.ts';
import {participationMetrics} from '../src/participation.ts';

const date='2026-12-11';
const t=(clock)=>atLocal(date,clock);
test('weekly review is atomic, retry-safe and uses local wall time across clock changes',async()=>{
 const {db,native}=adapter();
 try{
  await migrate(db);
  const parent=sample('weekly',atLocal('2027-03-07','09:00'),atLocal('2027-03-07','10:00'));
  const weekly=weeklyOccurrences(parent,3);
  assert.deepEqual(weekly.map(s=>new Date(s.start).getHours()),[9,9,9]);
  await putSession(db,sample('occupied',weekly[2].start,weekly[2].end));
  await assert.rejects(putWeeklyCommitments(db,weekly,[]),/Conflicts/);
  assert.equal((await listSessions(db)).length,1);
  await changeStatus(db,(await listSessions(db))[0],'abandoned');
  await putWeeklyCommitments(db,weekly,[]);
  await putWeeklyCommitments(db,weekly,[]);
  assert.equal((await listSessions(db)).filter(s=>s.seriesId==='weekly').length,3);
 }finally{native.close();}
});
test('all-day protection and independent subtasks and dependencies persist',async()=>{
 const {db,native}=adapter();
 try{
  await migrate(db);
  const parent=sample('parent',t('08:00'),t('09:00'),{buffer:0});
  const child=sample('child',t('09:00'),t('10:00'),{buffer:0,dependsOn:'parent',subtask:'Keep one note'});
  await putSession(db,parent);await putSession(db,child);
  let [p,c]=await listSessions(db);
  await assert.rejects(changeStatus(db,c,'completed'),/prerequisite/);
  await assert.rejects(changeStatus(db,p,'abandoned'),/depend/);
  await putSession(db,{...c,subtaskDone:1},c.revision);
  await changeStatus(db,p,'completed');[,c]=await listSessions(db);
  await changeStatus(db,c,'completed');
  assert.equal((await listSessions(db))[1].subtaskDone,1);
  const allDay=sample('all-day',t('00:00'),atLocal('2026-12-12','00:00'),{kind:'rest',allDay:1,buffer:0});
  assert.equal(freeGaps(dayWindow(date),[allDay]).length,0);
  assert.equal(timelineLayout(date,dayWindow(date),[allDay]).events.length,0);
 }finally{native.close();}
});
test('growth counts recorded experience dates and reflection kinds without including tasks or invented history',()=>{
 const sessions=[
  sample('experience-a',1,2,{kind:'experience',status:'completed',completedAt:t('10:00'),dimension:'Creative'}),
  sample('experience-b',1,2,{kind:'experience',status:'completed',completedAt:t('11:00'),dimension:'Creative'}),
  sample('work',1,2,{kind:'session',status:'completed',completedAt:t('12:00'),dimension:'Professional'}),
  sample('legacy',1,2,{kind:'experience',status:'completed'}),
 ];
 const metrics=participationMetrics(sessions,[{occurred_on:date,body:'Observed a new detail',kind:'reflection'},{occurred_on:date,body:'Shopping notes',kind:'writing'}],t('20:00'),7);
 assert.equal(metrics.participation.length,2);assert.equal(metrics.reflections.length,1);
 assert.deepEqual(metrics.days,[[date,2]]);assert.deepEqual(metrics.domains,[['Creative',2]]);
});
test('mixed media and preference updates keep their local records and preserve unrelated settings',async()=>{
 const {db,native}=adapter();
 try{
  await migrate(db);
  const audio={id:'voice',uri:'file:///sample/voice.m4a',width:1,height:1,mime:'audio/mp4',position:0};
  const video={id:'movie',uri:'file:///sample/movie.mp4',width:640,height:360,mime:'video/mp4',position:1};
  const id=await saveMemory(db,{kind:'memory',date,body:'',photos:[audio,video]});
  await saveMemory(db,{id,kind:'memory',date,body:'',photos:[video,audio]});
  assert.deepEqual((await listPhotos(db)).map(x=>x.mime),['video/mp4','audio/mp4']);
  await updateSettings(db,{auraConsent:true});await updateSettings(db,{dismissed:date});
  assert.deepEqual(await readPreference(db,'settings',{}),{auraConsent:true,dismissed:date});
 }finally{native.close();}
});

test('the calendar reserves a next-day commute buffer whose event has not started in the selected day',()=>{
 const crossing=sample('next',atLocal('2026-12-12','00:10'),atLocal('2026-12-12','00:30'),{buffer:30});
 const window={start:t('23:00'),end:atLocal('2026-12-12','00:00')};
 const layout=timelineLayout(date,window,[crossing]);
 assert.equal(layout.events.length,0);
 assert.deepEqual(layout.gaps,[{start:t('23:00'),end:t('23:40')}]);
 assert.deepEqual(layout.buffers,[{start:t('23:40'),end:window.end}]);
});
