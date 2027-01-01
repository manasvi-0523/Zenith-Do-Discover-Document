import {authInputError} from './onboarding-policy.ts';
export const RESEND_MS=60_000;
export const RESET_WINDOW_MS=600_000;
export type RecoveryApi={
 request:(email:string)=>Promise<void>;
 verify:(email:string,code:string)=>Promise<{userId:string;email:string;expiresAt:number}>;
 update:(password:string)=>Promise<void>;
 revoke:()=>Promise<void>;
 discard:()=>Promise<void>;
};
type Stage='request'|'code'|'password'|'revoke'|'done';
export function createOtpRecovery(api:RecoveryApi,expectedUserId?:string,clock=Date.now){
 let stage:Stage='request',email='',resendAt=0,until=0,busy=false,closed=false;
 const snapshot=()=>({stage,email,resendAt,until,busy});
 async function exclusive(fn:()=>Promise<void>){
  if(closed||busy)throw new Error('Recovery is already running or closed.');
  busy=true;try{await fn();}finally{busy=false;if(closed&&stage!=='done')await api.discard().catch(()=>{});}
 }
 async function request(address:string){await exclusive(async()=>{
  if(stage!=='request'&&stage!=='code')throw new Error('Start a fresh recovery request.');
  if(clock()<resendAt)throw new Error('Wait before requesting another code.');
  const value=address.trim(),invalid=authInputError('reset',value,'','');
  if(invalid)throw new Error(invalid);
  if(stage==='code'&&value!==email)throw new Error('Start again to use another email.');
  resendAt=clock()+RESEND_MS;
  await api.request(value);if(!closed){email=value;stage='code';}
 });}
 async function verify(code:string){await exclusive(async()=>{
  if(stage!=='code'||!/^\d{6}$/.test(code))throw new Error('Enter the six-digit email code.');
  let result;
  try{result=await api.verify(email,code);}catch(e){await api.discard().catch(()=>{});throw e;}
  const now=clock();
  if(closed||!result.userId||result.email.toLowerCase()!==email.toLowerCase()||(expectedUserId&&result.userId!==expectedUserId)||!Number.isFinite(result.expiresAt)||result.expiresAt<=now){
   await api.discard().catch(()=>{});throw new Error('Verification could not be completed. Request a new code.');
  }
  until=Math.min(result.expiresAt,now+RESET_WINDOW_MS);stage='password';
 });}
 async function revoke(){if(stage!=='revoke')throw new Error('Password has not been updated.');await api.revoke();stage='done';}
 async function save(password:string,repeat:string){await exclusive(async()=>{
  if(stage!=='password')throw new Error('Verify your recovery code first.');
  if(clock()>=until){await api.discard().catch(()=>{});stage='code';until=0;throw new Error('Recovery authorization expired. Request a new code.');}
  if(password.length<8||password!==repeat)throw new Error('Use at least eight characters and matching passwords.');
  await api.update(password);stage='revoke';await revoke();
 });}
 async function retryRevocation(){await exclusive(revoke);}
 async function close(){closed=true;if(!busy&&stage!=='done')await api.discard().catch(()=>{});}
 return {snapshot,request,verify,save,retryRevocation,close};
}
