import React from 'react';
import {Tabs,useRouter} from 'expo-router';
import {Ionicons} from '@expo/vector-icons';
import {View} from 'react-native';
import {useTheme} from '../../src/theme';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {fonts,visual} from '../../src/theme-tokens';
export default function MainTabs(){
 const {colors}=useTheme(),router=useRouter(),{bottom}=useSafeAreaInsets();
 return <Tabs screenOptions={{headerShown:false,tabBarHideOnKeyboard:true,tabBarStyle:{backgroundColor:colors.background,borderTopColor:colors.outline,height:visual.nav+bottom,paddingTop:6,paddingBottom:bottom},tabBarActiveTintColor:colors.auraText,tabBarInactiveTintColor:colors.text,tabBarActiveBackgroundColor:colors.container,tabBarLabelStyle:{fontFamily:fonts.sans,fontSize:10,marginTop:3},tabBarItemStyle:{minHeight:48,borderRadius:20}}}>
<Tabs.Screen name="index" options={{title:'Home',tabBarIcon:({color,focused})=><Ionicons name={focused?'home':'home-outline'} color={typeof color === 'string' ? color : colors.text} size={21}/>}}/>
<Tabs.Screen name="discover" options={{title:'Discover',tabBarIcon:({color})=><Ionicons name="search-outline" color={typeof color === 'string' ? color : colors.text} size={21}/>}}/>
<Tabs.Screen name="create" listeners={{tabPress:e=>{e.preventDefault();router.push('/create-sheet');}}} options={{title:'',tabBarAccessibilityLabel:'Create a memory or plan',tabBarIcon:()=> <View style={{height:45,width:45,borderRadius:24,alignItems:'center',justifyContent:'center',backgroundColor:colors.action,boxShadow:'0 3px 10px #6D5EF025'}}><Ionicons name="add" color="#FFFFFF" size={27}/></View>}}/>
<Tabs.Screen name="journey" options={{title:'Journey',tabBarIcon:({color})=><Ionicons name="trail-sign-outline" color={typeof color === 'string' ? color : colors.text} size={21}/>}}/>
<Tabs.Screen name="journal" options={{title:'Journal',tabBarIcon:({color})=><Ionicons name="journal-outline" color={typeof color === 'string' ? color : colors.text} size={21}/>}}/>
</Tabs>;}
