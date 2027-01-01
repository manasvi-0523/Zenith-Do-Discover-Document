import React,{useMemo,useState} from 'react';
import {View} from 'react-native';
import {Ionicons} from '@expo/vector-icons';
import {useRouter} from 'expo-router';
import {Screen,Loading,ErrorCard,Chip,Row,Body,Header} from '../src/ui';
import {Copy,Surface,TextAction} from '../src/visual-ui';
import {useTheme} from '../src/theme';
import {useData} from '../src/data';
import {atLocal} from '../src/domain';
import {useClock} from '../src/use-clock';
import {participationMetrics} from '../src/participation';
import {dimensions,mix} from '../src/theme-tokens';
import {DayArt} from '../src/day-art';
import {memoryHeading} from '../src/archive';

export default function Growth(){
 const {colors,dark}=useTheme(),d=useData(),r=useRouter(),now=useClock(),[period,setPeriod]=useState<number|null>(30),[support,setSupport]=useState(false);
 const metrics=useMemo(()=>participationMetrics(d.sessions,d.memories,now,period),[d.sessions,d.memories,now,period]);
 const previous=metrics.start&&period?participationMetrics(d.sessions,[],atLocal(metrics.start,'00:00')-1,period).participation.length:null;
 const cards=[
  {label:'Completed experiences',count:metrics.participation.length,detail:'Experience commitments you confirmed completing.',icon:'leaf-outline',accent:colors.rest},
  {label:'Days of participation',count:metrics.days.length,detail:'Each local date with a completed experience counts once.',icon:'calendar-outline',accent:colors.urgency},
  {label:'Domains explored',count:metrics.domains.length,detail:'Distinct domains recorded on completed experiences.',icon:'layers-outline',accent:dimensions.Intellectual[0]},
  {label:'Recorded reflections',count:metrics.reflections.length,detail:'Written entries marked as reflections.',icon:'journal-outline',accent:colors.aura},
 ] as const;
 return <Screen>
  <Header title="Growth insights"/>
  <View style={{flexDirection:'row',alignItems:'center',gap:10}}><View style={{flex:1}}><Body>A record of what you explored, took part in and reflected on.</Body></View><DayArt mood={dark?'evening':'morning'}/></View>
  <Row>{[30,90,null].map((p,i)=><Chip key={i} label={p===30?'30 days':p===90?'90 days':'All time'} selected={period===p} onPress={()=>setPeriod(p)}/>)}</Row>
  {!d.ready?<Loading/>:d.error?<ErrorCard message={d.error} retry={()=>void d.refresh().catch(()=>{})}/>:<>
   <Copy kind="caption" muted>{metrics.start?metrics.start+' to ': 'Through '}{metrics.end}</Copy>
   {cards.map(c=><Surface key={c.label} style={{flexDirection:'row',gap:12,borderRadius:13,backgroundColor:mix(c.accent,colors.surface,dark?.27:.22)}}><Ionicons name={c.icon} size={24} color={colors.text}/><View style={{flex:1,gap:3}}><Copy kind="greeting">{String(c.count)}</Copy><Copy kind="title">{c.label}</Copy><Copy>{c.detail}</Copy></View></Surface>)}
   {previous!==null&&<Copy muted>{metrics.participation.length} completed in this period · {previous} in the preceding {period} days.</Copy>}
   {!metrics.days.length?<Body muted>No completed experiences recorded in this period.</Body>:<Surface style={{gap:10}}>
    <Copy kind="section">Participation by domain</Copy>
    {metrics.domains.map(([domain,count])=><View key={domain} style={{gap:4}}><Copy>{domain} · {count}</Copy><View accessible={false} style={{height:5,borderRadius:5,backgroundColor:colors.outline}}><View style={{height:5,borderRadius:5,backgroundColor:(dimensions[domain as keyof typeof dimensions]??dimensions.Neutral)[0],width:(100*count/metrics.participation.length)+'%' as `${number}%`}}/></View></View>)}
    <Copy kind="title">Recent participation days</Copy>
    {metrics.days.slice(-7).reverse().map(([date,count])=><Copy key={date}>{date} · {count} completed</Copy>)}
   </Surface>}
   {d.milestones.some(m=>m.completed)&&<Surface><Copy kind="section">Recorded milestones</Copy>{d.milestones.filter(m=>m.completed).map(m=><TextAction key={m.id} label={m.title} onPress={()=>r.push({pathname:'/journey-detail',params:{id:m.journey_id}})}/>)}</Surface>}
   <TextAction label={support?'Hide supporting records':'View supporting records'} onPress={()=>setSupport(!support)}/>
   {support&&<Surface>{[...metrics.participation].reverse().map(s=><TextAction key={s.id} label={s.title} onPress={()=>r.push({pathname:'/session',params:{id:s.id}})}/>)}{metrics.reflections.map(m=><TextAction key={'reflection-'+m.id} label={memoryHeading(m)} onPress={()=>r.push({pathname:'/memory',params:{id:String(m.id)}})}/>)}{!metrics.participation.length&&!metrics.reflections.length&&<Copy muted>No supporting records in this period.</Copy>}</Surface>}
   <Copy kind="caption" muted>Periods use the current device time zone. Earlier completions without a timestamp are excluded.</Copy>
  </>}
 </Screen>;
}
