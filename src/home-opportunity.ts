import type {Interval} from './domain.ts';
import {rankActivities} from './catalog.ts';
/** Primary Home suggestions need a 45-minute window and a candidate including both buffers. */
export function homeOpportunity(gaps:Interval[],interests:string[],buffer:number){
 for(const gap of gaps){if(gap.end-gap.start<45*60000)continue;const options=rankActivities({interests},gap,buffer);if(options.length)return {gap,options};}
 return undefined;
}
