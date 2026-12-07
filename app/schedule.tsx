import React,{useEffect,useRef,useState} from 'react';
import {useRouter,useLocalSearchParams} from 'expo-router';
import {Pressable,ScrollView,View,useWindowDimensions} from 'react-native';
import {SafeAreaView,useSafeAreaInsets} from 'react-native-safe-area-context';
import {Ionicons} from '@expo/vector-icons';
import {Field,Loading,ErrorCard} from '../src/ui';
import {Copy,TapIcon,TextAction,Surface,Action,FloatingButton} from '../src/visual-ui';
import {TimeRail,Stripes} from '../src/schedule-rail';
import {useData} from '../src/data';
import {useTheme} from '../src/theme';
import {useClock} from '../src/use-clock';
import {localDate,shiftDay,dayWindow,timeLabel,validDate,atLocal,type Session} from '../src/domain';
import {timelineLayout,mondayOf,dayDescription} from '../src/schedule-layout';
import {visual as v,scheduleAccents,mix} from '../src/theme-tokens';
function accent(s:Session){return s.kind==='rest'?scheduleAccents.forest:s.dimension==='Personal'?scheduleAccents.lilac:['Physical','Contribution','Professional'].includes(s.dimension)?scheduleAccents.forest:s.dimension==='Adventure'?scheduleAccents.olive:['Intellectual','Social'].includes(s.dimension)?scheduleAccents.teal:scheduleAccents.neutral;}
export default function Schedule(){
 const d=useData(),r=useRouter(),{colors,dark,tint}=useTheme(),now=useClock(),params=useLocalSearchParams<{date?:string}>(),[date,setDate]=useState(params.date&&validDate(params.date)?params.date:localDate()),[input,setInput]=useState(date),[options,setOptions]=useState(false);
 const jumpedDate=useRef(''),scroll=useRef<ScrollView>(null),[timelineTop,setTimelineTop]=useState(0),{fontScale}=useWindowDimensions(),insets=useSafeAreaInsets();
 let availability;try{availability=dayWindow(date,d.preferences.from,d.preferences.to);}catch{availability=dayWindow(date);}
 const layout=timelineLayout(date,availability,d.sessions,v.pixelsPerMinute*Math.max(1,fontScale)),monday=mondayOf(date),isToday=date===localDate(new Date(now));
 const nowVisible=isToday&&now>=layout.window.start&&now<=layout.window.end,nowY=layout.y(now),dayStart=atLocal(date,'00:00'),dayEnd=atLocal(shiftDay(date,1),'00:00');
 const deadlines=d.tasks.filter(t=>!t.completed&&t.deadline!==null&&t.deadline>=dayStart&&t.deadline<dayEnd).sort((a,b)=>a.deadline!-b.deadline!);
 const ticks:number[]=[];for(let tick=layout.window.start;tick<layout.window.end;tick+=30*60000)ticks.push(tick);
 useEffect(()=>{if(!d.ready||!nowVisible||!timelineTop||jumpedDate.current===date)return;const frame=requestAnimationFrame(()=>{scroll.current?.scrollTo({y:Math.max(0,timelineTop+nowY-150),animated:false});jumpedDate.current=date;});return()=>cancelAnimationFrame(frame);},[d.ready,nowVisible,timelineTop,nowY,date]);
 function choose(value:string){jumpedDate.current='';setDate(value);setInput(value);scroll.current?.scrollTo({y:0,animated:false});}
 function jump(){if(!isToday){choose(localDate(new Date(now)));return;}scroll.current?.scrollTo({y:Math.max(0,timelineTop+nowY-180),animated:false});}
 const add=()=>r.push({pathname:'/plan',params:{date}});
 return <SafeAreaView edges={['top','left','right']} style={{flex:1,backgroundColor:colors.background}}>
 <ScrollView ref={scroll} contentInsetAdjustmentBehavior="automatic" keyboardShouldPersistTaps="handled" contentContainerStyle={{paddingHorizontal:v.schedulePage,paddingBottom:90+insets.bottom}}>
 <View style={{flexDirection:'row',alignItems:'center',gap:2,paddingTop:6,paddingBottom:8}}>
 <TapIcon name="arrow-back" label="Back to Home" onPress={()=>r.back()}/>
 <View style={{flex:1,flexDirection:'row',gap:2}}>{Array.from({length:7},(_,i)=>{const value=shiftDay(monday,i),day=new Date(atLocal(value,'12:00')),selected=date===value;return <Pressable key={value} accessibilityRole="button" accessibilityLabel={day.toLocaleDateString(undefined,{weekday:'long',month:'long',day:'numeric'})} accessibilityState={{selected}} onPress={()=>choose(value)} style={({pressed})=>({flex:1,minHeight:v.tap,alignItems:'center',justifyContent:'center',paddingVertical:5,borderRadius:10,backgroundColor:selected?mix(colors.rest,colors.surface,.20):pressed?colors.container:undefined})}><Copy kind="caption" muted={!selected} style={{fontSize:10}}>{day.toLocaleDateString(undefined,{weekday:'narrow'})}</Copy><Copy kind="caption" style={{fontSize:12,fontWeight:selected?'700':'500'}}>{day.getDate()}</Copy></Pressable>;})}</View>
 <TapIcon name="ellipsis-horizontal" label="Schedule dates and options" onPress={()=>setOptions(x=>!x)}/>
 </View>
 <View style={{flexDirection:'row',alignItems:'center',justifyContent:'space-between',gap:8,paddingHorizontal:4}}>
 <Copy kind="caption" muted style={{flex:1}}>{new Date(atLocal(date,'12:00')).toLocaleDateString(undefined,{weekday:'long',month:'short',day:'numeric'})} · {dayDescription(layout.gaps,d.preferences.availabilityConfirmed)}</Copy>
 <TextAction label={isToday?'Jump to now':'Today'} onPress={jump}/>
 </View>
 {options&&<Surface style={{marginBottom:12}}><View style={{flexDirection:'row',gap:8}}><Action secondary label="Previous week" onPress={()=>choose(shiftDay(date,-7))}/><Action secondary label="Next week" onPress={()=>choose(shiftDay(date,7))}/></View><Field accessibilityLabel="Jump to date YYYY-MM-DD" value={input} onChangeText={setInput} placeholder="YYYY-MM-DD" autoCapitalize="none" style={{marginTop:8}}/><TextAction label="Go to date ›" disabled={!validDate(input)} onPress={()=>{choose(input);setOptions(false);}}/><TextAction label="Add a task or deadline ›" onPress={()=>r.push({pathname:'/plan',params:{mode:'task',date}})}/><TextAction label="Availability & appearance ›" onPress={()=>r.push('/settings')}/></Surface>}
 {!d.ready?<Loading/>:d.error?<ErrorCard message={d.error} retry={()=>void d.refresh().catch(()=>{})}/>:<>
 {deadlines.length>0&&<View style={{marginBottom:10,gap:4}}>{deadlines.map(t=><Pressable accessibilityRole="button" key={t.id} onPress={()=>r.push({pathname:'/plan',params:{taskId:t.id}})} style={({pressed})=>({minHeight:v.tap,flexDirection:'row',alignItems:'center',gap:8,borderLeftWidth:2,borderLeftColor:colors.urgency,paddingHorizontal:10,backgroundColor:colors.urgencyContainer,opacity:pressed?.7:1})}><Ionicons name="time-outline" size={14} color={colors.text}/><Copy style={{flex:1}}>{t.title}</Copy><Copy kind="caption">Due {timeLabel(t.deadline!)}</Copy></Pressable>)}</View>}
 {layout.events.length===0&&<View style={{paddingLeft:v.railWidth,paddingVertical:8}}><Copy>No commitments recorded.</Copy><Copy kind="caption" muted>Use + to make a plan, or leave the day open.</Copy></View>}
 <View onLayout={e=>setTimelineTop(e.nativeEvent.layout.y)} style={{height:layout.height+24,position:'relative'}}>
 <TimeRail height={layout.height}/>
 {ticks.map(t=><Copy key={t} kind="caption" muted style={{position:'absolute',left:0,top:layout.y(t)-5,width:43,fontSize:10,fontWeight:'600',fontVariant:['tabular-nums'],backgroundColor:colors.background}}>{new Date(t).toLocaleTimeString(undefined,{hour:'numeric',minute:new Date(t).getMinutes()===0?undefined:'2-digit'}).replace(' ','').toLowerCase()}</Copy>)}
 {layout.gaps.filter(g=>g.end-g.start>=20*60000).map(g=><Pressable key={'gap'+g.start} accessibilityRole="button" accessibilityLabel={timeLabel(g.start)+' to '+timeLabel(g.end)+', '+Math.floor((g.end-g.start)/60000)+' minutes unallocated. Explore SideQuests.'} onPress={()=>r.push({pathname:'/discover',params:{minutes:String(Math.max(0,Math.floor((g.end-g.start)/60000)-2*d.preferences.buffer))}})} style={({pressed})=>({position:'absolute',left:v.railWidth,right:0,top:layout.y(g.start)+2,height:layout.y(g.end)-layout.y(g.start)-4,borderWidth:1,borderStyle:'dashed',borderColor:mix(colors.rail,colors.outline,.75),borderRadius:10,paddingHorizontal:10,justifyContent:'center',backgroundColor:mix(colors.rest,colors.surface,pressed?.16:.08),overflow:'hidden'})}><Copy kind="caption">{Math.floor((g.end-g.start)/60000)} min {d.preferences.availabilityConfirmed?'open':'unallocated'} · Explore ›</Copy></Pressable>)}
 {layout.buffers.map(b=>{const height=layout.y(b.end)-layout.y(b.start);return <View key={'buffer'+b.start} style={{position:'absolute',left:v.railWidth,right:0,top:layout.y(b.start),height,borderRadius:3,overflow:'hidden',justifyContent:'center',paddingHorizontal:6}}><Stripes height={height}/>{height>=14&&<Copy kind="caption" muted style={{fontSize:10}}>Buffer & rest zone</Copy>}</View>;})}
 {layout.events.map(e=>{const s=e.session,c=accent(s),height=e.height,compact=height<45*fontScale;
 return <View key={s.id} style={{position:'absolute',top:e.top,height,left:v.railWidth,right:0}}>
 <Pressable accessibilityRole="button" accessibilityLabel={s.title+', '+timeLabel(s.start)+' to '+timeLabel(s.end)+', '+s.status+(s.buffer?', '+s.buffer+' minutes travel or buffer each side':'')} onPress={()=>r.push({pathname:'/session',params:{id:s.id}})} style={({pressed})=>({position:'absolute',left:(e.lane/e.columns*100)+'%' as `${number}%`,width:(100/e.columns)+'%' as `${number}%`,height:Math.max(1,height-(compact?2:v.blockInset)),borderRadius:v.blockRadius,borderCurve:'continuous',borderWidth:1,borderColor:mix(c,colors.outline,.24),paddingHorizontal:10,paddingVertical:compact?0:9,overflow:'hidden',backgroundColor:mix(c,colors.surface,tint/100),opacity:pressed?.65:s.status==='completed'?.65:1,boxShadow:dark?'inset 0 1px 1px #FFFFFF05':undefined})}>
 {(s.kind==='buffer'||s.kind==='rest')&&<Stripes height={height}/>}
 {height>=14*fontScale&&<View style={{flexDirection:'row',alignItems:'center',gap:5}}><View style={{flex:1}}><Copy lines={compact?1:undefined} style={{fontWeight:'600',fontSize:compact?11:12,lineHeight:compact?13:18}}>{s.title}</Copy></View>{s.status==='completed'?<Ionicons name="checkmark-circle" size={14} color={colors.text}/>:compact?<Copy kind="caption" style={{fontSize:10}}>{s.status==='started'?'Doing':s.status==='paused'?'Paused':''}</Copy>:null}</View>}
 {!compact&&<Copy kind="caption" color={colors.text} style={{fontSize:10,marginTop:4}}>{timeLabel(s.start)}–{timeLabel(s.end)} · {s.status==='completed'?'Completed':s.kind==='rest'?'Protected rest':s.status==='started'?'In progress':s.status==='paused'?'Paused · time released':s.taskId?'Task session · planned':'Planned'}</Copy>}
 {!compact&&s.buffer>0&&<Copy kind="caption" color={colors.text} style={{fontSize:10,marginTop:4}}>↔ Travel / buffer · {s.buffer} min either side</Copy>}
 </Pressable>
 </View>;})}
 {nowVisible&&<View pointerEvents="none" accessibilityLabel={'Current time '+timeLabel(now)} style={{position:'absolute',top:nowY,left:0,right:0,flexDirection:'row',alignItems:'center'}}><View style={{backgroundColor:colors.surface,borderWidth:1,borderColor:colors.outline,borderRadius:7,paddingHorizontal:4,paddingVertical:2}}><Copy kind="caption" style={{fontSize:10}}>{timeLabel(now)}</Copy></View><View style={{width:6,height:6,borderRadius:3,backgroundColor:colors.rail}}/><View style={{height:1,flex:1,backgroundColor:colors.rail,opacity:.5}}/></View>}
 </View>
 <Copy kind="caption" muted>Travel / buffer values are user-set, not route estimates. Recurrence, dragging and external calendar sync are unavailable.</Copy>
 </>}
 </ScrollView>
 <FloatingButton name="add" label="Add an event" onPress={add} bottom={v.fabOffset+insets.bottom}/>
 </SafeAreaView>;
}
