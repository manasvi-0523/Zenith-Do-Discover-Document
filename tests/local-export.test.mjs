import test from 'node:test';
import assert from 'node:assert/strict';
import {adapter} from './repository.test.mjs';
import {migrate,saveMemory,saveDraft,writePreference} from '../src/repository.ts';
import {readLocalExport,clearOrdinaryRecords,MAX_EXPORT_ROWS} from '../src/local-export.ts';
test('ordinary export reads committed records, excludes drafts, consent and device paths',async()=>{
 const {db,native}=adapter();
 try{await migrate(db);
 const id=await saveMemory(db,{body:'Synthetic private memory',date:'2026-12-01',kind:'memory'});
 await saveDraft(db,'new','synthetic unsubmitted draft');
 await writePreference(db,'settings',{name:'Synthetic',auraConsent:true,auraSchedule:true});
 await db.runAsync('INSERT INTO memory_photos(id,memory_id,uri,width,height,position,mime) VALUES(?,?,?,?,?,?,?)','p',id,'file:///private/path/photo.jpg',10,10,0,'image/jpeg');
 const text=await readLocalExport(db,'2026-12-01T00:00:00Z'),value=JSON.parse(text);
 assert.equal(value.memories[0].body,'Synthetic private memory');
 assert.equal(value.photoMetadata[0].id,'p');
 assert.equal(value.includesMediaFiles,false);
 assert.equal(value.preferences.name,'Synthetic');
 assert.ok(!text.includes('file:///private'));
 assert.ok(!text.includes('unsubmitted draft'));
 assert.ok(!('auraConsent' in value.preferences));
 assert.ok(!('auraSchedule' in value.preferences));
 }finally{native.close();}
});
test('ordinary export refuses oversized content and record count without partial output',async()=>{
 const {db,native}=adapter();try{await migrate(db);
 for(let i=0;i<13;i++)await saveMemory(db,{body:'x'.repeat(10000),date:'2026-12-01',kind:'memory'});
 await assert.rejects(readLocalExport(db),/too large/);
 await db.execAsync('DELETE FROM memories');
 await db.execAsync("WITH RECURSIVE n(i) AS (SELECT 1 UNION ALL SELECT i+1 FROM n WHERE i<"+(MAX_EXPORT_ROWS+1)+") INSERT INTO saved_items SELECT 'item-'||i,'2026-12-01' FROM n");
 await assert.rejects(readLocalExport(db),/Too many records/);
 }finally{native.close();}
});
test('ordinary clear removes linked rows even without foreign key cascades and preserves preferences',async()=>{
 const {db,native}=adapter();try{await migrate(db);
 await writePreference(db,'settings',{name:'Synthetic'});
 const id=await saveMemory(db,{body:'Synthetic',date:'2026-12-01',kind:'memory'});
 await db.runAsync('INSERT INTO collections(id,name,created_at) VALUES(?,?,?)','c','Synthetic','2026-12-01');
 await db.runAsync('INSERT INTO collection_memories VALUES(?,?)','c',id);
 await db.runAsync('INSERT INTO memory_photos(id,memory_id,uri,width,height,position,mime) VALUES(?,?,?,?,?,?,?)','p',id,'file:///synthetic.jpg',10,10,0,'image/jpeg');
 await db.execAsync('PRAGMA foreign_keys=OFF');
 await clearOrdinaryRecords(db);
 for(const table of ['memories','collections','collection_memories','memory_photos'])assert.equal((await db.getFirstAsync('SELECT COUNT(*) AS n FROM '+table)).n,0);
 assert.equal((await db.getFirstAsync('SELECT COUNT(*) AS n FROM preferences')).n,1);
 }finally{native.close();}
});
