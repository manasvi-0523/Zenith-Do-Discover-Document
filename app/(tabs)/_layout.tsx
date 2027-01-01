import React from 'react';
import {Tabs,useRouter} from 'expo-router';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {visual as v} from '../../src/theme-tokens';
import {useTheme} from '../../src/theme';
import {mainTabs,TabGlyph} from '../../src/tab-chrome';

export default function MainTabs(){
 const {colors}=useTheme(),insets=useSafeAreaInsets(),router=useRouter();
 return <Tabs screenOptions={{headerShown:false,tabBarHideOnKeyboard:true,tabBarStyle:{backgroundColor:colors.surface,borderTopColor:colors.outline,height:v.nav+insets.bottom,paddingTop:3,paddingBottom:3+insets.bottom},tabBarActiveTintColor:colors.auraText,tabBarInactiveTintColor:colors.muted,tabBarLabelStyle:{fontSize:v.navLabel},tabBarItemStyle:{minHeight:v.tap}}}>
  {mainTabs.map(tab=><Tabs.Screen key={tab.name} name={tab.name}
   listeners={tab.name==='create'?{tabPress:e=>{e.preventDefault();router.push(tab.route);}}:undefined}
   options={{title:tab.label,tabBarIcon:({color})=><TabGlyph tab={tab} color={color}/>}}/>)}
 </Tabs>;
}
