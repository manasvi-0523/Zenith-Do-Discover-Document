import React,{useState} from 'react';
import {Alert,View} from 'react-native';
import {useLocalSearchParams,useRouter} from 'expo-router';
import {useData} from '../src/data';
import {newId} from '../src/ids';
import {putCollection,deleteCollection,setMemoryCollections,setCollectionCover} from '../src/archive-repository';
import {memoryHeading,type Memory} from '../src/archive';
import {MemoryTile,ArchivePhoto} from '../src/archive-ui';
import {Screen,ListScreen,Header,Title,Body,Field,Button,Card,Row,Chip,Loading,ErrorCard} from '../src/ui';
export default function CollectionPage(){const d=useData();return d.ready?<Editor/>:<Screen><Loading/></Screen>;}
function Editor(){
 const d=useData(),r=useRouter(),p=useLocalSearchParams<{id?:string}>(),collection=d.collections.find(c=>c.id===p.id),[id]=useState(p.id??newId()),[name,setName]=useState(collection?.name??''),[adding,setAdding]=useState(false),[editing,setEditing]=useState(!p.id),[query,setQuery]=useState('');
 const ids=d.collectionLinks.filter(l=>l.collection_id===id).map(l=>l.memory_id),members=d.memories.filter(m=>ids.includes(m.id)),photos=d.photos,cover=photos.find(a=>a.memory_id===(collection?.cover_memory_id??members.find(m=>photos.some(a=>a.memory_id===m.id))?.id));
 async function save(){if(await d.run(()=>putCollection(d.db,{id,name}))){setEditing(false);if(!p.id)r.replace({pathname:'/collection',params:{id}});}}
 function remove(){Alert.alert('Delete this collection?','Its memories and photographs will stay in Journal. Only this album and its memberships will be removed.',[{text:'Cancel',style:'cancel'},{text:'Delete collection',style:'destructive',onPress:()=>{void d.run(()=>deleteCollection(d.db,id)).then(ok=>{if(ok)r.replace('/journal');});}}]);}
 function toggle(m:Memory){const current=d.collectionLinks.filter(l=>l.memory_id===m.id).map(l=>l.collection_id);void d.run(()=>setMemoryCollections(d.db,m.id,ids.includes(m.id)?current.filter(c=>c!==id):[...current,id]));}
 if(p.id&&!collection)return <Screen><Header title="Collection unavailable"/><Body>The collection was removed. Its memories remain in Journal.</Body></Screen>;
 const header=<><Header title={collection?.name??'A new collection'}/>{cover&&!adding&&<ArchivePhoto photo={cover} label={'Cover for '+collection?.name} wide/>}<Body>Keep moments together, wherever else they belong.</Body>{d.error&&<ErrorCard message={d.error}/>}
 {editing?<Card><Field accessibilityLabel="Collection name" placeholder="Give this collection a name" value={name} maxLength={80} onChangeText={setName}/><Button label={d.busy?'Saving…':'Save collection'} disabled={d.busy||!name.trim()} onPress={()=>void save()}/>{collection&&<Button secondary label="Cancel rename" onPress={()=>{setName(collection.name);setEditing(false);}}/>}</Card>:<><Row><Chip label={adding?'Done choosing':'Add / remove memories'} selected={adding} onPress={()=>setAdding(!adding)}/><Chip label="Rename" onPress={()=>setEditing(true)}/></Row><Body muted>{members.length} {members.length===1?'memory':'memories'} · Original records stay in Journal</Body><Button secondary disabled={d.busy} label="Delete collection" onPress={remove}/>{adding&&<Field accessibilityLabel="Search memories to add" placeholder="Find a memory…" value={query} onChangeText={setQuery}/>}</>}
 </>;
 const rows=editing&&!collection?[]:adding?d.memories.filter(m=>(m.title+' '+m.body).toLowerCase().includes(query.toLowerCase())):members;
 return <ListScreen data={rows} keyExtractor={m=>String(m.id)} header={header} empty={<View style={{paddingVertical:28,gap:12}}><Title small>{collection?'Room for what belongs here.':'Choose a name to begin.'}</Title><Body muted>{collection?'Use Add / remove memories to choose existing moments. A memory can belong to several collections.':'Memories will stay private on this device.'}</Body></View>} renderItem={({item:m})=><View style={{gap:8}}><MemoryTile memory={m} photos={photos.filter(a=>a.memory_id===m.id)} wide list={false} onPress={()=>r.push({pathname:'/memory',params:{id:String(m.id)}})}/>{adding?<Chip label={(ids.includes(m.id)?'Remove from':'Add to')+' collection · '+memoryHeading(m).slice(0,40)} selected={ids.includes(m.id)} onPress={()=>{if(!d.busy)toggle(m);}}/>:photos.some(a=>a.memory_id===m.id)&&<Button secondary disabled={d.busy} label={collection?.cover_memory_id===m.id?'Cover photograph selected':'Use as cover photograph'} onPress={()=>void d.run(()=>setCollectionCover(d.db,id,m.id))}/>}</View>}/>;
}
