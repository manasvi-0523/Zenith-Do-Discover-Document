import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {readFileSync} from 'node:fs';
const require=createRequire(import.meta.url);
const {queryAutolinkingModulesFromProjectAsync}=require('expo-modules-autolinking/exports');

const manifest=JSON.parse(readFileSync('package.json','utf8'));
const lock=JSON.parse(readFileSync('package-lock.json','utf8'));
const expected=manifest.dependencies['expo-font'];
assert.equal(expected,'57.0.4','Pin the SDK 57 native font peer directly.');
const installed=Object.entries(lock.packages).filter(([name])=>name.endsWith('/expo-font'));
assert.equal(installed.length,1,'Duplicate native font modules are not allowed.');
assert.equal(installed[0][1].version,expected);
// SDK 57's exported resolver uses the same discovery/resolve pipeline as the CLI.
const modules=await queryAutolinkingModulesFromProjectAsync(process.cwd(),{platform:'android'});
const resolved={modules};
assert.ok(Array.isArray(resolved.modules),'Autolinking must return Android modules.');
let publications=0;
for(const module of resolved.modules){
 for(const project of module.projects??[]){
  const publication=project.publication;
  if(!publication)continue;
  assert.equal(typeof publication.version,'string',module.packageName+' publication is incompatible with SDK 57 Gradle.');
  assert.ok(publication.version.trim(),module.packageName+' has an empty native publication version.');
  publications++;
 }
}
assert.ok(publications>0,'The check must inspect real native publication metadata.');
console.log(JSON.stringify({result:'passed',font:expected,nativeModules:resolved.modules.length,publicationsChecked:publications}));
