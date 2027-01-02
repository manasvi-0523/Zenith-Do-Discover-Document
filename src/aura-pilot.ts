import type {SQLiteDatabase} from 'expo-sqlite';
import {evaluate,type EngineSuggestion} from '../aura/src/domain.js';
import {occupied,type Task,type Session} from './domain.ts';
import {newId} from './ids.ts';
import {readPreference,writePreference,listTasks,listSessions} from './repository.ts';

export const PILOT_VERSION='aura-v1-focus6';
const DAY=86400000, MIN=60000, KEY='aura-pilot-v1';
export type Energy=0|1|2;
export type Estimate={task_id:string;minutes:number;energy:Energy};
export type PilotConsent={startedAt:number;enabled:boolean};
export type Proposal={id:string;until:number;minutes:number;energy:Energy;availableMinutes:number;eligible:number;suggestion:EngineSuggestion;effortEnergy:Energy};
export type SkipReason='none'|'wrong_task'|'too_long'|'too_tiring'|'not_now'|'other';
export const skipReasons:SkipReason[]=['none','wrong_task','too_long','too_tiring','not_now','other'];
type DB=Pick<SQLiteDatabase,'getAllAsync'|'getFirstAsync'|'runAsync'>;
const checkMinutes=(n:number,max:number)=>Number.isInteger(n)&&n>=1&&n<=max;
const checkEnergy=(n:number):n is Energy=>n===0||n===1||n===2;
export function pilotActive(c:PilotConsent|null,now=Date.now()){return !!c&&c.enabled===true&&Number.isFinite(c.startedAt)&&now>=c.startedAt&&now<c.startedAt+7*DAY;}
export const readPilotConsent=(db:SQLiteDatabase)=>readPreference<PilotConsent|null>(db,KEY,null);
export const listEstimates=(db:DB)=>db.getAllAsync<Estimate>('SELECT task_id,minutes,energy FROM aura_pilot_estimates ORDER BY task_id');
export async function startPilot(db:SQLiteDatabase,now=Date.now()){
 await db.withExclusiveTransactionAsync(async tx=>{
  if(await readPilotConsent(tx))throw new Error('Delete the previous pilot before starting another.');
  await writePreference(tx,KEY,{startedAt:now,enabled:true});
 });
}
export async function stopPilot(db:SQLiteDatabase){
 await db.withExclusiveTransactionAsync(async tx=>{const c=await readPilotConsent(tx);if(c)await writePreference(tx,KEY,{...c,enabled:false});});
}
export async function deletePilot(db:SQLiteDatabase){
 await db.withExclusiveTransactionAsync(async tx=>{await tx.execAsync("DELETE FROM aura_pilot_feedback; DELETE FROM aura_pilot_estimates; DELETE FROM preferences WHERE key='aura-pilot-v1';");});
}
export async function saveEstimate(db:SQLiteDatabase,estimate:Estimate,now=Date.now()){
 if(!checkMinutes(estimate.minutes,180)||!checkEnergy(estimate.energy))throw new Error('Enter 1–180 minutes and an energy level.');
 await db.withExclusiveTransactionAsync(async tx=>{
  if(!pilotActive(await readPilotConsent(tx),now))throw new Error('The pilot is not active.');
  const task=await tx.getFirstAsync<Task>('SELECT * FROM tasks WHERE id=? AND completed=0',estimate.task_id);
  if(!task)throw new Error('Choose an open task.');
  await tx.runAsync('INSERT INTO aura_pilot_estimates(task_id,minutes,energy) VALUES(?,?,?) ON CONFLICT(task_id) DO UPDATE SET minutes=excluded.minutes,energy=excluded.energy',estimate.task_id,estimate.minutes,estimate.energy);
 });
}
export function recommend(tasks:Task[],sessions:Session[],estimates:Estimate[],until:number,energy:Energy,now:number){
 if(!checkEnergy(energy)||!Number.isFinite(until)||until<=now||until-now>720*MIN) return null;
 const byId=new Map(estimates.map(e=>[e.task_id,e]));
 // Zenith does not yet store goal priority or dependency metadata on tasks. Use one neutral goal.
 // Only explicit effort estimates participate. Do not infer energy/duration from title or private data.
 const mapped=tasks.flatMap(task=>{
  const e=byId.get(task.id);
  return task.completed||!e||!checkMinutes(e.minutes,180)||!checkEnergy(e.energy)||!Number.isInteger(task.importance)||task.importance<1||task.importance>3 ? [] :
  [{id:task.id,goalId:'mobile',title:task.title,nextStep:task.title,minutes:e.minutes,energy:e.energy,priority:task.importance,deadline:task.deadline,dependencies:[],obstacle:'',checkpoint:'',deferUntil:null,done:false}];
 });
 // Merge overlapping protected intervals, since the standalone evaluator expects ordered commitments.
 const commitments:{start:number;end:number}[]=[];
 for(const interval of sessions.filter(s=>s.status!=='abandoned'&&s.status!=='paused').map(occupied).filter(s=>s.end>now).sort((a,b)=>a.start-b.start)){
  const last=commitments.at(-1);
  if(last&&interval.start<=last.end)last.end=Math.max(last.end,interval.end);else commitments.push({...interval});
 }
 const r=evaluate({goals:[{id:'mobile',priority:3}],tasks:mapped,commitments,memory:[],context:{until,energy},active:null},now);
 return {...r,effortEnergy:r.suggestion?byId.get(r.suggestion.taskId)?.energy:undefined};
}
export async function proposeMobile(db:SQLiteDatabase,minutes:number,energy:Energy,now=Date.now()):Promise<Proposal|null>{
 if(!checkMinutes(minutes,720)||!checkEnergy(energy))throw new Error('Enter 1–720 free minutes and your current energy.');
 let result:Proposal|null=null;
 await db.withExclusiveTransactionAsync(async tx=>{
  if(!pilotActive(await readPilotConsent(tx),now))throw new Error('The pilot is not active.');
  const until=now+minutes*MIN;
  const r=recommend(await listTasks(tx),await listSessions(tx),await listEstimates(tx),until,energy,now);
  if(r?.suggestion&&r.effortEnergy!==undefined)result={id:newId(),until,minutes,energy,availableMinutes:r.availableMinutes,eligible:r.eligibility.eligible,suggestion:r.suggestion,effortEnergy:r.effortEnergy};
 });
 return result;
}
export async function decideMobile(db:SQLiteDatabase,p:Proposal,decision:'accept'|'skip',reason:SkipReason='none',now=Date.now()){
 if(!['accept','skip'].includes(decision)||!skipReasons.includes(reason))throw new Error('Invalid feedback.');
 await db.withExclusiveTransactionAsync(async tx=>{
  const prior=await tx.getFirstAsync<{decision:string}>('SELECT decision FROM aura_pilot_feedback WHERE id=?',p.id);
  if(prior){if(prior.decision!==decision)throw new Error('This suggestion has already been decided.');return;}
  const c=await readPilotConsent(tx);
  if(!c||!pilotActive(c,now))throw new Error('The pilot has ended or was stopped.');
  if(decision==='accept'){
   const r=recommend(await listTasks(tx),await listSessions(tx),await listEstimates(tx),p.until,p.energy,now);
   if(!r?.suggestion||r.suggestion.taskId!==p.suggestion.taskId||r.suggestion.title!==p.suggestion.title||r.suggestion.minutes!==p.suggestion.minutes||r.suggestion.score!==p.suggestion.score||r.effortEnergy!==p.effortEnergy)
    throw new Error('This suggestion is no longer current. Skip it or request a fresh one.');
  }
  // Explicitly allowlist numeric features only. No task title, task/account ID, goal, chat, memory or schedule text.
  const sc=p.suggestion.scoreComponents;
  const details={version:PILOT_VERSION,freeMinutes:p.minutes,availableMinutes:p.availableMinutes,energy:p.energy,effortMinutes:p.suggestion.minutes,effortEnergy:p.effortEnergy,eligible:p.eligible,score:p.suggestion.score,components:{deadline:sc.deadline,taskPriority:sc.taskPriority,goalPriority:sc.goalPriority,checkpoint:sc.checkpoint,shortTask:sc.shortTask,focusGoal:sc.focusGoal,preferredGoal:sc.preferredGoal},skipReason:decision==='skip'?reason:'none'};
  await tx.runAsync('INSERT INTO aura_pilot_feedback(id,day,decision,details) VALUES(?,?,?,?)',p.id,Math.floor((now-c.startedAt)/DAY)+1,decision,JSON.stringify(details));
 });
}
export async function exportPilot(db:DB){
 const rows=await db.getAllAsync<{day:number;decision:string;details:string}>('SELECT day,decision,details FROM aura_pilot_feedback ORDER BY rowid');
 return JSON.stringify({format:'aura-pilot-v1',events:rows.map(r=>({day:r.day,decision:r.decision,...JSON.parse(r.details)}))},null,2);
}
