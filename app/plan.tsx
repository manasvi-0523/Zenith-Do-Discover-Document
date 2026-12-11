import React,{useState} from 'react';
import {useLocalSearchParams,useRouter} from 'expo-router';
import {Screen,Header,Title,Body,Card,Field,Button,Row,Chip,Loading,ErrorCard} from '../src/ui';
import {useData} from '../src/data';
import {activities} from '../src/catalog';
import {atLocal,localDate,shiftDay,dayWindow,freeGaps,conflicts,occupied,kinds,type Session,type Kind} from '../src/domain';
import {putSession,putTask,putWeeklyCommitments} from '../src/repository';
import {newId} from '../src/ids';
import {dimensions} from '../src/theme-tokens';
import {checkDependency,weeklyOccurrences} from '../src/commitment-series';
export default function Plan(){const d=useData();return !d.ready?<Screen><Loading/></Screen>:<Editor/>;}
function Editor(){
 const d=useData(),router=useRouter(),params=useLocalSearchParams<{id?:string;activityId?:string;start?:string;date?:string;mode?:string;taskId?:string;title?:string;minutes?:string;journeyId?:string;aspirationId?:string}>(),existing=d.sessions.find(s=>s.id===params.id),task=d.tasks.find(t=>t.id===params.taskId),a=activities.find(x=>x.id===(params.activityId??existing?.activityId));
 const taskMode=params.mode==='task'||(Boolean(task)&&params.mode!=='session'),startDate=new Date(existing?.start??Math.ceil((Number(params.start)||Date.now())/60000)*60000);
 const [id]=useState(existing?.id??(taskMode?task?.id:undefined)??newId()),[title,setTitle]=useState(existing?.title??task?.title??a?.title??params.title??''),[date,setDate]=useState(params.date??localDate(startDate)),[time,setTime]=useState(startDate.toTimeString().slice(0,5)),[endDate,setEndDate]=useState(existing?localDate(new Date(existing.end)):''),[endTime,setEndTime]=useState(existing?new Date(existing.end).toTimeString().slice(0,5):''),[minutes,setMinutes]=useState(String(a?.minutes??params.minutes??60)),[buffer,setBuffer]=useState(String(existing?.buffer??d.preferences.buffer)),[kind,setKind]=useState<Kind>(existing?.kind??(a?'experience':params.mode==='session'?'session':'event')),[dimension,setDimension]=useState(existing?.dimension??a?.dimension??'Neutral'),[deadline,setDeadline]=useState(task?.deadline?localDate(new Date(task.deadline)):''),[importance,setImportance]=useState(task?.importance??2),[review,setReview]=useState<Session|null>(null),[message,setMessage]=useState(''),[journeyIds,setJourneyIds]=useState<string[]>(existing?d.journeySessions.filter(l=>l.session_id===existing.id).map(l=>l.journey_id):params.journeyId?[params.journeyId]:[]);
 const [allDay,setAllDay]=useState(Boolean(existing?.allDay)),[weekCount,setWeekCount]=useState('1'),[dependsOn,setDependsOn]=useState(existing?.dependsOn??''),[dependencyPicker,setDependencyPicker]=useState(false),[subtask,setSubtask]=useState(existing?.subtask??'');
 function prepare(){setMessage('');try{
  if(!title.trim())throw new Error('Give this plan a title.');
  const start=atLocal(date,allDay?'00:00':time),duration=Number(minutes),bufferMinutes=allDay?0:Number(buffer);
  if(!allDay&&(!Number.isInteger(duration)||duration<1||duration>1440))throw new Error('Duration must be 1–1,440 minutes.');
  const end=allDay?atLocal(shiftDay(date,1),'00:00'):endTime?atLocal(endDate||date,endTime):start+duration*60000;
  const s:Session={id,title,kind,status:existing?.status??'planned',start,end,buffer:bufferMinutes,dimension,activityId:existing?.activityId??a?.id??null,taskId:existing?.taskId??(!taskMode?params.taskId??null:null),revision:existing?.revision??0,approvalKey:existing?.approvalKey??id,completedAt:existing?.completedAt??null,allDay:allDay?1:0,seriesId:existing?.seriesId,dependsOn:dependsOn||null,subtask,subtaskDone:existing?.subtask===subtask?existing?.subtaskDone:0};
  if(end<=start)throw new Error('For an overnight plan, enter the next date and an end time.');
  if(!Number.isInteger(bufferMinutes)||bufferMinutes<0||bufferMinutes>120)throw new Error('Buffer must be 0–120 minutes.');
  if(allDay&&!['event','rest'].includes(kind))throw new Error('Choose event or rest for all-day commitments.');
  for(const occurrence of weeklyOccurrences(s,Number(weekCount))){
   checkDependency(occurrence,d.sessions,existing);
   const collisions=conflicts(occupied(occurrence),d.sessions,occurrence.id);
   if(collisions.length)throw new Error(new Date(occurrence.start).toLocaleDateString()+': overlaps '+collisions.map(x=>x.title).join(', ')+'.');
  }
  if(a&&(!existing||existing.start!==start||existing.end!==end)&&end-start<a.minutes*60000)throw new Error('This SideQuest needs at least '+a.minutes+' minutes.');
  if(a&&(!existing||existing.start!==start||existing.end!==end||existing.buffer!==bufferMinutes)){if(start<Date.now()-60000)throw new Error('Choose a future time for this experience.');const w=dayWindow(date,d.preferences.from,d.preferences.to);if(occupied(s).start<w.start||occupied(s).end>w.end)throw new Error('The activity and buffer must fit your availability.');}
  setReview(s);
 }catch(e){setMessage(e instanceof Error?e.message:'Check this plan.');}}
 async function saveTask(){setMessage('');let due:number|null=null;try{if(deadline)due=atLocal(deadline,'23:59');}catch(e){setMessage(e instanceof Error?e.message:'Invalid date');return;}
  if(await d.run(()=>putTask(d.db,{id,title,deadline:due,importance,completed:task?.completed??0})))router.replace('/progress');
 }
 async function approve(){if(!review)return;
  if(a&&(!existing||existing.start!==review.start||existing.end!==review.end||existing.buffer!==review.buffer)&&review.start<Date.now()-60000){setMessage('This time has passed. Review a new time.');setReview(null);return;}
  if(await d.run(()=>Number(weekCount)>1?putWeeklyCommitments(d.db,weeklyOccurrences(review,Number(weekCount)),journeyIds):putSession(d.db,review,existing?.revision,journeyIds,params.aspirationId)))router.replace({pathname:'/session',params:{id:review.id}});
 }
 return <Screen><Header title={taskMode?'Task & deadline':existing?'Edit plan':'Make room for it'}/>{d.error&&<ErrorCard message={d.error}/>}<Body>{taskMode?'A task can have several sessions. Finishing a session never completes its task automatically.':'Your time, your decision. Existing commitments and rest stay protected.'}</Body>
 {!review?<><Field accessibilityLabel="Title" placeholder="What would you like to do?" maxLength={160} value={title} onChangeText={setTitle}/>
 {taskMode?<><Field accessibilityLabel="Deadline YYYY-MM-DD optional" placeholder="Deadline YYYY-MM-DD · optional" value={deadline} onChangeText={setDeadline}/><Body muted>Deadline is end of this local day. Your device timezone: {Intl.DateTimeFormat().resolvedOptions().timeZone}.</Body><Row>{[1,2,3].map(i=><Chip key={i} label={['','Low','Important','Highest'][i]!} selected={importance===i} onPress={()=>setImportance(i)}/>)}</Row><Button disabled={d.busy||!title.trim()} label="Save task" onPress={()=>void saveTask()}/></>:<>
 <Row>{(a?['experience' as const]:kinds).map(k=><Chip key={k} label={k} selected={kind===k} onPress={()=>{setKind(k);if(k!=='event'&&k!=='rest')setAllDay(false);}}/>)}</Row>{!a&&(kind==='event'||kind==='rest')&&<Chip label="All-day commitment" selected={allDay} onPress={()=>setAllDay(!allDay)}/>}<Body muted>{allDay?'Date · blocks the full day':'Start · YYYY-MM-DD and 24-hour HH:MM'}</Body><Field accessibilityLabel="Start date YYYY-MM-DD" value={date} onChangeText={setDate}/>{!allDay&&<><Field accessibilityLabel="Start time HH:MM" value={time} onChangeText={setTime}/><Field accessibilityLabel="Duration in minutes" keyboardType="number-pad" value={minutes} onChangeText={setMinutes}/><Body muted>Optional explicit end · use the next date for overnight events</Body><Field accessibilityLabel="End date optional" placeholder="End date YYYY-MM-DD" value={endDate} onChangeText={setEndDate}/><Field accessibilityLabel="End time optional" placeholder="End time HH:MM" value={endTime} onChangeText={setEndTime}/><Body muted>Travel / buffer · minutes before and after</Body><Field accessibilityLabel="Buffer minutes each side" keyboardType="number-pad" value={buffer} onChangeText={setBuffer}/></>}
 <Field accessibilityLabel="Optional subtask" placeholder="Subtask · optional" maxLength={120} value={subtask} onChangeText={setSubtask}/>
 {!existing&&!params.aspirationId&&<><Body muted>Weekly occurrences · 1–12, each editable separately</Body><Field accessibilityLabel="Weekly occurrences" keyboardType="number-pad" value={weekCount} onChangeText={setWeekCount}/></>}
 <Chip label={dependsOn?'Prerequisite selected':'Add prerequisite'} selected={Boolean(dependsOn)} onPress={()=>setDependencyPicker(!dependencyPicker)}/>
 {dependencyPicker&&<Row><Chip label="None" selected={!dependsOn} onPress={()=>setDependsOn('')}/>{d.sessions.filter(s=>s.id!==id&&s.status!=='abandoned').map(s=><Chip key={s.id} label={s.title+' · '+localDate(new Date(s.start))} selected={s.id===dependsOn} onPress={()=>setDependsOn(s.id)}/>)}</Row>}
 <Row>{Object.keys(dimensions).map(x=><Chip key={x} label={x} selected={dimension===x} onPress={()=>setDimension(x)}/>)}</Row><Body muted>Part of a Journey · optional</Body><Row>{d.journeys.map(j=><Chip key={j.id} label={j.title} selected={journeyIds.includes(j.id)} onPress={()=>setJourneyIds(journeyIds.includes(j.id)?journeyIds.filter(id=>id!==j.id):[...journeyIds,j.id])}/>)}</Row><Body muted>Timezone: {Intl.DateTimeFormat().resolvedOptions().timeZone}.</Body><Button label="Review plan" disabled={d.busy||!title.trim()} onPress={prepare}/></>}
 </>:<Card><Body muted>REVIEW · NOTHING SAVED YET</Body><Title small>{review.title}</Title><Body>{new Date(review.start).toLocaleString()} → {new Date(review.end).toLocaleString()}</Body><Body>{review.allDay?'All-day · blocks availability':review.buffer+' min before and after · '+review.kind}</Body>{Number(weekCount)>1&&<Body>{weekCount} weekly occurrences ending {localDate(new Date(weeklyOccurrences(review,Number(weekCount)).at(-1)!.start))}.</Body>}{Boolean(journeyIds.length)&&<Body>Journeys · {d.journeys.filter(j=>journeyIds.includes(j.id)).map(j=>j.title).join(', ')}</Body>}<Body>No recorded conflict. {d.preferences.availabilityConfirmed?'Check that this still suits you.':'Your calendar may be incomplete; confirm that you are available.'}</Body><Button disabled={d.busy} label={d.busy?'Saving…':'Approve & save commitment'} onPress={()=>void approve()}/><Button secondary disabled={d.busy} label="Change details" onPress={()=>setReview(null)}/></Card>}
 {message&&<ErrorCard message={message}/>}<Button secondary label="Cancel" disabled={d.busy} onPress={()=>router.back()}/></Screen>;
}
