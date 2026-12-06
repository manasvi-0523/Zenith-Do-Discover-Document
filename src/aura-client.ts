export type Turn={role:'user'|'assistant';content:string};
export type AuraReply={reply:string;model:string};
export function requestBody(message:string,history:Turn[]){if(!message.trim()||message.length>4000)throw new Error('Keep the message within 4,000 characters.');const pairs=history.slice(-4).map(t=>({role:t.role,content:t.content.slice(0,800)}));if(pairs.length%2||pairs.some((t,i)=>t.role!==(i%2===0?'user':'assistant')||!t.content.trim()))throw new Error('Conversation history is incomplete. Clear it and retry.');return {message:message.trim(),history:pairs};}
export function parseReply(value:unknown):AuraReply {const v=value as Record<string,unknown>|null;if(!v||v.success!==true||v.source!=='openrouter'||typeof v.reply!=='string'||!v.reply.trim()||v.reply.length>16000||typeof v.model!=='string'||!v.model.trim())throw new Error('AURA returned an invalid response. Retry without changing your records.');return {reply:v.reply,model:v.model};}
export async function callAura(token:string,key:string,message:string,history:Turn[],signal:AbortSignal,transport:typeof fetch=fetch):Promise<AuraReply>{
 if(!token||!key)throw new Error('Sign in again before asking AURA.');
 const response=await transport('https://ucjpflsbmuokfatifdvu.supabase.co/functions/v1/aura-intelligence',{method:'POST',headers:{Authorization:'Bearer '+token,apikey:key,'Content-Type':'application/json'},body:JSON.stringify(requestBody(message,history)),signal});
 if(!response.ok)throw new Error(response.status===401?'Your session expired. Sign in again.':response.status===429?'AURA’s free request budget is temporarily exhausted. Try later.':response.status===504?'AURA timed out. Your records are unchanged.':'AURA is unavailable. Check your connection and retry.');
 const raw=await response.text();if(raw.length>40000)throw new Error('AURA response exceeded the safe size.');let value:unknown;try{value=JSON.parse(raw);}catch{throw new Error('AURA returned unreadable data.');}return parseReply(value);
}
