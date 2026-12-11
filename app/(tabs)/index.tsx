import React,{useState} from 'react';
import {useRouter} from 'expo-router';
import {Image,Pressable,ScrollView,View} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {Ionicons} from '@expo/vector-icons';
import {Loading,ErrorCard} from '../../src/ui';
import {Copy,TapIcon,TextAction,Surface,Action,FloatingButton} from '../../src/visual-ui';
import {useData} from '../../src/data';
import {useClock} from '../../src/use-clock';
import {localDate,atLocal,shiftDay,dayWindow,freeGaps,priority,timeLabel} from '../../src/domain';
import {homeOpportunity} from '../../src/home-opportunity';
import {contextualDay,dayCopy} from '../../src/contextual-day';
import {writePreference} from '../../src/repository';
import {useTheme} from '../../src/theme';
import {visual as v,dimensions,mix} from '../../src/theme-tokens';
import {mondayOf} from '../../src/schedule-layout';
export default function Home(){
 const router=useRouter(),d=useData(),now=useClock(),{colors}=useTheme(),[alternative,setAlternative]=useState(0),[failedPhoto,setFailedPhoto]=useState('');
 const {sessions,tasks,preferences:p}=d,date=localDate(new Date(now));
 let gaps:ReturnType<typeof freeGaps>=[];try{gaps=freeGaps(dayWindow(date,p.from,p.to),sessions,now);}catch{}
 const opportunity=d.ready&&!d.error&&p.availabilityConfirmed?homeOpportunity(gaps,p.interests,p.buffer):undefined,gap=opportunity?.gap;
 const options=opportunity?.options??[],suggestion=p.dismissed===date?undefined:options[alternative%Math.max(1,options.length)];
 const mood=contextualDay({now,sessions,hasOpportunity:Boolean(suggestion),availabilityConfirmed:p.availabilityConfirmed}),day=dayCopy[mood];
 const important=priority(tasks,now),hour=new Date(now).getHours(),end=atLocal(shiftDay(date,1),'00:00');
 const today=sessions.filter(s=>s.end>atLocal(date,'00:00')&&s.start<end&&s.status!=='abandoned'&&s.status!=='paused').sort((a,b)=>a.start-b.start);
 const preview=today.filter(s=>s.end>now).slice(0,3),last=today.filter(s=>s.status==='completed'&&s.end<=now).at(-1);
 if(last)preview.unshift(last);preview.splice(3);
 const weekStart=atLocal(mondayOf(date),'00:00'),weekEnd=atLocal(shiftDay(mondayOf(date),7),'00:00');
 const experiences=sessions.filter(s=>s.kind==='experience'&&s.status!=='abandoned'&&s.start>=weekStart&&s.start<weekEnd);
 const completed=experiences.filter(s=>s.status==='completed').length,ratio=experiences.length?completed/experiences.length:0;
 const recentExperience=today.filter(s=>s.kind==='experience'&&s.status==='completed'&&(s.completedAt??s.end)<=now&&now-(s.completedAt??s.end)<=90*60000).sort((a,b)=>(b.completedAt??b.end)-(a.completedAt??a.end))[0];
 const deadline=important?.deadline===null||important?.deadline===undefined?null:important.deadline;
 const due=deadline===null?'No deadline':deadline<now?'Deadline passed':deadline-now<3600000?'Due within an hour':deadline-now<86400000?'Due in '+Math.ceil((deadline-now)/3600000)+' hours':new Date(deadline).toLocaleDateString(undefined,{month:'short',day:'numeric'});
 const dueThisWeek=tasks.filter(t=>!t.completed&&t.deadline!==null&&t.deadline>=weekStart&&t.deadline<weekEnd).length;
 const openPriority=()=>router.push({pathname:'/plan',params:important?{taskId:important.id}:{mode:'task'}});
 return <SafeAreaView edges={['top','left','right']} style={{flex:1,backgroundColor:colors.background}}>
 <ScrollView contentInsetAdjustmentBehavior="automatic" contentContainerStyle={{paddingHorizontal:v.page,paddingBottom:88}} keyboardShouldPersistTaps="handled">
 <View style={{flexDirection:'row',alignItems:'center',gap:v.headerGap,paddingTop:4,paddingBottom:19}}>
 <TapIcon name="menu-outline" label="Open menu" onPress={()=>router.push('/drawer')}/>
 <Pressable accessibilityRole="button" accessibilityLabel="Open your profile" onPress={()=>router.push('/profile')} style={({pressed})=>({width:v.tap,height:v.tap,borderRadius:v.tap/2,borderWidth:1,borderColor:colors.outline,backgroundColor:mix(colors.rest,colors.surface,.24),alignItems:'center',justifyContent:'center',opacity:pressed?.7:1})}><Copy style={{fontSize:13,fontWeight:'600'}}>{p.name.trim().slice(0,1).toUpperCase()||'Z'}</Copy></Pressable>
 <Copy kind="eyebrow" style={{flex:1,letterSpacing:3}}>{'ZENITH'}</Copy>
 <TapIcon name="search-outline" label="Search your records" onPress={()=>router.push('/search')}/>
 <TapIcon name="notifications-outline" label="Open deadlines and commitments inbox" onPress={()=>router.push('/notifications')}/>
 </View>
 <View style={{flexDirection:'row',alignItems:'center',gap:12}}><View style={{flex:1}}><Copy kind="greeting">Good {hour<12?'morning':hour<18?'afternoon':'evening'},{'\n'}{p.name.trim()||'you'}.</Copy></View><View accessibilityLabel={day.caption} style={{width:68,height:68,borderRadius:28,alignItems:'center',justifyContent:'center',backgroundColor:mix(mood==='evening'?colors.aura:colors.urgency,colors.surface,.22),transform:[{rotate:'-8deg'}]}}><Ionicons name={day.icon} size={34} color={colors.text}/></View></View>
 <Copy muted style={{fontSize:v.date,marginTop:6}}>{new Date(now).toLocaleDateString(undefined,{weekday:'long'})} · {new Date(now).toLocaleDateString(undefined,{month:'long',day:'numeric'})}</Copy>
 <Copy kind="quote" muted style={{marginTop:11,marginBottom:20}}>“{day.quote}”</Copy>
 {!d.ready?<Loading/>:<>
 {d.error&&<ErrorCard message={d.error} retry={()=>void d.refresh().catch(()=>{})}/>}
 <Surface>
 <View style={{flexDirection:'row',alignItems:'center',gap:7}}><View style={{width:7,height:7,borderRadius:4,backgroundColor:colors.urgency}}/><Copy kind="eyebrow">MOST IMPORTANT TODAY</Copy></View>
 <Copy kind="title" style={{marginTop:9,marginBottom:7}}>{important?.title??'Room to breathe.'}</Copy>
 <View style={{flexDirection:'row',justifyContent:'space-between',alignItems:'center',gap:8}}>
 <Copy muted style={{flex:1}}>{deadline===null?(important?'Your chosen priority':'No unfinished priorities recorded'):new Date(deadline).toLocaleString(undefined,{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'})}</Copy>
 {important&&<View style={{backgroundColor:colors.urgencyContainer,borderRadius:8,paddingVertical:5,paddingHorizontal:8}}><Copy kind="caption">{due}</Copy></View>}
 </View>
 <View style={{borderTopWidth:1,borderTopColor:colors.outline,marginTop:12,paddingTop:10,flexDirection:'row',alignItems:'center',justifyContent:'space-between',gap:8}}>
 <Copy style={{flex:1}}>{dueThisWeek?dueThisWeek+' '+(dueThisWeek===1?'deadline':'deadlines')+' this week':'Rest and spontaneous time belong here.'}</Copy>
 <TextAction label={important?'See ›':'Add a priority ›'} onPress={openPriority}/>
 </View>
 </Surface>
 <Pressable accessibilityRole="button" accessibilityLabel="Open AURA assistant" onPress={()=>router.push('/aura')} hitSlop={16} style={{flexDirection:'row',alignItems:'center',gap:7,marginTop:20,marginBottom:8}}><Ionicons name="sparkles-outline" color={colors.auraText} size={16}/><Copy kind="eyebrow" color={colors.auraText} style={{fontSize:11,lineHeight:15,letterSpacing:.8}}>AURA SIDEQUEST</Copy></Pressable>
 {mood==='completed'&&recentExperience?<Surface style={{marginBottom:10,backgroundColor:colors.container}}><Copy kind="title">A moment worth keeping</Copy><Copy muted>{recentExperience.title}</Copy><TextAction label="Open completed experience ›" onPress={()=>router.push({pathname:'/session',params:{id:recentExperience.id}})}/></Surface>:null}
 {suggestion&&gap?<Surface style={{padding:0,overflow:'hidden'}}>
 <View style={{padding:v.heroPadding,paddingBottom:9}}><Copy muted>{Math.floor((gap.end-gap.start)/60000)} minutes open · {timeLabel(gap.start)}–{timeLabel(gap.end)}</Copy></View>
 {failedPhoto===suggestion.photo?<View style={{height:v.heroPhoto,backgroundColor:colors.container,justifyContent:'center',alignItems:'center'}}><Copy muted>Photo unavailable</Copy><TextAction label="Retry photo" onPress={()=>setFailedPhoto('')}/></View>:<View><Image source={{uri:suggestion.photo}} resizeMode="cover" accessibilityLabel={'Illustrative photograph for '+suggestion.title} onError={()=>setFailedPhoto(suggestion.photo)} style={{height:v.heroPhoto,width:'100%'}}/><View style={{position:'absolute',right:8,bottom:7,backgroundColor:colors.surface,paddingHorizontal:6,paddingVertical:3,borderRadius:4}}><Copy kind="caption" style={{fontSize:9}}>Illustrative photograph</Copy></View></View>}
 <View style={{padding:v.heroPadding}}>
 <Copy kind="section" style={{marginBottom:8}}>{suggestion.title}</Copy>
 <Copy muted style={{marginBottom:10}}>{p.interests.includes(suggestion.dimension)?'Matches your chosen '+suggestion.dimension.toLowerCase()+' interests and fits this recorded gap with buffers.':'Fits this recorded gap with buffers. A small opportunity to explore '+suggestion.dimension.toLowerCase()+'.'}</Copy>
 <Copy kind="caption" muted style={{marginBottom:12}}>{suggestion.dimension} · {suggestion.minutes} min · {suggestion.costEstimate}</Copy>
 <View style={{flexDirection:'row',gap:8}}><Action aura label="Plan it" onPress={()=>router.push({pathname:'/plan',params:{activityId:suggestion.id,start:String(gap.start+p.buffer*60000)}})}/><Action secondary disabled={options.length<2} label="See alternatives" onPress={()=>setAlternative(x=>x+1)}/></View>
 <View style={{alignItems:'center',marginTop:4}}><TextAction label="Not today" disabled={d.busy} onPress={()=>void d.run(()=>writePreference(d.db,'settings',{...p,dismissed:date}))}/></View>
 </View>
 </Surface>:<Surface><Copy kind="section">{p.dismissed===date?'A little room to rest.':'Room for choice.'}</Copy><Copy muted style={{marginTop:8}}>{!p.availabilityConfirmed?'Confirm your available hours to receive a feasible SideQuest. An empty calendar does not establish that you are free.':p.dismissed===date?'Today’s suggestion is tucked away. Explore whenever you feel like it.':'No suitable SideQuest fits the current window. You can leave it free.'}</Copy><TextAction label={!p.availabilityConfirmed?'Set available hours ›':'Explore on your terms ›'} onPress={()=>router.push(!p.availabilityConfirmed?'/settings':'/discover')}/></Surface>}
 <View style={{marginTop:v.section,marginBottom:12,flexDirection:'row',justifyContent:'space-between',alignItems:'center'}}><Copy kind="section">Your day</Copy><TextAction label="View schedule ›" onPress={()=>router.push('/schedule')}/></View>
 <Surface style={{padding:12,borderRadius:18,backgroundColor:colors.container}}>
 {preview.length?preview.map(s=><Pressable key={s.id} accessibilityRole="button" accessibilityLabel={s.title+', '+timeLabel(s.start)+', '+s.status} onPress={()=>router.push({pathname:'/session',params:{id:s.id}})} style={({pressed})=>({flexDirection:'row',alignItems:'center',gap:9,paddingVertical:7,minHeight:v.tap,opacity:pressed?.65:1})}><Copy kind="caption" muted style={{width:52,fontVariant:['tabular-nums']}}>{timeLabel(s.start)}</Copy><View style={{width:4,height:32,borderRadius:9,backgroundColor:(dimensions[s.dimension as keyof typeof dimensions]??dimensions.Neutral)[0]}}/><View style={{flex:1}}><Copy style={{fontSize:13,fontWeight:'600'}}>{s.title}</Copy><Copy kind="caption" muted>{s.status==='completed'?'Completed':timeLabel(s.start)+' – '+timeLabel(s.end)+' · '+s.status}</Copy></View>{s.status==='completed'&&<Ionicons name="checkmark" color={colors.text} size={16}/>}</Pressable>):<><Copy muted>No commitments recorded today.</Copy><TextAction label="Make a plan ›" onPress={()=>router.push('/plan')}/></>}
 </Surface>
 <Pressable accessibilityRole="button" accessibilityLabel="Edit this week's intention" onPress={()=>router.push('/profile')} style={({pressed})=>({padding:14,backgroundColor:mix(colors.rest,colors.surface,.13),borderRadius:16,marginTop:20,opacity:pressed?.7:1})}>
 <Copy kind="eyebrow">THIS WEEK’S INTENTION</Copy><Copy style={{fontSize:14,marginVertical:5}}>{p.weeklyIntention||'What would you like to make room for?'}</Copy>
 <Copy kind="caption" muted>{experiences.length?completed+' of '+experiences.length+' planned experiences completed':'Tap to choose an intention for the week.'}</Copy>
 {experiences.length>0&&<View accessibilityRole="progressbar" accessibilityValue={{min:0,max:experiences.length,now:completed}} style={{height:4,backgroundColor:colors.outline,borderRadius:5,marginTop:10,overflow:'hidden'}}><View style={{width:(ratio*100)+'%' as `${number}%`,height:4,backgroundColor:colors.rest}}/></View>}
 </Pressable>
 {today.filter(s=>s.kind==='experience'&&s.status==='planned'&&s.start>now).slice(0,1).map(s=><Pressable key={s.id} accessibilityRole="button" onPress={()=>router.push({pathname:'/session',params:{id:s.id}})} style={{marginTop:20,padding:14,borderRadius:16,backgroundColor:colors.container}}><Copy kind="eyebrow">COMING UP</Copy><Copy kind="title" style={{marginTop:6}}>{s.title}</Copy><Copy muted>{timeLabel(s.start)} · View experience ›</Copy></Pressable>)}
 {!p.onboarded&&<TextAction label="Make this space yours · choose interests ›" onPress={()=>router.push('/onboarding')}/>}
 </>}
 </ScrollView>
 <FloatingButton name="calendar-outline" label="Open calendar" onPress={()=>router.push('/schedule')}/>
 </SafeAreaView>;
}
