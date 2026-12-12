import {useCallback,useEffect,useState} from 'react';
import {AppState} from 'react-native';

// An HTTP response, even a gateway error, establishes reachability. No credentials
// or personal records are sent to this existing project health endpoint.
export function useConnectivity(){
 const [offline,setOffline]=useState(false),[revision,setRevision]=useState(0);
 const retry=useCallback(()=>setRevision(v=>v+1),[]);
 useEffect(()=>{
  let alive=true,controller:AbortController|null=null,pending=false;
  async function check(){
   if(pending)return;pending=true;controller=new AbortController();
   const timer=setTimeout(()=>controller?.abort(),6000);
   try{await fetch('https://ucjpflsbmuokfatifdvu.supabase.co/auth/v1/health',{method:'HEAD',signal:controller.signal});if(alive)setOffline(false);}
   catch{if(alive)setOffline(true);}finally{clearTimeout(timer);pending=false;}
  }
  void check();const sub=AppState.addEventListener('change',state=>{if(state==='active')void check();});
  const interval=setInterval(()=>{if(AppState.currentState==='active')void check();},60000);
  return()=>{alive=false;controller?.abort();clearInterval(interval);sub.remove();};
 },[revision]);
 return {offline,retry};
}
