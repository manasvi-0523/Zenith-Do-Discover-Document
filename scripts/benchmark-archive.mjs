import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {performance} from 'node:perf_hooks';
import {filterArchive,galleryRows} from '../src/archive.ts';
const memories=Array.from({length:1000},(_,i)=>({id:1000-i,title:'Synthetic moment '+i,body:'A deterministic benchmark record, never seeded into the application.',kind:'memory',favourite:i%4===0?1:0,occurred_on:'2026-12-10',created_at:'2026-12-10',session_id:'session-'+i,legacy_session_id:null,collection:'',category:'Creative',location:'Bengaluru',tags:'["synthetic"]'}));
const photos=memories.flatMap(m=>Array.from({length:8},(_,i)=>({id:m.id+'-'+i,memory_id:m.id,uri:'file:///synthetic-not-real/'+m.id+'-'+i+'.jpg',width:1200,height:1600,position:i,mime:'image/jpeg'})));
const sessions=memories.map((m,i)=>({id:'session-'+i,title:'Synthetic session '+i}));
function measure(name,fn){fn();const samples=Array.from({length:10},()=>{const start=performance.now();const value=fn();assert.equal(value.length,1000);return performance.now()-start;}).sort((a,b)=>a-b);return {name,medianMs:+samples[5].toFixed(2),p90Ms:+samples[8].toFixed(2),maxMs:+samples[9].toFixed(2)};}
const report={scope:'GitHub Actions Node data algorithms only; no images decoded or native UI rendered',node:process.version,memories:memories.length,photoReferences:photos.length,measurements:[measure('chronological gallery layout',()=>galleryRows(memories,photos)),measure('metadata and linked-experience search',()=>filterArchive(memories,{query:'Bengaluru'},[],[],sessions))],nativePerformanceAcceptance:'BLOCKED'};
writeFileSync('benchmark-archive.json',JSON.stringify(report,null,2));console.log('ZENITH_ALGORITHM_BENCHMARK '+JSON.stringify(report));
