import test from 'node:test';import assert from 'node:assert/strict';import {DatabaseSync} from 'node:sqlite';
import {migrate,putSession,listSessions,changeStatus,saveMemory,listMemories} from '../src/repository.ts';
import {putJourney,listJourneys,listJourneyMemories,listJourneySessions,deleteJourney,putMilestone,listMilestones,putAspiration,listAspirations,setJourneyCover} from '../src/journey-repository.ts';
import {journeyChapters} from '../src/journeys.ts';import {captureDraftKey,filterArchive} from '../src/archive.ts';
function adapter(path=':memory:'){const native=new DatabaseSync(path);const db={execAsync:async sql=>native.exec(sql),runAsync:async(sql,...p)=>{const result=native.prepare(sql).run(...p);return {...result,lastInsertRowId:Number(result.lastInsertRowid)};},getFirstAsync:async(sql,...p)=>native.prepare(sql).get(...p)??null,getAllAsync:async(sql,...p)=>native.prepare(sql).all(...p),withExclusiveTransactionAsync:async fn=>{native.exec('BEGIN IMMEDIATE');try{await fn(db);native.exec('COMMIT');}catch(e){native.exec('ROLLBACK');throw e;}}};return {db,native};}


const journey={id:'creative',title:'Learning to make things',intention:'Try things without needing to be good at them.',dimension:'Creative'};
const plan={id:'sketch-session',title:'Try a sketch',start:2000000,end:4000000,kind:'experience',status:'planned',activityId:'sketch',taskId:null,buffer:5,dimension:'Creative',revision:0,approvalKey:'sketch-session'};
const memory={body:'Kept the imperfect drawing.',date:'2026-12-10',kind:'experience',sessionId:plan.id,captureKey:'once'};
test('discovery → approved Journey plan → completion → one memory shared with Journal and Journey',async()=>{
 const {db,native}=adapter();await migrate(db);await putJourney(db,journey);
 await putAspiration(db,{id:'idea',journeyId:journey.id,title:'Try a sketch'});
 await putSession(db,plan,undefined,[journey.id],'idea');assert.equal((await listJourneySessions(db)).length,1);assert.equal((await listAspirations(db))[0].planned_session_id,plan.id);
 await changeStatus(db,(await listSessions(db))[0],'completed');
 const id=await saveMemory(db,memory);assert.equal(await saveMemory(db,memory),id);
 assert.deepEqual((await listJourneyMemories(db)).map(l=>l.memory_id),[id]);assert.equal((await listMemories(db)).length,1);
 const chapters=journeyChapters(await listMemories(db),await listSessions(db));assert.equal(chapters.length,1);assert.equal(chapters[0].type,'memory');assert.equal(chapters[0].memory.id,id);
 assert.equal(filterArchive(await listMemories(db),{query:journey.title},[],[],await listSessions(db),{journeys:await listJourneys(db),links:await listJourneyMemories(db)}).length,1);
 assert.deepEqual(native.prepare('PRAGMA foreign_key_check').all(),[]);native.close();
});
test('Journey deletion removes only Journey-owned links, milestones and ideas',async()=>{
 const {db,native}=adapter();await migrate(db);await putJourney(db,journey);await putSession(db,plan,undefined,[journey.id]);
 await saveMemory(db,memory);await putMilestone(db,{id:'first',journeyId:journey.id,title:'Make my first drawing',completed:true});await putAspiration(db,{id:'next',journeyId:journey.id,title:'Try pottery'});
 assert.equal((await listMilestones(db))[0].completed,1);assert.ok((await listMilestones(db))[0].completed_at);
 await deleteJourney(db,journey.id);assert.equal((await listJourneys(db)).length,0);assert.equal((await listJourneyMemories(db)).length,0);assert.equal((await listMilestones(db)).length,0);assert.equal((await listAspirations(db)).length,0);assert.equal((await listMemories(db)).length,1);assert.equal((await listSessions(db)).length,1);native.close();
});
test('stale Journey and aspiration references roll back plan and memory writes',async()=>{
 const {db,native}=adapter();await migrate(db);
 await assert.rejects(putSession(db,plan,undefined,['missing']),/no longer available/);assert.equal((await listSessions(db)).length,0);
 await putJourney(db,journey);await putAspiration(db,{id:'idea',journeyId:journey.id,title:'Try pottery'});
 await assert.rejects(putSession(db,plan,undefined,[],'idea'),/linked to its Journey/);assert.equal((await listSessions(db)).length,0);
 await assert.rejects(saveMemory(db,{body:'A thought',date:'2026-12-10',kind:'memory',journeyIds:['missing']}),/no longer available/);assert.equal((await listMemories(db)).length,0);
 await putJourney(db,{...journey,id:'other'});await putMilestone(db,{id:'first',journeyId:journey.id,title:'A step',completed:false});await assert.rejects(putMilestone(db,{id:'first',journeyId:'other',title:'Overwrite',completed:true}),/different Journey/);native.close();
});
test('Journey covers require an actual linked photograph and survive migration restart',async()=>{
 const {db,native}=adapter();await migrate(db);await putJourney(db,journey);
 const id=await saveMemory(db,{body:'',date:'2026-12-10',kind:'memory',journeyIds:[journey.id],photos:[{id:'image',uri:'file:///private/image.jpg',width:1600,height:1000,mime:'image/jpeg',position:0}]});
 await setJourneyCover(db,journey.id,id);await migrate(db);assert.equal((await listJourneys(db))[0].cover_memory_id,id);assert.equal(native.prepare('PRAGMA user_version').get().user_version,6);assert.equal((await listMemories(db))[0].body,'');
 await assert.rejects(setJourneyCover(db,journey.id,999),/photograph from a chapter/);assert.deepEqual(native.prepare('PRAGMA foreign_key_check').all(),[]);native.close();
});
test('Journey and session draft identities stay separate while edits preserve the memory identity',()=>{
 assert.notEqual(captureDraftKey(undefined,'journey update',null,'a'),captureDraftKey(undefined,'journey update',null,'b'));assert.equal(captureDraftKey(5,'journey update',null,'b'),'edit-5');
});
