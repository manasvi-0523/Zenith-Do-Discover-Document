import React from 'react';
import {Alert,Platform} from 'react-native';
import {useRootNavigationState,useRouter} from 'expo-router';
import * as Notifications from 'expo-notifications';
import {useData} from './data';
import {useAuth} from './auth';
import {useShowcase,showcaseDatabase} from './showcase';
import {accountDatabase} from './session-policy';
import type {Task} from './domain';
import {minute,planDeadlineReminders,oneOffDeadlineReminder,type DeadlineReminder,type ReminderPreferences} from './deadline-rules';

const channel='zenith-deadlines';
const marker='zenith.deadline/v1';
const view='view_deadline', snooze='snooze_deadline';
const viewCategory='zenith_deadline_view', snoozeCategory='zenith_deadline_snooze';
const native=Platform.OS==='android'||Platform.OS==='ios';
let pending=Promise.resolve();
let configured:Promise<unknown>|undefined;
const handled=new Set<string>();

function serialize<T>(fn:()=>Promise<T>){
 const result=pending.then(fn);
 pending=result.then(()=>{},()=>{});
 return result;
}

if(native)Notifications.setNotificationHandler({
 handleNotification:async notification=>{
  const data=payload(notification.request);
  const deadline=Boolean(data&&data.deadline>Date.now());
  return {shouldShowBanner:deadline,shouldShowList:deadline,shouldPlaySound:deadline,shouldSetBadge:false};
 },
});

async function configure(){
 if(!configured)configured=(async()=>{
  if(Platform.OS==='android')await Notifications.setNotificationChannelAsync(channel,{
   name:'Task deadlines',importance:Notifications.AndroidImportance.DEFAULT,
   lockscreenVisibility:Notifications.AndroidNotificationVisibility.PRIVATE,
  });
  const open={identifier:view,buttonTitle:'View task',options:{opensAppToForeground:true}};
  await Notifications.setNotificationCategoryAsync(viewCategory,[open]);
  await Notifications.setNotificationCategoryAsync(snoozeCategory,[open,
   {identifier:snooze,buttonTitle:'Snooze 15 min',options:{opensAppToForeground:true}},
  ]);
 })().catch(e=>{configured=undefined;throw e;});
 await configured;
}

export async function notificationPermission(request=false){
 if(!native)return false;
 await configure();
 const current=await Notifications.getPermissionsAsync();
 const allowed=(p:Notifications.NotificationPermissionsStatus)=>p.granted||
  p.ios?.status===Notifications.IosAuthorizationStatus.PROVISIONAL;
 const permission=allowed(current)||!request||!current.canAskAgain?current:await Notifications.requestPermissionsAsync();
 if(!allowed(permission))return false;
 if(Platform.OS==='android'){
  const settings=await Notifications.getNotificationChannelAsync(channel);
  return settings?.importance!==Notifications.AndroidImportance.NONE;
 }
 return true;
}

async function preciseTiming(){
 return Platform.OS==='android'&&(await Notifications.getExactAlarmPermissionsAsync().catch(()=>null))?.granted===true;
}

type Payload={source:typeof marker;scope:string;taskId:string;deadline:number;at:number;kind:DeadlineReminder['kind'];precise:boolean};
function payload(req:Notifications.NotificationRequest):Payload|null{
 const d=req.content.data;
 if(d?.source!==marker||typeof d.scope!=='string'||typeof d.taskId!=='string'||typeof d.deadline!=='number'||typeof d.at!=='number')return null;
 if(d.kind!=='day'&&d.kind!=='hour'&&d.kind!=='final'&&d.kind!=='morning'&&d.kind!=='snooze')return null;
 return {source:marker,scope:d.scope,taskId:d.taskId,deadline:d.deadline,at:d.at,kind:d.kind,precise:d.precise===true};
}
function identity(r:DeadlineReminder,scope:string){
 return [marker,scope,encodeURIComponent(r.taskId),r.kind,r.at,r.deadline].join(':');
}
async function schedule(r:DeadlineReminder,scope:string,precise:boolean){
 if(r.at<=Date.now())return;
 await Notifications.scheduleNotificationAsync({identifier:identity(r,scope),content:{
  title:r.title,body:r.body,sound:'default',categoryIdentifier:r.snooze?snoozeCategory:viewCategory,
  data:{source:marker,scope,taskId:r.taskId,deadline:r.deadline,at:r.at,kind:r.kind,precise},
 },trigger:{type:Notifications.SchedulableTriggerInputTypes.DATE,date:new Date(r.at),channelId:channel}});
}

async function scheduleOneOff(scope:string,build:()=>DeadlineReminder|null){
 return serialize(async()=>{
  if(!await notificationPermission())return false;
  const reminder=build();
  if(!reminder)return false;
  // Put the replacement in place first; a scheduler failure must not drop an earlier snooze.
  await schedule(reminder,scope,await preciseTiming());
  for(const item of await Notifications.getAllScheduledNotificationsAsync()){
   const prior=payload(item);
   if(prior?.scope===scope&&prior.taskId===reminder.taskId&&prior.kind==='snooze'&&item.identifier!==identity(reminder,scope)){
    await Notifications.cancelScheduledNotificationAsync(item.identifier);
   }
  }
  return true;
 });
}

export function useQuickDeadlineReminder(){
 const {session}=useAuth(),{showcase}=useShowcase(),{tasks,preferences}=useData();
 const scope=showcase?showcaseDatabase:session?accountDatabase(session.user.id):null;
 const latest=React.useRef({scope,tasks,preferences});
 latest.current={scope,tasks,preferences};
 return (id:string)=>scope?scheduleOneOff(scope,()=>{
  const local=latest.current;
  const task=local.scope===scope&&local.tasks.find(t=>t.id===id);
  return task?oneOffDeadlineReminder(task,local.preferences.deadlineReminders,Date.now(),5*minute):null;
 }):Promise.resolve(false);
}

async function reconcile(scope:string|null,tasks:Task[],prefs:ReminderPreferences|null){
 if(!native)return;
 const enabled=Boolean(scope&&prefs?.enabled)&&await notificationPermission();
 const precise=enabled&&await preciseTiming();
 const now=Date.now(),todo=new Map(tasks.filter(t=>!t.completed).map(task=>[task.id,task]));
 const scheduled=await Notifications.getAllScheduledNotificationsAsync();
 const existing=new Set(scheduled.map(item=>item.identifier));
 const planned=enabled&&scope&&prefs?tasks.flatMap(task=>{
  const fresh=new Set(planDeadlineReminders(task,prefs,now).map(r=>identity(r,scope)));
  return planDeadlineReminders(task,prefs,now,true).filter(r=>fresh.has(identity(r,scope))||existing.has(identity(r,scope)));
 }).sort((a,b)=>a.at-b.at).slice(0,48):[];
 const remaining=new Map(planned.map(r=>[identity(r,scope!),r]));

 for(const req of scheduled){
  const data=payload(req);
  if(!data)continue;
  const task=todo.get(data.taskId);
  const intended=remaining.get(req.identifier);
  if(intended&&data.precise===precise&&req.content.title===intended.title&&req.content.body===intended.body&&req.content.categoryIdentifier===(intended.snooze?snoozeCategory:viewCategory)){
   remaining.delete(req.identifier);
   continue;
  }
  const preserved=enabled&&data.scope===scope&&data.kind==='snooze'&&task&&task.deadline===data.deadline&&data.at>now&&prefs&&
   !planned.some(r=>r.taskId===data.taskId&&Math.abs(r.at-data.at)<=5*minute)
   ?oneOffDeadlineReminder(task,prefs,data.at-minute,minute):null;
  if(preserved&&data.precise===precise&&req.content.title===preserved.title&&req.content.body===preserved.body)continue;
  await Notifications.cancelScheduledNotificationAsync(req.identifier);
  if(preserved&&scope)await schedule(preserved,scope,precise);
 }
 if(scope)for(const r of remaining.values())await schedule(r,scope,precise);
 // Remove stale notifications already on the lock screen when the task changes or the workspace closes.
 for(const notification of await Notifications.getPresentedNotificationsAsync()){
  const data=payload(notification.request);
  if(data&&(!enabled||data.scope!==scope||todo.get(data.taskId)?.deadline!==data.deadline||data.deadline<=now)){
   await Notifications.dismissNotificationAsync(notification.request.identifier);
  }
 }
}

export function ClearDeadlineNotifications(){
 React.useEffect(()=>{void serialize(()=>reconcile(null,[],null)).catch(()=>{});},[]);
 return null;
}

export function DeadlineNotifications({scope}:{scope:string}){
 const data=useData(),router=useRouter(),navigation=useRootNavigationState();
 const {ready,error,tasks}=data,prefs=data.preferences.deadlineReminders;
 const current=React.useRef({tasks,prefs,scope});
 current.current={tasks,prefs,scope};
 const [failure,setFailure]=React.useState(false);
 React.useEffect(()=>{
  if(!ready||error)return;
  let active=true;
  void serialize(async()=>{if(active)await reconcile(scope,tasks,prefs);}).then(()=>{if(active)setFailure(false);},()=>{if(active)setFailure(true);});
  return ()=>{active=false;};
 },[ready,error,tasks,prefs,scope]);

 React.useEffect(()=>{
  if(!native||!ready||error||!navigation?.key)return;
  let active=true;
  async function onResponse(response:Notifications.NotificationResponse){
   const req=response.notification.request, info=payload(req);
   if(!active||!info)return;
   const key=req.identifier+':'+response.actionIdentifier;
   if(handled.has(key))return;
   if(handled.size>=128)handled.clear();
   handled.add(key);
   const last=await Notifications.getLastNotificationResponseAsync();
   if(last?.notification.request.identifier===req.identifier&&last.actionIdentifier===response.actionIdentifier){
    await Notifications.clearLastNotificationResponseAsync();
   }
   if(!active)return;
   const task=current.current.tasks.find(t=>t.id===info.taskId);
   if(info.scope!==current.current.scope||!task||task.completed||task.deadline!==info.deadline){router.push('/notifications');return;}
   if(response.actionIdentifier===snooze){
    const didSnooze=await scheduleOneOff(scope,()=>{
     const fresh=current.current.tasks.find(t=>t.id===info.taskId&&t.deadline===info.deadline);
     return active&&fresh?oneOffDeadlineReminder(fresh,current.current.prefs,Date.now()):null;
    });
    if(active)Alert.alert(didSnooze?'Snoozed for 15 minutes':'Could not snooze',didSnooze?'The task deadline hasn’t changed.':'A deadline or another reminder is too close, quiet hours apply, or phone reminders are off.');
   }else{
    router.push({pathname:'/plan',params:{taskId:task.id}});
   }
  }
  const respond=(value:Notifications.NotificationResponse)=>void onResponse(value).catch(()=>{if(active)Alert.alert('Could not open the reminder','You can still find the task in your Zenith inbox.');});
  const listener=Notifications.addNotificationResponseReceivedListener(respond);
  void Notifications.getLastNotificationResponseAsync().then(last=>{if(last)respond(last);}).catch(()=>{});
  return ()=>{active=false;listener.remove();};
 },[ready,error,navigation?.key,router,scope]);
 React.useEffect(()=>{
  if(failure&&prefs.enabled){
   Alert.alert('Could not schedule deadline reminders','Keep using the Zenith inbox. Check system notification settings and reopen Zenith to retry.');
  }
 },[failure,prefs.enabled]);
 return null;
}
