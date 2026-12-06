import {useEffect,useState} from 'react';import {AppState} from 'react-native';
export function useClock(){const [now,setNow]=useState(Date.now());useEffect(()=>{const timer=setInterval(()=>setNow(Date.now()),30000);const sub=AppState.addEventListener('change',s=>{if(s==='active')setNow(Date.now());});return()=>{clearInterval(timer);sub.remove();};},[]);return now;}
