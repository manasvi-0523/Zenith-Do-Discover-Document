import React from 'react';
import {useLocalSearchParams,useRouter} from 'expo-router';
import {Alert,Pressable,Text,View} from 'react-native';
import {Ionicons} from '@expo/vector-icons';
import Animated,{FadeIn,ReduceMotion} from 'react-native-reanimated';
import {Screen,Header,Body,Button,Row,Loading,ErrorCard} from '../src/ui';
import {useData} from '../src/data';
import {changeStatus,putSession} from '../src/repository';
import {useTheme} from '../src/theme';
import {activityForSession} from '../src/living';
import {CategoryPill,DayShape,Editorial,LivingPhoto,TextAction} from '../src/living-ui';
import type {Status} from '../src/domain';

export default function SessionDetail(){
 const {id}=useLocalSearchParams<{id:string}>(),d=useData(),router=useRouter(),{colors}=useTheme(),s=d.sessions.find(x=>x.id===id);
 if(!d.ready)return <Screen><Loading/></Screen>;
 if(!s)return <Screen><Header title="Plan unavailable"/><Body>This plan was not found in your account.</Body></Screen>;
 const task=d.tasks.find(t=>t.id===s.taskId);
 function change(status:Status){
  if(!s)return;
  const title=status==='completed'?'Confirm you completed this?':status==='abandoned'?'Cancel this commitment?':'Change this commitment?';
  Alert.alert(title,status==='completed'?'Confirm only what happened. This completes the session; the overall task stays separate.':status==='abandoned'?'This occurrence will release its reserved time. Other recurring dates keep their plans.':'Your recorded availability will update after you confirm.',[{text:'Keep as is',style:'cancel'},{text:'Confirm',onPress:()=>void d.run(()=>changeStatus(d.db,s,status))}]);
 }
 return <Screen><Header title="Your commitment"/>
  {s.kind==='experience'&&activityForSession(s)&&<LivingPhoto uri={activityForSession(s)?.photo} label={s.title} style={{borderRadius:22}}/>}
  <CategoryPill dimension={s.dimension} label={s.kind+' · '+(s.status==='abandoned'?'cancelled':s.status)}/>
  <Editorial>{s.title}</Editorial>
  <Body>{s.allDay?'All day · '+new Date(s.start).toLocaleDateString():new Date(s.start).toLocaleString()+' → '+new Date(s.end).toLocaleString()}</Body>
  {!s.allDay&&<Body muted>{s.buffer} minutes travel / preparation before and after</Body>}
  {s.recurrence&&<Body muted>{s.recurrence.frequency==='weekly'?'Weekly':'Daily'} · occurrence {s.recurrence.index+1} of {s.recurrence.count}. Edit or cancel this occurrence independently.</Body>}
  {d.error&&<ErrorCard message={d.error}/>}
  {(s.subtasks??[]).length>0&&<View style={{gap:5,paddingVertical:8}}><Editorial small>Small steps</Editorial>{s.subtasks!.map(sub=><Pressable key={sub.id} accessibilityRole="checkbox" accessibilityLabel={sub.title} accessibilityState={{checked:sub.completed,disabled:d.busy||s.status==='completed'}} disabled={d.busy||s.status==='completed'} onPress={()=>void d.run(()=>putSession(d.db,{...s,subtasks:s.subtasks?.map(t=>t.id===sub.id?{...t,completed:!t.completed}:t)},s.revision))} style={{minHeight:48,flexDirection:'row',alignItems:'center',gap:10,paddingVertical:8}}><Ionicons name={sub.completed?'checkbox':'square-outline'} size={22} color={colors.text}/><Text style={{color:colors.text,flex:1,fontSize:15,lineHeight:22,textDecorationLine:sub.completed?'line-through':'none'}}>{sub.title}</Text></Pressable>)}</View>}
  <Button secondary disabled={d.busy} label="Edit / reschedule" onPress={()=>router.push({pathname:'/plan',params:{id:s.id}})}/>
  {s.status!=='completed'&&s.status!=='abandoned'&&<>
   <Row>{s.status!=='started'&&<Button disabled={d.busy} label={s.status==='paused'?'Resume':'Start'} onPress={()=>change('started')}/>}<Button disabled={d.busy} label="Mark completed" onPress={()=>change('completed')}/></Row>
   <Row>{s.status!=='paused'&&<Button secondary disabled={d.busy} label="Pause" onPress={()=>change('paused')}/>}<Button secondary disabled={d.busy} label="Cancel commitment" onPress={()=>change('abandoned')}/></Row>
  </>}
  {s.status==='abandoned'&&<Button secondary disabled={d.busy} label="Restore commitment" onPress={()=>change('planned')}/>}
  {s.status==='completed'&&<Animated.View entering={FadeIn.duration(180).reduceMotion(ReduceMotion.System)} style={{gap:12,paddingVertical:12}}><DayShape state="completed" size={78}/><Editorial small>One little piece of your story.</Editorial><Body muted>A moment lived. Keep a detail if you want to.</Body><Button label="Capture a memory" onPress={()=>router.push({pathname:'/capture',params:{sessionId:s.id,kind:'experience'}})}/></Animated.View>}
  {task&&<><TextAction label={'Task · '+task.title} onPress={()=>router.push({pathname:'/plan',params:{taskId:task.id}})}/><Body muted>Completing this session never completes the overall task.</Body>{(task.dependencyIds??[]).length>0&&<Body muted>Prerequisites: {task.dependencyIds!.map(dep=>d.tasks.find(t=>t.id===dep)?.title??'Unavailable task').join(', ')}.</Body>}</>}
 </Screen>;
}
