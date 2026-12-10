import {writeFileSync} from 'node:fs';
const endpoint='https://ucjpflsbmuokfatifdvu.supabase.co/functions/v1/aura-intelligence';
const cases=[{name:'missing authorization',authorization:null},{name:'synthetic invalid authorization',authorization:'Bearer zenith-synthetic-invalid-token'}];
const outcomes=[];
for(const item of cases){
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),8000);
 try{
  const response=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json',...(item.authorization?{Authorization:item.authorization}:{})},body:JSON.stringify({message:'Synthetic authorization boundary probe. No personal data.'}),signal:controller.signal});
  await response.arrayBuffer();
  outcomes.push({case:item.name,httpStatus:response.status,status:[401,403].includes(response.status)?'PASS':'FAIL'});
 }catch{outcomes.push({case:item.name,status:'BLOCKED',reason:'Endpoint could not be reached within the probe timeout.'});}
 finally{clearTimeout(timer);}
}
const report={project:'ucjpflsbmuokfatifdvu',scope:'Public gateway rejection of unauthenticated synthetic requests only. No authenticated inference or sign-in test.',outcomes,authenticatedInference:'BLOCKED'};
writeFileSync('gateway-boundary.json',JSON.stringify(report,null,2));console.log('ZENITH_GATEWAY_BOUNDARY '+JSON.stringify(report));
if(outcomes.some(o=>o.status==='FAIL'))process.exitCode=1;
else if(outcomes.some(o=>o.status==='BLOCKED'))process.exitCode=78;
