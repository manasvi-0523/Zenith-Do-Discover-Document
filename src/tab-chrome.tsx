import React from 'react';
import {Pressable,View,type ColorValue} from 'react-native';
import {Ionicons} from '@expo/vector-icons';
import {useRouter} from 'expo-router';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {Copy} from './visual-ui';
import {useTheme} from './theme';
import {fonts,visual as v} from './theme-tokens';

export const mainTabs=[
 {name:'index',label:'Home',icon:'home-outline',route:'/'},
 {name:'discover',label:'Discover',icon:'compass-outline',route:'/discover'},
 {name:'create',label:'Create',icon:'add-circle',route:'/create-sheet'},
 {name:'journey',label:'Journey',icon:'trail-sign-outline',route:'/journey'},
 {name:'journal',label:'Journal',icon:'book-outline',route:'/journal'},
] as const;
type Tab=typeof mainTabs[number];
export function TabGlyph({tab,color}:{tab:Tab;color:ColorValue}){
 const {colors}=useTheme();
 return tab.name==='create'?<View style={{height:45,width:45,borderRadius:24,alignItems:'center',justifyContent:'center',backgroundColor:colors.action}}><Ionicons name="add" size={27} color="#FFFFFF"/></View>:<Ionicons name={tab.icon} color={typeof color === 'string' ? color : colors.text} size={21}/>;
}
export function CalendarTabs({active}:{active?:Tab['name']}){
 const {colors}=useTheme(),r=useRouter(),insets=useSafeAreaInsets();
 return <View accessibilityRole="tablist" style={{flexDirection:'row',backgroundColor:colors.background,borderTopColor:colors.outline,borderTopWidth:1,height:v.nav+insets.bottom,paddingBottom:insets.bottom}}>
  {mainTabs.map(tab=><Pressable key={tab.name} accessibilityRole="tab" accessibilityLabel={tab.label} accessibilityState={{selected:active===tab.name}} onPress={()=>tab.name==='create'?r.push(tab.route):r.dismissTo(tab.route)} style={({pressed})=>({flex:1,justifyContent:'center',alignItems:'center',gap:3,opacity:pressed?.7:1})}>
   <TabGlyph tab={tab} color={active===tab.name?colors.auraText:colors.text}/><Copy kind="caption" color={active===tab.name?colors.auraText:colors.text} style={{fontSize:v.navLabel}}>{tab.name==='create'?'':tab.label}</Copy>
  </Pressable>)}
 </View>;
}
