import React,{useState} from 'react';
import {Pressable,View} from 'react-native';
import {useRouter} from 'expo-router';
import {Ionicons} from '@expo/vector-icons';
import {ListScreen,Screen,Body,Button,Chip,Row,Loading,ErrorCard} from '../../src/ui';
import {Copy,TapIcon} from '../../src/visual-ui';
import {useData} from '../../src/data';
import {useTheme} from '../../src/theme';
import {ArchivePhoto} from '../../src/archive-ui';
import {EditorialImage} from '../../src/editorial-image';
import {dimensions,mix} from '../../src/theme-tokens';
import {useClock} from '../../src/use-clock';

export default function Journey(){
 const d=useData(),r=useRouter(),now=useClock(),{colors,dark}=useTheme(),[mode,setMode]=useState<'Atlas'|'Chapters'>('Atlas');
 if(!d.ready)return <Screen><Loading/></Screen>;
 const header=<>
  <View style={{flexDirection:'row',alignItems:'center',justifyContent:'space-between'}}><Copy kind="display">Journey</Copy><TapIcon name="add-outline" label="Begin a Journey" onPress={()=>r.push('/journey-detail')}/></View>
  <Body>Your living atlas of experiences, exploration and growth.</Body>
  <EditorialImage id={dark?'atlasNight':'atlas'} style={{width:'100%',height:140,borderRadius:12}}/>
  <Row><Chip label="Atlas" selected={mode==='Atlas'} onPress={()=>setMode('Atlas')}/><Chip label="Chapters" selected={mode==='Chapters'} onPress={()=>setMode('Chapters')}/><Chip label="Growth insights" onPress={()=>r.push('/growth')}/></Row>
  {d.error&&<ErrorCard message={d.error} retry={()=>void d.refresh().catch(()=>{})}/>}
 </>;
 return <ListScreen data={d.journeys} header={header} keyExtractor={j=>j.id} empty={<View style={{gap:12}}><Copy kind="section">Where will this chapter take you?</Copy><Body muted>Choose something you want to explore. Keep the experiences and memories that become part of it.</Body><Button label="Begin a Journey" onPress={()=>r.push('/journey-detail')}/></View>} renderItem={({item:j})=>{
  const memoryIds=new Set(d.journeyMemories.filter(l=>l.journey_id===j.id).map(l=>l.memory_id));
  const sessionIds=new Set(d.journeySessions.filter(l=>l.journey_id===j.id).map(l=>l.session_id));
  const sessions=d.sessions.filter(s=>sessionIds.has(s.id)),milestones=d.milestones.filter(m=>m.journey_id===j.id);
  const completed=sessions.filter(s=>s.status==='completed'&&s.kind==='experience');
  const next=sessions.find(s=>s.start>=now&&s.status==='planned');
  const cover=d.photos.find(p=>p.mime.startsWith('image/')&&(j.cover_memory_id!=null?p.memory_id===j.cover_memory_id:p.memory_id!==undefined&&memoryIds.has(p.memory_id)));
  const accent=(dimensions[j.dimension as keyof typeof dimensions]??dimensions.Neutral)[0];
  return <Pressable accessibilityRole="button" accessibilityLabel={'Open Journey '+j.title} onPress={()=>r.push({pathname:'/journey-detail',params:{id:j.id}})} style={({pressed})=>({paddingVertical:mode==='Atlas'?14:8,flexDirection:'row',alignItems:'center',gap:12,opacity:pressed?.76:1,borderBottomWidth:1,borderBottomColor:colors.outline})}>
   <View style={{width:mode==='Atlas'?69:50,height:mode==='Atlas'?69:50,borderRadius:mode==='Atlas'?36:10,overflow:'hidden',alignItems:'center',justifyContent:'center',backgroundColor:mix(accent,colors.surface,.3)}}>
    {cover?<ArchivePhoto photo={cover} label={j.title+' cover'}/>:<Ionicons name={mode==='Atlas'?'leaf-outline':'book-outline'} size={26} color={colors.text}/>}
   </View>
   <View style={{flex:1,gap:4}}><Copy kind="section">{j.title}</Copy>{Boolean(j.intention)&&<Copy muted>{j.intention}</Copy>}
    <Copy kind="caption">{completed.length} completed · {memoryIds.size} {mode==='Atlas'?'memories':'chapter memories'}</Copy>
    {Boolean(milestones.length)&&<Copy kind="caption" muted>{milestones.filter(m=>m.completed).length} of {milestones.length} milestones recorded</Copy>}
    {next&&<Copy kind="caption" muted>Coming up · {next.title}</Copy>}
   </View>
   <Ionicons name="chevron-forward" size={16} color={colors.muted}/>
  </Pressable>;
 }}/>;
}
