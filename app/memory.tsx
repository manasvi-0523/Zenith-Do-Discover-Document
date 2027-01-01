import React,{useState} from 'react';
import {Alert,Share,ScrollView,View,Image,Modal,useWindowDimensions} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useRouter,useLocalSearchParams} from 'expo-router';
import {useData} from '../src/data';
import {useAuth} from '../src/auth';
import {useTheme} from '../src/theme';
import {deleteMemory,setFavourite} from '../src/repository';
import {setMemoryCollections} from '../src/archive-repository';
import {AttachmentPreview} from '../src/attachment-preview';
import {removeOwnedPhotos} from '../src/media';
import {Screen,Header,Title,Body,Card,Button,Row,Chip,IconButton,Loading,ErrorCard} from '../src/ui';
export default function MemoryDetail(){const d=useData();return d.ready?<Detail/>:<Screen><Loading/></Screen>;}
function Detail(){
 const {id}=useLocalSearchParams<{id:string}>(),d=useData(),r=useRouter(),{session}=useAuth(),{colors}=useTheme(),{width,height}=useWindowDimensions(),[full,setFull]=useState(false),[manage,setManage]=useState(false),[photoIndex,setPhotoIndex]=useState(0),m=d.memories.find(x=>x.id===Number(id)),photos=d.photos.filter(a=>a.memory_id===m?.id),membership=d.collectionLinks.filter(l=>l.memory_id===m?.id).map(l=>l.collection_id);
 const images=photos.filter(p=>p.mime.startsWith('image/'));
 if(!m)return <Screen><Header title="Memory unavailable"/><Body>This memory was not found. Its original record may have been deleted.</Body></Screen>;
 function remove(){Alert.alert('Delete this memory?','This removes its writing, photos and collection memberships from this device. There is no cloud backup. This cannot be undone.',[{text:'Cancel',style:'cancel'},{text:'Delete',style:'destructive',onPress:()=>{void (async()=>{if(await d.run(()=>deleteMemory(d.db,m!.id))){if(session)await removeOwnedPhotos(session.user.id,photos).catch(()=>Alert.alert('Photo cleanup incomplete','The memory was deleted, but some unused files could not be removed from app storage.'));r.replace('/journal');}})();}}]);}
 return <Screen><Header title="A little of your life"/>{images.length>0&&<View style={{gap:8}}><ScrollView horizontal pagingEnabled showsHorizontalScrollIndicator={false} onMomentumScrollEnd={e=>setPhotoIndex(Math.round(e.nativeEvent.contentOffset.x/(width-40)))}>{images.map((p,index)=><View key={p.id} style={{width:width-40}}><Image source={{uri:p.uri}} accessibilityLabel={'Memory photograph '+(index+1)} resizeMode="cover" style={{width:'100%',height:Math.min(height*.5,420),borderRadius:18,backgroundColor:colors.container}}/></View>)}</ScrollView><Row><Body muted>{photoIndex+1} / {images.length}</Body><Button secondary label="View photographs full screen" onPress={()=>setFull(true)}/></Row></View>}
 {photos.filter(p=>!p.mime.startsWith('image/')).map(p=><AttachmentPreview key={p.id} asset={p}/>)}
 <Body muted>{m.occurred_on} · {m.kind}</Body>{Boolean(m.title)&&<Title>{m.title}</Title>}{Boolean(m.body)&&<Body>{m.body}</Body>}
 <Row>{[m.location,m.category==='Neutral'?'Routine':m.category,...JSON.parse(m.tags) as string[]].filter(Boolean).map((label,index)=><View key={index} style={{paddingVertical:8,paddingHorizontal:12,borderRadius:20,backgroundColor:colors.container}}><Body muted>{label}</Body></View>)}</Row>
 {d.error&&<ErrorCard message={d.error}/>}
 <Row><IconButton name={m.favourite?'heart':'heart-outline'} label={m.favourite?'Remove favourite':'Keep as favourite'} onPress={()=>{if(!d.busy)void d.run(()=>setFavourite(d.db,m.id,!m.favourite));}}/><Body>{m.favourite?'Kept as a favourite':'Keep this close'}</Body></Row>
 <Row>{d.journeys.filter(j=>d.journeyMemories.some(l=>l.journey_id===j.id&&l.memory_id===m.id)).map(j=><Chip key={j.id} label={j.title} onPress={()=>r.push({pathname:'/journey-detail',params:{id:j.id}})}/>)}</Row>
 <Button label="Edit memory" onPress={()=>r.push({pathname:'/capture',params:{id:String(m.id)}})}/>
 <Row>{d.collections.filter(c=>membership.includes(c.id)).map(c=><Chip key={c.id} label={c.name} onPress={()=>r.push({pathname:'/collection',params:{id:c.id}})}/>)}</Row>
 <Button secondary label={manage?'Close collection choices':'Manage collections'} onPress={()=>setManage(!manage)}/>
 {manage&&<Card><Body>Choose any collections. The original memory stays here.</Body><Row>{d.collections.map(c=><Chip key={c.id} label={c.name} selected={membership.includes(c.id)} onPress={()=>{if(!d.busy)void d.run(()=>setMemoryCollections(d.db,m.id,membership.includes(c.id)?membership.filter(id=>id!==c.id):[...membership,c.id]));}}/>)}</Row><Button secondary label="Create a collection" onPress={()=>r.push('/collection')}/></Card>}
 {m.session_id&&<Button secondary label="Related experience" onPress={()=>r.push({pathname:'/session',params:{id:m.session_id!}})}/>}
 {Boolean(m.body)&&<Button secondary label="Share this writing" onPress={()=>{void Share.share({message:[m.occurred_on,m.title,m.body].filter(Boolean).join('\n\n')}).catch(()=>Alert.alert('Sharing unavailable','Your memory is unchanged. Try again from your device.'));}}/>}
 <Body muted>Private on this device · saved {new Date(m.created_at).toLocaleString()}. Attachments stay on this device when sharing writing. Cloud backup is off.</Body>
 <Button secondary disabled={d.busy} label="Delete memory" onPress={remove}/>
 <Modal visible={full} onRequestClose={()=>setFull(false)} animationType="fade"><SafeAreaView style={{flex:1,backgroundColor:colors.background}}><Row><IconButton name="close" label="Close photographs" onPress={()=>setFull(false)}/><Body>Photographs · swipe to browse</Body></Row><ScrollView horizontal pagingEnabled contentOffset={{x:photoIndex*width,y:0}} showsHorizontalScrollIndicator={false}>{images.map((p,index)=><ScrollView key={p.id} maximumZoomScale={3} minimumZoomScale={1} centerContent contentContainerStyle={{width,height:height-110,justifyContent:'center'}}><Image source={{uri:p.uri}} accessibilityLabel={'Full screen photograph '+(index+1)} resizeMode="contain" style={{width,height:height-110}}/></ScrollView>)}</ScrollView></SafeAreaView></Modal>
 </Screen>;
}
