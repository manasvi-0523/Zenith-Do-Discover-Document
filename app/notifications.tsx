import React from 'react';
import {useRouter} from 'expo-router';
import {useData} from '../src/data';
import {useClock} from '../src/use-clock';
import {Screen,Header,Title,Body,Card,Button,Loading,ErrorCard} from '../src/ui';
export default function Notifications(){
 const d=useData(),r=useRouter(),now=useClock(),until=now+24*3600000;
 const tasks=d.tasks.filter(t=>!t.completed&&t.deadline!==null&&t.deadline<=until).sort((a,b)=>a.deadline!-b.deadline!);
 const sessions=d.sessions.filter(s=>s.end>now&&s.start<until&&s.status!=='completed'&&s.status!=='abandoned'&&s.status!=='paused').sort((a,b)=>a.start-b.start);
 return <Screen><Header title="Your attention"/><Body muted>Recorded deadlines and commitments for the next 24 hours, including overdue tasks. This is a local inbox. Scheduled phone reminders and push notifications remain unavailable.</Body>
 {!d.ready?<Loading/>:d.error?<ErrorCard message={d.error} retry={()=>void d.refresh().catch(()=>{})}/>:<>
 {!tasks.length&&!sessions.length&&<Card><Title small>Nothing waiting here.</Title><Body>No upcoming commitments or unfinished deadlines need attention in this window.</Body><Button secondary label="Open schedule" onPress={()=>r.push('/schedule')}/></Card>}
 {tasks.map(t=><Card key={t.id}><Body muted>{t.deadline!<now?'Deadline passed':'Upcoming deadline'} · {new Date(t.deadline!).toLocaleString()}</Body><Title small>{t.title}</Title><Button secondary label="Review task" onPress={()=>r.push({pathname:'/plan',params:{taskId:t.id}})}/></Card>)}
 {sessions.map(s=><Card key={s.id}><Body muted>{new Date(s.start).toLocaleString()} · {s.status}</Body><Title small>{s.title}</Title><Button secondary label="Review commitment" onPress={()=>r.push({pathname:'/session',params:{id:s.id}})}/></Card>)}
 </>}
 </Screen>;
}
