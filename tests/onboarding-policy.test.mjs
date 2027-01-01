import test from 'node:test';
import assert from 'node:assert/strict';
import {adapter} from './repository.test.mjs';
import {migrate,writePreference,readPreference,updateSettings} from '../src/repository.ts';
import {availabilityPatch,onboardingPatch,authInputError} from '../src/onboarding-policy.ts';
test('skip ignores invalid abandoned edits and preserves earlier preferences',async()=>{
 const {db,native}=adapter();try{await migrate(db);const before={from:'08:00',to:'18:00',availabilityConfirmed:true,auraConsent:false,interests:['Creative']};await writePreference(db,'settings',before);
 await updateSettings(db,onboardingPatch(['Social'],'nonsense','',true,true));
 assert.deepEqual(await readPreference(db,'settings',{}),{...before,onboarded:true});
 }finally{native.close();}
});
test('availability validates same-day wall-clock ordering without a fixed calendar date',()=>{
 assert.deepEqual(availabilityPatch('08:00','19:00',false),{from:'08:00',to:'19:00',availabilityConfirmed:false});
 for(const [a,b] of [['24:00','23:00'],['12:00','12:00'],['22:00','06:00'],['7:00','08:00']])assert.throws(()=>availabilityPatch(a,b,true));
 assert.deepEqual(onboardingPatch(['Creative','Creative','Neutral','invalid'],'08:00','17:00',true).interests,['Creative']);
});
test('onboarding patches cannot restore revoked AURA consent',async()=>{
 const {db,native}=adapter();try{await migrate(db);await writePreference(db,'settings',{auraConsent:true,auraSchedule:true,name:'Synthetic'});
 const patch=onboardingPatch(['Creative'],'08:00','17:00',false);
 await updateSettings(db,{auraConsent:false,auraSchedule:false});
 await updateSettings(db,patch);
 const result=await readPreference(db,'settings',{});assert.equal(result.auraConsent,false);assert.equal(result.auraSchedule,false);assert.equal(result.name,'Synthetic');assert.equal(result.availabilityConfirmed,false);
 }finally{native.close();}
});
test('auth validates signup and reset without imposing new password rules on existing accounts',()=>{
 assert.equal(authInputError('signin','example@example.invalid','old',''),null);
 assert.equal(authInputError('reset','example@example.invalid','',''),null);
 assert.ok(authInputError('signup','example@example.invalid','short','short'));
 assert.ok(authInputError('signup','example@example.invalid','longpassword','mismatch'));
 assert.equal(authInputError('signup','example@example.invalid','longpassword','longpassword'),null);
 assert.ok(authInputError('reset','invalid','',''));
});
