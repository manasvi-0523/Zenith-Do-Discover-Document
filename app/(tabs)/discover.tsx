import React,{useEffect,useState} from 'react';
import {Pressable,ScrollView,View} from 'react-native';
import {Ionicons} from '@expo/vector-icons';
import {useLocalSearchParams,useRouter} from 'expo-router';
import {ListScreen,Body,Button,Field,Row,Chip,Loading,ErrorCard,Screen} from '../../src/ui';
import {Copy,TapIcon} from '../../src/visual-ui';
import {EditorialImage} from '../../src/editorial-image';
import {rankActivities} from '../../src/catalog';
import {useData} from '../../src/data';
import {useTheme} from '../../src/theme';
import {dimensions} from '../../src/theme-tokens';
import {setSaved} from '../../src/repository';

export default function Discover(){
 const router=useRouter(),params=useLocalSearchParams<{saved?:string;minutes?:string;category?:string}>(),data=useData(),{colors}=useTheme();
 const [query,setQuery]=useState(''),[category,setCategory]=useState(params.category??''),[minutes,setMinutes]=useState(params.minutes??'60');
 const [gentle,setGentle]=useState(false),[solo,setSolo]=useState(false),[indoors,setIndoors]=useState(false),[savedOnly,setSavedOnly]=useState(params.saved==='1'),[filters,setFilters]=useState(false),[seated,setSeated]=useState(false);
 useEffect(()=>setSavedOnly(params.saved==='1'),[params.saved]);
 useEffect(()=>{if(params.minutes!==undefined)setMinutes(params.minutes);},[params.minutes]);
 useEffect(()=>{if(params.category!==undefined)setCategory(params.category);},[params.category]);
 const maximum=minutes.trim()===''?60:Math.max(0,Number.isFinite(Number(minutes))?Number(minutes):0);
 const entries=rankActivities({query,dimension:category,minutes:maximum,gentle,solo,indoors,seated}).filter(a=>!savedOnly||data.saved.includes(a.id));
 const open=(id:string)=>router.push({pathname:'/activity',params:{id}});
 const header=<>
  <Copy kind="display">Discover</Copy><Body>Ideas, activities and experiences to try in your own way.</Body>
  <View style={{flexDirection:'row',alignItems:'center',gap:8}}><View style={{flex:1}}><Field accessibilityLabel="Search experiences" placeholder="Search experiences…" value={query} onChangeText={setQuery}/></View><TapIcon name="options-outline" label={filters?'Close filters':'Show filters'} onPress={()=>setFilters(!filters)}/></View>
  <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{gap:6}}><Chip label="All" selected={!category} onPress={()=>setCategory('')}/>{Object.keys(dimensions).filter(x=>x!=='Neutral').map(d=><Chip key={d} label={d} selected={category===d} onPress={()=>setCategory(d)}/>)}</ScrollView>
  {filters&&<View style={{gap:8}}><Body muted>Activity time · enter minutes excluding travel or preparation</Body><Field accessibilityLabel="Maximum minutes" keyboardType="number-pad" value={minutes} onChangeText={setMinutes}/><Row><Chip label="Gentle effort" selected={gentle} onPress={()=>setGentle(!gentle)}/><Chip label="Solo" selected={solo} onPress={()=>setSolo(!solo)}/><Chip label="Indoor options" selected={indoors} onPress={()=>setIndoors(!indoors)}/><Chip label="Seated option" selected={seated} onPress={()=>setSeated(!seated)}/><Chip label="Bucket list" selected={savedOnly} onPress={()=>setSavedOnly(!savedOnly)}/></Row><Body muted>Check individual requirements for access and adaptations.</Body><Button secondary disabled={!entries.length} label="Surprise me" onPress={()=>{const a=entries[Math.floor(Math.random()*entries.length)];if(a)open(a.id);}}/></View>}
  {savedOnly&&<Chip label="Bucket list · show all" selected onPress={()=>setSavedOnly(false)}/>}
  {data.error&&<ErrorCard message={data.error} retry={()=>void data.refresh().catch(()=>{})}/>}
 </>;
 if(!data.ready)return <Screen><Loading/></Screen>;
 return <ListScreen header={header} data={entries} keyExtractor={a=>a.id} empty={<Body>No experiences match these filters.</Body>} renderItem={({item:a})=>{
  const saved=data.saved.includes(a.id);
  return <View style={{borderRadius:14,overflow:'hidden',backgroundColor:colors.container}}>
   <Pressable accessibilityRole="button" accessibilityLabel={a.title+', '+a.minutes+' minutes, '+a.costEstimate} onPress={()=>open(a.id)} style={({pressed})=>({opacity:pressed?.75:1})}>
    <EditorialImage id={a.id} style={{width:'100%',height:174}}/>
    <View style={{position:'absolute',left:0,right:0,bottom:0,backgroundColor:'#19140FDB',paddingHorizontal:13,paddingTop:7,paddingBottom:9,gap:3}}>
     <Copy kind="section" color="#FFFFFF">{a.title}</Copy>
     <Copy kind="caption" color="#FFFFFF">{a.minutes} min · {a.costEstimate.split(' · ')[0]} · {a.dimension}</Copy>
    </View>
   </Pressable>
   <Pressable accessibilityRole="button" accessibilityLabel={saved?'Remove from bucket list':'Save to bucket list'} accessibilityState={{selected:saved,disabled:data.busy}} disabled={data.busy} onPress={()=>void data.run(()=>setSaved(data.db,a.id,!saved))} style={{position:'absolute',right:6,top:6,width:48,height:48,borderRadius:24,backgroundColor:colors.surface,alignItems:'center',justifyContent:'center'}}><Ionicons name={saved?'bookmark':'bookmark-outline'} size={20} color={saved?colors.auraText:colors.text}/></Pressable>
  </View>;
 }}/>;
}
