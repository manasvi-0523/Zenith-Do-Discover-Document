import {DeadlineNotifications,ClearDeadlineNotifications} from '../src/deadline-notifications';
import React from 'react';
import {Stack,type ErrorBoundaryProps} from 'expo-router';
import {StatusBar} from 'expo-status-bar';
import {View,ActivityIndicator,AccessibilityInfo} from 'react-native';
import {useFonts} from 'expo-font';
import {SQLiteProvider} from 'expo-sqlite';
import {ThemeProvider,useTheme} from '../src/theme';
import {AuthProvider,useAuth} from '../src/auth';
import {accountDatabase} from '../src/session-policy';
import {migrate} from '../src/repository';
import {Recovery} from '../src/recovery';
import {Screen,Title,Body,Button} from '../src/ui';
import {DataProvider} from '../src/data';
import {ShowcaseProvider,useShowcase,showcaseDatabase} from '../src/showcase';
import {seedShowcase} from '../src/showcase-data';
const privateRoutes=['(tabs)','capture','create-sheet','settings','drawer','aura','schedule','plan','activity','session','memory','onboarding','profile','privacy','help','search','journal-edit','wellness','collection','journey-detail','progress','growth','tasks','export','notifications','updates'] as const;
function Navigation({signedIn}:{signedIn:boolean}){const {colors}=useTheme(),[reduced,setReduced]=React.useState(false);React.useEffect(()=>{void AccessibilityInfo.isReduceMotionEnabled().then(setReduced);const s=AccessibilityInfo.addEventListener('reduceMotionChanged',setReduced);return()=>s.remove();},[]);return <Stack screenOptions={{headerShown:false,contentStyle:{backgroundColor:colors.background},animation:reduced?'none':'fade',animationDuration:180}}><Stack.Protected guard={signedIn}>{privateRoutes.map(name=><Stack.Screen key={name} name={name} options={name==='create-sheet'?{presentation:'formSheet',sheetAllowedDetents:[0.75,1],sheetGrabberVisible:true}:undefined}/>)}</Stack.Protected><Stack.Protected guard={!signedIn}><Stack.Screen name="sign-in"/></Stack.Protected></Stack>;}
function Routes(){const {ready,session,recovering}=useAuth(),{showcase}=useShowcase(),{colors,dark}=useTheme(),[loaded,fontError]=useFonts({ZenithSerif:require('../assets/fonts/Lora.ttf'),ZenithSans:require('../assets/fonts/DMSans.ttf')});
 if(!ready||(!loaded&&!fontError))return <View style={{flex:1,justifyContent:'center',backgroundColor:colors.background}}><ActivityIndicator color={colors.aura}/></View>;
 if(recovering&&session&&!showcase)return <><ClearDeadlineNotifications/><Recovery/></>;
 const database=showcase?showcaseDatabase:session?accountDatabase(session.user.id):null;
 return <><StatusBar style={dark?'light':'dark'}/>{database?<SQLiteProvider key={database} databaseName={database} onInit={async db=>{await migrate(db);if(showcase)await seedShowcase(db);}}><DataProvider><Navigation key={database} signedIn/><DeadlineNotifications scope={database}/></DataProvider></SQLiteProvider>:<><ClearDeadlineNotifications/><Navigation signedIn={false}/></>}</>;
}
export default function Root(){return <ThemeProvider><ShowcaseProvider><AuthProvider><Routes/></AuthProvider></ShowcaseProvider></ThemeProvider>;}
export function ErrorBoundary({retry}:ErrorBoundaryProps){return <Screen><Title>Zenith could not open this screen.</Title><Body>Your records have not been reset. Retry to reopen this screen.</Body><Button label="Retry opening Zenith" onPress={()=>void retry()}/></Screen>;}
