import fs from 'node:fs';import zlib from 'node:zlib';import crypto from 'node:crypto';
const target='58.1.2',metadata=await(await fetch('https://registry.npmjs.org/expo/'+target)).json();
const bytes=Buffer.from(await(await fetch(metadata.dist.tarball)).arrayBuffer());
if(metadata.dist.integrity){const [algorithm,expected]=metadata.dist.integrity.split('-');if(crypto.createHash(algorithm).update(bytes).digest('base64')!==expected)throw new Error('Expo archive integrity mismatch');}
const tar=zlib.gunzipSync(bytes);let bundled=null;
for(let offset=0;offset+512<=tar.length;){const name=tar.subarray(offset,offset+100).toString().replace(/\0.*$/,'');if(!name)break;const size=parseInt(tar.subarray(offset+124,offset+136).toString().replace(/\0.*$/,'').trim(),8)||0;if(name==='package/bundledNativeModules.json')bundled=JSON.parse(tar.subarray(offset+512,offset+512+size).toString());offset+=512+Math.ceil(size/512)*512;}
if(!bundled)throw Error('No SDK 58 native compatibility manifest');
const p=JSON.parse(fs.readFileSync('package.json','utf8')),changes=[];
for(const name of Object.keys(p.dependencies)){const recommended=name==='expo'?'~'+target:bundled[name];if(recommended){changes.push({name,from:p.dependencies[name],to:recommended});p.dependencies[name]=recommended;}}
p.dependencies.react='19.3.0';p.dependencies['react-dom']='19.3.0';p.dependencies['react-native']='0.88.2';p.devDependencies['@types/react']='~19.3.0';
p.engines.node='^22.13.0 || ^24.3.0 || ^26.0.0 || >=27.0.0';fs.writeFileSync('package.json',JSON.stringify(p,null,2)+'\n');
fs.writeFileSync('docs/testing/SDK58_MATRIX.json',JSON.stringify({source:metadata.dist.tarball,expo:target,verifiedAt:new Date().toISOString(),changes},null,2));
const app=JSON.parse(fs.readFileSync('app.json','utf8'));app.expo.experiments.reactCompiler=true;
for(const plugin of app.expo.plugins)if(Array.isArray(plugin)&&['expo-image-picker','expo-audio'].includes(plugin[0]))plugin[1].microphonePermission='Allow Zenith to record audio only when you choose to capture a memory.';
delete app.expo.sdkVersion;fs.writeFileSync('app.json',JSON.stringify(app,null,2)+'\n');console.log(JSON.stringify({expo:target,react:p.dependencies.react,reactNative:p.dependencies['react-native'],modules:changes}));
