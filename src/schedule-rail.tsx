import React from 'react';
import {View} from 'react-native';
import {useTheme} from './theme';
import {visual as v,mix} from './theme-tokens';
/** Native line segments sample one smooth organic rail; no raster or web view. */
export function TimeRail({height}:{height:number}){
 const {colors}=useTheme(),count=Math.ceil(height/10),point=(y:number)=>({x:29+5*Math.sin(y/76)+2*Math.sin(y/37),y});
 return <View pointerEvents="none" accessible={false} style={{position:'absolute',left:0,top:0,width:v.railWidth,height}}>
 {Array.from({length:count},(_,i)=>{const a=point(i*height/count),b=point((i+1)*height/count),dx=b.x-a.x,dy=b.y-a.y,length=Math.hypot(dx,dy);return <View key={i} style={{position:'absolute',left:(a.x+b.x-length)/2,top:(a.y+b.y)/2,width:length,height:1.3,backgroundColor:colors.rail,opacity:.85,transform:[{rotate:(Math.atan2(dy,dx)+'rad') as `${number}rad`}]}}/>;})}
 </View>;
}
export function Stripes({height}:{height:number}){
 const {colors}=useTheme();
 return <View pointerEvents="none" accessible={false} style={{position:'absolute',inset:0,overflow:'hidden'}}>
 {Array.from({length:Math.ceil((500+height)/v.stripeStep)},(_,i)=><View key={i} style={{position:'absolute',left:i*v.stripeStep-height,top:-height,width:v.stripeWidth,height:height*3+24,backgroundColor:mix(colors.muted,colors.surface,.12),transform:[{rotate:'45deg'}]}}/>)}
 </View>;
}
