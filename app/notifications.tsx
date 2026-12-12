import {Alert} from 'react-native';
import {deadlineLabel,minute,oneOffDeadlineReminder} from '../src/deadline-rules';
import {useQuickDeadlineReminder} from '../src/deadline-notifications';
import React from 'react';
import {useRouter} from 'expo-router';
import {useData} from '../src/data';
import {useClock} from '../src/use-clock';
import {Screen,Header,Title,Body,Card,Button,Loading,ErrorCard} from '../src/ui';
export default function Notifications(){
 const d=useData(),r=useRouter(),now=useClock(),until=now+24*3600000,quickReminder=useQuickDeadlineReminder();
 const tasks=d.tasks.filter(t=>!t.completed&&t.deadline!==null&&t.deadline<=until).sort((a,b)=>a.deadline!-b.deadline!);
 const sessions=d.sessions.filter(s=>s.end>now&&s.start<until&&s.status!=='completed'&&s.status!=='abandoned'&&s.status!=='paused').sort((a,b)=>a.start-b.start);
 return <Screen><Header title="Your attention"/><Body muted>Recorded deadlines and commitments for the next 24 hours, including overdue tasks. The inbox still works when phone reminders are off.</Body>
 <Button secondary label="Manage phone reminders" onPress={()=>r.push('/settings')}/>
 {!d.ready?<Loading/>:d.error?<ErrorCard message={d.error} retry={()=>void d.refresh().catch(()=>{})}/>:<>
 {!tasks.length&&!sessions.length&&<Card><Title small>Nothing waiting here.</Title><Body>No upcoming commitments or unfinished deadlines need attention in this window.</Body><Button secondary label="Open schedule" onPress={()=>r.push('/schedule')}/></Card>}
 {tasks.map(t=><Card key={t.id}><Body muted>{t.deadline!<=now?'Deadline passed':t.deadline!-now<=60*minute?'Due soon':'Upcoming deadline'} · {deadlineLabel(t)}</Body><Title small>{t.title}</Title><Button secondary label="Review task" onPress={()=>r.push({pathname:'/plan',params:{taskId:t.id}})}/>{t.deadline!-now<=60*minute&&Boolean(oneOffDeadlineReminder(t,d.preferences.deadlineReminders,now,5*minute))&&<Button secondary label="Remind me in 5 minutes" onPress={()=>void quickReminder(t.id).then(ok=>Alert.alert(ok?'Reminder set':'Reminder unavailable',ok?'Zenith will remind you in about five minutes.':'Check phone permissions, quiet hours and the deadline.')).catch(()=>Alert.alert('Could not schedule the reminder'))}/>}</Card>)}
 {sessions.map(s=><Card key={s.id}><Body muted>{new Date(s.start).toLocaleString()} · {s.status}</Body><Title small>{s.title}</Title><Button secondary label="Review commitment" onPress={()=>r.push({pathname:'/session',params:{id:s.id}})}/></Card>)}
 </>}
 </Screen>;
}
