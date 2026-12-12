import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {migrate,saveMemory,listMemories,deleteMemory,setFavourite,putSession,listSessions} from '../src/repository.ts';
import {putCollection,listCollections,listCollectionLinks,listPhotos,setMemoryCollections,deleteCollection,setCollectionCover} from '../src/archive-repository.ts';
import {galleryRows,filterArchive,captureDraftKey,calendarDates,shiftMonth} from '../src/archive.ts';
import {homeOpportunity} from '../src/home-opportunity.ts';
function adapter(path=':memory:'){const native=new DatabaseSync(path);const db={execAsync:async sql=>native.exec(sql),runAsync:async(sql,...p)=>{const result=native.prepare(sql).run(...p);return {...result,lastInsertRowId:Number(result.lastInsertRowid)};},getFirstAsync:async(sql,...p)=>native.prepare(sql).get(...p)??null,getAllAsync:async(sql,...p)=>native.prepare(sql).all(...p),withExclusiveTransactionAsync:async fn=>{native.exec('BEGIN IMMEDIATE');try{await fn(db);native.exec('COMMIT');}catch(e){native.exec('ROLLBACK');throw e;}}};return {db,native};}

const photo=(id='photo-a')=>({id,uri:'file:///private/zenith-media/account/'+id+'.jpg',width:1200,height:1600,position:0,mime:'image/jpeg'});
const writing={body:'An ordinary afternoon',date:'2026-12-10',kind:'memory'};
test('v3 migration preserves old IDs, favourites and collections; broken links remain recoverable',async()=>{
 const {db,native}=adapter();
 native.exec("CREATE TABLE memories(id INTEGER PRIMARY KEY AUTOINCREMENT,body TEXT NOT NULL,occurred_on TEXT NOT NULL,created_at TEXT NOT NULL,kind TEXT,favourite INTEGER,session_id TEXT,collection TEXT,capture_key TEXT); INSERT INTO memories VALUES(42,'An original note','2026-11-01','2026-11-01','memory',1,'legacy-unavailable','My days','old-capture'); INSERT INTO memories VALUES(43,'Second original','2026-11-02','2026-11-02','memory',0,NULL,'my days',NULL); PRAGMA user_version=2;");
 await migrate(db);await migrate(db);
 const rows=await listMemories(db);assert.equal(rows.length,2);const first=rows.find(m=>m.id===42);assert.equal(first.body,'An original note');assert.equal(first.favourite,1);assert.equal(first.session_id,null);assert.equal(first.legacy_session_id,'legacy-unavailable');assert.equal((await listCollections(db)).length,1);assert.equal((await listCollectionLinks(db)).length,2);
 assert.deepEqual(native.prepare('PRAGMA foreign_key_check').all(),[]);assert.equal((await saveMemory(db,writing))>43,true);native.close();
});
test('photo-only memory saves once; editing and reordering retain stable identities and favourite state',async()=>{
 const {db,native}=adapter();await migrate(db);
 const id=await saveMemory(db,{...writing,body:'',title:'',photos:[photo(),photo('photo-b')],captureKey:'same-capture'});
 const retry=await saveMemory(db,{...writing,body:'must not replace approved writing',photos:[],captureKey:'same-capture'});assert.equal(retry,id);assert.equal((await listMemories(db)).length,1);
 await setFavourite(db,id,true);await saveMemory(db,{...writing,id,title:'Kept close',photos:[photo('photo-b'),photo()]});
 assert.equal((await listMemories(db))[0].favourite,1);assert.deepEqual((await listPhotos(db)).map(p=>p.id),['photo-b','photo-a']);assert.equal((await listMemories(db))[0].title,'Kept close');native.close();
});
test('collections reference a single memory; removing and deleting albums never delete writing or photos',async()=>{
 const {db,native}=adapter();await migrate(db);
 const id=await saveMemory(db,{...writing,photos:[photo()]});await putCollection(db,{id:'a',name:'Creative days'});await putCollection(db,{id:'b',name:'Friends'});
 await setMemoryCollections(db,id,['a','b']);assert.equal((await listCollectionLinks(db)).length,2);assert.equal((await listMemories(db)).length,1);
 await setCollectionCover(db,'a',id);await setMemoryCollections(db,id,['b']);assert.equal((await listCollections(db)).find(c=>c.id==='a').cover_memory_id,null);
 await putCollection(db,{id:'b',name:'Together'});assert.equal((await listCollections(db)).find(c=>c.id==='b').name,'Together');
 await deleteCollection(db,'b');assert.equal((await listMemories(db))[0].body,writing.body);assert.equal((await listPhotos(db)).length,1);
 await deleteMemory(db,id);assert.equal((await listPhotos(db)).length,0);assert.deepEqual(native.prepare('PRAGMA foreign_key_check').all(),[]);native.close();
});
test('invalid links, duplicate collection names and attachment theft roll back atomically',async()=>{
 const {db,native}=adapter();await migrate(db);
 const id=await saveMemory(db,{...writing,photos:[photo()]});await putCollection(db,{id:'album',name:'Days'});
 await assert.rejects(putCollection(db,{id:'other',name:' days '}),/already exists/);
 await assert.rejects(saveMemory(db,{...writing,id,body:'must roll back',collectionIds:['missing']}),/no longer available/);
 assert.equal((await listMemories(db))[0].body,writing.body);
 await assert.rejects(saveMemory(db,{...writing,sessionId:'missing'}),/linked experience/);
 await assert.rejects(saveMemory(db,{...writing,photos:[photo()]}),/different memory/);
 assert.equal((await listMemories(db)).length,1);
 await assert.rejects(saveMemory(db,{...writing,body:'',photos:[]}),/Write something/);
 await assert.rejects(saveMemory(db,{...writing,photos:[{...photo('remote'),uri:'https://example.test/private.jpg'}]}),/attachment is invalid/);
 await assert.rejects(saveMemory(db,{...writing,id:999}),/no longer available/);
 native.close();
});
test('session-linked photo capture retains its relationship and category across edits',async()=>{
 const {db,native}=adapter();await migrate(db);
 const s={id:'pottery',title:'Synthetic pottery session',start:2000000,end:4000000,kind:'experience',status:'planned',activityId:'sketch',taskId:null,buffer:5,dimension:'Creative',revision:0,approvalKey:'pottery'};
 await putSession(db,s);const id=await saveMemory(db,{...writing,sessionId:s.id,photos:[photo()]});
 assert.equal((await listMemories(db))[0].category,'Creative');await saveMemory(db,{...writing,id,body:'Edited once'});assert.equal((await listMemories(db))[0].session_id,s.id);assert.equal((await listSessions(db)).length,1);
 await db.runAsync('DELETE FROM sessions WHERE id=?',s.id);assert.equal((await listMemories(db))[0].session_id,null);native.close();
});
test('editorial rows are stable, chronological and never pair across month boundaries',()=>{
 const base={title:'',body:'A thought',kind:'memory',favourite:0,session_id:null,legacy_session_id:null,collection:'',category:'Personal',location:'',tags:'[]',created_at:''};
 const memories=[{...base,id:4,occurred_on:'2026-12-10'},{...base,id:3,occurred_on:'2026-12-09'},{...base,id:2,occurred_on:'2026-11-30',kind:'letter'},{...base,id:1,occurred_on:'2026-11-29'}];
 assert.deepEqual(galleryRows(memories,[]),galleryRows(memories,[]));assert.deepEqual(galleryRows(memories,[]).flatMap(r=>r.items.map(m=>m.id)),[4,3,2,1]);assert.equal(galleryRows(memories,[])[0].items.length,2);assert.equal(galleryRows(memories,[],true).length,4);
 const photos=[{...photo(),memory_id:4,width:1800,height:1000}];assert.equal(galleryRows(memories,photos)[0].items.length,1);
});
test('archive search combines metadata and relationships while filters stay deterministic',()=>{
 const m={id:1,title:'Evening light',body:'A happy walk',occurred_on:'2026-12-10',created_at:'',kind:'experience',favourite:1,session_id:'s',legacy_session_id:null,collection:'',category:'Creative',location:'Bengaluru',tags:'["sunset"]'};
 const links=[{collection_id:'c',memory_id:1}],collections=[{id:'c',name:'Small adventures',created_at:'',cover_memory_id:null}],sessions=[{id:'s',title:'Cubbon Park sketch'}];
 for(const query of ['Evening','happy','Bengaluru','sunset','Creative','2026-12-10','adventures','Cubbon'])assert.equal(filterArchive([m],{query},links,collections,sessions).length,1);
 assert.equal(filterArchive([m],{favourites:true,collectionId:'c',date:'2026-12-10'},links,collections,sessions).length,1);assert.equal(filterArchive([m],{collectionId:'different'},links,collections,sessions).length,0);
});
test('drafts from separate completed experiences never share a key; calendar handles leap years',()=>{
 assert.notEqual(captureDraftKey(undefined,'experience','a'),captureDraftKey(undefined,'experience','b'));
 assert.notEqual(captureDraftKey(undefined,'experience','a'),captureDraftKey(undefined,'experience'));
 assert.equal(captureDraftKey(42,'experience','a'),'edit-42');
 assert.equal(calendarDates('2028-02').filter(Boolean).length,29);assert.equal(calendarDates('2026-02').filter(Boolean).length,28);assert.equal(shiftMonth('2026-12',1),'2027-01');assert.deepEqual(calendarDates('../bad'),[]);
});
test('Home hero rejects shorter windows and accounts for preparation buffers',()=>{
 const minute=60000;
 assert.equal(homeOpportunity([{start:0,end:44*minute}],[],0),undefined);
 assert.equal(homeOpportunity([{start:0,end:45*minute}],[],25),undefined);
 const result=homeOpportunity([{start:0,end:44*minute},{start:50*minute,end:110*minute}],['Creative'],5);
 assert.equal(result.gap.start,50*minute);assert.ok(result.options.every(a=>a.minutes+10<=60));
});

test('restoring a cancelled commitment rechecks conflicts and completion timestamps cannot silently change',async()=>{
 const {db,native}=adapter();await migrate(db);
 const s={id:'a',title:'Synthetic A',start:2000000,end:4000000,kind:'experience',status:'planned',activityId:null,taskId:null,buffer:5,dimension:'Creative',revision:0,approvalKey:'a'};
 await putSession(db,s);let current=(await listSessions(db))[0];await change(current,'abandoned');current=(await listSessions(db))[0];
 await assert.rejects(change(current,'completed'),/cannot move/);
 await putSession(db,{...s,id:'b',approvalKey:'b'});await assert.rejects(change(current,'planned'),/Conflicts/);
 const b=(await listSessions(db)).find(s=>s.id==='b');await change(b,'completed');const completed=(await listSessions(db)).find(s=>s.id==='b');
 await putSession(db,{...completed,title:'Corrected title',completedAt:999},completed.revision);assert.equal((await listSessions(db)).find(s=>s.id==='b').completedAt,completed.completedAt);native.close();
 async function change(s,status){await putSession(db,{...s,status},s.revision);}
});

test('memory and edit-draft deletion roll back together if draft cleanup fails',async()=>{
 const {db,native}=adapter();await migrate(db);const id=await saveMemory(db,{...writing,photos:[photo()]});await db.runAsync('INSERT INTO capture_drafts VALUES(?,?)','edit-'+id,JSON.stringify({body:'Unsaved edit'}));
 native.exec("CREATE TRIGGER refuse_draft_cleanup BEFORE DELETE ON capture_drafts BEGIN SELECT RAISE(ABORT,'synthetic disk failure'); END;");
 await assert.rejects(deleteMemory(db,id),/synthetic disk failure/);assert.equal((await listMemories(db)).length,1);assert.equal((await listPhotos(db)).length,1);
 native.exec('DROP TRIGGER refuse_draft_cleanup');await deleteMemory(db,id);assert.equal((await listMemories(db)).length,0);assert.equal((await listPhotos(db)).length,0);assert.equal(await db.getFirstAsync('SELECT * FROM capture_drafts WHERE key=?','edit-'+id),null);native.close();
});
