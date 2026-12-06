import React from 'react';
import {Stack} from 'expo-router';
import {StatusBar} from 'expo-status-bar';
import {ActivityIndicator,View} from 'react-native';
import {SQLiteProvider} from 'expo-sqlite';
import {ThemeProvider,useTheme} from '../src/theme';
import {AuthProvider,useAuth} from '../src/auth';
import {accountDatabase} from '../src/session-policy';
import {migrate} from '../src/records';
function Routes(){const {ready,session}=useAuth();const {colors,dark}=useTheme();
 if(!ready)return <View style={{flex:1,justifyContent:'center',backgroundColor:colors.background}}><ActivityIndicator color={colors.aura}/></View>;
 return <><StatusBar style={dark?'light':'dark'}/>{session?<SQLiteProvider key={session.user.id} databaseName={accountDatabase(session.user.id)} onInit={migrate}><Stack key={session.user.id} screenOptions={{headerShown:false,contentStyle:{backgroundColor:colors.background}}}><Stack.Protected guard={true}><Stack.Screen name="(tabs)"/><Stack.Screen name="capture" options={{presentation:'modal'}}/><Stack.Screen name="settings"/><Stack.Screen name="drawer" options={{presentation:'modal'}}/><Stack.Screen name="aura"/></Stack.Protected><Stack.Protected guard={false}><Stack.Screen name="sign-in"/></Stack.Protected></Stack></SQLiteProvider>:<Stack screenOptions={{headerShown:false,contentStyle:{backgroundColor:colors.background}}}><Stack.Protected guard={false}><Stack.Screen name="(tabs)"/><Stack.Screen name="capture"/><Stack.Screen name="settings"/><Stack.Screen name="drawer"/><Stack.Screen name="aura"/></Stack.Protected><Stack.Protected guard={true}><Stack.Screen name="sign-in"/></Stack.Protected></Stack>}</>;
}
export default function Root(){return <ThemeProvider><AuthProvider><Routes/></AuthProvider></ThemeProvider>;}
