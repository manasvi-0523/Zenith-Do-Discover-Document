import assert from 'node:assert/strict';import {createRequire} from 'node:module';import {readFileSync} from 'node:fs';
const require=createRequire(import.meta.url),semver=require('semver'),manifest=JSON.parse(readFileSync('package.json','utf8')),lock=JSON.parse(readFileSync('package-lock.json','utf8')),native=require('expo/bundledNativeModules.json');
assert.equal(require('expo/package.json').version.split('.')[0],'58','SDK 58 is required for the current Expo Go.');
for(const [name,range]of Object.entries(manifest.dependencies)){if(!native[name])continue;const installed=JSON.parse(readFileSync('node_modules/'+name+'/package.json','utf8')).version;assert.ok(semver.satisfies(installed,native[name]),name+' is outside the SDK 58 compatibility range.');}
const fonts=Object.entries(lock.packages).filter(([name])=>name.endsWith('/expo-font'));assert.equal(fonts.length,1,'Duplicate native font modules are not allowed.');
const {queryAutolinkingModulesFromProjectAsync}=require('expo-modules-autolinking/exports'),modules=await queryAutolinkingModulesFromProjectAsync(process.cwd(),{platform:'android'});
let publications=0;for(const module of modules)for(const project of module.projects??[])if(project.publication){assert.equal(typeof project.publication.version,'string',module.packageName+' has invalid native publication metadata.');publications++;}
assert.ok(publications>0);console.log(JSON.stringify({result:'passed',sdk:58,font:fonts[0][1].version,nativeModules:modules.length,publicationsChecked:publications}));
