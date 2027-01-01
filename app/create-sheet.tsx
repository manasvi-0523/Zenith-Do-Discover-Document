import React,{useState} from 'react';
import {View,Pressable,Text,useWindowDimensions} from 'react-native';
import {Ionicons} from '@expo/vector-icons';
import {useRouter} from 'expo-router';
import {useTheme} from '../src/theme';
import {Screen,Header,Body,Row,Chip,Button} from '../src/ui';
type Action={label:string;icon:React.ComponentProps<typeof Ionicons>['name'];go:()=>void};
export default function CreateSheet(){
 const r=useRouter(),{colors}=useTheme(),[more,setMore]=useState(false),[width,setWidth]=useState(0);
 const {fontScale}=useWindowDimensions();
 const actions:Action[]=[
 {label:'Plan',icon:'calendar-outline',go:()=>r.replace('/plan')},
 {label:'Write',icon:'create-outline',go:()=>r.replace({pathname:'/capture',params:{kind:'writing'}})},
 {label:'Record',icon:'mic-outline',go:()=>r.replace({pathname:'/capture',params:{source:'voice'}})},
 {label:'Ask AURA',icon:'sparkles-outline',go:()=>r.replace('/aura')},
 {label:'Camera',icon:'camera-outline',go:()=>r.replace({pathname:'/capture',params:{source:'camera'}})},
 {label:'Gallery',icon:'images-outline',go:()=>r.replace({pathname:'/capture',params:{source:'gallery'}})}
 ];
 const radial=width>=320&&fontScale<=1.2;
 const radius=Math.min((width-64)/2,145), center=radius+46;
 return <Screen><Header title="Keep a little of today"/><Body>A memory. An intention. A thought in passing.</Body>
 <View onLayout={e=>setWidth(e.nativeEvent.layout.width)} style={{width:'100%'}}>
 <View style={radial?{height:center+45,position:'relative'}:{flexDirection:'row',flexWrap:'wrap',gap:10}}>
 {actions.map((a,i)=>{
 const angle=Math.PI-i*Math.PI/5;
 const accent=a.label==='Ask AURA'?colors.auraText:colors.text;
 return <Pressable key={a.label} accessibilityRole="button" accessibilityLabel={a.label} onPress={a.go}
 style={({pressed})=>({...(radial?{position:'absolute' as const,left:width/2+radius*Math.cos(angle)-32,top:center-radius*Math.sin(angle)-32,width:64,minHeight:64}:{width:'47%',minHeight:88}),alignItems:'center',justifyContent:'center',padding:6,borderRadius:radial?32:18,backgroundColor:colors.surface,borderWidth:1,borderColor:colors.outline,opacity:pressed?.7:1,gap:4})}>
 <Ionicons name={a.icon} size={23} color={accent}/><Text style={{color:accent,fontSize:radial?10:15,textAlign:'center',fontWeight:'500'}}>{a.label}</Text></Pressable>;
 })}
 {radial&&<Pressable accessibilityRole="button" accessibilityLabel="Close create menu" onPress={()=>r.back()} style={{position:'absolute',left:width/2-27,top:center-27,width:54,height:54,borderRadius:27,backgroundColor:colors.surface,borderWidth:1,borderColor:colors.outline,alignItems:'center',justifyContent:'center'}}><Ionicons name="close" size={26} color={colors.text}/></Pressable>}
 </View></View>
 <Button secondary label="Create a task" onPress={()=>r.replace({pathname:'/plan',params:{mode:'task'}})}/>
 <Button secondary label="Open bucket list" onPress={()=>r.replace({pathname:'/discover',params:{saved:'1'}})}/>
 <Button secondary label={more?'Fewer writing options':'More ways to write'} onPress={()=>setMore(!more)}/>
 {more&&<Row>{[['memory','Memory'],['experience','Experience'],['achievement','Achievement'],['idea','Idea'],['quote','Quote'],['letter','Future letter'],['dream','Dream'],['funny incident','Funny incident'],['nostalgia','Nostalgic moment'],['life event','Life event'],['goal reflection','Reflection']].map(([kind,label])=><Chip key={kind} label={label!} onPress={()=>r.replace({pathname:'/capture',params:{kind:kind!}})}/>)}</Row>}
 <Button secondary label="Private check-in / wellness" onPress={()=>r.replace('/journal-edit')}/><Body muted>Captures remain private on this device.</Body></Screen>;
}
