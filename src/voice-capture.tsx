import React,{useEffect,useRef,useState} from 'react';
import {AppState,Linking,View} from 'react-native';
import {RecordingPresets,requestRecordingPermissionsAsync,setAudioModeAsync,useAudioRecorder,useAudioRecorderState} from 'expo-audio';
import {Action,Copy,TextAction} from './visual-ui';

export function VoiceCapture({onSave,onClose,onBusy}:{onSave:(uri:string)=>Promise<void>;onClose:()=>void;onBusy:(busy:boolean)=>void}){
 const recorder=useAudioRecorder(RecordingPresets.HIGH_QUALITY);
 const state=useAudioRecorderState(recorder,500),[error,setError]=useState(''),[locked,setLocked]=useState(false),[settings,setSettings]=useState(false),[active,setActive]=useState(false);
 const lock=useRef(false),recording=useRef(false),mounted=useRef(true),leftScreen=useRef(false),onSaveRef=useRef(onSave);
 onSaveRef.current=onSave;
 useEffect(()=>{
  mounted.current=true;
  const listener=AppState.addEventListener('change',next=>{
   if(next!=='active'&&recording.current)void stop();
  });
  return()=>{mounted.current=false;leftScreen.current=true;listener.remove();void setAudioModeAsync({allowsRecording:false}).catch(()=>{});};
 },[]);
 async function stop(){
  if(!recording.current||lock.current)return;
  lock.current=true;setLocked(true);
  let saved=false;
  try{
   await recorder.stop();
   if(!recorder.uri)throw new Error('No voice recording was created.');
   await onSaveRef.current(recorder.uri);
   saved=true;
  }catch(e){if(mounted.current)setError(e instanceof Error?e.message:'Could not save the recording.');}
  finally{
   recording.current=false;lock.current=false;
   await setAudioModeAsync({allowsRecording:false}).catch(()=>{});
   if(mounted.current){setActive(false);setLocked(false);onBusy(false);if(saved)onClose();}
  }
 }
 async function start(){
  if(lock.current)return;
  lock.current=true;setLocked(true);setError('');setSettings(false);onBusy(true);
  try{
   const permission=await requestRecordingPermissionsAsync();
   if(!permission.granted){setSettings(!permission.canAskAgain);throw new Error('Microphone access is off. You can keep writing or attach other media.');}
   if(leftScreen.current)return;
   await setAudioModeAsync({allowsRecording:true,playsInSilentMode:true});
   await recorder.prepareToRecordAsync();
   if(leftScreen.current)return;
   recorder.record();recording.current=true;setActive(true);
  }catch(e){
   await setAudioModeAsync({allowsRecording:false}).catch(()=>{});
   if(mounted.current)setError(e instanceof Error?e.message:'Could not record a voice note.');
  }finally{lock.current=false;if(mounted.current){setLocked(false);if(!recording.current)onBusy(false);}}
 }
 useEffect(()=>{if(active&&state.durationMillis>=120000)void stop();},[active,state.durationMillis]);
 return <View style={{gap:5}}>
  <Copy kind="title">Voice note</Copy>
  {active&&<Copy>{Math.floor(state.durationMillis/1000)} seconds recorded · 2 min maximum</Copy>}
  {error!==''&&<Copy>{error}</Copy>}
  {settings&&<TextAction label="Open device settings" onPress={()=>void Linking.openSettings().catch(()=>{})}/>}
  <View style={{flexDirection:'row',gap:8}}><Action aura disabled={locked} label={active?'Stop and attach':'Start recording'} onPress={()=>void (active?stop():start())}/>{!active&&<Action secondary disabled={locked} label="Close" onPress={onClose}/>}</View>
 </View>;
}
