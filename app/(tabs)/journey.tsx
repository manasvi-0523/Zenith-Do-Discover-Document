import React from 'react';
import {View,Pressable} from 'react-native';
import {useRouter} from 'expo-router';
import {useData} from '../../src/data';
import {useClock} from '../../src/use-clock';
import {useTheme} from '../../src/theme';
import {dimensions,mix} from '../../src/theme-tokens';
import {ListScreen,Screen,Title,Body,Row,Button,IconButton,Loading,ErrorCard} from '../../src/ui';
import {ArchivePhoto} from '../../src/archive-ui';
export default function JourneyAtlas(){
 const d=useData(),r=useRouter(),now=useClock(),{colors,dark}=useTheme();
 if(!d.ready)return <Screen><Loading/></Screen>;
 const header=<><Row><View style={{flex:1}}><Body muted>THE LIFE YOU ARE LIVING</Body><Title>My Journeys.</Title></View><IconButton name="add-outline" label="Begin a Journey" onPress={()=>r.push('/journey-detail')}/></Row><Body>A little curiosity. A chapter of your own.</Body><Button secondary label="Tasks & Life Insights" onPress={()=>r.push('/progress')}/>{d.error&&<ErrorCard message={d.error} retry={()=>void d.refresh().catch(()=>{})}/>}</>;
 return <ListScreen data={d.journeys} header={header} keyExtractor={j=>j.id} empty={<View style={{gap:16,paddingVertical:40}}><Title>Where will this chapter take you?</Title><Body muted>A Journey can be learning to make things, exploring your city, or spending more time with people you care about. Give it an intention. Let its story grow.</Body><Button label="Begin your first Journey" onPress={()=>r.push('/journey-detail')}/></View>} renderItem={({item:j})=>{
  const memoryIds=d.journeyMemories.filter(l=>l.journey_id===j.id).map(l=>l.memory_id),sessionIds=d.journeySessions.filter(l=>l.journey_id===j.id).map(l=>l.session_id),memories=d.memories.filter(m=>memoryIds.includes(m.id)),sessions=d.sessions.filter(s=>sessionIds.includes(s.id)),milestones=d.milestones.filter(m=>m.journey_id===j.id),completed=sessions.filter(s=>s.status==='completed'),next=sessions.filter(s=>s.start>=now&&s.status==='planned').sort((a,b)=>a.start-b.start)[0],cover=d.photos.find(p=>p.memory_id===(j.cover_memory_id??memories.find(m=>d.photos.some(p=>p.memory_id===m.id))?.id)),accent=(dimensions[j.dimension as keyof typeof dimensions]??dimensions.Neutral)[0];
  return <Pressable accessibilityRole="button" accessibilityLabel={'Open Journey '+j.title+', '+memories.length+' memories, '+completed.length+' completed experiences'} onPress={()=>r.push({pathname:'/journey-detail',params:{id:j.id}})} style={({pressed})=>({borderRadius:22,overflow:'hidden',backgroundColor:colors.surface,opacity:pressed?.8:1})}>{cover?<ArchivePhoto photo={cover} label={j.title+' Journey cover'} wide/>:<View style={{minHeight:116,padding:24,justifyContent:'flex-end',backgroundColor:mix(accent,colors.surface,dark?.2:.13)}}><Body muted>{j.dimension==='Neutral'?'YOUR OWN CHAPTER':j.dimension.toUpperCase()}</Body></View>}<View style={{padding:20,gap:11}}><Title small>{j.title}</Title>{Boolean(j.intention)&&<Body>{j.intention}</Body>}<Body muted>{memories.length} memories · {completed.length} completed experiences</Body>{Boolean(milestones.length)&&<Body muted>{milestones.filter(m=>m.completed).length} of {milestones.length} personal milestones recorded</Body>}{memories[0]&&<Body muted>Last kept · {memories[0].occurred_on}</Body>}{next&&<Body>Coming up · {next.title}</Body>}</View></Pressable>;
 }}/>;
}
