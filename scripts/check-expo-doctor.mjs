import {spawnSync} from 'node:child_process';
const command=process.platform==='win32'?'npx.cmd':'npx';
for(let attempt=1;attempt<=2;attempt++){
 const run=spawnSync(command,['--yes','expo-doctor@latest'],{encoding:'utf8',maxBuffer:4*1024*1024});
 const output=(run.stdout??'')+(run.stderr??'');
 process.stdout.write(output);
 if(run.status===0)process.exit(0);
 const transient=output.includes('Directory check failed with unexpected server response');
 if(attempt===1&&transient){console.log('Retrying all Expo Doctor checks once after an upstream React Native Directory response failure.');await new Promise(resolve=>setTimeout(resolve,1500));continue;}
 if(run.error)console.error(run.error.message);
 process.exit(run.status??1);
}
