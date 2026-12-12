import {LivingSky} from './living-sky';
import {photoSource} from './visual-assets';
import {fonts} from './theme-tokens';
import React,{useEffect,useState} from 'react';
import {Image,Pressable,Text,View,type StyleProp,type ViewStyle} from 'react-native';
import {Ionicons} from '@expo/vector-icons';
import {useTheme} from './theme';
import {dimensions} from './theme-tokens';
import {timeLabel} from './domain';
import type {DayState,Possibility} from './living';

export function Eyebrow({children,color}:{children:React.ReactNode;color?:string}){
 const {colors}=useTheme();return <Text style={{fontSize:11,fontWeight:'700',letterSpacing:1.8,lineHeight:17,color:color??colors.muted}}>{children}</Text>;
}
export function Editorial({children,small=false}:{children:React.ReactNode;small?:boolean}){
 const {colors}=useTheme();return <Text accessibilityRole="header" style={{fontFamily:fonts.serif,fontSize:small?25:34,lineHeight:small?32:41,color:colors.text}}>{children}</Text>;
}
export function TextAction({label,onPress,disabled=false,color,icon}:{label:string;onPress:()=>void;disabled?:boolean;color?:string;icon?:React.ComponentProps<typeof Ionicons>['name']}){
 const {colors}=useTheme();return <Pressable accessibilityRole="button" accessibilityState={{disabled}} disabled={disabled} onPress={onPress} style={({pressed})=>({minHeight:48,justifyContent:'center',paddingHorizontal:3,opacity:disabled?.45:pressed?.6:1})}><View style={{flexDirection:'row',alignItems:'center',gap:7}}><Text style={{color:color??colors.text,fontSize:14,fontWeight:'600',flexShrink:1}}>{label}</Text>{icon&&<Ionicons name={icon} size={17} color={color??colors.text}/>}</View></Pressable>;
}
export function SectionHeading({title,action,onPress}:{title:string;action?:string;onPress?:()=>void}){
 return <View style={{flexDirection:'row',alignItems:'center',justifyContent:'space-between',gap:12}}><View style={{flex:1}}><Editorial small>{title}</Editorial></View>{action&&onPress&&<TextAction label={action} onPress={onPress} icon="arrow-forward"/>}</View>;
}
export function CategoryPill({dimension,label}:{dimension:string;label?:string}){
 const {colors,dark}=useTheme(),pair=dimensions[dimension as keyof typeof dimensions]??dimensions.Neutral;
 return <View style={{alignSelf:'flex-start',paddingHorizontal:10,paddingVertical:5,borderRadius:20,backgroundColor:dark?pair[0]+'28':pair[1],flexDirection:'row',gap:6,alignItems:'center'}}><View style={{height:5,width:5,borderRadius:3,backgroundColor:pair[0]}}/><Text style={{color:colors.text,fontSize:11,fontWeight:'600'}}>{label??dimension}</Text></View>;
}

export function DayShape({state,size=84}:{state:DayState;size?:number}){
 return <LivingSky state={state} size={size} hour={state==='evening'?20:10}/>;
}

export function LivingPhoto({uri,label,height=210,style}:{uri?:string;label:string;height?:number;style?:StyleProp<ViewStyle>}){
 const {colors}=useTheme(),[failed,setFailed]=useState(false);useEffect(()=>setFailed(false),[uri]);
 return <View style={[{height,backgroundColor:colors.container,overflow:'hidden'},style]}>{uri&&!failed?<Image source={photoSource(uri)} resizeMode="cover" accessibilityLabel={label} onError={()=>setFailed(true)} style={{width:'100%',height:'100%'}}/>:<View accessibilityLabel={label+'; photograph unavailable'} style={{flex:1,alignItems:'center',justifyContent:'center'}}><DayShape state="weekend" size={Math.min(height-12,76)}/><Text style={{color:colors.muted,fontSize:12}}>A little room to explore</Text></View>}</View>;
}

export function PossibilityHero({possibility,onPlan,onAlternatives,onDismiss,busy}:{possibility:Possibility;onPlan:()=>void;onAlternatives:()=>void;onDismiss:()=>void;busy:boolean}){
 const {colors}=useTheme(),a=possibility.activity;
 return <View style={{borderRadius:26,backgroundColor:colors.surface,overflow:'hidden',borderCurve:'continuous'}}>
  <View><LivingPhoto uri={a.photo} label={'Illustrative photograph for '+a.title}/><View style={{position:'absolute',top:14,left:14,paddingHorizontal:12,paddingVertical:8,backgroundColor:'#191C22E8',borderRadius:18}}><Eyebrow color="#FFFFFF">AURA · A SMALL POSSIBILITY</Eyebrow></View></View>
  <View style={{padding:19,gap:12}}>
   <View style={{flexDirection:'row',alignItems:'center',justifyContent:'space-between',gap:8,flexWrap:'wrap'}}><CategoryPill dimension={a.dimension}/><Text style={{fontSize:12,color:colors.muted}}>{timeLabel(possibility.gap.start)} – {timeLabel(possibility.gap.end)} open</Text></View>
   <Editorial small>{a.title}</Editorial>
   <Text selectable style={{fontSize:14,lineHeight:22,color:colors.muted}}>{possibility.reason}</Text>
   <View style={{flexDirection:'row',gap:18,alignItems:'center',flexWrap:'wrap'}}><Text style={{color:colors.text,fontSize:13}}>{a.minutes} min experience</Text><Text style={{color:colors.text,fontSize:13}}>₹0 activity cost</Text></View>
   <Text style={{fontSize:11,lineHeight:16,color:colors.muted}}>Use materials you own. Travel costs are additional.</Text>
   <Pressable accessibilityRole="button" onPress={onPlan} style={({pressed})=>({minHeight:50,backgroundColor:colors.button,borderRadius:17,padding:14,opacity:pressed?.8:1,flexDirection:'row',justifyContent:'space-between',alignItems:'center'})}><Text style={{color:colors.buttonText,fontSize:15,fontWeight:'600'}}>Plan it</Text><Ionicons name="arrow-forward" size={20} color={colors.buttonText}/></Pressable>
   <View style={{flexDirection:'row',justifyContent:'space-between',gap:12}}><TextAction label="See alternatives" onPress={onAlternatives}/><TextAction label="Not today" disabled={busy} onPress={onDismiss} color={colors.muted}/></View>
  </View>
 </View>;
}
