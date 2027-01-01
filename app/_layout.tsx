import React,{useEffect,useState} from 'react';
import {Stack,type ErrorBoundaryProps} from 'expo-router';
import {StatusBar} from 'expo-status-bar';
import {View,ActivityIndicator,AccessibilityInfo} from 'react-native';
import {SQLiteProvider} from 'expo-sqlite';
import {ThemeProvider,useTheme} from '../src/theme';
import {AuthProvider,useAuth} from '../src/auth';
import {accountDatabase} from '../src/session-policy';
import {migrate} from '../src/repository';
import {Recovery} from '../src/recovery';
import {Screen,Title,Body,Button} from '../src/ui';
import {DataProvider} from '../src/data';
const privateRoutes=['(tabs)','capture','create-sheet','settings','password','drawer','aura','schedule','plan','activity','session','memory','onboarding','profile','privacy','help','search','journal-edit','wellness','collection','journey-detail','progress','growth','export','notifications'] as const;
function Navigation({signedIn}:{signedIn:boolean}){
 const {colors}=useTheme(),[reduced,setReduced]=useState(true);
 useEffect(()=>{
  let alive=true;
  void AccessibilityInfo.isReduceMotionEnabled().then(value=>{if(alive)setReduced(value);}).catch(()=>{});
  const listener=AccessibilityInfo.addEventListener('reduceMotionChanged',setReduced);
  return()=>{alive=false;listener.remove();};
 },[]);
 return <Stack screenOptions={{headerShown:false,contentStyle:{backgroundColor:colors.background},animation:reduced?'none':'fade'}}><Stack.Protected guard={signedIn}>{privateRoutes.map(name=><Stack.Screen key={name} name={name} options={name==='create-sheet'?{presentation:'formSheet',sheetAllowedDetents:[0.75,1],sheetGrabberVisible:true}:undefined}/>)}</Stack.Protected><Stack.Protected guard={!signedIn}><Stack.Screen name="sign-in"/></Stack.Protected></Stack>;}
function Routes(){const {ready,session,recovering}=useAuth();const {colors,dark}=useTheme();if(!ready)return <View style={{flex:1,justifyContent:'center',backgroundColor:colors.background}}><ActivityIndicator color={colors.text}/></View>;if(recovering&&session)return <Recovery/>;return <><StatusBar style={dark?'light':'dark'}/>{session?<SQLiteProvider key={session.user.id} databaseName={accountDatabase(session.user.id)} onInit={migrate}><DataProvider><Navigation key={session.user.id} signedIn/></DataProvider></SQLiteProvider>:<Navigation signedIn={false}/>}</>;}
export default function Root(){return <ThemeProvider><AuthProvider><Routes/></AuthProvider></ThemeProvider>;}

export function ErrorBoundary({retry}:ErrorBoundaryProps){return <Screen><Title>Zenith could not open this screen.</Title><Body>Your records have not been reset. Retry to reopen this screen.</Body><Button label="Retry opening Zenith" onPress={()=>void retry()}/></Screen>;}
