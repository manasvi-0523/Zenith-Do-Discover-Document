import React from 'react';
import {View} from 'react-native';
import {useLocalSearchParams,useRouter} from 'expo-router';
import {Ionicons} from '@expo/vector-icons';
import {Screen,Header,Body,Loading,ErrorCard} from '../src/ui';
import {Copy,Surface,Action,TapIcon} from '../src/visual-ui';
import {EditorialImage} from '../src/editorial-image';
import {activities} from '../src/catalog';
import {useData} from '../src/data';
import {setSaved} from '../src/repository';
import {useTheme} from '../src/theme';
import {dayWindow,freeGaps,localDate,type Interval} from '../src/domain';
import {useClock} from '../src/use-clock';

export default function Activity(){
 const {id}=useLocalSearchParams<{id:string}>(),router=useRouter(),data=useData(),{colors}=useTheme(),now=useClock();
 const activity=activities.find(a=>a.id===id);
 if(!activity)return <Screen><Header title="Idea unavailable"/><Body>This template is no longer in the catalogue.</Body></Screen>;
 const a=activity,p=data.preferences,saved=data.saved.includes(a.id),date=localDate(new Date(now));
 const plan=(start?:number)=>router.push({pathname:'/plan',params:{activityId:a.id,...(start===undefined?{}:{start:String(start)})}});
 const required=a.minutes+2*p.buffer;
 let available:Interval|undefined;
 if(p.availabilityConfirmed){
  try{available=freeGaps(dayWindow(date,p.from,p.to),data.sessions,now).find(w=>w.end-w.start>=required*60000);}
  catch{/* An invalid preference cannot imply available time. */}
 }
 const explanation=available?'This needs '+required+' min including your preparation and travel buffer. It fits a confirmed window today.':p.interests.includes(a.dimension)?'Matches an interest you selected. Check a time before making a plan.':'Choose an available time to see if it fits your schedule.';
 const facts=[{icon:'time-outline',title:'Duration',text:a.minutes+' min · plus '+p.buffer+' min buffer each way'},{icon:'wallet-outline',title:'Estimated cost',text:a.costEstimate},{icon:'checkmark-circle-outline',title:'Requirements',text:a.requirements},{icon:'people-outline',title:'Participation',text:(a.social?'With someone who agrees':'Solo')+' · '+a.effort+' effort · '+(a.outdoors?'outdoors':'indoors or adaptable')}] as const;
 return <Screen footer={data.ready?<Action aura label="Plan it" onPress={()=>plan(available?available.start+p.buffer*60000:undefined)}/>:undefined}>
  <View style={{height:226,borderRadius:17,overflow:'hidden'}}>
   <EditorialImage id={a.id} label={'Original illustrative image for '+a.title} style={{height:'100%',width:'100%'}}/>
   <View style={{position:'absolute',top:9,left:9,right:9,flexDirection:'row',justifyContent:'space-between'}}>
    <View style={{backgroundColor:colors.surface,borderRadius:99}}><TapIcon name="arrow-back" label="Back" onPress={()=>router.back()}/></View>
    {data.ready&&<View style={{backgroundColor:colors.surface,borderRadius:99}}><TapIcon name={saved?'bookmark':'bookmark-outline'} label={saved?'Remove from bucket list':'Save to bucket list'} onPress={()=>{if(!data.busy)void data.run(()=>setSaved(data.db,a.id,!saved));}}/></View>}
   </View>
  </View>
  <Copy kind="display">{a.title}</Copy><Body>{a.description}</Body>
  <Copy kind="caption" color={colors.auraText} style={{fontWeight:'700'}}>{a.dimension}</Copy>
  {facts.map(f=><View key={f.title} style={{flexDirection:'row',gap:12,alignItems:'flex-start'}}><Ionicons name={f.icon} color={colors.text} size={20}/><View style={{flex:1}}><Copy style={{fontWeight:'700'}}>{f.title}</Copy><Body muted>{f.text}</Body></View></View>)}
  {data.error&&<ErrorCard message={data.error}/>}
  {!data.ready?<Loading/>:<>
   <Surface style={{backgroundColor:colors.auraContainer,gap:4}}><Copy kind="title" color={colors.auraOnContainer}>AURA says</Copy><Copy>{explanation}</Copy></Surface>
   <Action secondary label="Do now · review time" onPress={()=>plan(now)}/>
   <Action secondary label="See alternatives" onPress={()=>router.push({pathname:'/discover',params:{category:a.dimension}})}/>
  </>}
  <Copy kind="caption" muted>Original self-guided template. Preparation, time and cost depend on your circumstances. Imagery is illustrative.</Copy>
 </Screen>;
}
