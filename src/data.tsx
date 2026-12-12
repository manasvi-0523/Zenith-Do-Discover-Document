import {reminderDefaults,type ReminderPreferences} from './deadline-rules';
import React,{createContext,useContext,useCallback,useEffect,useRef,useState} from 'react';
import {AppState} from 'react-native';
import {useSQLiteContext,type SQLiteDatabase} from 'expo-sqlite';
import {listMemories,listSessions,listTasks,savedItems,readPreference,type Memory} from './repository';
import {listJourneys,listJourneyMemories,listJourneySessions,listMilestones,listAspirations} from './journey-repository';
import type {Journey,JourneyMemory,JourneySession,Milestone,Aspiration} from './journeys';
import type {Session,Task} from './domain';
import {listCollections,listCollectionLinks,listPhotos} from './archive-repository';
import type {Collection,CollectionLink,PhotoAsset} from './archive';
export type Preferences={interests:string[];from:string;to:string;buffer:number;availabilityConfirmed:boolean;dismissed:string;weeklyIntention:string;onboarded:boolean;name:string;bio:string;auraConsent:boolean;auraSchedule:boolean;archiveView:'gallery'|'list';energy:'low'|'steady'|'open';deadlineReminders:ReminderPreferences};
export const defaults:Preferences={interests:[],from:'07:00',to:'23:00',buffer:5,availabilityConfirmed:false,dismissed:'',weeklyIntention:'',onboarded:false,name:'',bio:'',auraConsent:false,auraSchedule:false,archiveView:'gallery',energy:'steady',deadlineReminders:reminderDefaults};
type State={sessions:Session[];tasks:Task[];memories:Memory[];collections:Collection[];collectionLinks:CollectionLink[];photos:PhotoAsset[];journeys:Journey[];journeyMemories:JourneyMemory[];journeySessions:JourneySession[];milestones:Milestone[];aspirations:Aspiration[];saved:string[];preferences:Preferences};
const initial:State={sessions:[],tasks:[],memories:[],collections:[],collectionLinks:[],photos:[],journeys:[],journeyMemories:[],journeySessions:[],milestones:[],aspirations:[],saved:[],preferences:defaults};
type Data=State&{db:SQLiteDatabase;ready:boolean;busy:boolean;error:string;refresh:()=>Promise<void>;run:(fn:()=>Promise<unknown>)=>Promise<boolean>;clearError:()=>void};
const Context=createContext<Data|null>(null);
export function DataProvider({children}:{children:React.ReactNode}){
 const db=useSQLiteContext(),[state,setState]=useState(initial),[ready,setReady]=useState(false),[busy,setBusy]=useState(false),[error,setError]=useState('');
 const alive=useRef(true),locked=useRef(false),version=useRef(0);
 const refresh=useCallback(async()=>{
  const ticket=++version.current;
  try{const [sessions,tasks,memories,saved,prefs,collections,collectionLinks,photos,journeys,journeyMemories,journeySessions,milestones,aspirations]=await Promise.all([listSessions(db),listTasks(db),listMemories(db),savedItems(db),readPreference<Partial<Preferences>>(db,'settings',{}),listCollections(db),listCollectionLinks(db),listPhotos(db),listJourneys(db),listJourneyMemories(db),listJourneySessions(db),listMilestones(db),listAspirations(db)]);
   if(alive.current&&ticket===version.current){setState({sessions,tasks,memories,collections,collectionLinks,photos,journeys,journeyMemories,journeySessions,milestones,aspirations,saved:saved.map(x=>x.activity_id),preferences:{...defaults,...prefs}});setReady(true);setError('');}
  }catch{if(alive.current){setError('Could not read local records. Retry before making changes.');setReady(true);}throw new Error('Local records could not be read.');}
 },[db]);
 useEffect(()=>{alive.current=true;void refresh().catch(()=>{});const listener=AppState.addEventListener('change',s=>{if(s==='active')void refresh().catch(()=>{});});return()=>{alive.current=false;listener.remove();};},[refresh]);
 async function run(fn:()=>Promise<unknown>){if(locked.current)return false;locked.current=true;setBusy(true);setError('');try{await fn();await refresh();return true;}catch(e){if(alive.current)setError(e instanceof Error?e.message:'Could not save. Your changes are still here.');return false;}finally{locked.current=false;if(alive.current)setBusy(false);}}
 return <Context.Provider value={{...state,db,ready,busy,error,refresh,run,clearError:()=>setError('')}}>{children}</Context.Provider>;
}
export function useData(){const value=useContext(Context);if(!value)throw new Error('Account data is unavailable.');return value;}
