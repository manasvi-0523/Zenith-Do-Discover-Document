import {getExactAlarmPermissionsAsync,requestExactAlarmPermissionsAsync} from 'expo-notifications';
import React from 'react';
import {AppState,Linking,Platform} from 'react-native';
import {useData} from './data';
import {notificationPermission} from './deadline-notifications';
import {validQuietHours} from './deadline-rules';
import {writePreference} from './repository';
import {Body,Button,Card,Chip,Field,Title} from './ui';

export function DeadlineSettings(){
 const d=useData(),prefs=d.preferences.deadlineReminders;
 const [quiet,setQuiet]=React.useState(prefs.quiet),[from,setFrom]=React.useState(prefs.quietFrom),[to,setTo]=React.useState(prefs.quietTo);
 const [status,setStatus]=React.useState(''),[busy,setBusy]=React.useState(false);
 const supported=Platform.OS==='android'||Platform.OS==='ios';
 const [allowed,setAllowed]=React.useState<boolean|null>(null),[exact,setExact]=React.useState(true);

 React.useEffect(()=>{
  if(!prefs.enabled){setAllowed(null);return;}
  let active=true;
  function refresh(){
   void notificationPermission().then(value=>{if(active)setAllowed(value);}).catch(()=>{if(active)setAllowed(false);});
   if(Platform.OS==='android')void getExactAlarmPermissionsAsync().then(p=>{if(active)setExact(p.granted);}).catch(()=>{});
  }
  refresh();
  const listener=AppState.addEventListener('change',state=>{if(state==='active')refresh();});
  return ()=>{active=false;listener.remove();};
 },[prefs.enabled,d.preferences]);

 async function save(enabled:boolean){
  if(busy||!supported)return;
  const quietFrom=enabled?from.trim():prefs.quietFrom,quietTo=enabled?to.trim():prefs.quietTo;
  if(enabled&&quiet&&!validQuietHours(quietFrom,quietTo)){setStatus('Enter two different times in 24-hour HH:MM format.');return;}
  setBusy(true);
  try{
   const osAllowed=enabled?await notificationPermission(true):false;
   if(await d.run(()=>writePreference(d.db,'settings',{...d.preferences,deadlineReminders:{
    enabled,quiet:enabled?quiet:prefs.quiet,quietFrom,quietTo,
   }}))){
    setAllowed(osAllowed);
    setStatus(!enabled?'Phone reminders are off. Your inbox still works.':osAllowed?'Reminder settings saved.':'Allow Zenith notifications in phone settings. The inbox still works.');
   }else setStatus('Could not save reminder settings.');
  }catch{setStatus('Could not configure phone reminders. Your inbox still works.');}
  finally{setBusy(false);}
 }

 return <Card><Title small>Deadline reminders</Title>
  <Body muted>{supported?'Reminders are scheduled on this device. Calendar sessions and AURA suggestions don’t send deadline alerts.':'This device can use the inbox but does not support phone reminders.'}</Body>
  {supported&&<>
   <Button disabled={busy||d.busy} secondary={prefs.enabled} label={prefs.enabled?'Turn off phone reminders':'Enable phone reminders'} onPress={()=>void save(!prefs.enabled)}/>
   {prefs.enabled&&allowed===false&&<><Body muted>Zenith notifications are blocked in phone settings.</Body><Button secondary label="Open phone settings" onPress={()=>void Linking.openSettings().catch(()=>setStatus('Open the phone’s Settings and allow notifications for Zenith.'))}/></>}
   {prefs.enabled&&<><Chip label="Quiet hours" selected={quiet} onPress={()=>setQuiet(v=>!v)}/>
    {quiet&&<><Field accessibilityLabel="Quiet hours start HH:MM" value={from} onChangeText={setFrom} placeholder="From HH:MM"/><Field accessibilityLabel="Quiet hours end HH:MM" value={to} onChangeText={setTo} placeholder="To HH:MM"/></>}
    <Button secondary disabled={busy||d.busy} label="Save quiet hours" onPress={()=>void save(true)}/>
    {Platform.OS==='android'&&!exact&&<><Body muted>Android can deliver reminders approximately. Allow precise timing if you need alerts closer to the selected time.</Body><Button secondary label="Allow precise timing" onPress={()=>void requestExactAlarmPermissionsAsync().then(p=>setExact(p.granted)).catch(()=>setStatus('Could not open precise timing settings. Approximate reminders are still available.'))}/></>}
    {Platform.OS==='android'&&<Body muted>Device settings can affect delivery. Your Zenith inbox always shows upcoming deadlines.</Body>}
   </>}
  </>}
  {status&&<Body>{status}</Body>}
 </Card>;
}
