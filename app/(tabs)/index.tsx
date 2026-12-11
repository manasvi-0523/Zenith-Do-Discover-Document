import React,{useState} from 'react';
import {useRouter} from 'expo-router';
import {View} from 'react-native';
import {Screen,Title,Body,Card,Button,Row,IconButton,Loading,ErrorCard,ActivityCard,categoryStyle} from '../../src/ui';
import {useData} from '../../src/data';
import {useClock} from '../../src/use-clock';
import {localDate,atLocal,shiftDay,dayWindow,freeGaps,priority,timeLabel} from '../../src/domain';
import {rankActivities} from '../../src/catalog';
import {writePreference} from '../../src/repository';
import {useTheme} from '../../src/theme';
export default function Home(){
 const router=useRouter(),data=useData(),now=useClock(),{colors,dark}=useTheme(),[alternative,setAlternative]=useState(0);
 const {sessions,tasks,preferences:p,ready,error,busy}=data,date=localDate(new Date(now));
 let gaps:ReturnType<typeof freeGaps>=[];try{gaps=freeGaps(dayWindow(date,p.from,p.to),sessions,now);}catch{}
 const gap=p.availabilityConfirmed?gaps.find(g=>(g.end-g.start)/60000>=15+2*p.buffer):undefined;
 const options=gap?rankActivities({interests:p.interests},gap,p.buffer):[];
 const suggestion=p.dismissed===date?undefined:options[alternative%Math.max(1,options.length)];
 const next=sessions.filter(s=>s.end>now&&s.start<atLocal(shiftDay(date,1),'00:00')&&s.status!=='abandoned'&&s.status!=='paused').slice(0,4),important=priority(tasks,now),hour=new Date(now).getHours();
 return <Screen><Row><IconButton name="menu" label="Open menu" onPress={()=>router.push('/drawer')}/><View style={{flex:1}}><Body>ZENITH</Body></View><IconButton name="search" label="Search your records" onPress={()=>router.push('/search')}/></Row><Body muted>{new Date(now).toLocaleDateString(undefined,{weekday:'long',month:'long',day:'numeric'})}</Body><Title>Good {hour<12?'morning':hour<18?'afternoon':'evening'}{p.name?', '+p.name:'.'}</Title><Body muted>Make room for something worth remembering.</Body>
 {!ready?<Loading/>:<>{error&&<ErrorCard message={error} retry={()=>void data.refresh().catch(()=>{})}/>}
 {!p.onboarded&&<Card><Title small>A little more you.</Title><Body>Choose interests and the hours you want to leave open for experiences.</Body><Button label="Make this space yours" onPress={()=>router.push('/onboarding')}/></Card>}
 <Card><Body muted>MOST IMPORTANT TODAY</Body><Title small>{important?.title??'Room to breathe.'}</Title><Body>{important?(important.deadline===null?'You marked this as important.':(important.deadline<now?'Deadline passed · ': 'Due ')+new Date(important.deadline).toLocaleString()):'No unfinished priorities recorded. Rest and spontaneous time belong here too.'}</Body><Button secondary label={important?'Open task & deadline':'Add a priority'} onPress={()=>router.push({pathname:'/plan',params:important?{taskId:important.id}:{mode:'task'}})}/></Card>
 {suggestion&&gap?<View style={{gap:12,padding:12,borderRadius:24,backgroundColor:colors.auraContainer}}><Body>AURA · A SMALL POSSIBILITY</Body><ActivityCard activity={suggestion}><Body>Fits your recorded gap of {Math.floor((gap.end-gap.start)/60000)} minutes, including your buffer. {p.interests.includes(suggestion.dimension)?'Matches an interest you chose.':'A little room to explore.'}</Body><Button label="Plan it" onPress={()=>router.push({pathname:'/plan',params:{activityId:suggestion.id,start:String(gap!.start+p.buffer*60000)}})}/><Row><Button secondary label="Alternatives" onPress={()=>setAlternative(v=>v+1)}/><Button secondary disabled={busy} label="Not today" onPress={()=>void data.run(()=>writePreference(data.db,'settings',{...p,dismissed:date}))}/></Row></ActivityCard></View>:<Card><Body>AURA · ROOM FOR CHOICE</Body><Body muted>{!p.availabilityConfirmed?'Set your availability before we suggest a time. An empty calendar does not prove you are free.':'Nothing to suggest right now. Leave the space free, or explore on your terms.'}</Body><Button secondary label="Ask AURA" onPress={()=>router.push('/aura')}/></Card>}
 <Title small>Your day</Title>{next.length?next.map(s=><Card key={s.id} style={categoryStyle(s.dimension,dark)}><Body muted>{timeLabel(s.start)} – {timeLabel(s.end)} · {s.status}</Body><Title small>{s.title}</Title><Button secondary label="Open commitment" onPress={()=>router.push({pathname:'/session',params:{id:s.id}})}/></Card>):<Body muted>No upcoming commitments recorded.</Body>}
 <Button secondary label="Full schedule" onPress={()=>router.push('/schedule')}/>
 <Card><Body muted>THIS WEEK</Body><Body>{p.weeklyIntention||'What would you like to make room for this week?'}</Body><Button secondary label="Edit weekly intention" onPress={()=>router.push('/profile')}/></Card></>}
 <View style={{alignItems:'flex-end'}}><Button label="Calendar" onPress={()=>router.push('/schedule')}/></View></Screen>;
}
