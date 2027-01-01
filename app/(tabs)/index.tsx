import React,{useState} from 'react';
import {useRouter} from 'expo-router';
import {Pressable,ScrollView,View,useWindowDimensions} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {Ionicons} from '@expo/vector-icons';
import {useNetworkState} from 'expo-network';
import {Loading,ErrorCard} from '../../src/ui';
import {Copy,TapIcon,TextAction,Surface,Action,FloatingButton} from '../../src/visual-ui';
import {EditorialImage} from '../../src/editorial-image';
import {DayArt} from '../../src/day-art';
import {useData} from '../../src/data';
import {useClock} from '../../src/use-clock';
import {localDate,atLocal,shiftDay,dayWindow,freeGaps,priority,timeLabel,type Session} from '../../src/domain';
import {homeOpportunity} from '../../src/home-opportunity';
import {contextualDay,dayCopy} from '../../src/contextual-day';
import {updateSettings} from '../../src/repository';
import {useTheme} from '../../src/theme';
import {visual as v,dimensions,mix} from '../../src/theme-tokens';
import {mondayOf} from '../../src/schedule-layout';

export default function Home(){
 const router=useRouter(),data=useData(),now=useClock(),{colors}=useTheme(),network=useNetworkState();
 const {width,fontScale}=useWindowDimensions(),[alternative,setAlternative]=useState(0);
 const {sessions,tasks,preferences:p}=data,date=localDate(new Date(now)),dayStart=atLocal(date,'00:00'),dayEnd=atLocal(shiftDay(date,1),'00:00');
 const offline=network.isConnected===false||network.isInternetReachable===false;
 const active=sessions.filter(s=>s.status!=='abandoned'&&s.status!=='paused');
 const today=active.filter(s=>s.end>dayStart&&s.start<dayEnd);
 let opportunity;
 if(data.ready&&!data.error&&p.availabilityConfirmed&&p.dismissed!==date){
  try{opportunity=homeOpportunity(freeGaps(dayWindow(date,p.from,p.to),active,now),p.interests,p.buffer);}catch{/* Invalid saved availability cannot authorize a recommendation. */}
 }
 const mood=contextualDay({now,sessions:today,hasOpportunity:Boolean(opportunity),availabilityConfirmed:p.availabilityConfirmed,offline});
 const day=dayCopy[mood],hour=new Date(now).getHours();
 const options=opportunity?.options??[];
 const suggestion=options[alternative%Math.max(1,options.length)],gap=opportunity?.gap;
 const showSuggestion=Boolean(suggestion&&gap&&!['busy','upcoming','completed','evening'].includes(mood));
 const important=priority(tasks,now);
 const urgent=tasks.filter(t=>!t.completed&&t.deadline!==null&&t.deadline<dayEnd).length;
 const next=today.find(s=>s.kind==='experience'&&s.status==='planned'&&s.start>=now);
 const recent=today.filter(s=>s.kind==='experience'&&s.status==='completed'&&(s.completedAt??s.end)<=now&&now-(s.completedAt??s.end)<=90*60000).at(-1);
 const weekStart=atLocal(mondayOf(date),'00:00'),weekEnd=atLocal(shiftDay(mondayOf(date),7),'00:00');
 const week=active.filter(s=>s.kind==='experience'&&s.start>=weekStart&&s.start<weekEnd);
 const openSession=(s:Session)=>router.push({pathname:'/session',params:{id:s.id}});
 const deadline=important?.deadline;
 const priorityCopy=deadline==null?'Chosen priority':deadline<now?'Overdue · '+timeLabel(deadline):deadline<dayEnd?'Due today · '+timeLabel(deadline):'Due '+new Date(deadline).toLocaleDateString(undefined,{month:'short',day:'numeric'});
 const twoRows=width<350||fontScale>1.15;
 const wideArt=fontScale<1.5;
 const cardState=mood==='busy'?['A full day','Leave a little room before planning something else.']:mood==='evening'?['A little reflection','Keep one moment from today.']:mood==='morning'?['A fresh window','Choose one thing you want to make room for.']:['Room for choice',p.dismissed===date?'SideQuests are tucked away for today.':!p.availabilityConfirmed?'Confirm your available hours to receive a feasible idea.':'No suitable experience fits the current window.'];
 return <SafeAreaView edges={['top','left','right']} style={{flex:1,backgroundColor:colors.background}}>
 <ScrollView contentContainerStyle={{paddingHorizontal:v.page,paddingBottom:85}} keyboardShouldPersistTaps="handled">
  <View style={{flexDirection:'row',alignItems:'center',gap:3,marginHorizontal:-8}}>
   <TapIcon name="menu-outline" label="Open menu" onPress={()=>router.push('/drawer')}/>
   <Pressable accessibilityRole="button" accessibilityLabel="Open profile" onPress={()=>router.push('/profile')} style={{width:48,height:48,alignItems:'center',justifyContent:'center'}}><View style={{width:33,height:33,borderRadius:17,alignItems:'center',justifyContent:'center',backgroundColor:mix(colors.rest,colors.surface,.36)}}><Copy kind="title">{p.name.trim().charAt(0).toUpperCase()||'Z'}</Copy></View></Pressable>
   <View style={{flex:1}}/>
   <TapIcon name="search-outline" label="Search your records" onPress={()=>router.push('/search')}/>
   <TapIcon name="notifications-outline" label="Notifications" onPress={()=>router.push('/notifications')}/>
  </View>
  <View style={{flexDirection:'row',alignItems:'center',marginTop:7}}>
   <View style={{flex:1,gap:3}}><Copy kind="greeting">Good {hour<12?'morning':hour<18?'afternoon':'evening'}!</Copy><Copy muted>{p.name.trim()?p.name.trim()+' · ':''}{day.caption}</Copy></View>
   {wideArt&&<DayArt mood={mood}/>}
  </View>
  <View style={{flexDirection:'row',alignItems:'center',gap:7,marginVertical:10}}><Ionicons name="calendar-outline" size={15} color={colors.text}/><Copy kind="caption" style={{fontWeight:'700'}}>{new Date(now).toLocaleDateString(undefined,{weekday:'short',month:'short',day:'numeric'})}</Copy></View>
  <Copy kind="quote" style={{marginBottom:14}}>“{day.quote}”</Copy>
  {!data.ready?<Loading/>:<>
   {data.error&&<ErrorCard message={data.error} retry={()=>void data.refresh().catch(()=>{})}/>}
   {important?<Pressable accessibilityRole="button" accessibilityLabel={'Priority today. '+important.title+'. '+priorityCopy} onPress={()=>router.push({pathname:'/plan',params:{taskId:important.id}})} style={({pressed})=>({flexDirection:'row',alignItems:'center',gap:9,padding:11,backgroundColor:colors.urgencyContainer,borderRadius:13,opacity:pressed?.72:1})}>
    <Ionicons name="checkmark-done-circle-outline" size={19} color={colors.text}/>
    <View style={{flex:1}}><Copy kind="caption" style={{fontWeight:'700'}}>Priority today{urgent>1?' · '+urgent+' urgent':''}</Copy><Copy kind="title">{important.title}</Copy><Copy kind="caption">{priorityCopy}</Copy></View><Ionicons name="chevron-forward" size={15} color={colors.text}/>
   </Pressable>:null}
   {offline&&<Copy kind="caption" muted style={{marginTop:11}}>Offline · showing the records and activities on this device.</Copy>}
   {showSuggestion&&suggestion&&gap?<Surface style={{marginTop:13,padding:0,overflow:'hidden',borderRadius:16,backgroundColor:colors.container}}>
    <Pressable accessibilityRole="button" accessibilityLabel="Open AURA assistant" onPress={()=>router.push('/aura')} style={{minHeight:44,backgroundColor:colors.auraContainer,paddingHorizontal:12,flexDirection:'row',alignItems:'center',gap:6}}><Ionicons name="sparkles-outline" color={colors.auraOnContainer} size={16}/><Copy kind="caption" color={colors.auraOnContainer} style={{fontWeight:'700'}}>AURA SideQuest</Copy></Pressable>
    <Pressable accessibilityRole="button" accessibilityLabel={'Explore '+suggestion.title} onPress={()=>router.push({pathname:'/activity',params:{id:suggestion.id}})} style={{margin:6,borderRadius:11,overflow:'hidden'}}>
     <EditorialImage id={suggestion.id} style={{width:'100%',height:v.heroPhoto}}/>
     <View style={{position:'absolute',top:8,right:8,borderRadius:16,paddingVertical:5,paddingHorizontal:9,backgroundColor:colors.surface}}><Copy kind="caption" style={{fontWeight:'700'}}>Free for {Math.floor((gap.end-gap.start)/60000)} min</Copy></View>
    </Pressable>
    <View style={{paddingHorizontal:12,paddingBottom:11,gap:7}}>
     <Copy kind="section">{suggestion.title}</Copy>
     <Copy muted>{p.interests.includes(suggestion.dimension)?'Matches your interest in '+suggestion.dimension.toLowerCase()+'. ':''}Fits before {timeLabel(gap.end)} with your preparation and travel buffer.</Copy>
     <View style={{flexDirection:'row',flexWrap:'wrap',gap:5}}>{[suggestion.dimension,suggestion.minutes+' min',suggestion.costEstimate.split(' · ')[0]].map((label,i)=><View key={label} style={{backgroundColor:i===0?colors.auraContainer:colors.surface,borderRadius:99,paddingHorizontal:8,paddingVertical:3}}><Copy kind="caption">{label}</Copy></View>)}</View>
     <View style={{flexDirection:twoRows?'column':'row',gap:5}}>
      <Action aura label="Plan it" onPress={()=>router.push({pathname:'/plan',params:{activityId:suggestion.id,start:String(gap.start+p.buffer*60000)}})}/>
      {options.length>1&&<Action secondary label="See alternatives" onPress={()=>setAlternative(x=>x+1)}/>}
      <Action secondary label="Not today" disabled={data.busy} onPress={()=>void data.run(()=>updateSettings(data.db,{dismissed:date}))}/>
     </View>
    </View>
   </Surface>:<Surface style={{marginTop:13,backgroundColor:colors.auraContainer,gap:5}}>
    <Copy kind="section">{mood==='completed'&&recent?'A moment worth keeping':mood==='upcoming'&&next?'Coming up soon':cardState[0]}</Copy>
    <Copy>{mood==='completed'&&recent?recent.title:mood==='upcoming'&&next?next.title+' · '+timeLabel(next.start):cardState[1]}</Copy>
    <TextAction label={mood==='completed'&&recent?'Capture a memory':mood==='upcoming'&&next?'View commitment':mood==='evening'?'Write a reflection':mood==='morning'?'Set an intention':!p.availabilityConfirmed?'Confirm available hours':'Explore experiences'} onPress={()=>{
     if(mood==='completed'&&recent)router.push({pathname:'/capture',params:{sessionId:recent.id,kind:'experience'}});
     else if(mood==='upcoming'&&next)openSession(next);
     else if(mood==='evening')router.push({pathname:'/capture',params:{kind:'reflection'}});
     else router.push(mood==='morning'?'/profile':!p.availabilityConfirmed?'/settings':'/discover');
    }}/>
   </Surface>}
   <View style={{marginTop:v.section,flexDirection:'row',alignItems:'center',justifyContent:'space-between'}}><Copy kind="section">Today’s flow</Copy></View>
   <View style={{gap:5}}>
    {today.filter(s=>s.end>now).slice(0,3).map(s=><Pressable key={s.id} accessibilityRole="button" onPress={()=>openSession(s)} style={{minHeight:48,flexDirection:'row',gap:9,alignItems:'center',paddingHorizontal:10,borderRadius:10,backgroundColor:mix((dimensions[s.dimension as keyof typeof dimensions]??dimensions.Neutral)[0],colors.surface,.19)}}><Copy kind="caption">{timeLabel(s.start)}</Copy><Copy style={{flex:1,fontWeight:'600'}}>{s.title}</Copy><Ionicons name="chevron-forward" size={14} color={colors.text}/></Pressable>)}
    {!today.some(s=>s.end>now)&&<Copy muted>No upcoming commitments today.</Copy>}
   </View>
   <Pressable accessibilityRole="button" onPress={()=>router.push('/profile')} style={{marginTop:16,padding:12,borderRadius:13,gap:4,backgroundColor:mix(colors.rest,colors.surface,.18)}}><Copy kind="title">This week</Copy><Copy>{p.weeklyIntention||'Choose a weekly intention'}</Copy>{week.length>0&&<Copy kind="caption" muted>{week.filter(s=>s.status==='completed').length} of {week.length} planned experiences completed</Copy>}</Pressable>
   {next&&<Pressable accessibilityRole="button" onPress={()=>openSession(next)} style={{marginTop:12,padding:12,borderRadius:13,backgroundColor:colors.container}}><Copy kind="caption" muted>Upcoming experience · {timeLabel(next.start)}</Copy><Copy kind="title">{next.title}</Copy></Pressable>}
   {!p.onboarded&&<TextAction label="Choose interests" onPress={()=>router.push('/onboarding')}/>}
  </>}
 </ScrollView>
 <FloatingButton name="calendar-outline" label="Open calendar" onPress={()=>router.push('/schedule')}/>
 </SafeAreaView>;
}
