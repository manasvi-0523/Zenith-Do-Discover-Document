import {AudioModule} from 'expo-audio';
import {useShowcase,showcaseAccountId} from '../src/showcase';
import {MediaPreview,VoiceCapture} from '../src/native-media';
import {Heading,Label,RoundIcon,InlineAction} from '../src/editorial-ui';
import {BackHandler} from 'react-native';
import React,{useEffect,useRef,useState} from 'react';
import {View,Image,ScrollView,Alert,Linking,Share} from 'react-native';
import {useLocalSearchParams,useRouter} from 'expo-router';
import * as Picker from 'expo-image-picker';
import {Screen,Header,Body,Field,Button,Card,Loading,ErrorCard,Row,Chip,IconButton} from '../src/ui';
import {useData} from '../src/data';
import {useAuth} from '../src/auth';
import {saveMemory,readDraft,saveDraft,clearDraft} from '../src/repository';
import {localDate} from '../src/domain';
import {newId} from '../src/ids';
import {captureDraftKey,categories,type PhotoAsset} from '../src/archive';
import {restoreCaptureDraft,type CaptureDraft} from '../src/capture-draft';
import {importPhotos,importRecording,removeOwnedPhotos,validateStoredPhotos} from '../src/media';
export default function Capture(){const d=useData();return !d.ready?<Screen><Loading/></Screen>:<Editor/>;}
function Editor(){
 const d=useData(),{session}=useAuth(),r=useRouter(),p=useLocalSearchParams<{id?:string;kind?:string;sessionId?:string;journeyId?:string;source?:string}>(),existing=d.memories.find(m=>m.id===Number(p.id));
 const {showcase}=useShowcase(),accountId=showcase?showcaseAccountId:session?.user.id;
 const [voice,setVoice]=useState(p.source==='audio'),[recording,setRecording]=useState(false);
 useEffect(()=>{const listener=BackHandler.addEventListener('hardwareBackPress',()=>{if(!recording)return false;setMessage('Stop and attach your recording before leaving.');return true;});return()=>listener.remove();},[recording]);
 const kind=existing?.kind??p.kind??'memory',sessionId=existing?.session_id??p.sessionId,linked=d.sessions.find(s=>s.id===sessionId),key=captureDraftKey(existing?.id,kind,sessionId,p.journeyId);
 const savedPhotos=d.photos.filter(a=>a.memory_id===existing?.id);
 const initial:CaptureDraft={body:existing?.body??'',title:existing?.title??'',date:existing?.occurred_on??(linked?.completedAt?localDate(new Date(linked.completedAt)):localDate()),location:existing?.location??'',category:existing?.category??linked?.dimension??d.journeys.find(j=>j.id===p.journeyId)?.dimension??'Neutral',tags:existing?JSON.parse(existing.tags).join(', '):'',collectionIds:d.collectionLinks.filter(l=>l.memory_id===existing?.id).map(l=>l.collection_id),journeyIds:existing?d.journeyMemories.filter(l=>l.memory_id===existing.id).map(l=>l.journey_id):[...new Set([...d.journeySessions.filter(l=>l.session_id===sessionId).map(l=>l.journey_id),...(p.journeyId?[p.journeyId]:[])])],photos:savedPhotos,captureKey:newId()};
 const [value,setValue]=useState(initial),[ready,setReady]=useState(false),[message,setMessage]=useState(''),[failedDraft,setFailedDraft]=useState(''),[details,setDetails]=useState(Boolean(existing)),[mediaBusy,setMediaBusy]=useState(false),[crop,setCrop]=useState(false);
 const current=useRef(value),queue=useRef(Promise.resolve()),alive=useRef(true),pickerLock=useRef(false),saving=useRef(false),launched=useRef(false);
 useEffect(()=>{alive.current=true;void readDraft(d.db,key).then(row=>{
  if(!alive.current)return;
  if(row){setFailedDraft(row.value);const restored=restoreCaptureDraft(JSON.parse(row.value),initial);
   restored.collectionIds=restored.collectionIds.filter(id=>d.collections.some(c=>c.id===id));restored.journeyIds=restored.journeyIds.filter(id=>d.journeys.some(j=>j.id===id));
   current.current=restored;setValue(restored);
  }setReady(true);
 }).catch(()=>{if(alive.current)setMessage('The saved draft could not be restored. Close and reopen before editing.');});return()=>{alive.current=false;};},[d.db,key]);
 function update(patch:Partial<CaptureDraft>){
  const next={...current.current,...patch};current.current=next;if(alive.current)setValue(next);
  queue.current=queue.current.then(async()=>{await saveDraft(d.db,key,JSON.stringify(next));}).catch(()=>{if(alive.current)setMessage('Draft recovery could not be saved. Keep this screen open and try Save.');});
 }
 async function accept(result:Picker.ImagePickerResult){
  if(result.canceled)return;
  if(!accountId)throw new Error('Sign in again before attaching a photo.');
  const room=8-current.current.photos.length;if(result.assets.length>room)throw new Error('A memory can hold up to eight photos. Remove one first.');
  const imported=await importPhotos(accountId!,result.assets);
  update({photos:[...current.current.photos,...imported].map((a,i)=>({...a,position:i}))});
 }
 async function pick(source:'camera'|'gallery'|'video'|'record-video'){
  if(pickerLock.current||saving.current)return;pickerLock.current=true;setMediaBusy(true);setMessage('');
  try{
   if(current.current.photos.length>=8)throw new Error('A memory can hold up to eight photos.');
   await saveDraft(d.db,'pending-photo-target',key);
   if(source==='camera'||source==='record-video'){
    const permission=await Picker.requestCameraPermissionsAsync();
    if(!permission.granted){Alert.alert('Camera access is off','You can write without a photo or enable the camera in device settings.',[{text:'Keep writing',style:'cancel'},...(!permission.canAskAgain?[{text:'Open settings',onPress:()=>{void Linking.openSettings().catch(()=>setMessage('Open the app permissions from your device settings.'));}}]:[])]);return;}
    if(source==='record-video'){const microphone=await AudioModule.requestRecordingPermissionsAsync();if(!microphone.granted)throw new Error('Allow microphone access to record video with sound. You can select an existing video instead.');}
    await accept(await Picker.launchCameraAsync({mediaTypes:source==='record-video'?['videos']:['images'],allowsEditing:source==='camera'&&crop,quality:0.85,videoMaxDuration:60,exif:false}));
   }else await accept(await Picker.launchImageLibraryAsync({mediaTypes:source==='video'?['videos']:['images'],allowsMultipleSelection:source==='video'||!crop,selectionLimit:crop?1:8-current.current.photos.length,orderedSelection:true,allowsEditing:source!=='video'&&crop,quality:0.85,exif:false}));
  }catch(e){if(alive.current)setMessage(e instanceof Error?e.message:'The photo picker could not open. Your writing is still here.');}
  finally{await clearDraft(d.db,'pending-photo-target').catch(()=>{});pickerLock.current=false;if(alive.current)setMediaBusy(false);}
 }
 useEffect(()=>{if(!ready||launched.current)return;launched.current=true;
  void (async()=>{
   const target=await readDraft(d.db,'pending-photo-target');
   if(target?.value===key){const pending=await Picker.getPendingResultAsync();if(pending){if('code' in pending)throw new Error(pending.message);await accept(pending);}await clearDraft(d.db,'pending-photo-target');}
   else if(p.source==='camera'||p.source==='gallery'||p.source==='video')await pick(p.source);
  })().catch(()=>{if(alive.current)setMessage('A previous photo selection could not be recovered. Choose it again.');});
 },[ready]);
 async function removePhoto(photo:PhotoAsset){update({photos:current.current.photos.filter(a=>a.id!==photo.id)});}
 function reorder(index:number,offset:number){const photos=[...current.current.photos],to=index+offset;if(to<0||to>=photos.length)return;[photos[index],photos[to]]=[photos[to]!,photos[index]!];update({photos:photos.map((a,i)=>({...a,position:i}))});}
 async function save(){
  if(saving.current||pickerLock.current||!accountId||recording)return;saving.current=true;setMessage('');await queue.current;
  let id=existing?.id;
  const ok=await d.run(async()=>{
   const v=current.current;await validateStoredPhotos(accountId!,v.photos);
   id=await saveMemory(d.db,{id:existing?.id,body:v.body,title:v.title,date:v.date,kind,sessionId,category:v.category,location:v.location,tags:v.tags.split(',').map(t=>t.trim()).filter(Boolean),collectionIds:v.legacyCollection?undefined:v.collectionIds,collection:v.legacyCollection||undefined,journeyIds:v.journeyIds,photos:v.photos,captureKey:v.captureKey,draftKey:key});
  });
  if(ok){const removed=savedPhotos.filter(a=>!current.current.photos.some(b=>b.id===a.id));await removeOwnedPhotos(accountId!,removed).catch(()=>Alert.alert('Memory saved','Some unused photo files could not be removed from app storage. Cleanup is pending.'));r.replace({pathname:'/memory',params:{id:String(id)}});}
  saving.current=false;
 }
 async function discard(){
  if(saving.current||pickerLock.current)return;saving.current=true;setMediaBusy(true);
  const ok=await d.run(async()=>{await queue.current;await clearDraft(d.db,key);});
  if(ok){if(accountId)await removeOwnedPhotos(accountId!,current.current.photos.filter(p=>!d.photos.some(a=>a.uri===p.uri))).catch(()=>Alert.alert('Draft discarded','Some unused photo files remain in app storage. Cleanup is pending.'));r.back();}
  saving.current=false;if(alive.current)setMediaBusy(false);
 }
 if(p.id&&!existing)return <Screen><Header title="Memory unavailable"/><Body>This memory no longer exists. Its draft has not been saved as a new memory.</Body></Screen>;
 return <Screen><View style={{flexDirection:'row',alignItems:'center'}}><View style={{flex:1}}><Heading>Create</Heading></View><RoundIcon name="close" label="Close and keep draft" onPress={()=>{if(recording)setMessage('Stop and attach your recording first.');else void queue.current.then(()=>r.back());}}/></View><Label>Capture an experience, a moment, or something you’ve learned.</Label>{!ready?<>{message?<ErrorCard message={message}/>:<Loading/>}{Boolean(failedDraft)&&Boolean(message)&&<><Button secondary label="Share raw draft for recovery" onPress={()=>{void Share.share({message:failedDraft,title:'Zenith draft recovery'}).catch(()=>setMessage('The share sheet could not open. The draft is still stored.'));}}/><Button secondary label="Discard unreadable draft" onPress={()=>Alert.alert('Discard the unreadable draft?','The saved memory, if any, stays intact. Save a raw recovery copy first if you need it.',[{text:'Keep draft',style:'cancel'},{text:'Discard',style:'destructive',onPress:()=>{void d.run(()=>clearDraft(d.db,key)).then(ok=>{if(ok)r.back();});}}])}/></>}<Button secondary label="Close editor" onPress={()=>r.back()}/></>:<>
 <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{gap:12}}>{value.photos.map((a,index)=><View key={a.id} style={{width:205,gap:4}}><MediaPreview asset={a} label={'Attachment '+(index+1)}/><Row><IconButton name="arrow-back" label={'Move photo '+(index+1)+' earlier'} onPress={()=>!mediaBusy&&!d.busy&&reorder(index,-1)}/><IconButton name="arrow-forward" label={'Move photo '+(index+1)+' later'} onPress={()=>!mediaBusy&&!d.busy&&reorder(index,1)}/><IconButton name="close" label={'Remove photo '+(index+1)} onPress={()=>{if(!mediaBusy&&!d.busy)void removePhoto(a);}}/></Row></View>)}</ScrollView>
 <Label style={{fontWeight:'600'}}>Add more</Label>
 <View style={{flexDirection:'row',gap:8,flexWrap:'wrap'}}><InlineAction label="Photo" onPress={()=>void pick('gallery')}/><InlineAction label="Camera" onPress={()=>void pick('camera')}/><InlineAction label="Video" onPress={()=>Alert.alert('Add a video','Choose a clip or record a new one.',[{text:'Gallery',onPress:()=>void pick('video')},{text:'Record video',onPress:()=>void pick('record-video')},{text:'Cancel',style:'cancel'}])}/><InlineAction label="Audio" onPress={()=>setVoice(!voice)}/><InlineAction label="Note" onPress={()=>update({body:current.current.body+(current.current.body?'\n':'')})}/><Chip label={crop?'Crop on':'Optional crop'} selected={crop} onPress={()=>setCrop(!crop)}/></View>
 {voice&&<VoiceCapture onClose={()=>setVoice(false)} onRecordingChange={setRecording} onError={setMessage} onRecorded={async uri=>{if(!accountId)throw new Error('Sign in before attaching media.');if(current.current.photos.length>=8)throw new Error('Remove an attachment before adding another.');const audio=await importRecording(accountId,uri);update({photos:[...current.current.photos,audio].map((p,i)=>({...p,position:i}))});}}/>}
 <Label style={{fontWeight:'600'}}>Title · optional</Label>
 {mediaBusy&&<Loading/>}
 <Field accessibilityLabel="Memory title optional" placeholder="A title, if you like" value={value.title} maxLength={160} editable={!d.busy&&!mediaBusy} onChangeText={title=>update({title})} style={{fontFamily:'serif',fontSize:27}}/>
 <Label style={{fontWeight:'600'}}>Reflection</Label>
 <Field accessibilityLabel="Memory writing" multiline placeholder="What would you like to remember?" value={value.body} maxLength={10000} editable={!d.busy&&!mediaBusy} onChangeText={body=>update({body})} style={{minHeight:160,textAlignVertical:'top'}}/>
 <Row><Chip label={value.date} onPress={()=>setDetails(!details)}/><Chip label={value.location||'Location'} onPress={()=>setDetails(!details)}/><Chip label={linked?'Experience linked':'Details'} onPress={()=>setDetails(!details)}/><Chip label={value.collectionIds.length?value.collectionIds.length+' collections':'Collection'} onPress={()=>setDetails(!details)}/><Chip label={value.journeyIds.length?value.journeyIds.length+' Journeys':'Journey'} onPress={()=>setDetails(!details)}/><Chip label={value.category} onPress={()=>setDetails(!details)}/></Row>
 {details&&<Card><Body muted>{kind.toUpperCase()} · PRIVATE</Body><Body muted>Date · YYYY-MM-DD</Body><Field accessibilityLabel="Memory date" value={value.date} onChangeText={date=>update({date})}/><Field accessibilityLabel="Location optional" placeholder="Location · optional" maxLength={160} value={value.location} onChangeText={location=>update({location})}/>{linked&&<Body>Experience · {linked.title}</Body>}<Body muted>Category</Body><Row>{categories.map(category=><Chip key={category} label={category==='Neutral'?'Routine':category} selected={category===value.category} onPress={()=>update({category})}/>)}</Row><Field accessibilityLabel="Tags comma separated" placeholder="Tags · separate with commas" value={value.tags} onChangeText={tags=>update({tags})}/><Body muted>Keep in collections</Body>{Boolean(value.legacyCollection)&&<Field accessibilityLabel="Collection restored from previous draft" value={value.legacyCollection} maxLength={80} onChangeText={legacyCollection=>update({legacyCollection})}/>}<Row>{d.collections.map(c=><Chip key={c.id} label={c.name} selected={value.collectionIds.includes(c.id)} onPress={()=>update({legacyCollection:'',collectionIds:value.collectionIds.includes(c.id)?value.collectionIds.filter(id=>id!==c.id):[...value.collectionIds,c.id]})}/>)}</Row><Button secondary label="Create a collection" onPress={()=>r.push('/collection')}/><Body muted>Journey chapters</Body><Row>{d.journeys.map(j=><Chip key={j.id} label={j.title} selected={value.journeyIds.includes(j.id)} onPress={()=>update({journeyIds:value.journeyIds.includes(j.id)?value.journeyIds.filter(id=>id!==j.id):[...value.journeyIds,j.id]})}/>)}</Row><Button secondary label="Begin a Journey" onPress={()=>r.push('/journey-detail')}/></Card>}
 {(d.error||message)&&<ErrorCard message={d.error||message}/>}
 <Button label={d.busy?'Saving…':'Save Experience'} disabled={recording||d.busy||mediaBusy||(!value.body.trim()&&!value.photos.length)} onPress={()=>void save()}/>
 <Button secondary disabled={recording||d.busy||mediaBusy} label="Discard draft" onPress={()=>Alert.alert('Discard this draft?',existing?'The saved memory stays as it was.':'This writing and any unsaved photo attachments will be removed.',[{text:'Keep draft',style:'cancel'},{text:'Discard',style:'destructive',onPress:()=>{void discard();}}])}/>
 <Button secondary disabled={recording||d.busy||mediaBusy} label="Close · keep draft" onPress={()=>{void queue.current.then(()=>r.back());}}/>
 <Body muted>Photos and writing stay in this account on this device. Cloud backup is off. Video and voice notes use native device capture and playback. Private wellness reflections stay in Private check-in.</Body>
 </>}</Screen>;
}
