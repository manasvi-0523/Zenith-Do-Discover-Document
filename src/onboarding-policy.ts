import {dimensions} from './theme-tokens.ts';
export type Availability={from:string;to:string;availabilityConfirmed:boolean};
export function availabilityPatch(from:string,to:string,confirmed:boolean):Availability{
 const start=from.trim(),end=to.trim();
 if(!/^([01]\d|2[0-3]):[0-5]\d$/.test(start)||!/^([01]\d|2[0-3]):[0-5]\d$/.test(end)||end<=start)throw new Error('Use 24-hour times (HH:MM); availability must end after it starts.');
 return {from:start,to:end,availabilityConfirmed:confirmed===true};
}
export function onboardingPatch(interests:string[],from:string,to:string,confirmed:boolean,skip=false){
 // Skipping does not validate or save abandoned edits, grant permission, or erase existing preferences.
 if(skip)return {onboarded:true};
 const valid=Array.from(new Set(interests)).filter(x=>x!=='Neutral'&&Object.prototype.hasOwnProperty.call(dimensions,x));
 return {onboarded:true,interests:valid,...availabilityPatch(from,to,confirmed)};
}
export type AuthMode='signin'|'signup'|'reset';
export function authInputError(mode:AuthMode,email:string,password:string,repeat:string):string|null{
 const address=email.trim();
 if(address.length>254||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address))return 'Enter a valid email address.';
 if(mode==='reset')return null;
 if(!password)return 'Enter your password.';
 if(mode==='signup'&&password.length<8)return 'Choose a password with at least 8 characters.';
 if(mode==='signup'&&password!==repeat)return 'Passwords must match.';
 return null;
}
