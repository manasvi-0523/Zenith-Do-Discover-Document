import test from 'node:test';
import assert from 'node:assert/strict';
import {contextualDay,dayCopy} from '../src/contextual-day.ts';
import {homeOpportunity} from '../src/home-opportunity.ts';
const now=new Date(2026,11,11,13,0).getTime();
const base={now,sessions:[],hasOpportunity:true,availabilityConfirmed:true};
const session=(status,start,end)=>({id:'test',title:'Generic experience',kind:'experience',status,start,end,activityId:null,taskId:null,buffer:0,dimension:'Creative',revision:1,approvalKey:'test'});
test('contextual presentation uses recorded evidence, not inferred demographics',()=>{
 assert.equal(contextualDay(base),'opportunity');
 assert.equal(contextualDay({...base,hasOpportunity:false,availabilityConfirmed:false}),'quiet');
 assert.equal(contextualDay({...base,now:new Date(2026,11,11,8).getTime()}),'morning');
 assert.equal(contextualDay({...base,now:new Date(2026,11,11,21).getTime()}),'evening');
 assert.equal(contextualDay({...base,now:new Date(2026,11,12,13).getTime()}),'weekend');
 assert.equal(contextualDay({...base,sessions:[session('planned',now+30*60000,now+90*60000)]}),'upcoming');
 assert.equal(contextualDay({...base,sessions:[session('completed',now-60*60000,now-15*60000)]}),'completed');
 assert.equal(contextualDay({...base,sessions:[session('started',now-15*60000,now+30*60000)]}),'busy');
 assert.equal(contextualDay({...base,offline:true}),'offline');
 for(const mood of Object.keys(dayCopy))assert.ok(dayCopy[mood].quote.length);
});
test('primary recommendation requires 45 minutes and fits both buffers',()=>{
 assert.equal(homeOpportunity([{start:now,end:now+44*60000}],[],0),undefined);
 const result=homeOpportunity([{start:now,end:now+60*60000}],['Creative'],10);
 assert.ok(result?.options.length);
 assert.ok(result.options.every(a=>a.minutes+20<=60));
 assert.equal(homeOpportunity([{start:now,end:now+45*60000}],[],30),undefined);
});
