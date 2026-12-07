import React from 'react';
import {Tabs,useRouter} from 'expo-router';
import {Ionicons} from '@expo/vector-icons';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {visual as v} from '../../src/theme-tokens';
import {useTheme} from '../../src/theme';
export default function MainTabs(){const {colors}=useTheme();const insets=useSafeAreaInsets();const router=useRouter();return <Tabs screenOptions={{headerShown:false,tabBarHideOnKeyboard:true,tabBarStyle:{backgroundColor:colors.surface,borderTopColor:colors.outline,height:v.nav+insets.bottom,paddingTop:7,paddingBottom:4+insets.bottom},tabBarActiveTintColor:colors.text,tabBarInactiveTintColor:colors.muted,tabBarLabelStyle:{fontSize:v.navLabel},tabBarItemStyle:{minHeight:v.tap}}}>
<Tabs.Screen name="index" options={{title:'Home',tabBarIcon:({color,size})=><Ionicons name="home-outline" color={color} size={v.icon}/>}}/>
<Tabs.Screen name="discover" options={{title:'Discover',tabBarIcon:({color,size})=><Ionicons name="compass-outline" color={color} size={v.icon}/>}}/>
<Tabs.Screen name="create" listeners={{tabPress:e=>{e.preventDefault();router.push('/create-sheet');}}} options={{title:'Create',tabBarIcon:()=><Ionicons name="add-circle" color={colors.text} size={34}/>}}/>
<Tabs.Screen name="journey" options={{title:'Journey',tabBarIcon:({color,size})=><Ionicons name="trail-sign-outline" color={color} size={v.icon}/>}}/>
<Tabs.Screen name="journal" options={{title:'Journal',tabBarIcon:({color,size})=><Ionicons name="book-outline" color={color} size={v.icon}/>}}/>
</Tabs>;}
