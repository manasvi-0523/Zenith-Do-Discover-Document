import React,{useEffect,useRef,useState} from 'react';
import {createRecoveryClient,supabase} from './auth';
import {createOtpRecovery} from './otp-recovery';
import {recoveryMessage} from './auth-link';
import {Body,Button,Card,Field,Title} from './ui';

function makeFlow(expectedUserId?:string){
 const isolated=createRecoveryClient(),primary=supabase;
 if(!isolated||!primary)return null;
 let bearer='';
 return createOtpRecovery({
  request:async email=>{const {error}=await primary.auth.resetPasswordForEmail(email,{redirectTo:'zenith://sign-in'});if(error)throw new Error(recoveryMessage(error,'request'));},
  verify:async(email,token)=>{
   const {data,error}=await isolated.auth.verifyOtp({email,token,type:'recovery'});
   if(error||!data.session)throw new Error(error?recoveryMessage(error,'verify'):'Code could not be verified. Request a fresh email.');
   bearer=data.session.access_token;
   return {userId:data.session.user.id,email:data.session.user.email??'',expiresAt:(data.session.expires_at??0)*1000};
  },
  update:async password=>{const {error}=await isolated.auth.updateUser({password});if(error)throw new Error(recoveryMessage(error,'save'));},
  revoke:async()=>{
   // Retain only the memory-held JWT for retry; auth.signOut may clear the client on errors.
   if(!bearer)throw new Error('Password updated, but session revocation could not be confirmed.');
   const {error}=await isolated.auth.admin.signOut(bearer,'global');
   if(error)throw new Error('Password updated, but all-session sign-out could not be confirmed. Try again.');
   bearer='';await isolated.auth.signOut({scope:'local'}).catch(()=>{});
  },
  discard:async()=>{bearer='';await isolated.auth.signOut({scope:'local'});}
 },expectedUserId);
}
export function OtpRecovery({initialEmail='',expectedUserId,onCancel,onComplete}:{initialEmail?:string;expectedUserId?:string;onCancel:()=>void;onComplete:()=>void|Promise<void>}){
 const [flow]=useState(()=>makeFlow(expectedUserId)),[email,setEmail]=useState(initialEmail),[code,setCode]=useState(''),[password,setPassword]=useState(''),[repeat,setRepeat]=useState(''),[message,setMessage]=useState(''),[working,setWorking]=useState(false),[now,setNow]=useState(Date.now());
 const active=useRef(true),locked=useRef(false);
 useEffect(()=>{active.current=true;const timer=setInterval(()=>setNow(Date.now()),1000);return()=>{active.current=false;clearInterval(timer);void flow?.close();};},[flow]);
 const state=flow?.snapshot(),stage=state?.stage??'request',seconds=Math.max(0,Math.ceil(((state?.resendAt??0)-now)/1000));
 async function perform(fn:()=>Promise<void>){if(locked.current)return;locked.current=true;setWorking(true);setMessage('');try{await fn();}catch(e){if(active.current)setMessage(e instanceof Error?e.message:'Recovery could not be completed.');}finally{locked.current=false;if(active.current){setNow(Date.now());setWorking(false);}}}
 const request=()=>{if(flow)void perform(async()=>{await flow.request(email);setCode('');setMessage('If the account exists and delivery is available, a recovery email has been requested.');});};
 return <Card><Title>{expectedUserId?'Change password':'Recover your account'}</Title>
 {!flow&&<Body>Authentication configuration is unavailable.</Body>}
 {stage==='request'&&<><Body>Request a recovery email for your registered address.</Body><Field accessibilityLabel="Recovery email" placeholder="Email address" keyboardType="email-address" autoCapitalize="none" autoCorrect={false} maxLength={254} value={email} onChangeText={setEmail} editable={!working&&!expectedUserId}/><Button label={seconds?'Request again in '+seconds+'s':'Send recovery code'} disabled={!flow||working||seconds>0||!email.trim()} onPress={request}/></>}
 {stage==='code'&&<><Body>Enter the six-digit code in the latest recovery email. If it contains only a link, open that link on this device instead.</Body><Field accessibilityLabel="Six-digit recovery code" placeholder="000000" keyboardType="number-pad" autoComplete="one-time-code" value={code} onChangeText={v=>setCode(v.replace(/\D/g,'').slice(0,6))} maxLength={6} editable={!working}/><Button label="Verify code" disabled={working||code.length!==6} onPress={()=>{if(flow)void perform(async()=>{await flow.verify(code);setCode('');});}}/><Button secondary label={seconds?'Resend in '+seconds+'s':'Resend recovery email'} disabled={working||seconds>0} onPress={request}/></>}
 {stage==='password'&&<><Body>Identity verified. Choose a new password. This authorization is short-lived.</Body><Field accessibilityLabel="New password" placeholder="New password · 8 characters minimum" secureTextEntry autoComplete="new-password" value={password} onChangeText={setPassword} editable={!working}/><Field accessibilityLabel="Confirm new password" placeholder="Confirm new password" secureTextEntry autoComplete="new-password" value={repeat} onChangeText={setRepeat} editable={!working}/><Button label="Reset password" disabled={working||password.length<8||password!==repeat} onPress={()=>{if(flow)void perform(async()=>{try{await flow.save(password,repeat);}finally{if(flow.snapshot().stage!=='password'){setPassword('');setRepeat('');}}});}}/></>}
 {stage==='revoke'&&<><Body>Your password was updated. All-session sign-out is not yet confirmed.</Body><Button label="Retry all-session sign-out" disabled={working} onPress={()=>{if(flow)void perform(()=>flow.retryRevocation());}}/></>}
 {stage==='done'&&<><Body>Password updated. Refresh sessions were revoked. Existing access tokens may remain valid until expiry.</Body><Button label="Return to sign in" disabled={working} onPress={()=>void perform(async()=>{await onComplete();})}/></>}
 {message&&<Body>{message}</Body>}{working&&<Body muted>Please wait…</Body>}
 {stage!=='done'&&stage!=='revoke'&&<Button secondary disabled={working} label="Cancel recovery" onPress={()=>{void flow?.close();onCancel();}}/>}
 </Card>;
}
