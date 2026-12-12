import {deadlineLabel} from '../src/deadline-rules';
import React from 'react';
import {useRouter} from 'expo-router';
import {Screen,Header,Body,Card,Button,Loading,ErrorCard} from '../src/ui';
import {Editorial,DayShape} from '../src/living-ui';
import {useData} from '../src/data';
import {useClock} from '../src/use-clock';

export default function Updates(){
 const d=useData(),r=useRouter(),now=useClock();
 const due=d.tasks.filter(t=>!t.completed&&t.deadline!==null&&t.deadline<now+86400000);
 const upcoming=d.sessions.filter(s=>s.status!=='completed'&&s.status!=='abandoned'&&s.status!=='paused'&&s.end>now&&s.start<now+86400000);
 return <Screen><Header title="Your updates"/><Editorial>A little heads-up.</Editorial><Body muted>Upcoming commitments and deadlines from your records. These are in-app updates.</Body>
  {!d.ready?<Loading/>:d.error?<ErrorCard message={d.error} retry={()=>void d.refresh().catch(()=>{})}/>:<>
   {due.map(t=><Card key={t.id}><Body muted>{t.deadline!<now?'OVERDUE':'DUE SOON'}</Body><Editorial small>{t.title}</Editorial><Body>{deadlineLabel(t)}</Body><Button secondary label="View task" onPress={()=>r.push({pathname:'/plan',params:{taskId:t.id}})}/></Card>)}
   {upcoming.map(s=><Card key={s.id}><Body muted>{s.kind.toUpperCase()}</Body><Editorial small>{s.title}</Editorial><Body>{s.allDay?'All day · ':''}{new Date(s.start).toLocaleString()}</Body><Button secondary label="View commitment" onPress={()=>r.push({pathname:'/session',params:{id:s.id}})}/></Card>)}
   {!due.length&&!upcoming.length&&<><DayShape state="no-feasible"/><Body>You’re all caught up. There are no recorded deadlines or commitments approaching.</Body></>}
  </>}
 </Screen>;
}
