import {activities} from './catalog';
import {pitchJourneys,pitchStories} from './pitch-stories';
import type {SQLiteDatabase} from 'expo-sqlite';
import {Asset} from 'expo-asset';
import * as FS from 'expo-file-system/legacy';
import {visualAssets} from './visual-assets';
import {showcaseAccountId} from './showcase';
import {mediaDirectory} from './media';
import {localDate,shiftDay,atLocal} from './domain';
export async function seedShowcase(db:SQLiteDatabase){
 if(await db.getFirstAsync("SELECT key FROM preferences WHERE key='showcase-seeded'"))return;
 const date=localDate(),directory=mediaDirectory(showcaseAccountId);await FS.makeDirectoryAsync(directory,{intermediates:true});
 const names=['flowers','book','sunset','forest','tea','landscape','sketch','food','work'];
 for(const name of names){const asset=Asset.fromModule(visualAssets[name] as number);await asset.downloadAsync();if(!asset.localUri)throw new Error('Showcase photography could not load.');await FS.copyAsync({from:asset.localUri,to:directory+'showcase-'+name+'.jpg'});}
 await db.withExclusiveTransactionAsync(async tx=>{
 const pref={interests:['Creative','Physical','Intellectual'],from:'08:00',to:'20:00',buffer:5,availabilityConfirmed:true,dismissed:'',weeklyIntention:'Make room for one small thing I have never tried.',onboarded:true,name:'',bio:'',auraConsent:false,auraSchedule:false,archiveView:'gallery',energy:'steady'};
 await tx.runAsync('INSERT INTO preferences VALUES(?,?)','settings',JSON.stringify(pref));
 await tx.runAsync('INSERT INTO tasks(id,title,deadline,importance,completed,dependencies) VALUES(?,?,?,?,?,?)','demo-priority','Finish project draft',atLocal(date,'16:00'),3,0,'[]');
 const day=[['Focus session','08:30','10:00','session','Intellectual'],['Commute','10:00','10:20','buffer','Neutral'],['Work session','10:30','12:00','session','Adventure'],['Project draft','13:30','16:00','session','Creative'],['Commute','16:00','16:20','buffer','Neutral'],['Personal time','16:30','17:30','rest','Physical']];
 for(const [i,row]of day.entries()){const [title,start,end,kind,dimension]=row;await tx.runAsync('INSERT INTO sessions(id,title,start,end,kind,status,activityId,taskId,buffer,dimension,revision,approvalKey,completedAt,details) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?)','demo-day-'+i,title!,atLocal(date,start!),atLocal(date,end!),kind!,'planned',null,i===3?'demo-priority':null,0,dimension!,1,'demo-day-'+i,null,JSON.stringify({subtasks:i===3?[{id:'draft-outline',title:'Review the outline',completed:true},{id:'draft-final',title:'Write the final section',completed:false}]:[]}));}
 const titles=['Creative Explorer','A Slower Rhythm','Curious Learner'];
 for(let i=0;i<3;i++)await tx.runAsync('INSERT INTO journeys(id,title,intention,dimension,created_at) VALUES(?,?,?,?,?)','demo-journey-'+i,titles[i]!,'Follow curiosity, one meaningful experience at a time.',['Creative','Physical','Intellectual'][i]!,new Date(atLocal(shiftDay(date,-20-i),'12:00')).toISOString());
 for(let i=0;i<12;i++){const day=shiftDay(date,-1-Math.floor(i*.8)),start=atLocal(day,'15:00'),id='demo-complete-'+i,dimension=['Creative','Physical','Intellectual','Adventure'][i%4]!;
 await tx.runAsync('INSERT INTO sessions(id,title,start,end,kind,status,activityId,taskId,buffer,dimension,revision,approvalKey,completedAt,details) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?)',id,['Make a tiny imperfect sketch','Take the slow way','A chapter, somewhere quiet','Explore a familiar corner'][i%4]!,start,start+30*60000,'experience','completed',['sketch','walk','chapter','explore'][i%4]!,null,0,dimension,1,id,start+30*60000,'{}');
 await tx.runAsync('INSERT INTO journey_sessions VALUES(?,?)','demo-journey-'+(i%3),id);
 }
 const memoryTitles=['A small, bright moment','A chapter, somewhere quiet','The sky took its time','The slow way home','A pause, just for me','Somewhere between here and there','A tiny imperfect sketch','Made with what I had','One curious afternoon'];
 for(let i=0;i<9;i++){const day=shiftDay(date,-i-1),photo=names[i]!,id=i+1;
 await tx.runAsync('INSERT INTO memories(id,body,title,occurred_on,created_at,kind,favourite,session_id,collection,category,location,tags,capture_key) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?)',id,'I took the longer route today and noticed small details I usually miss. It felt calming and strangely energising.',memoryTitles[i]!,day,new Date(atLocal(day,'17:00')).toISOString(),'reflection',i%3===0?1:0,'demo-complete-'+i,'Small wonders',['Creative','Physical','Intellectual'][i%3]!,'','[]','showcase-memory-'+i);
 await tx.runAsync('INSERT INTO memory_photos VALUES(?,?,?,?,?,?,?)','showcase-photo-'+i,id,directory+'showcase-'+photo+'.jpg',800,1000,0,'image/jpeg');
 await tx.runAsync('INSERT INTO journey_memories VALUES(?,?)','demo-journey-'+(i%3),id);
 }
 await tx.runAsync('INSERT INTO collections VALUES(?,?,?,?)','demo-collection','Small wonders',new Date().toISOString(),1);
 for(let i=1;i<=9;i++)await tx.runAsync('INSERT INTO collection_memories VALUES(?,?)','demo-collection',i);
 await tx.runAsync('INSERT INTO journey_milestones VALUES(?,?,?,?,?,?)','demo-milestone','demo-journey-1','Take three unhurried walks',1,new Date(atLocal(shiftDay(date,-1),'17:00')).toISOString(),new Date().toISOString());
 await tx.runAsync('INSERT OR IGNORE INTO saved_items VALUES(?,?)','sketch',new Date().toISOString());

 const timestamp=new Date(atLocal(date,'12:00')).toISOString();
 const shelves=['Making things','Between classes','After the rain','Small adventures','People and places'];
 for(const [index,name] of shelves.entries())await tx.runAsync('INSERT INTO collections VALUES(?,?,?,?)','pitch-shelf-'+index,name,timestamp,0);
 for(const [index,[title,intention,dimension]] of pitchJourneys.entries()){
  await tx.runAsync('INSERT INTO journeys(id,title,intention,dimension,created_at) VALUES(?,?,?,?,?)','pitch-journey-'+index,title,intention,dimension,new Date(atLocal(shiftDay(date,-105),'12:00')).toISOString());
 }
 for(const [index,[journey,activityId,title,body]] of pitchStories.entries()){
  const activity=activities.find(item=>item.id===activityId);
  if(!activity)throw new Error('Unknown pitch activity: '+activityId);
  const day=shiftDay(date,-15-index*7),start=atLocal(day,'16:00'),end=start+activity.minutes*60000,id='pitch-session-'+index;
  await tx.runAsync('INSERT INTO sessions(id,title,start,end,kind,status,activityId,taskId,buffer,dimension,revision,approvalKey,completedAt,details) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?)',id,activity.title,start,end,'experience','completed',activityId,null,0,activity.dimension,1,id,end,'{}');
  await tx.runAsync('INSERT INTO journey_sessions VALUES(?,?)','pitch-journey-'+journey,id);
  const memoryId=100+index;
  await tx.runAsync('INSERT INTO memories(id,body,title,occurred_on,created_at,kind,favourite,session_id,collection,category,location,tags,capture_key) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?)',memoryId,body,title,day,new Date(end).toISOString(),'reflection',index%4===0?1:0,id,'',activity.dimension,'Bengaluru','[]','pitch-note-'+index);
  await tx.runAsync('INSERT INTO journey_memories VALUES(?,?)','pitch-journey-'+journey,memoryId);
  await tx.runAsync('INSERT INTO collection_memories VALUES(?,?)','pitch-shelf-'+(journey%shelves.length),memoryId);
 }
 for(const [index,activityId] of ['explore','recipe','walk','notice','chapter'].entries()){
  const activity=activities.find(item=>item.id===activityId)!;
  const start=atLocal(shiftDay(date,1+index*2),'16:00'),id='pitch-plan-'+index;
  await tx.runAsync('INSERT INTO sessions(id,title,start,end,kind,status,activityId,taskId,buffer,dimension,revision,approvalKey,completedAt,details) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?)',id,activity.title,start,start+activity.minutes*60000,'experience','planned',activityId,null,5,activity.dimension,1,id,null,'{}');
  await tx.runAsync('INSERT INTO journey_sessions VALUES(?,?)','pitch-journey-'+[2,1,5,0,4][index],id);
 }
 for(const activityId of ['sketch','explore','walk','letter','chapter','recipe','skill','playlist']){
  await tx.runAsync('INSERT OR IGNORE INTO saved_items VALUES(?,?)',activityId,timestamp);
 }
 await tx.runAsync("INSERT INTO preferences VALUES('showcase-seeded','true')");
 });
}
