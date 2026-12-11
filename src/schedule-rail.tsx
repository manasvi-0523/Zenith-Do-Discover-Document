import React,{memo} from 'react';
import {Image,View} from 'react-native';
import {useTheme} from './theme';
import {visual as v,mix} from './theme-tokens';
/** Native line segments sample one smooth organic rail; no raster or web view. */
export const TimeRail=memo(function TimeRail({height}:{height:number}){
 const {colors}=useTheme(),count=Math.max(1,Math.ceil(height/18)),point=(y:number)=>({x:29+5*Math.sin(y/76)+2*Math.sin(y/37),y});
 return <View pointerEvents="none" accessible={false} style={{position:'absolute',left:0,top:0,width:v.railWidth,height}}>
 {Array.from({length:count},(_,i)=>{const a=point(i*height/count),b=point((i+1)*height/count),dx=b.x-a.x,dy=b.y-a.y,length=Math.hypot(dx,dy);return <View key={i} style={{position:'absolute',left:(a.x+b.x-length)/2,top:(a.y+b.y)/2,width:length,height:1.3,backgroundColor:colors.rail,opacity:.85,transform:[{rotate:(Math.atan2(dy,dx)+'rad') as `${number}rad`}]}}/>;})}
 </View>;
});
// An 8px transparent diagonal tile is repeated by the native image renderer.
const stripeTile={uri:'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAgAAAAICAYAAADED76LAAABE0lEQVR4AQEIAff+AP//////////////AP///wD///8A////AP///wD///8AAP////////8A////AP///wD///8A////AP///wD/////AP///wD///8A////AP///wD///8A////AP//////////AP///wD///8A////AP///wD///8A//////////////8AAP///wD///8A////AP///wD//////////////wD///8AAP///wD///8A////AP//////////////AP///wD///8AAP///wD///8A//////////////8A////AP///wD///8AAP///wD//////////////wD///8A////AP///wD///8AI8XPMX7MQP8AAAAASUVORK5CYII='};
export function Stripes({height}:{height:number}){
 const {colors}=useTheme();
 return <View pointerEvents="none" accessible={false} style={{position:'absolute',left:0,right:0,top:0,height}}><Image accessible={false} source={stripeTile} resizeMode="repeat" tintColor={mix(colors.muted,colors.surface,.12)} style={{width:'100%',height:'100%'}}/></View>;
}
