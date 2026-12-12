import React,{createContext,useContext,useState} from 'react';
export const showcaseAccountId='00000000-0000-4000-8000-000000000001';
export const pitchWorkspaceEnabled = __DEV__ || process.env.EXPO_PUBLIC_ZENITH_PITCH === '1';
// A new revision creates a fresh isolated workspace and leaves earlier data intact.
const pitchRevision = process.env.EXPO_PUBLIC_ZENITH_PITCH_REVISION;
const revision = pitchRevision && /^[a-z0-9-]{1,24}$/.test(pitchRevision) ? pitchRevision : 'v2';
export const showcaseDatabase = 'zenith-showcase-' + revision + '.db';
const Context=createContext({showcase:false,enter:()=>{},exit:()=>{}});
export function ShowcaseProvider({children}:{children:React.ReactNode}){
 const [showcase,set]=useState(pitchWorkspaceEnabled && process.env.EXPO_PUBLIC_ZENITH_PITCH_ON_LAUNCH === '1');
 return <Context.Provider value={{showcase,enter:()=>set(true),exit:()=>set(false)}}>{children}</Context.Provider>;
}
export const useShowcase=()=>useContext(Context);
