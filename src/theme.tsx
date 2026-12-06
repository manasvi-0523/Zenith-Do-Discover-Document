import React,{createContext,useContext,useEffect,useState} from 'react';
import {useColorScheme} from 'react-native';
import * as SecureStore from 'expo-secure-store';
import {paper,night,isAppearance,resolveAppearance,type Appearance,type Palette} from './theme-tokens';
const Context=createContext<{colors:Palette;mode:Appearance;dark:boolean;setMode:(v:Appearance)=>Promise<void>}>({colors:paper,mode:'light',dark:false,setMode:async()=>{}});
export function ThemeProvider({children}:{children:React.ReactNode}){
 const [mode,setModeState]=useState<Appearance>('light'); const system=useColorScheme();
 useEffect(()=>{let alive=true;SecureStore.getItemAsync('zenith.appearance').then(v=>{if(alive&&isAppearance(v))setModeState(v)}).catch(()=>{});return()=>{alive=false};},[]);
 const dark=resolveAppearance(mode,system)==='dark';
 async function setMode(v:Appearance){await SecureStore.setItemAsync('zenith.appearance',v);setModeState(v);}
 return <Context.Provider value={{colors:dark?night:paper,mode,dark,setMode}}>{children}</Context.Provider>;
}
export const useTheme=()=>useContext(Context);
