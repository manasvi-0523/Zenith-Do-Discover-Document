import React,{useState,useEffect} from 'react';
import {View,ScrollView,Pressable,Text} from 'react-native';
import {useRouter,useLocalSearchParams} from 'expo-router';
import {Ionicons} from '@expo/vector-icons';
import {Screen,Field,Loading,ErrorCard,Button} from '../../src/ui';
import {Heading,Label,Pill,EditorialPhoto,RoundIcon} from '../../src/editorial-ui';
import {rankActivities} from '../../src/catalog';
import {useData} from '../../src/data';
import {dimensions,fonts} from '../../src/theme-tokens';
import {useTheme} from '../../src/theme';
import {setSaved} from '../../src/repository';
export default function Discover(){
 const r=useRouter(),d=useData(),{colors}=useTheme(),params=useLocalSearchParams<{saved?:string;minutes?:string}>(),[query,setQuery]=useState(''),[category,setCategory]=useState(''),[filters,setFilters]=useState(false),[minutes,setMinutes]=useState(params.minutes??'120'),[gentle,setGentle]=useState(false),[solo,setSolo]=useState(false),[indoors,setIndoors]=useState(false),[savedOnly,setSavedOnly]=useState(params.saved==='1');
 useEffect(()=>{if(params.minutes!==undefined)setMinutes(params.minutes);setSavedOnly(params.saved==='1');},[params.minutes,params.saved]);
 const items=rankActivities({query,dimension:category,minutes:minutes.trim()===''?Infinity:Math.max(0,Number(minutes)||0),gentle,solo,indoors,interests:d.preferences.interests}).filter(a=>!savedOnly||d.saved.includes(a.id));
 return <Screen><Heading>Discover</Heading><Label style={{maxWidth:290}}>Ideas, activities, and experiences to try in your own way.</Label><View style={{flexDirection:'row',alignItems:'center',gap:5}}><View style={{flex:1}}><Field accessibilityLabel="Search experiences" value={query} onChangeText={setQuery} placeholder="Search experiences..." style={{borderRadius:26,minHeight:44,paddingVertical:9,fontSize:13,backgroundColor:colors.container}}/></View><RoundIcon name="options-outline" label="Experience filters" onPress={()=>setFilters(!filters)}/></View>
 <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{gap:8}}><Pill label="All" selected={!category} onPress={()=>setCategory('')}/>{Object.keys(dimensions).filter(c=>c!=='Neutral').map(c=><Pill key={c} label={c} selected={category===c} onPress={()=>setCategory(c===category?'':c)}/>)}</ScrollView>
 {filters&&<View style={{gap:8,padding:14,backgroundColor:colors.surface,borderRadius:15}}><Label>Time available, excluding travel</Label><Field accessibilityLabel="Maximum activity minutes" keyboardType="number-pad" value={minutes} onChangeText={setMinutes}/><View style={{flexDirection:'row',flexWrap:'wrap',gap:8}}><Pill label="Gentle / adaptable" selected={gentle} onPress={()=>setGentle(!gentle)}/><Pill label="Solo" selected={solo} onPress={()=>setSolo(!solo)}/><Pill label="Indoors" selected={indoors} onPress={()=>setIndoors(!indoors)}/><Pill label="Bucket list" selected={savedOnly} onPress={()=>setSavedOnly(!savedOnly)}/></View><Label muted style={{fontSize:12}}>Access depends on your chosen setting. Review requirements before taking part.</Label></View>}
 {!d.ready?<Loading/>:<>{d.error&&<ErrorCard message={d.error}/>}{!items.length&&<View style={{paddingVertical:30,gap:15}}><Heading small>A little more room?</Heading><Label muted>No ideas fit these filters. Try a different duration or category.</Label><Button secondary label="Clear filters" onPress={()=>{setQuery('');setCategory('');setMinutes('120');setGentle(false);setSolo(false);setIndoors(false);setSavedOnly(false);}}/></View>}
 {items.map(a=><View key={a.id} style={{height:211,borderRadius:15,overflow:'hidden',backgroundColor:colors.surface}}>
 <Pressable accessibilityRole="button" accessibilityLabel={'Explore '+a.title} onPress={()=>r.push({pathname:'/activity',params:{id:a.id}})} style={({pressed})=>({flex:1,opacity:pressed?.8:1})}><EditorialPhoto uri={a.photo} label={a.title} height={211}/><View pointerEvents="none" style={{position:'absolute',left:0,right:0,bottom:0,height:116,backgroundColor:'#0000007A'}}/><View style={{position:'absolute',left:16,bottom:15,right:44,gap:7}}><Text style={{fontFamily:fonts.serif,fontSize:24,lineHeight:29,fontWeight:'700',color:'#FFFFFF'}}>{a.title}</Text><Text style={{fontFamily:fonts.sans,fontSize:12,color:'#FFFFFF'}}>◷ {a.minutes} min   ≈ No fee   ·   {a.effort==='gentle'?'Low effort':'Moderate effort'}</Text></View></Pressable>
 <Pressable accessibilityRole="button" accessibilityLabel={d.saved.includes(a.id)?'Remove '+a.title+' from bucket list':'Save '+a.title+' to bucket list'} accessibilityState={{selected:d.saved.includes(a.id),disabled:d.busy}} disabled={d.busy} onPress={()=>void d.run(()=>setSaved(d.db,a.id,!d.saved.includes(a.id)))} style={{position:'absolute',right:6,bottom:8,width:44,height:44,alignItems:'center',justifyContent:'center'}}><Ionicons name={d.saved.includes(a.id)?'bookmark':'bookmark-outline'} size={23} color="#FFFFFF"/></Pressable>
 </View>)}</>}
 <Label muted style={{fontSize:11,lineHeight:17}}>Original self-guided templates. Times and costs are estimates for materials you already own. Photography is illustrative. Travel is additional.</Label>
 </Screen>;
}
