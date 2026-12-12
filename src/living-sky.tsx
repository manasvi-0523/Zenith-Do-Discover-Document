import React,{useEffect,useRef} from 'react';
import {AccessibilityInfo,Animated,Easing,View} from 'react-native';
import Svg,{Circle,Defs,LinearGradient,Path,Stop} from 'react-native-svg';
import type {DayState} from './living';

export function LivingSky({hour,state,size=82}:{hour:number;state:DayState;size?:number}){
 const drift=useRef(new Animated.Value(0)).current;
 const night=hour<6||hour>=21, dusk=!night&&hour>=17, morning=hour<12;
 const landscape=state==='weekend'||state==='opportunity'||state==='completed';
 const busy=state==='busy'||state==='offline';
 const horizon=night?'#756991':dusk?'#C97B80':'#EDB16C';
 useEffect(()=>{
  let alive=true;
  const movement=Animated.sequence([
   Animated.timing(drift,{toValue:1,duration:2200,easing:Easing.inOut(Easing.sin),useNativeDriver:true}),
   Animated.timing(drift,{toValue:0,duration:2600,easing:Easing.inOut(Easing.sin),useNativeDriver:true}),
  ]);
  void AccessibilityInfo.isReduceMotionEnabled().then(reduced=>{if(alive&&!reduced)movement.start();}).catch(()=>{});
  const listener=AccessibilityInfo.addEventListener('reduceMotionChanged',reduced=>{if(reduced){movement.stop();drift.setValue(0);}});
  return()=>{alive=false;movement.stop();listener.remove();};
 },[drift,hour,state]);
 return <View accessible={false} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" pointerEvents="none" style={{width:size,height:size*.86}}>
  <Svg width="100%" height="100%" viewBox="0 0 120 102">
   <Defs>
    <LinearGradient id="glow" x1="0" y1="0" x2="0" y2="1"><Stop offset="0" stopColor={horizon} stopOpacity=".38"/><Stop offset="1" stopColor={horizon} stopOpacity="0"/></LinearGradient>
    <LinearGradient id="sun" x1="0" y1="0" x2="1" y2="1"><Stop offset="0" stopColor="#FFE29A"/><Stop offset="1" stopColor={dusk?'#D97575':'#EAA350'}/></LinearGradient>
   </Defs>
   <Path fill="url(#glow)" d="M4 76C8 38 29 14 52 9c26-8 57 4 64 32 9 33-21 51-51 52C35 96 6 92 4 76Z"/>
   {night?<Path fill="#F3DEAA" d="M74 12c-12 7-10 26 6 31 5 1 10 0 15-3-4 12-17 17-28 11-11-5-16-18-10-29 4-7 10-10 17-10Z"/>:<Circle cx={morning?66:77} cy={morning||dusk?46:32} r={17} fill="url(#sun)"/>}
   {!night&&!morning&&!dusk&&!busy&&<Path d="M77 6v6m18 1-3 5m12 12h-5M58 13l3 5" fill="none" stroke="#EAB66E" strokeWidth="2" strokeLinecap="round"/>}
   {(night||state==='completed')&&<Path fill="#F5D18E" d="m34 16 2 5 5 2-5 2-2 5-2-5-5-2 5-2Zm66 33 2 4 4 2-4 2-2 4-2-4-4-2 4-2Z"/>}
   {landscape?<><Path fill={night?'#5D607C':dusk?'#AD879C':'#AAB9A0'} d="M5 79c15-6 25-21 37-17 14 5 15 11 26 8 15-4 22-16 33-13 6 2 10 6 14 12v18H5Z"/><Path fill={night?'#727E88':'#7C9C83'} d="M4 88c19-11 28-12 47-5 23 9 40-11 65-7-5 12-29 19-57 20C38 97 19 95 4 88Z"/><Path stroke="#F5D6A0" strokeWidth="2" fill="none" strokeLinecap="round" d="M48 95c22-4 27-7 23-9s-8-4 5-7"/></>:null}
  </Svg>
  <Animated.View style={{position:'absolute',top:0,right:0,bottom:0,left:0,transform:[{translateX:drift.interpolate({inputRange:[0,1],outputRange:[0,4]})}]}}>
   <Svg width="100%" height="100%" viewBox="0 0 120 102">
    <Path fill={night?'#9389A8':'#D7C5CF'} d="M15 59c0-5 6-8 11-8 3-9 16-12 23-4 9-3 16 2 16 8 0 5-9 7-23 7-15 1-27 0-27-3Z"/>
    <Path fill={night?'#B1A8BD':busy?'#BDCBD0':'#FFF0D8'} d={busy?'M24 64c0-6 8-10 16-9 2-10 18-14 27-6 11-4 23 3 23 10 10-1 18 4 18 8-1 7-24 9-44 8-23 0-40-3-40-11Z':'M54 56c2-4 8-6 14-5 2-7 14-10 20-3 8-2 15 0 17 5 8 1 12 4 10 7-4 5-23 5-34 5-17 0-31-3-27-9Z'}/>
   </Svg>
  </Animated.View>
 </View>;
}
