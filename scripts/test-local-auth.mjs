import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {randomUUID,randomBytes} from 'node:crypto';
import {createClient} from '@supabase/supabase-js';
import {createOtpRecovery} from '../src/otp-recovery.ts';

const status=JSON.parse(readFileSync(process.argv[2],'utf8'));
const apiUrl=status.API_URL, key=status.PUBLISHABLE_KEY??status.ANON_KEY;
assert.equal(new URL(apiUrl).hostname,'127.0.0.1','Refuse non-local auth endpoint');
assert.ok(key,'Local public key missing');
const mailUrl='http://127.0.0.1:54324';
const client=(flowType='implicit')=>createClient(apiUrl,key,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false,flowType}});
const email='zenith-ci-'+randomUUID()+'@example.com';
const before='Z!'+randomBytes(20).toString('hex'),after='Y!'+randomBytes(20).toString('hex');
const requireOK=(r,label)=>{if(r.error)throw new Error(label+' failed: '+(r.error.code??r.error.status??'unknown'));return r.data;};
const primary=client('pkce'),isolated=client(),other=client();
const account=requireOK(await primary.auth.signUp({email,password:before}),'synthetic signup');
assert.ok(account.user?.id);
const previous=requireOK(await other.auth.signInWithPassword({email,password:before}),'second session').session;
assert.ok(previous?.refresh_token);
let bearer='';
const flow=createOtpRecovery({
 request:async address=>{requireOK(await primary.auth.resetPasswordForEmail(address),'recovery request');},
 verify:async(address,token)=>{const {session}=requireOK(await isolated.auth.verifyOtp({email:address,token,type:'recovery'}),'OTP verify');assert.ok(session);bearer=session.access_token;return {userId:session.user.id,email:session.user.email,expiresAt:session.expires_at*1000};},
 update:async password=>{requireOK(await isolated.auth.updateUser({password}),'password update');},
 revoke:async()=>{requireOK(await isolated.auth.admin.signOut(bearer,'global'),'global signout');bearer='';},
 discard:async()=>{await isolated.auth.signOut({scope:'local'});},
},account.user.id);
await flow.request(email);
let otp;
for(let i=0;i<30&&!otp;i++){
 const res=await fetch(mailUrl+'/api/v1/messages');assert.ok(res.ok,'Mailpit list failed');
 const list=await res.json();
 const message=list.messages?.find(m=>m.Subject==='Zenith recovery CI'&&m.To?.some(x=>x.Address===email));
 if(message){
  const response=await fetch(mailUrl+'/api/v1/message/'+encodeURIComponent(message.ID));assert.ok(response.ok);
  const body=await response.json();
  // Match the exact template element, without logging the code or message.
  otp=body.HTML?.match(/letter-spacing:4px">(\d{6})<\/p>/)?.[1]??body.Text?.match(/\b(\d{6})\b/)?.[1];
  assert.ok(otp,'Recovery message does not contain six digits');
  assert.ok(body.HTML?.includes('secure recovery link'),'Link fallback missing from template');
 }
 if(!otp)await new Promise(r=>setTimeout(r,1000));
}
assert.ok(otp,'No recovery email captured');
const wrong=otp==='000000'?'111111':'000000';
const denied=await client().auth.verifyOtp({email,token:wrong,type:'recovery'});
assert.ok(denied.error,'Wrong OTP unexpectedly accepted');
await flow.verify(otp);
const replay=await client().auth.verifyOtp({email,token:otp,type:'recovery'});
assert.ok(replay.error,'OTP reuse unexpectedly accepted');
await flow.save(after,after);
assert.equal(flow.snapshot().stage,'done');
const refreshed=await client().auth.refreshSession({refresh_token:previous.refresh_token});
assert.ok(refreshed.error,'Previous refresh session still valid');
assert.ok((await client().auth.signInWithPassword({email,password:before})).error,'Old password still accepted');
assert.ok(requireOK(await client().auth.signInWithPassword({email,password:after}),'new password login').session);
console.log('PASS: actual local Auth generated and delivered OTP to Mailpit; rejected wrong/reused codes; changed password; revoked prior refresh session; accepted only new password.');
