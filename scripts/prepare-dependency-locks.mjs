import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';
const read=()=>JSON.parse(readFileSync('package-lock.json','utf8'));
const originalManifest=readFileSync('package.json','utf8');
const targets=[['ws',{'7':'7.5.16','8':'8.23.4'}],['js-yaml',{'4':'4.3.3'}],['node-forge',{'1':'1.5.0'}]];
const cmp=(a,b)=>{const aa=a.split('.').map(Number),bb=b.split('.').map(Number);for(let i=0;i<3;i++){if(aa[i]!==bb[i])return aa[i]-bb[i]}return 0;};
for(const [name,min] of targets){
  const before=read();
  execFileSync('npm',['update',name,'--package-lock-only','--ignore-scripts','--no-audit','--no-fund'],{stdio:'inherit'});
  const after=read();
  assert.equal(readFileSync('package.json','utf8'),originalManifest,'Unexpected manifest change');
  const match=k=>k==='node_modules/'+name||k.endsWith('/node_modules/'+name);
  const changed={};
  for(const k of new Set([...Object.keys(before.packages),...Object.keys(after.packages)])){
    if(JSON.stringify(before.packages[k])===JSON.stringify(after.packages[k]))continue;
    assert.ok(match(k),'Unexpected lockfile change: '+k);
    assert.ok(after.packages[k]&&before.packages[k],'Unexpected package addition or removal: '+k);
    const entry=after.packages[k],previous=before.packages[k],major=entry.version.split('.')[0];
    assert.equal(major,previous.version.split('.')[0],'Major change: '+k);
    assert.ok(min[major]&&cmp(entry.version,min[major])>=0,'Version below patched minimum: '+k);
    assert.ok(entry.integrity?.startsWith('sha512-')&&entry.resolved?.startsWith('https://registry.npmjs.org/'),'Registry integrity missing: '+k);
    changed[k]=entry;
  }
  assert.ok(Object.keys(changed).length,'No update for '+name);
  for(const [k,v] of Object.entries(after.packages).filter(([k])=>match(k))){
    const minimum=min[v.version.split('.')[0]];
    assert.ok(minimum&&cmp(v.version,minimum)>=0,'Unpatched copy: '+k);
  }
  assert.equal(JSON.stringify({...before,packages:{}}),JSON.stringify({...after,packages:{}}),'Unexpected non-package lock metadata');
  console.log('ZENITH_LOCK_DELTA '+JSON.stringify({name,changed}));
}
