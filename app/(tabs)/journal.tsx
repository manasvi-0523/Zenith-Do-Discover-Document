import React,{useMemo,useState} from 'react';
import {View,Pressable,Text} from 'react-native';
import {useRouter} from 'expo-router';
import {ListScreen,Screen,Loading,ErrorCard,Field,Button} from '../../src/ui';
import {Heading,Label,Pill,RoundIcon} from '../../src/editorial-ui';
import {useData} from '../../src/data';
import {useTheme} from '../../src/theme';
import {writePreference,setFavourite} from '../../src/repository';
import {filterArchive,galleryRows,type GalleryRow,type Collection} from '../../src/archive';
import {MemoryTile,ArchivePhoto} from '../../src/archive-ui';
import {ArchiveCalendar} from '../../src/archive-calendar';
import {localDate} from '../../src/domain';
import {fonts} from '../../src/theme-tokens';
type Entry={type:'memories';row:GalleryRow}|{type:'collection';collection:Collection};
export default function Journal(){const d=useData(),r=useRouter(),{colors}=useTheme(),[tab,setTab]=useState('Memories'),[query,setQuery]=useState(''),[search,setSearch]=useState(false),[calendar,setCalendar]=useState(false),[date,setDate]=useState(''),[month,setMonth]=useState(localDate().slice(0,7)),list=d.preferences.archiveView==='list';
 const memories=useMemo(()=>filterArchive(d.memories,{query,date,favourites:tab==='Favourites'},d.collectionLinks,d.collections,d.sessions,{journeys:d.journeys,links:d.journeyMemories}),[d,query,date,tab]);
 const rows:Entry[]=tab==='Collections'?d.collections.filter(c=>!query||c.name.toLowerCase().includes(query.toLowerCase())).map(collection=>({type:'collection',collection})):galleryRows(memories,d.photos,list).map(row=>({type:'memories',row}));
 const header=<><View style={{flexDirection:'row',alignItems:'center'}}><View style={{flex:1}}><Heading>Journal</Heading></View><RoundIcon name="search-outline" label="Search memories" onPress={()=>setSearch(!search)}/><RoundIcon name="calendar-outline" label="Browse calendar" onPress={()=>setCalendar(!calendar)}/></View><Label>Your memories, reflections, and meaningful moments.</Label><View style={{flexDirection:'row',gap:8}}>{['Memories','Collections','Favourites'].map(t=><Pill key={t} label={t} selected={tab===t} icon={t==='Favourites'?'heart-outline':undefined} onPress={()=>setTab(t)}/>)}</View>{search&&<Field accessibilityLabel="Search archive" placeholder="Words, tags, experiences..." value={query} onChangeText={setQuery}/>}
 {calendar&&<ArchiveCalendar month={month} setMonth={setMonth} date={date} setDate={day=>{setDate(day);setTab('Memories');}} recorded={new Set(d.memories.map(m=>m.occurred_on))}/>}
 {d.error&&<ErrorCard message={d.error}/>}</>;
 if(!d.ready)return <Screen><Loading/></Screen>;
 return <ListScreen data={rows} keyExtractor={entry=>entry.type==='collection'?entry.collection.id:entry.row.key} header={header} empty={<View style={{paddingVertical:35,gap:17}}><Heading small>{query||date?'No moments match this view.':tab==='Favourites'?'For the moments you return to.':tab==='Collections'?'What belongs together?':'An ordinary day belongs here too.'}</Heading><Label muted>A photograph, a voice note, or a few words can be enough.</Label><Button label={tab==='Collections'?'Create a collection':'Keep a memory'} onPress={()=>r.push(tab==='Collections'?'/collection':'/capture')}/>{(query||date)&&<Button secondary label="Clear filters" onPress={()=>{setQuery('');setDate('');}}/>}</View>} renderItem={({item,index})=>{
 if(item.type==='collection'){const c=item.collection,ids=d.collectionLinks.filter(l=>l.collection_id===c.id).map(l=>l.memory_id),cover=d.photos.find(p=>p.memory_id===(c.cover_memory_id??ids[0]));return <Pressable accessibilityRole="button" onPress={()=>r.push({pathname:'/collection',params:{id:c.id}})} style={{borderRadius:15,overflow:'hidden',backgroundColor:colors.surface}}>{cover&&<ArchivePhoto photo={cover} label={c.name} wide/>}<View style={{padding:15,gap:5}}><Heading small>{c.name}</Heading><Label muted>{ids.length} memories</Label></View></Pressable>;}
 const row=item.row,previous=rows[index-1],monthChanged=index>0&&previous?.type==='memories'&&previous.row.month!==row.month;
 return <View style={{gap:12}}>{monthChanged&&<Text style={{fontFamily:fonts.serif,fontSize:23,color:colors.text}}>{new Date(row.month+'-02T12:00:00').toLocaleDateString(undefined,{month:'long',year:'numeric'})}</Text>}<View style={{flexDirection:'row',gap:12,alignItems:'flex-start'}}>{row.items.map(m=><MemoryTile key={m.id} memory={m} photos={d.photos.filter(p=>p.memory_id===m.id)} wide={row.items.length===1} list={list} onPress={()=>r.push({pathname:'/memory',params:{id:String(m.id)}})} onFavourite={()=>{if(!d.busy)void d.run(()=>setFavourite(d.db,m.id,!m.favourite));}}/>)}</View>{index===rows.length-1&&<View style={{gap:9,paddingTop:7}}><View style={{flexDirection:'row',gap:8}}><Pill label={list?'Gallery view':'List view'} onPress={()=>void d.run(()=>writePreference(d.db,'settings',{...d.preferences,archiveView:list?'gallery':'list'}))}/><Pill label={tab==='Collections'?'New collection':'Capture memory'} onPress={()=>r.push(tab==='Collections'?'/collection':'/capture')}/></View><Label muted style={{fontSize:11}}>Private by default · {memories.length} recent memories</Label></View>}</View>;
 }}/>;
}
