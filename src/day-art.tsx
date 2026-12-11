import React from 'react';
import {View} from 'react-native';
import type {DayMood} from './contextual-day';
import {useTheme} from './theme';

export function DayArt({mood}:{mood:DayMood}){
 const {colors,dark}=useTheme();
 const moon=mood==='evening';
 const overcast=mood==='busy'||mood==='offline'||mood==='quiet';
 const sun=overcast?(dark?'#8B8597':'#D6BE9F'):'#F1BD5D';
 const cloud=moon?'#8267A4':dark?'#555A70':'#CBD7DD';
 const rays=[[-22,1,-55],[0,-16,0],[21,-1,55],[28,13,90],[-29,14,90]];
 return <View accessible={false} pointerEvents="none" style={{width:90,height:66,position:'relative'}}>
  <View style={{position:'absolute',left:42,top:12,width:34,height:34,borderRadius:17,backgroundColor:sun}}/>
  {moon?<View style={{position:'absolute',left:54,top:3,width:32,height:32,borderRadius:16,backgroundColor:colors.background}}/>:
   overcast?null:rays.map(([x,y,angle],i)=><View key={i} style={{position:'absolute',left:58+x!,top:20+y!,width:1.5,height:6,borderRadius:1,backgroundColor:sun,transform:[{rotate:angle+'deg'}]}}/>)}
  <View style={{position:'absolute',bottom:8,left:12,width:63,height:13,borderRadius:15,backgroundColor:cloud}}/>
  <View style={{position:'absolute',bottom:12,left:30,width:28,height:16,borderRadius:14,backgroundColor:cloud}}/>
  <View style={{position:'absolute',bottom:7,right:7,width:42,height:12,borderRadius:11,backgroundColor:moon?'#594876':dark?'#8D7C78':'#E3B6A1'}}/>
 </View>;
}
