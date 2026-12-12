import React from 'react';
import {View} from 'react-native';
import Animated, {Easing, ReduceMotion, cancelAnimation, useAnimatedStyle, useReducedMotion, useSharedValue, withRepeat, withTiming} from 'react-native-reanimated';
import Svg, {Circle, Defs, LinearGradient, Path, RadialGradient, Stop} from 'react-native-svg';
import type {DayState} from './living';

const palettes = {
  morning: ['#FAD8B7', '#FFF0CF', '#F7AE54', '#FEF6E8', '#B0BA98', '#729985'],
  afternoon: ['#C5DAE9', '#F8E8C7', '#F5B54A', '#FFF8EA', '#B3C49A', '#719982'],
  evening: ['#B8A1C9', '#F0A98E', '#DD785F', '#F3D3CB', '#AB8296', '#796987'],
  night: ['#383958', '#89769F', '#F9DF9F', '#ABA4C4', '#77779B', '#565D7C'],
} as const;

const cloud = 'M-15 65C-8 56 4 57 12 58C17 42 35 40 46 52C54 46 70 49 77 59C95 57 105 67 92 72C70 81 2 79-15 65Z';
const sparkle = 'M0-7Q1-1 7 0Q1 1 0 7Q-1 1-7 0Q-1-1 0-7Z';

export function LivingSky({hour,state,size=110}:{hour:number;state:DayState;size?:number}) {
  const phase = hour < 6 || hour >= 21 ? 'night' : hour >= 17 ? 'evening' : hour < 12 ? 'morning' : 'afternoon';
  const [sky,horizon,light,mist,hill,ground] = palettes[phase];
  const open = state === 'weekend' || state === 'opportunity';
  const busy = state === 'busy' || state === 'offline';
  const complete = state === 'completed';
  const sunY = phase === 'morning' ? 57 : phase === 'evening' ? 64 : 35;
  const reduced = useReducedMotion();
  const drift = useSharedValue(0);
  const bloom = useSharedValue(1);

  React.useEffect(() => {
    if (reduced) return;
    drift.set(withRepeat(withTiming(1,{duration:6800,easing:Easing.inOut(Easing.sin),reduceMotion:ReduceMotion.System}),2,true));
    return () => cancelAnimation(drift);
  },[drift,phase,state,reduced]);

  React.useEffect(() => {
    if (!complete || reduced) return;
    bloom.set(0);
    bloom.set(withTiming(1,{duration:650,easing:Easing.out(Easing.cubic),reduceMotion:ReduceMotion.System}));
    return () => cancelAnimation(bloom);
  },[bloom,complete,reduced]);

  const cloudMotion = useAnimatedStyle(() => ({transform:[{translateX:drift.get()*6},{translateY:-drift.get()*2}]}));
  const glowMotion = useAnimatedStyle(() => ({opacity:.65+drift.get()*.35}));
  const bloomMotion = useAnimatedStyle(() => ({opacity:bloom.get(),transform:[{scale:.87+bloom.get()*.13}]}));
  const layer = {position:'absolute',top:0,left:0,right:0,bottom:0} as const;

  return <View accessible={false} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" pointerEvents="none" style={{width:size,height:size*.86}}>
    <Svg width="100%" height="100%" viewBox="0 0 160 132">
      <Defs>
        <LinearGradient id="sky" x1="0%" y1="0%" x2="68%" y2="100%"><Stop offset="0%" stopColor={sky}/><Stop offset="100%" stopColor={horizon} stopOpacity=".32"/></LinearGradient>
        <RadialGradient id="light"><Stop offset="0%" stopColor="#FFF5CC"/><Stop offset="100%" stopColor={light}/></RadialGradient>
      </Defs>
      <Path fill="url(#sky)" d="M8 90C2 69 17 53 27 36C40 13 70 6 95 9C126 12 146 30 152 59C161 92 139 111 108 119C66 131 18 125 8 90Z"/>
      <Path d="M25 65C37 44 49 31 73 22M32 62C42 48 53 41 63 36M97 106C119 103 133 92 142 79" fill="none" stroke={mist} strokeOpacity=".58" strokeWidth="1.2" strokeLinecap="round"/>
      {phase === 'night' ? <Path fill="url(#light)" d="M106 20C91 28 91 49 105 56C112 59 120 58 126 54C122 69 104 75 91 65C76 54 79 33 91 25C96 22 100 20 106 20Z"/> :
        <Circle cx="101" cy={sunY} r="25" fill="url(#light)"/>}
      <Path fill={hill} fillOpacity={open||complete?.92:.68} d="M11 96C29 87 38 77 56 79C73 80 77 68 94 72C115 79 127 75 145 87C142 108 120 115 92 121C58 127 24 119 11 96Z"/>
      <Path fill={ground} d="M13 103C34 101 47 89 71 97C100 108 112 83 145 92C140 110 114 120 90 123C54 127 28 119 13 103Z"/>
      {open&&<Path fill={horizon} d="M61 123C63 114 95 111 94 106C93 102 79 101 85 98C89 96 98 96 103 95C96 98 89 99 97 102C113 109 87 115 78 124Z"/>}
      <Path stroke={mist} strokeOpacity=".65" fill="none" strokeLinecap="round" strokeWidth="1.4" d="M37 108l-2-6m2 6 3-4m83-2 2-6m-2 6-3-3m-74 14 2-5"/>
      {[ [24,76],[44,70],[53,34],[71,49],[134,65],[119,85],[32,94],[51,112],[114,112],[76,21] ].map(([x,y])=><Circle key={x} cx={x} cy={y} r=".85" fill={mist} opacity=".65"/>)}
    </Svg>
    <Animated.View style={[layer,glowMotion]}><Svg width="100%" height="100%" viewBox="0 0 160 132">
      {phase === 'night' ? <><Path d={sparkle} x="51" y="32" fill={light}/><Path d={sparkle} x="135" y="49" fill={mist}/><Circle cx="64" cy="52" r="2" fill={light}/></> : phase === 'afternoon'&&!busy ? <Path d="M101 4v-3m20 10 5-6m5 24 10-2m-9 20 8 4M74 17l-7-5" fill="none" stroke={light} strokeWidth="2.3" strokeLinecap="round"/> : null}
    </Svg></Animated.View>
    <Animated.View style={[layer,cloudMotion]}><Svg width="100%" height="100%" viewBox="0 0 160 132">
      <Path d={cloud} x={busy?23:8} y={busy?-10:6} fill={mist} opacity={busy?.92:.78}/>
      {busy&&<Path d={cloud} x="53" y="4" fill={sky} opacity=".83"/>}
      <Path d="M16 77c28 8 44 5 63 2" fill="none" stroke={horizon} strokeOpacity=".7" strokeWidth="1.4" strokeLinecap="round"/>
    </Svg></Animated.View>
    {complete&&<Animated.View style={[layer,bloomMotion]}><Svg width="100%" height="100%" viewBox="0 0 160 132">
      <Path d={sparkle} x="41" y="42" fill={light}/><Path d={sparkle} x="132" y="71" fill={mist}/><Path d={sparkle} x="56" y="92" fill={horizon}/>
    </Svg></Animated.View>}
  </View>;
}
