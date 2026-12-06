import React from 'react';
import {Tabs,useRouter} from 'expo-router';
import {Ionicons} from '@expo/vector-icons';
import {useTheme} from '../../src/theme';
export default function MainTabs(){const {colors}=useTheme();const router=useRouter();return <Tabs screenOptions={{headerShown:false,tabBarHideOnKeyboard:true,tabBarStyle:{backgroundColor:colors.surface,borderTopColor:colors.outline},tabBarActiveTintColor:colors.text,tabBarInactiveTintColor:colors.muted,tabBarLabelStyle:{fontSize:11},tabBarItemStyle:{minHeight:48}}}>
<Tabs.Screen name="index" options={{title:'Home',tabBarIcon:({color,size})=><Ionicons name="home-outline" color={color} size={size}/>}}/>
<Tabs.Screen name="discover" options={{title:'Discover',tabBarIcon:({color,size})=><Ionicons name="compass-outline" color={color} size={size}/>}}/>
<Tabs.Screen name="create" listeners={{tabPress:e=>{e.preventDefault();router.push('/create-sheet');}}} options={{title:'Create',tabBarIcon:({color})=><Ionicons name="add-circle" color={color} size={34}/>}}/>
<Tabs.Screen name="journey" options={{title:'Journey',tabBarIcon:({color,size})=><Ionicons name="trail-sign-outline" color={color} size={size}/>}}/>
<Tabs.Screen name="journal" options={{title:'Journal',tabBarIcon:({color,size})=><Ionicons name="book-outline" color={color} size={size}/>}}/>
</Tabs>;}
