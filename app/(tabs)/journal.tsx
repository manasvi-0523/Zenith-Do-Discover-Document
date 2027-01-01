import React,{useMemo,useState} from 'react';
import {View,Pressable,Text} from 'react-native';
import {useRouter} from 'expo-router';
import {ListScreen,Screen,Title,Body,Row,Chip,IconButton,Field,Button,Card,Loading,ErrorCard} from '../../src/ui';
import {useData} from '../../src/data';
import {Copy} from '../../src/visual-ui';
import {useTheme} from '../../src/theme';
import {writePreference} from '../../src/repository';
import {filterArchive,galleryRows,type GalleryRow,type Collection} from '../../src/archive';
import {MemoryTile,ArchivePhoto} from '../../src/archive-ui';
import {ArchiveCalendar} from '../../src/archive-calendar';
import {localDate} from '../../src/domain';
type Entry={type:'memories';row:GalleryRow}|{type:'collection';collection:Collection};
export default function Journal(){
 const d=useData(),r=useRouter(),{colors}=useTheme(),[tab,setTab]=useState('Memories'),[query,setQuery]=useState(''),[search,setSearch]=useState(false),[calendar,setCalendar]=useState(false),[date,setDate]=useState(''),[month,setMonth]=useState(localDate().slice(0,7));
 const list=d.preferences.archiveView==='list';
 const memories=useMemo(()=>filterArchive(d.memories,{query,date,favourites:tab==='Favourites'},d.collectionLinks,d.collections,d.sessions,{journeys:d.journeys,links:d.journeyMemories}),[d.journeys,d.journeyMemories,d.memories,d.collectionLinks,d.collections,d.sessions,query,date,tab]);
 const rows:Entry[]=tab==='Collections'?d.collections.filter(c=>!query||c.name.toLowerCase().includes(query.toLowerCase())).map(collection=>({type:'collection',collection})):galleryRows(memories,d.photos,list).map(row=>({type:'memories',row}));
 const header=<><Row><View style={{flex:1}}><Copy kind="display">Journal</Copy></View><IconButton name="search-outline" label="Search your memories" onPress={()=>setSearch(!search)}/><IconButton name="calendar-outline" label="Browse memories by date" onPress={()=>setCalendar(!calendar)}/></Row><Body>Your memories, reflections and meaningful moments.</Body>
 <Row>{['Memories','Collections','Favourites'].map(t=><Chip key={t} label={t} selected={tab===t} onPress={()=>setTab(t)}/>)}</Row>
 {search&&<Field accessibilityLabel="Search archive" placeholder="Words, places, tags, experiences…" value={query} onChangeText={setQuery}/>}
 {calendar&&<ArchiveCalendar month={month} setMonth={setMonth} date={date} setDate={day=>{setDate(day);setTab('Memories');}} recorded={new Set(d.memories.map(m=>m.occurred_on))}/>}
 <Row><View style={{flex:1}}><Body muted>{tab==='Collections'?d.collections.length+' collections':memories.length+' memories'}{date?' · '+date:''}</Body></View>{tab!=='Collections'&&<IconButton name={list?'grid-outline':'list-outline'} label={list?'Use editorial gallery':'Use chronological list'} onPress={()=>void d.run(()=>writePreference(d.db,'settings',{...d.preferences,archiveView:list?'gallery':'list'}))}/>}<IconButton name="add-outline" label={tab==='Collections'?'Create a collection':'Capture a memory'} onPress={()=>r.push(tab==='Collections'?'/collection':'/capture')}/></Row>
 {d.error&&<ErrorCard message={d.error} retry={()=>void d.refresh().catch(()=>{})}/>}
 <Body muted>Private on this device · showing up to 1,000 recent memories.</Body>
 </>;
 if(!d.ready)return <Screen><Loading/></Screen>;
 return <ListScreen data={rows} keyExtractor={entry=>entry.type==='collection'?'collection-'+entry.collection.id:entry.row.key} header={header} empty={<View style={{paddingVertical:44,gap:16}}><Title small>{query||date?'No moments match this view.':tab==='Favourites'?'Keep the moments you return to.':tab==='Collections'?'A place for what belongs together.':'An ordinary day belongs here too.'}</Title><Body muted>{tab==='Favourites'?'Open a memory and tap its heart to keep it here.':'A photograph or a few words can be enough.'}</Body><Button label={tab==='Collections'?'Create your first collection':'Keep a memory'} onPress={()=>r.push(tab==='Collections'?'/collection':'/capture')}/>{(query||date)&&<Button secondary label="Clear search and date" onPress={()=>{setQuery('');setDate('');}}/>}</View>} renderItem={({item,index})=>{
  if(item.type==='collection'){const c=item.collection,ids=d.collectionLinks.filter(l=>l.collection_id===c.id).map(l=>l.memory_id),cover=d.photos.find(p=>p.memory_id===(c.cover_memory_id??ids.find(id=>d.photos.some(p=>p.memory_id===id))));
   return <Pressable accessibilityRole="button" accessibilityLabel={'Open collection '+c.name+', '+ids.length+' memories'} onPress={()=>r.push({pathname:'/collection',params:{id:c.id}})} style={{borderRadius:18,overflow:'hidden',backgroundColor:colors.surface}}>{cover&&<ArchivePhoto photo={cover} label={'Cover for '+c.name} wide/>}<View style={{padding:18,gap:8}}><Title small>{c.name}</Title><Body muted>{ids.length} {ids.length===1?'memory':'memories'}</Body></View></Pressable>;
  }
  const row=item.row,previous=rows[index-1],showMonth=!previous||previous.type!=='memories'||previous.row.month!==row.month;
  return <View style={{gap:12}}>{showMonth&&<Text accessibilityRole="header" style={{fontFamily:'serif',fontSize:24,color:colors.text,marginTop:12,marginBottom:2}}>{new Date(row.month+'-02T12:00:00').toLocaleDateString(undefined,{month:'long',year:'numeric'})}</Text>}<View style={{flexDirection:'row',gap:12,alignItems:'flex-start'}}>{row.items.map(m=><MemoryTile key={m.id} memory={m} photos={d.photos.filter(p=>p.memory_id===m.id)} wide={row.items.length===1} list={list} onPress={()=>r.push({pathname:'/memory',params:{id:String(m.id)}})}/>)}</View></View>;
 }}/>;
}
