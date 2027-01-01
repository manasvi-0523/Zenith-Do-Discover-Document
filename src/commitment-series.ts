import {atLocal,localDate,shiftDay,type Session} from './domain.ts';

export function weeklyOccurrences(session:Session,count:number):Session[]{
 if(!Number.isInteger(count)||count<1||count>12)throw new Error('Choose between 1 and 12 weekly occurrences.');
 if(count===1)return [session];
 const start=new Date(session.start),end=new Date(session.end);
 const startTime=start.toTimeString().slice(0,5),endTime=end.toTimeString().slice(0,5);
 return Array.from({length:count},(_,index)=>{
  if(index===0)return {...session,seriesId:session.id};
  const suffix='-week-'+(index+1);
  return {...session,id:session.id+suffix,approvalKey:session.approvalKey+suffix,seriesId:session.id,
   start:atLocal(shiftDay(localDate(start),index*7),startTime),end:atLocal(shiftDay(localDate(end),index*7),endTime),subtaskDone:0};
 });
}

export function checkDependency(session:Session,all:Session[],previous?:Session|null){
 const parent=all.find(item=>item.id===session.dependsOn);
 if(session.dependsOn&&(!parent||parent.id===session.id||parent.end>session.start||parent.status==='abandoned'))throw new Error('Choose an existing prerequisite that ends before this commitment.');
 if(parent&&(session.status==='started'||session.status==='completed')&&session.status!==previous?.status&&parent.status!=='completed')throw new Error('Complete the prerequisite first: '+parent.title+'.');
 const dependents=all.filter(item=>item.dependsOn===session.id&&item.status!=='abandoned');
 if(dependents.some(item=>item.start<session.end)||session.status==='abandoned'&&dependents.length)throw new Error('Review the commitments that depend on this one before changing it.');
}
