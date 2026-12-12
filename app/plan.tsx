import {deadlineLabel,deadlineOptions,parseDeadline} from '../src/deadline-rules';
import React,{useState} from 'react';
import {useLocalSearchParams,useRouter} from 'expo-router';
import {Text,View} from 'react-native';
import {Screen,Header,Title,Body,Card,Field,Button,Row,Chip,Loading,ErrorCard} from '../src/ui';
import {useData} from '../src/data';
import {activities} from '../src/catalog';
import {atLocal,localDate,shiftDay,dayWindow,conflicts,occupied,kinds,expandRecurrence,validateSession,type Session,type Kind} from '../src/domain';
import {putSession,putSessionSeries,putTask} from '../src/repository';
import {newId} from '../src/ids';
import {dimensions} from '../src/theme-tokens';
import {useTheme} from '../src/theme';

export default function Plan(){const d=useData();const {taskId,mode}=useLocalSearchParams<{taskId?:string;mode?:string}>();return !d.ready?<Screen><Loading/></Screen>:taskId&&mode!=='session'&&!d.tasks.some(t=>t.id===taskId)?<Screen><Header title="Task unavailable"/><Body>This task is no longer in this workspace.</Body></Screen>:<Editor key={taskId??'new'}/>;}
function Editor(){
 const d=useData(),router=useRouter(),{colors}=useTheme();
 const params=useLocalSearchParams<{id?:string;activityId?:string;start?:string;date?:string;mode?:string;taskId?:string;title?:string;minutes?:string;journeyId?:string;aspirationId?:string}>();
 const existing=d.sessions.find(s=>s.id===params.id),task=d.tasks.find(t=>t.id===params.taskId),activity=activities.find(x=>x.id===(params.activityId??existing?.activityId));
 const taskMode=params.mode==='task'||(Boolean(task)&&params.mode!=='session'),startDate=new Date(Number(params.start)||existing?.start||Date.now());
 const [id]=useState(existing?.id??(taskMode?task?.id:undefined)??newId());
 const [title,setTitle]=useState(existing?.title??task?.title??activity?.title??params.title??'');
 const [date,setDate]=useState(params.date??localDate(startDate)),[time,setTime]=useState(startDate.toTimeString().slice(0,5));
 const [endDate,setEndDate]=useState(existing&&!existing.allDay?localDate(new Date(existing.end)):''),[endTime,setEndTime]=useState(existing&&!existing.allDay?new Date(existing.end).toTimeString().slice(0,5):'');
 const [minutes,setMinutes]=useState(String(activity?.minutes??params.minutes??60)),[buffer,setBuffer]=useState(String(existing?.buffer??d.preferences.buffer));
 const [kind,setKind]=useState<Kind>(existing?.kind??(activity?'experience':params.mode==='session'?'session':'event')),[dimension,setDimension]=useState(existing?.dimension??activity?.dimension??'Neutral');
 const options=task?deadlineOptions(task):null;
 const [deadline,setDeadline]=useState(options?.day??(task?.deadline!=null?localDate(new Date(task.deadline)):'')),[deadlineTime,setDeadlineTime]=useState(!options?.day&&task?.deadline!=null?new Date(task.deadline).toTimeString().slice(0,5):''),[finalAlert,setFinalAlert]=useState(options?.final??false),[importance,setImportance]=useState(task?.importance??2),[dependencyIds,setDependencyIds]=useState(task?.dependencyIds??[]);
 const [taskId,setTaskId]=useState<string|null>(existing?.taskId??(!taskMode?params.taskId??null:null));
 const [allDay,setAllDay]=useState(Boolean(existing?.allDay)),[repeat,setRepeat]=useState<'none'|'daily'|'weekly'>('none'),[count,setCount]=useState('4');
 const [subtasks,setSubtasks]=useState(existing?.subtasks?.map(s=>s.title).join('\n')??''),[review,setReview]=useState<Session[]|null>(null),[message,setMessage]=useState(''),[journeyIds,setJourneyIds]=useState<string[]>(existing?d.journeySessions.filter(l=>l.session_id===existing.id).map(l=>l.journey_id):params.journeyId?[params.journeyId]:[]);

 function prepare(){
  setMessage('');
  try{
   if(!title.trim())throw new Error('Give this plan a title.');
   const start=atLocal(date,allDay?'00:00':time),duration=Number(minutes),bufferMinutes=allDay?0:Number(buffer);
   if(!allDay&&(!Number.isInteger(duration)||duration<1||duration>1440))throw new Error('Duration must be 1–1,440 minutes.');
   const end=allDay?atLocal(shiftDay(date,1),'00:00'):endTime?atLocal(endDate||date,endTime):start+duration*60000;
   const checklist=subtasks.split('\n').map(s=>s.trim()).filter(Boolean).map((value,index)=>{
    const old=existing?.subtasks?.[index];return {id:old?.id??id+'-sub-'+index,title:value,completed:old?.title===value?old.completed:false};
   });
   const base:Session={id,title,kind,status:existing?.status??'planned',start,end,buffer:bufferMinutes,dimension,activityId:activity?.id??null,taskId,revision:existing?.revision??0,approvalKey:existing?.approvalKey??id,completedAt:existing?.completedAt??null,allDay,subtasks:checklist,recurrence:existing?.recurrence??null};
   validateSession(base);
   const candidates=!existing&&repeat!=='none'?expandRecurrence(base,repeat,Number(count)):[base];
   const checked=d.sessions.filter(s=>s.id!==base.id);
   for(const s of candidates){
    const collisions=conflicts(occupied(s),checked,s.id);
    if(s.status!=='abandoned'&&s.status!=='paused'&&collisions.length)throw new Error(new Date(s.start).toLocaleDateString()+': overlaps '+collisions.map(x=>x.title).join(', ')+'. Confirmed plans stay protected.');
    if(activity){
     if(s.end-s.start<activity.minutes*60000)throw new Error('This SideQuest needs at least '+activity.minutes+' minutes.');
     if(s.start<Date.now()-60000&&!existing)throw new Error('Choose a future time for this experience.');
     if(!allDay){const available=dayWindow(localDate(new Date(s.start)),d.preferences.from,d.preferences.to);if(occupied(s).start<available.start||occupied(s).end>available.end)throw new Error('The experience and its travel / preparation must fit your available hours.');}
    }
    checked.push(s);
   }
   setReview(candidates);
  }catch(e){setMessage(e instanceof Error?e.message:'Check this plan.');}
 }
 async function saveTask(){
  setMessage('');
  try{const due=parseDeadline(deadline,deadlineTime,finalAlert);
   if(await d.run(()=>putTask(d.db,{id,title,...due,importance,completed:task?.completed??0,dependencyIds})))router.replace('/tasks');
  }catch(e){setMessage(e instanceof Error?e.message:'Invalid deadline');}
 }
 async function approve(){
  if(!review)return;
  if(activity&&!existing&&review[0]!.start<Date.now()-60000){setMessage('This time has passed. Review a new time.');setReview(null);return;}
  const approved=await d.run(()=>review.length>1?putSessionSeries(d.db,review,journeyIds):putSession(d.db,review[0]!,existing?.revision,journeyIds,params.aspirationId));
  if(approved)router.replace({pathname:'/session',params:{id:review[0]!.id}});
 }
 return <Screen><Header title={taskMode?'Task & deadline':existing?'Edit commitment':'Make room for it'}/>
  {d.error&&<ErrorCard message={d.error}/>}
  <Body muted>{taskMode?'A task can have several sessions. Its deadline and prerequisites stay separate from its scheduled time.':existing?.recurrence?'You are editing this occurrence. Other confirmed dates keep their times.':'Review the time before anything is added. Your confirmed commitments stay protected.'}</Body>
  {!review?<>
   <Field accessibilityLabel="Title" placeholder="What would you like to do?" maxLength={160} value={title} onChangeText={setTitle}/>
   {taskMode?<>
    <Field accessibilityLabel="Deadline YYYY-MM-DD optional" placeholder="Deadline YYYY-MM-DD · optional" value={deadline} onChangeText={setDeadline}/>
    {Boolean(deadline.trim())&&<><Field accessibilityLabel="Deadline time HH:MM optional" placeholder="Time HH:MM · optional" value={deadlineTime} onChangeText={setDeadlineTime}/><Body muted>{deadlineTime.trim()?'Phone reminders are set for 24 hours and 1 hour before the deadline.':'With no time set, the phone reminder is at 9 AM on the due date.'}</Body>{Boolean(deadlineTime.trim())&&<Chip label="Add a 15-minute reminder" selected={finalAlert} onPress={()=>setFinalAlert(x=>!x)}/>}</>}
    {task&&<Body muted>{task.completed?'Completed':task.deadline!==null?'Current deadline: '+deadlineLabel(task):'Open task'}</Body>}
    {!d.preferences.deadlineReminders.enabled&&<Button secondary label="Set up phone reminders" onPress={()=>router.push('/notifications')}/>}
    <Row>{[1,2,3].map(i=><Chip key={i} label={['','Low','Important','Highest'][i]!} selected={importance===i} onPress={()=>setImportance(i)}/>)}</Row>
    <Title small>Prerequisite tasks</Title><Body muted>Optional. These must be completed before you start this task’s sessions or complete the overall task.</Body>
    <Row>{d.tasks.filter(t=>t.id!==id).map(t=><Chip key={t.id} label={t.title} selected={dependencyIds.includes(t.id)} onPress={()=>setDependencyIds(ids=>ids.includes(t.id)?ids.filter(x=>x!==t.id):[...ids,t.id])}/>)}</Row>
    <Button disabled={d.busy||!title.trim()} label="Save task" onPress={()=>void saveTask()}/>
    {task&&<Button secondary disabled={d.busy} label={task.completed?'Reopen task':'Mark task done'} onPress={()=>void d.run(()=>putTask(d.db,{...task,completed:task.completed?0:1}))}/>}
   </>:<>
    <Row>{kinds.map(value=><Chip key={value} label={value} selected={kind===value} onPress={()=>setKind(value)}/>)}</Row>
    <Chip label={allDay?'All day · reserves the whole day':'Make this an all-day commitment'} selected={Boolean(allDay)} onPress={()=>setAllDay(v=>!v)}/>
    <Field accessibilityLabel="Start date YYYY-MM-DD" placeholder="YYYY-MM-DD" value={date} onChangeText={setDate}/>
    {!allDay&&<>
     <Body muted>Start time · 24-hour HH:MM</Body><Field accessibilityLabel="Start time HH:MM" value={time} onChangeText={setTime}/>
     <Body muted>Duration, or an optional explicit end time</Body><Field accessibilityLabel="Duration in minutes" keyboardType="number-pad" value={minutes} onChangeText={setMinutes}/>
     <Field accessibilityLabel="End date optional" placeholder="End date YYYY-MM-DD · optional" value={endDate} onChangeText={setEndDate}/>
     <Field accessibilityLabel="End time optional" placeholder="End time HH:MM · optional" value={endTime} onChangeText={setEndTime}/>
     <Body muted>Travel / preparation · minutes before and after</Body><Field accessibilityLabel="Buffer minutes each side" keyboardType="number-pad" value={buffer} onChangeText={setBuffer}/>
    </>}
    {!existing&&<><Title small>Repeat</Title><Row>{(['none','daily','weekly'] as const).map(value=><Chip key={value} label={value==='none'?'Does not repeat':value==='daily'?'Daily':'Weekly'} selected={repeat===value} onPress={()=>setRepeat(value)}/>)}</Row>{repeat!=='none'&&<><Body muted>Number of occurrences · 2–30, including the first</Body><Field accessibilityLabel="Number of recurring occurrences" keyboardType="number-pad" value={count} onChangeText={setCount}/></>}</>}
    {existing?.recurrence&&<Body muted>Occurrence {existing.recurrence.index+1} of {existing.recurrence.count} · {existing.recurrence.frequency}. Changes apply to this occurrence.</Body>}
    <Title small>Category</Title><Row>{Object.keys(dimensions).map(value=><Chip key={value} label={value} selected={dimension===value} onPress={()=>setDimension(value)}/>)}</Row>
    <Title small>Linked task</Title><Row><Chip label="No linked task" selected={!taskId} onPress={()=>setTaskId(null)}/>{d.tasks.map(t=><Chip key={t.id} label={t.title} selected={taskId===t.id} onPress={()=>setTaskId(t.id)}/>)}</Row>
    <Title small>Small steps</Title><Field accessibilityLabel="Optional subtasks, one per line" placeholder="Optional subtasks · one per line" multiline maxLength={3220} value={subtasks} onChangeText={setSubtasks}/>
    <Body muted>Completing these steps or this session never completes the entire task.</Body>
    <Body muted>Timezone: {Intl.DateTimeFormat().resolvedOptions().timeZone}.</Body>
    <Body muted>Link to Journeys</Body><Row>{d.journeys.map(j=><Chip key={j.id} label={j.title} selected={journeyIds.includes(j.id)} onPress={()=>setJourneyIds(ids=>ids.includes(j.id)?ids.filter(id=>id!==j.id):[...ids,j.id])}/>)}</Row><Button label="Review commitment" disabled={d.busy||!title.trim()} onPress={prepare}/>
   </>}
  </>:<Card><Body muted>REVIEW · NOTHING SAVED YET</Body><Title small>{review[0]!.title}</Title>
   {review.map((s,index)=><View key={s.id} style={{gap:4,paddingVertical:7}}><Text style={{color:colors.text,fontSize:14}}>{review.length>1?(index+1)+'. ':''}{s.allDay?new Date(s.start).toLocaleDateString()+' · All day':new Date(s.start).toLocaleString()+' → '+new Date(s.end).toLocaleString()}</Text></View>)}
   <Body>{review[0]!.buffer} minutes travel / preparation before and after · {review[0]!.kind}</Body>
   <Body>No recorded conflicts. {d.preferences.availabilityConfirmed?'Confirm these times still suit you.':'Your calendar may be incomplete; confirm you are available.'}</Body>
   <Button disabled={d.busy} label={d.busy?'Saving…':review.length>1?'Approve & save '+review.length+' commitments':'Approve & save commitment'} onPress={()=>void approve()}/>
   <Button secondary disabled={d.busy} label="Change details" onPress={()=>setReview(null)}/>
  </Card>}
  {message&&<ErrorCard message={message}/>}<Button secondary label="Cancel" disabled={d.busy} onPress={()=>router.back()}/>
 </Screen>;
}
