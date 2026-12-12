import React,{createContext,useContext,useEffect,useState} from 'react';
import {useColorScheme} from 'react-native';
import * as SecureStore from 'expo-secure-store';
import {paper,night,isAppearance,resolveAppearance,studioDefaults,validateStudioTokens,studioPalette,type Appearance,type Palette,type StudioTokens} from './theme-tokens';
import {editionPalette,isEdition,type Edition} from './theme-editions';
type Theme={colors:Palette;edition:Edition;setEdition:(v:Edition)=>Promise<void>;mode:Appearance;dark:boolean;radius:number;tint:number;custom:StudioTokens|null;setMode:(v:Appearance)=>Promise<void>;setCustom:(v:unknown)=>Promise<void>;resetCustom:()=>Promise<void>};
const Context=createContext<Theme>({colors:paper,edition:'paper',setEdition:async()=>{},mode:'light',dark:false,radius:22,tint:17,custom:null,setMode:async()=>{},setCustom:async()=>{},resetCustom:async()=>{}});
export function ThemeProvider({children}:{children:React.ReactNode}){
 const [edition,setEditionState]=useState<Edition>('paper');
 const [mode,setModeState]=useState<Appearance>('light'),[custom,setCustomState]=useState<StudioTokens|null>(null),system=useColorScheme();
 useEffect(()=>{let alive=true;void Promise.all([SecureStore.getItemAsync('zenith.appearance'),SecureStore.getItemAsync('zenith.studio-tokens'),SecureStore.getItemAsync('zenith.edition')]).then(([v,json,savedEdition])=>{if(!alive)return;if(isEdition(savedEdition))setEditionState(savedEdition);if(isAppearance(v))setModeState(v);if(json){try{setCustomState(validateStudioTokens(JSON.parse(json)));}catch{/* Invalid stored customization never makes the application unreadable. */}}}).catch(()=>{});return()=>{alive=false};},[]);
 const dark=resolveAppearance(mode,system)==='dark',selected=dark?'dark':'light',tokens=(custom??studioDefaults)[selected];
 async function setEdition(value:Edition){await SecureStore.setItemAsync('zenith.edition',value);setEditionState(value);}
 async function setMode(v:Appearance){if(!isAppearance(v))throw new Error('Choose light, dark or system.');await SecureStore.setItemAsync('zenith.appearance',v);setModeState(v);}
 async function setCustom(v:unknown){const validated=validateStudioTokens(v);await SecureStore.setItemAsync('zenith.studio-tokens',JSON.stringify(validated));setCustomState(validated);}
 async function resetCustom(){await SecureStore.deleteItemAsync('zenith.studio-tokens');setCustomState(null);}
 return <Context.Provider value={{colors:custom?studioPalette(tokens,dark?night:paper):editionPalette(edition,dark),edition,setEdition,mode,dark,radius:tokens.radius,tint:tokens.tint,custom,setMode,setCustom,resetCustom}}>{children}</Context.Provider>;
}
export const useTheme=()=>useContext(Context);
