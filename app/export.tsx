import React,{useEffect,useRef,useState} from 'react';
import {Alert,Share} from 'react-native';
import {useData} from '../src/data';
import {useAuth} from '../src/auth';
import {clearAccountMedia} from '../src/media';
import {readLocalExport,clearOrdinaryRecords} from '../src/local-export';
import {Screen,Header,Title,Body,Card,Button} from '../src/ui';
export default function Export(){
 const d=useData(),{session}=useAuth(),[message,setMessage]=useState(''),[exporting,setExporting]=useState(false);
 const mounted=useRef(true),locked=useRef(false);
 useEffect(()=>{mounted.current=true;return()=>{mounted.current=false;};},[]);
 async function exportData(){
  if(locked.current||d.busy||!d.ready||!session)return;
  locked.current=true;setExporting(true);setMessage('');
  try{
   const payload=await readLocalExport(d.db);
   if(!mounted.current)return;
   const result=await Share.share({message:payload,title:'Zenith ordinary records'});
   if(mounted.current)setMessage(result.action===Share.dismissedAction?'Export dismissed.':'Share sheet completed. Zenith cannot verify whether the destination kept a copy.');
  }catch(e){if(mounted.current)setMessage(e instanceof Error?e.message:'Could not export records. Nothing was exported.');}
  finally{locked.current=false;if(mounted.current)setExporting(false);}
 }
 function clear(){
  if(locked.current||d.busy||!d.ready||!session)return;
  Alert.alert('Clear ordinary local records?','Memories, media, capture drafts, Journeys, plans, tasks, saved ideas and AURA pilot data will be permanently removed. Other preferences, private check-ins and account stay intact. A text export is not a full backup.',[{text:'Cancel',style:'cancel'},{text:'Clear records',style:'destructive',onPress:()=>{
   if(locked.current||!mounted.current)return;
   let cleanupFailed=false;
   void d.run(async()=>{await clearOrdinaryRecords(d.db);try{await clearAccountMedia(session.user.id);}catch{cleanupFailed=true;}}).then(ok=>{if(ok&&mounted.current)setMessage(cleanupFailed?'Records cleared, but some media files remain in app storage. Retry Clear records to finish cleanup.':'Ordinary local records and media cleared. Preferences, private check-ins and account are unchanged.');});
  }}]);
 }
 return <Screen><Header title="Your data"/><Title>Keep what matters.</Title><Card><Body>Export ordinary local records as JSON through your device share sheet. Private check-ins, drafts, AURA permissions and media file paths are excluded. Attachments appear as metadata only; this is not a restorable backup. Large archives are refused rather than silently truncated.</Body><Button disabled={!d.ready||d.busy||exporting||!session} label={exporting?'Preparing export…':'Export ordinary records'} onPress={()=>void exportData()}/><Button secondary disabled={!d.ready||d.busy||exporting||!session} label="Clear ordinary local records" onPress={clear}/></Card>{(d.error||message)&&<Body>{d.error||message}</Body>}<Body muted>Exports may contain private writing. Choose the destination carefully. Private check-in entries can be deleted individually; bulk private check-in export, complete backup and account deletion are not available.</Body></Screen>;
}
