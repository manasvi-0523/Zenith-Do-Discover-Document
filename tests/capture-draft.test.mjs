import test from 'node:test';import assert from 'node:assert/strict';import {restoreCaptureDraft} from '../src/capture-draft.ts';
const base={body:'',title:'',date:'2026-12-10',location:'',category:'Neutral',tags:'',collectionIds:[],journeyIds:[],photos:[],captureKey:'capture'};
test('legacy text drafts retain writing, partial dates, collection and capture identity',()=>{
 const draft=restoreCaptureDraft({body:'A thought worth keeping',date:'2026-12-',collection:'Ordinary life',captureKey:'original'},base);
 assert.equal(draft.body,'A thought worth keeping');assert.equal(draft.legacyCollection,'Ordinary life');assert.equal(draft.date,'2026-12-');assert.equal(draft.captureKey,'original');
});
test('malformed drafts are rejected without mutating the fallback or accepting remote images',()=>{
 for(const raw of [null,[],{body:{}},{photos:[{id:'p',uri:'https://example.test/image.jpg',width:100,height:100,mime:'image/jpeg'}]},{collectionIds:[null]}])assert.throws(()=>restoreCaptureDraft(raw,base));
 assert.equal(base.body,'');assert.deepEqual(base.photos,[]);
});
test('photo-only drafts preserve media order, metadata and Journey choices',()=>{
 const a={id:'a',uri:'file:///private/a.jpg',width:200,height:300,mime:'image/jpeg'},b={...a,id:'b',uri:'file:///private/b.jpg'};
 const draft=restoreCaptureDraft({body:'',photos:[b,a],title:'',journeyIds:['one'],collectionIds:['album','album']},base);
 assert.deepEqual(draft.photos.map(p=>p.id),['b','a']);assert.deepEqual(draft.photos.map(p=>p.position),[0,1]);assert.deepEqual(draft.collectionIds,['album']);assert.deepEqual(draft.journeyIds,['one']);
});
