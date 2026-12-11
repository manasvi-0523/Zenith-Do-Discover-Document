import React,{useState,useEffect} from 'react';
import {ScrollView,View} from 'react-native';
import {Copy} from '../../src/visual-ui';
import {useLocalSearchParams,useRouter} from 'expo-router';
import {Screen,Title,Body,Button,Field,Row,Chip,Loading,ErrorCard,ActivityCard} from '../../src/ui';
import {rankActivities} from '../../src/catalog';
import {useData} from '../../src/data';
import {dimensions} from '../../src/theme-tokens';
import {setSaved} from '../../src/repository';
export default function Discover(){
 const router=useRouter(),params=useLocalSearchParams<{saved?:string;minutes?:string}>(),data=useData();
 const [query,setQuery]=useState(''),[category,setCategory]=useState(''),[minutes,setMinutes]=useState(params.minutes??'60'),[gentle,setGentle]=useState(false),[solo,setSolo]=useState(false),[indoors,setIndoors]=useState(false),[page,setPage]=useState(0),[savedOnly,setSavedOnly]=useState(params.saved==='1');
 useEffect(()=>{setSavedOnly(params.saved==='1');setPage(0);},[params.saved]);
 useEffect(()=>{if(params.minutes){setMinutes(params.minutes);setPage(0);}},[params.minutes]);
 const maximum=minutes.trim()===''?60:Math.max(0,Number.isFinite(Number(minutes))?Number(minutes):0);
 const filtered=rankActivities({query,dimension:category,minutes:maximum,gentle,solo,indoors,interests:data.preferences.interests}).filter(a=>!savedOnly||data.saved.includes(a.id));
 const deck=filtered.slice((page*6)%Math.max(1,filtered.length),(page*6)%Math.max(1,filtered.length)+6);
 function surprise(){if(filtered.length)router.push({pathname:'/activity',params:{id:filtered[Math.floor(Math.random()*filtered.length)]!.id}});}
 return <Screen><Copy kind="eyebrow" muted>THE ART OF EXPLORING</Copy><Copy kind="greeting">Discover something new.</Copy><Copy kind="quote" muted>Small possibilities. Real experiences.</Copy><Field accessibilityLabel="Search SideQuests" placeholder="What are you curious about?" value={query} onChangeText={v=>{setQuery(v);setPage(0);}}/><ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{gap:8}}><Chip label="All" selected={!category} onPress={()=>{setCategory('');setPage(0);}}/>{Object.keys(dimensions).filter(x=>x!=='Neutral').map(d=><Chip key={d} label={d} selected={category===d} onPress={()=>{setCategory(d);setPage(0);}}/>)}</ScrollView><Body muted>Time available · minutes, excluding travel</Body><Field accessibilityLabel="Maximum minutes" keyboardType="number-pad" value={minutes} onChangeText={v=>{setMinutes(v);setPage(0);}}/><Row><Chip label="Gentle" selected={gentle} onPress={()=>{setGentle(!gentle);setPage(0);}}/><Chip label="Solo" selected={solo} onPress={()=>{setSolo(!solo);setPage(0);}}/><Chip label="Indoors" selected={indoors} onPress={()=>{setIndoors(!indoors);setPage(0);}}/><Chip label="Saved / bucket list" selected={savedOnly} onPress={()=>{setSavedOnly(!savedOnly);setPage(0);}}/></Row><Button secondary disabled={!filtered.length} label="Surprise me" onPress={surprise}/>
 {!data.ready?<Loading/>:<>{data.error&&<ErrorCard message={data.error} retry={()=>void data.refresh().catch(()=>{})}/>}<Body muted>{filtered.length} matching templates · up to six at a time</Body>{!deck.length&&<Body>No match. Try a different filter or leave the time free.</Body>}{deck.map(a=><ActivityCard key={a.id} activity={a}><Button label="Explore this idea" onPress={()=>router.push({pathname:'/activity',params:{id:a.id}})}/><Button secondary disabled={data.busy} label={data.saved.includes(a.id)?'Saved · remove':'Save to bucket list'} onPress={()=>void data.run(()=>setSaved(data.db,a.id,!data.saved.includes(a.id)))}/></ActivityCard>)}{filtered.length>6&&<Button secondary label="Next small deck" onPress={()=>setPage(p=>p+1)}/>}</>}
 <Body muted>Original Zenith-authored activity templates, not live events. Duration and cost are estimates; confirm materials and circumstances. Images are illustrative. No popularity ranking or location-based recommendations.</Body></Screen>;
}
