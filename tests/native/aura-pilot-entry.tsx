import React from 'react';
import {registerRootComponent} from 'expo';
import {SafeAreaProvider} from 'react-native-safe-area-context';
import {SQLiteProvider} from 'expo-sqlite';
import {useState} from 'react';
import {ThemeProvider} from '../../src/theme';
import {DataProvider,useData} from '../../src/data';
import {migrate,putTask} from '../../src/repository';
import {AuraPilot} from '../../src/aura-pilot-ui';
import {exportPilot} from '../../src/aura-pilot';
import {Screen,Button,Body} from '../../src/ui';

function Workspace(){
 const d=useData(),[status,setStatus]=useState('CI feedback not checked');
 async function verify(){
  try{
   const {events}=JSON.parse(await exportPilot(d.db));
   if(events.length!==2||events[0].decision!=='accept'||events[1].decision!=='skip'||
      events[0].freeMinutes!==40||events[0].energy!==1||events[0].effortMinutes!==15||
      events[1].skipReason!=='not_now'||events[0].version!=='aura-v1-focus6'||
      JSON.stringify(events).includes('CI synthetic task'))throw new Error('Unexpected feedback');
   setStatus('CI PASS: 2 persisted decisions');
  }catch{setStatus('CI FAIL: feedback mismatch');}
 }
 return <Screen><AuraPilot/><Button disabled={!d.ready} label="CI verify feedback" onPress={()=>void verify()}/><Body>{status}</Body></Screen>;
}
function App(){
 return <SafeAreaProvider><ThemeProvider><SQLiteProvider databaseName="ci-pilot-only.sqlite" onInit={async db=>{
  await migrate(db);
  await putTask(db,{id:'ci-task',title:'CI synthetic task',deadline:null,importance:3,completed:0});
 }}><DataProvider><Workspace/></DataProvider></SQLiteProvider></ThemeProvider></SafeAreaProvider>;
}
registerRootComponent(App);
