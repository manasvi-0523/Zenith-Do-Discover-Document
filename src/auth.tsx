import 'react-native-url-polyfill/auto';
import React,{createContext,useContext,useEffect,useState} from 'react';
import {AppState} from 'react-native';
import {createClient,processLock,type Session} from '@supabase/supabase-js';
import {secureStorage} from './secure-storage';
import {canOpenPrivate} from './session-policy';
const url=process.env.EXPO_PUBLIC_SUPABASE_URL;
const key=process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
export const supabase=url==='https://ucjpflsbmuokfatifdvu.supabase.co'&&key?.startsWith('sb_publishable_')?createClient(url,key,{auth:{storage:secureStorage,autoRefreshToken:true,persistSession:true,detectSessionInUrl:false,lock:processLock}}):null;
type AuthState={session:Session|null;ready:boolean;error:string|null;signOut:()=>Promise<void>};
const Context=createContext<AuthState>({session:null,ready:false,error:null,signOut:async()=>{}});
export function AuthProvider({children}:{children:React.ReactNode}){
 const [raw,setRaw]=useState<Session|null>(null);const [ready,setReady]=useState(false);const [error,setError]=useState<string|null>(null);const [now,setNow]=useState(Date.now()/1000);
 useEffect(()=>{const client=supabase;if(!client){setError('Supabase configuration is missing. Set the project URL and publishable key before starting.');setReady(true);return;}
 let alive=true;let changed=false;
 const {data:{subscription}}=client.auth.onAuthStateChange((_event,s)=>{if(!alive)return;changed=true;setRaw(s);setNow(Date.now()/1000);setReady(true);});
 client.auth.getSession().then(({data,error:e})=>{if(!alive||changed)return;setRaw(data.session);if(e)setError('Could not restore the account session. Sign in again.');setReady(true);}).catch(()=>{if(alive&&!changed){setError('Could not restore the account session.');setReady(true);}});
 const lifecycle=AppState.addEventListener('change',s=>{setNow(Date.now()/1000);if(s==='active')client.auth.startAutoRefresh();else client.auth.stopAutoRefresh();});
 if(AppState.currentState==='active')client.auth.startAutoRefresh();
 const timer=setInterval(()=>setNow(Date.now()/1000),1000);
 return()=>{alive=false;subscription.unsubscribe();lifecycle.remove();clearInterval(timer);client.auth.stopAutoRefresh();};
 },[]);
 const session=raw&&canOpenPrivate(raw.user.id,raw.expires_at,now)?raw:null;
 async function signOut(){if(!supabase)return;const {error:e}=await supabase.auth.signOut({scope:'local'});if(e)throw e;setRaw(null);}
 return <Context.Provider value={{session,ready,error,signOut}}>{children}</Context.Provider>;
}
export const useAuth=()=>useContext(Context);
