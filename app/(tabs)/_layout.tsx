import React from 'react';
import {Tabs,useRouter} from 'expo-router';
import {Ionicons} from '@expo/vector-icons';
import {View,Pressable} from 'react-native';
import Animated,{cubicBezier,useReducedMotion} from 'react-native-reanimated';
import {useTheme} from '../../src/theme';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {fonts,visual} from '../../src/theme-tokens';
function CreateTab({onPress}:{onPress:()=>void}){
 const {colors}=useTheme(),reduced=useReducedMotion();
 return <Pressable accessibilityRole="button" accessibilityLabel="Create a memory or plan" onPress={onPress}
  style={{flex:1,minHeight:48,alignItems:'center',justifyContent:'center'}}>
  {({pressed})=><Animated.View style={{
   width:46,height:46,borderRadius:pressed?17:23,borderTopRightRadius:pressed?17:15,
   backgroundColor:colors.action,alignItems:'center',justifyContent:'center',
   transform:[{scale:pressed&&!reduced?.95:1}],
   transitionProperty:reduced?'none':['borderRadius','borderTopRightRadius','transform'],
   transitionDuration:135,transitionTimingFunction:cubicBezier(.23,1,.32,1),
  }}><Ionicons name="add" color="#FFFFFF" size={27}/></Animated.View>}
 </Pressable>;
}
export default function MainTabs(){
 const {colors}=useTheme(),router=useRouter(),{bottom}=useSafeAreaInsets();
 const tabIcon=(name:React.ComponentProps<typeof Ionicons>['name'],active:React.ComponentProps<typeof Ionicons>['name'])=>({focused,color}:{focused:boolean;color:unknown})=>(
  <View style={{minWidth:43,height:28,borderRadius:16,backgroundColor:focused?colors.auraContainer:'transparent',alignItems:'center',justifyContent:'center'}}>
   <Ionicons name={focused?active:name} size={20} color={typeof color==='string'?color:colors.text}/>
  </View>
 );
 return <Tabs screenOptions={{headerShown:false,tabBarHideOnKeyboard:true,tabBarStyle:{backgroundColor:colors.background,borderTopColor:colors.outline,height:visual.nav+bottom,paddingTop:6,paddingBottom:bottom},tabBarActiveTintColor:colors.auraText,tabBarInactiveTintColor:colors.text,tabBarLabelStyle:{fontFamily:fonts.sans,fontSize:10,marginTop:3},tabBarItemStyle:{minHeight:48,borderRadius:20}}}>
<Tabs.Screen name="index" options={{title:'Home',tabBarIcon:tabIcon('home-outline','home')}}/>
<Tabs.Screen name="discover" options={{title:'Discover',tabBarIcon:tabIcon('compass-outline','compass')}}/>
<Tabs.Screen name="create" listeners={{tabPress:e=>{e.preventDefault();router.push('/create-sheet');}}} options={{title:'',tabBarButton:()=> <CreateTab onPress={()=>router.push('/create-sheet')}/>}}/>
<Tabs.Screen name="journey" options={{title:'Journey',tabBarIcon:tabIcon('trail-sign-outline','trail-sign')}}/>
<Tabs.Screen name="journal" options={{title:'Journal',tabBarIcon:tabIcon('journal-outline','journal')}}/>
</Tabs>;}
