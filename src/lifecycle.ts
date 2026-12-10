import type {Status} from './domain.ts';
const transitions:Record<Status,readonly Status[]>={
 planned:['started','paused','completed','abandoned'],
 started:['paused','completed','abandoned'],
 paused:['planned','started','completed','abandoned'],
 completed:['planned'],
 abandoned:['planned'],
};
export const permittedTransitions=(status:Status)=>transitions[status];
export function assertTransition(from:Status,to:Status){if(from!==to&&!transitions[from].includes(to))throw new Error('This commitment cannot move from '+from+' to '+to+'. Restore it as planned first.');}
