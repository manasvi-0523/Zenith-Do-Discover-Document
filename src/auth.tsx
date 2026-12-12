import 'react-native-url-polyfill/auto';
import React,{createContext,useContext,useEffect,useState} from 'react';
import {AppState} from 'react-native';
import * as Linking from 'expo-linking';
import {createClient,processLock,type Session} from '@supabase/supabase-js';
import {secureStorage} from './secure-storage';
import {canOpenPrivate} from './session-policy';
import {recoveryCode} from './auth-link';
import {useShowcase} from './showcase';
const url=process.env.EXPO_PUBLIC_SUPABASE_URL,key=process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
export const supabase=url==='https://ucjpflsbmuokfatifdvu.supabase.co'&&key?.startsWith('sb_publishable_')?createClient(url,key,{auth:{storage:secureStorage,autoRefreshToken:true,persistSession:true,detectSessionInUrl:false,lock:processLock,flowType:'pkce'}}):null;
type AuthState={session:Session|null;ready:boolean;error:string|null;recovering:boolean;finishRecovery:()=>void;signOut:()=>Promise<void>};
const Context=createContext<AuthState>({session:null,ready:false,error:null,recovering:false,finishRecovery:()=>{},signOut:async()=>{}});
export function AuthProvider({children}:{children:React.ReactNode}){
 const [raw,setRaw]=useState<Session|null>(null),[ready,setReady]=useState(false),[error,setError]=useState<string|null>(null),[recovering,setRecovering]=useState(false),[now,setNow]=useState(Date.now()/1000);
 useEffect(()=>{const client=supabase;if(!client){setError('Supabase configuration is missing. Set the designated project URL and publishable key before starting.');setReady(true);return;}
 let alive=true,changed=false;const used=new Set<string>();
 const {data:{subscription}}=client.auth.onAuthStateChange((event,s)=>{if(!alive)return;changed=true;setRaw(s);setNow(Date.now()/1000);setReady(true);if(event==='PASSWORD_RECOVERY')setRecovering(true);if(event==='SIGNED_OUT')setRecovering(false);});
 client.auth.getSession().then(({data,error:e})=>{if(!alive||changed)return;setRaw(data.session);if(e)setError('Could not restore the account session. Sign in again.');setReady(true);}).catch(()=>{if(alive&&!changed){setError('Could not restore the account session.');setReady(true);}});
 async function openLink(url:string){const code=recoveryCode(url);if(!code||used.has(code))return;used.add(code);const {error:e}=await client!.auth.exchangeCodeForSession(code);if(alive&&e)setError('This email link could not be verified. Request a new link on this device.');}
 const links=Linking.addEventListener('url',e=>{void openLink(e.url).catch(()=>{if(alive)setError('Email link verification failed.');});});void Linking.getInitialURL().then(u=>{if(u)return openLink(u);}).catch(()=>{});
 const lifecycle=AppState.addEventListener('change',s=>{setNow(Date.now()/1000);if(s==='active')client.auth.startAutoRefresh();else client.auth.stopAutoRefresh();});if(AppState.currentState==='active')client.auth.startAutoRefresh();
 return()=>{alive=false;subscription.unsubscribe();lifecycle.remove();links.remove();client.auth.stopAutoRefresh();};
 },[]);
 useEffect(()=>{setNow(Date.now()/1000);if(!raw?.expires_at)return;const delay=Math.max(0,Math.min(2147483647,raw.expires_at*1000-Date.now()+10));const timer=setTimeout(()=>setNow(Date.now()/1000),delay);return()=>clearTimeout(timer);},[raw]);
 const session=raw&&canOpenPrivate(raw.user.id,raw.expires_at,now)?raw:null;
 async function signOut(){if(!supabase)return;const {error:e}=await supabase.auth.signOut({scope:'local'});if(e)throw e;setRaw(null);setRecovering(false);}
 return <Context.Provider value={{session,ready,error,recovering,finishRecovery:()=>setRecovering(false),signOut}}>{children}</Context.Provider>;
}
export function useAuth(){
 const auth=useContext(Context);
 const {showcase}=useShowcase();
 return showcase ? {...auth,session:null,recovering:false,error:null} : auth;
}
