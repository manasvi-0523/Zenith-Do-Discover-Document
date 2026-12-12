import {useShowcase,showcaseAccountId} from './showcase';
import {useCallback,useEffect,useRef,useState} from 'react';import {useAuth} from './auth';import {secureStorage} from './secure-storage';import {readJournal,writeJournal,type JournalEntry} from './journal';import {useFocusEffect} from 'expo-router';
export function useJournal(){const {session}=useAuth(),{showcase}=useShowcase(),id=showcase?showcaseAccountId:session!.user.id,[rows,setRows]=useState<JournalEntry[]>([]),[ready,setReady]=useState(false),[busy,setBusy]=useState(false),[error,setError]=useState(''),lock=useRef(false),alive=useRef(true);
 useEffect(()=>{alive.current=true;return()=>{alive.current=false;};},[]);
 const refresh=useCallback(async()=>{try{const entries=await readJournal(secureStorage,id);if(alive.current){setRows(entries.sort((a,b)=>b.date.localeCompare(a.date)));setReady(true);setError('');}}catch{if(alive.current){setError('Could not open secure Journal storage. Your existing entries have not been replaced.');setReady(false);}}},[id]);
 useFocusEffect(useCallback(()=>{void refresh();},[refresh]));
 async function change(fn:(current:JournalEntry[])=>JournalEntry[]){if(lock.current||!ready)return false;lock.current=true;setBusy(true);try{const current=await readJournal(secureStorage,id),next=fn(current);await writeJournal(secureStorage,id,next);if(alive.current){setRows(next.sort((a,b)=>b.date.localeCompare(a.date)));setError('');}return true;}catch(e){if(alive.current)setError(e instanceof Error?e.message:'Secure save failed.');return false;}finally{lock.current=false;if(alive.current)setBusy(false);}}
 return {rows,ready,busy,error,refresh,change};
}
