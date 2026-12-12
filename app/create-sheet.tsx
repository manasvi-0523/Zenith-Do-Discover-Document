import React,{useState} from 'react';
import {View,Pressable,Text} from 'react-native';
import {Ionicons} from '@expo/vector-icons';
import {useRouter} from 'expo-router';
import {useTheme} from '../src/theme';
import {Screen,Header,Body,Row,Chip,Button} from '../src/ui';
type Action={label:string;icon:React.ComponentProps<typeof Ionicons>['name'];go?:()=>void;unavailable?:boolean};
export default function CreateSheet(){
 const r=useRouter(),{colors}=useTheme(),[more,setMore]=useState(false);
 const actions:Action[]=[
 {label:'Camera',icon:'camera-outline',go:()=>r.replace({pathname:'/capture',params:{source:'camera'}})},
 {label:'Gallery',icon:'images-outline',go:()=>r.replace({pathname:'/capture',params:{source:'gallery'}})},
 {label:'Write',icon:'create-outline',go:()=>r.replace({pathname:'/capture',params:{kind:'writing'}})},
 {label:'Record',icon:'mic-outline',go:()=>r.replace({pathname:'/capture',params:{source:'audio'}})},
 {label:'Plan',icon:'calendar-outline',go:()=>r.replace('/plan')},
 {label:'Task',icon:'checkmark-circle-outline',go:()=>r.replace({pathname:'/plan',params:{mode:'task'}})},
 {label:'Bucket list',icon:'bookmark-outline',go:()=>r.replace({pathname:'/discover',params:{saved:'1'}})},
 {label:'Ask AURA',icon:'sparkles-outline',go:()=>r.replace('/aura')},
 ];
 return <Screen><Header title="Keep a little of today"/><Body>A memory. An intention. A thought in passing.</Body><View style={{flexDirection:'row',flexWrap:'wrap',gap:10}}>{actions.map(a=><Pressable key={a.label} accessibilityRole="button" accessibilityLabel={a.label+(a.unavailable?' · unavailable during development':'')} accessibilityState={{disabled:Boolean(a.unavailable)}} disabled={a.unavailable} onPress={a.go} style={({pressed})=>({width:'47%',minHeight:90,padding:16,borderRadius:18,backgroundColor:colors.surface,opacity:a.unavailable?.5:pressed?.7:1,gap:8})}><Ionicons name={a.icon} size={25} color={a.label==='Ask AURA'?colors.auraText:colors.text}/><Text style={{color:colors.text,fontSize:15,fontWeight:'500'}}>{a.label}</Text>{a.unavailable&&<Text style={{fontSize:12,color:colors.muted}}>In development</Text>}</Pressable>)}</View><Button secondary label={more?'Fewer writing options':'More ways to write'} onPress={()=>setMore(!more)}/>{more&&<Row>{[['memory','Memory'],['experience','Experience'],['achievement','Achievement'],['idea','Idea'],['quote','Quote'],['letter','Future letter'],['dream','Dream'],['funny incident','Funny incident'],['nostalgia','Nostalgic moment'],['life event','Life event'],['goal reflection','Reflection']].map(([kind,label])=><Chip key={kind} label={label!} onPress={()=>r.replace({pathname:'/capture',params:{kind:kind!}})}/>)}</Row>}<Button secondary label="Private check-in / wellness" onPress={()=>r.replace('/journal-edit')}/><Body muted>Captures remain private. Media is captured only when you choose to record or select it.</Body></Screen>;
}
