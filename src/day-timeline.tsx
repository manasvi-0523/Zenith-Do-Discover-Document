import React from 'react';
import {View,Text,Pressable,useWindowDimensions} from 'react-native';
import Animated,{Easing,cancelAnimation,useAnimatedStyle,useReducedMotion,useSharedValue,withRepeat,withTiming} from 'react-native-reanimated';
import Svg,{Path} from 'react-native-svg';
import {Ionicons} from '@expo/vector-icons';
import {useTheme} from './theme';
import {dimensions,fonts,mix} from './theme-tokens';
import {overlaps,freeGaps,timeLabel,type Interval,type Session,type Task,type Subtask} from './domain';
import {timelineScale,type Possibility} from './living';
function TimeMarker({color}:{color:string}){
 const reduced=useReducedMotion(),pulse=useSharedValue(0);
 React.useEffect(()=>{
  if(reduced)return;
  pulse.set(withRepeat(withTiming(1,{duration:1750,easing:Easing.out(Easing.cubic)}),2));
  return ()=>cancelAnimation(pulse);
 },[pulse,reduced]);
 const halo=useAnimatedStyle(()=>({opacity:.3*(1-pulse.get()),transform:[{scale:1+pulse.get()*.8}]}));
 return <View style={{width:8,height:8,left:3,top:-3}}>
  {!reduced&&<Animated.View style={[{position:'absolute',width:8,height:8,borderRadius:5,backgroundColor:color},halo]}/>}
  <View style={{width:8,height:8,borderRadius:5,backgroundColor:color}}/>
 </View>;
}
export function DayTimeline({window,sessions,tasks=[],now,pixelsPerMinute=1.05,onSession,onGap,onSubtask,possibility,showGaps=false,busy=false}:{window:Interval;sessions:Session[];tasks?:Task[];now:number;pixelsPerMinute?:number;onSession:(s:Session)=>void;onGap?:(g:Interval)=>void;onSubtask?:(s:Session,t:Subtask)=>void;possibility?:Possibility;showGaps?:boolean;busy?:boolean}){
 const {colors,dark}=useTheme(),{width,fontScale}=useWindowDimensions(),scale=timelineScale(window,pixelsPerMinute);
 const rows=sessions.filter(s=>!s.allDay&&s.status!=='abandoned'&&s.status!=='paused'&&overlaps(s,window)).sort((a,b)=>a.start-b.start||a.id.localeCompare(b.id));
 const events=rows.map(s=>({s,lane:0,columns:1}));let group:typeof events=[],until=-Infinity;
 const finish=()=>{const ends:number[]=[];for(const e of group){let lane=ends.findIndex(end=>end<=e.s.start);if(lane<0)lane=ends.length;ends[lane]=e.s.end;e.lane=lane;}for(const e of group)e.columns=ends.length;group=[];};
 for(const e of events){if(group.length&&e.s.start>=until)finish();group.push(e);until=group.length===1?e.s.end:Math.max(until,e.s.end);}finish();
 const hours:number[]=[];const first=new Date(window.start);first.setMinutes(0,0,0);for(let h=first.getTime();h<=window.end;h+=3600000)if(h>=window.start)hours.push(h);
 const gaps=showGaps?freeGaps(window,sessions,window.start).filter(g=>g.end-g.start>=15*60000):[],contentWidth=Math.max(160,width-40-70),short=rows.filter(s=>scale.y(s.end)-scale.y(s.start)<52||fontScale>1.4), shortIds=new Set(short.map(s=>s.id));
 const curves=Array.from({length:Math.ceil(scale.height/180)},(_,i)=>`C${i%2?44:61} ${i*180+60} ${i%2?62:45} ${i*180+120} 54 ${(i+1)*180}`).join(' ');
 return <View style={{gap:6}}><View style={{height:scale.height+18,marginTop:6}}>
 <Svg pointerEvents="none" width={70} height={scale.height} style={{position:'absolute',left:0,top:0}}><Path d={'M54 0 '+curves} stroke={colors.rail} strokeOpacity={.62} strokeWidth={1.6} fill="none"/></Svg>
 {hours.map(h=><View key={h} pointerEvents="none" style={{position:'absolute',top:scale.y(h)-7,left:0}}><Text style={{fontFamily:fonts.sans,fontSize:10,color:colors.muted,fontVariant:['tabular-nums']}}>{timeLabel(h)}</Text></View>)}
 {gaps.map(g=>{const height=scale.y(g.end)-scale.y(g.start);return <Pressable key={g.start} accessibilityRole="button" accessibilityLabel={'Confirmed free time '+timeLabel(g.start)+' to '+timeLabel(g.end)} disabled={!onGap||g.end<=now} onPress={()=>onGap?.(g)} style={({pressed})=>({position:'absolute',left:70,right:0,top:scale.y(g.start)+2,height:Math.max(1,height-4),borderRadius:15,borderTopRightRadius:25,borderStyle:'dashed',borderWidth:1,borderColor:colors.rest,backgroundColor:mix(colors.rest,colors.background,pressed?.22:.12),paddingHorizontal:12,paddingVertical:height>55?10:2,overflow:'hidden',gap:4})}>{height>25&&<Text numberOfLines={1} style={{fontFamily:fonts.sans,fontWeight:'600',fontSize:12,color:colors.text}}>♧ Free time · {Math.round((g.end-g.start)/60000)} min</Text>}{height>50&&<Text style={{fontFamily:fonts.sans,fontSize:10,color:colors.text}}>{timeLabel(g.start)} – {timeLabel(g.end)}</Text>}{possibility&&height>94&&possibility.gap.start>=g.start&&possibility.gap.end<=g.end&&<Text style={{fontFamily:fonts.sans,fontSize:11,color:colors.auraText}}>✦ AURA · a little possibility</Text>}</Pressable>;})}
 {rows.filter(s=>s.buffer).flatMap(s=>[{start:s.start-s.buffer*60000,end:s.start},{start:s.end,end:s.end+s.buffer*60000}].filter(b=>overlaps(b,window)).map(b=><View key={s.id+b.start} pointerEvents="none" style={{position:'absolute',left:75,right:5,top:scale.y(b.start),height:Math.max(0,scale.y(b.end)-scale.y(b.start)),borderLeftWidth:2,borderLeftColor:colors.outline,paddingLeft:7,justifyContent:'center',overflow:'hidden'}}>{scale.y(b.end)-scale.y(b.start)>16&&<Text style={{fontFamily:fonts.sans,fontSize:9,color:colors.muted}}>Travel / prepare · {s.buffer} min</Text>}</View>))}
 {events.map(({s,lane,columns})=>{const [accent,tint]=dimensions[s.dimension as keyof typeof dimensions]??dimensions.Neutral,height=scale.y(s.end)-scale.y(s.start),top=scale.y(s.start);return <View key={s.id} style={{position:'absolute',left:70+contentWidth/columns*lane,width:contentWidth/columns-3,top,height:height,borderRadius:13,borderTopRightRadius:24,borderLeftWidth:3,borderLeftColor:accent,backgroundColor:dark?mix(accent,colors.surface,.30):tint,overflow:'hidden'}}>
 <Pressable accessible={!shortIds.has(s.id)} disabled={shortIds.has(s.id)} accessibilityRole="button" accessibilityLabel={s.title+', '+timeLabel(s.start)+' to '+timeLabel(s.end)+(s.recurrence?', repeats '+s.recurrence.frequency:'')} onPress={()=>onSession(s)} style={({pressed})=>({flex:1,padding:height<40?4:10,opacity:pressed?.65:1,gap:4})}>{!shortIds.has(s.id)&&height>22&&<Text numberOfLines={height>90?2:1} style={{fontFamily:fonts.sans,fontWeight:'600',fontSize:height>85?14:12,color:colors.text}}>{s.status==='completed'?'✓ ':s.kind==='experience'?'✦ ':''}{s.title}{s.recurrence?' ↻':''}</Text>}{!shortIds.has(s.id)&&height>50&&<Text style={{fontFamily:fonts.sans,fontSize:10,color:colors.text}}>{timeLabel(s.start)} – {timeLabel(s.end)}</Text>}</Pressable>
 {height>160&&onSubtask&&(s.subtasks??[]).slice(0,2).map(t=><Pressable key={t.id} accessibilityRole="checkbox" accessibilityLabel={t.title} accessibilityState={{checked:t.completed,disabled:busy}} disabled={busy} onPress={()=>onSubtask(s,t)} style={{minHeight:44,flexDirection:'row',gap:7,paddingHorizontal:10,alignItems:'center'}}><Ionicons name={t.completed?'checkbox':'square-outline'} size={18} color={colors.text}/><Text numberOfLines={1} style={{fontFamily:fonts.sans,color:colors.text,fontSize:11,flex:1}}>{t.title}</Text></Pressable>)}
 </View>;})}
 {tasks.filter(t=>!t.completed&&t.deadline!=null&&t.deadline>=window.start&&t.deadline<window.end).map(t=><View key={t.id} pointerEvents="none" style={{position:'absolute',top:scale.y(t.deadline!),left:64,right:0,borderTopWidth:1,borderTopColor:colors.urgency}}><Text numberOfLines={1} style={{fontFamily:fonts.sans,color:colors.text,fontSize:10,alignSelf:'flex-end',backgroundColor:colors.urgencyContainer,paddingHorizontal:6,paddingVertical:2}}>Due · {t.title}</Text></View>)}
 {now>=window.start&&now<window.end&&<View pointerEvents="none" accessibilityLabel={'Current time '+timeLabel(now)} style={{position:'absolute',top:scale.y(now),left:47,right:0,height:1.5,backgroundColor:colors.aura}}><TimeMarker color={colors.aura}/><Text style={{fontFamily:fonts.sans,position:'absolute',left:-47,top:-7,borderRadius:8,backgroundColor:colors.aura,color:'#FFFFFF',fontSize:10,paddingHorizontal:4}}> {timeLabel(now)} </Text></View>}
 </View>{short.length>0&&<View style={{gap:4,paddingTop:4}}>{short.map(s=><Pressable key={s.id} accessibilityRole="button" onPress={()=>onSession(s)} style={{minHeight:48,flexDirection:'row',gap:10,alignItems:'center'}}><Text style={{fontFamily:fonts.sans,fontSize:11,color:colors.muted}}>{timeLabel(s.start)}–{timeLabel(s.end)}</Text><Text style={{fontFamily:fonts.sans,fontSize:13,color:colors.text,flex:1}}>{s.title}</Text><Ionicons name="chevron-forward" size={15} color={colors.text}/></Pressable>)}</View>}</View>;
}
