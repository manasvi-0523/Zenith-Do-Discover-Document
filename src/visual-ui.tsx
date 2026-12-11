import React from 'react';
import {Pressable,Text,View,type StyleProp,type ViewStyle} from 'react-native';
import {Ionicons} from '@expo/vector-icons';
import {useTheme} from './theme';
import {visual as v,mix} from './theme-tokens';
export function Copy({children,kind='body',muted=false,color,style,lines}:{children:React.ReactNode;kind?:'body'|'caption'|'eyebrow'|'title'|'section'|'greeting'|'quote'|'display';muted?:boolean;color?:string;style?:import('react-native').TextStyle;lines?:number}){
 const {colors}=useTheme();
 const type={body:{fontSize:v.body,lineHeight:18},caption:{fontSize:v.caption,lineHeight:16},eyebrow:{fontSize:v.eyebrow,letterSpacing:1.1,fontWeight:'700' as const},title:{fontSize:v.title,fontWeight:'600' as const},section:{fontSize:v.heroTitle,fontFamily:'serif',fontWeight:'500' as const},greeting:{fontSize:v.greeting,lineHeight:v.greetingLine,fontFamily:'serif',letterSpacing:-1,fontWeight:'500' as const},display:{fontSize:38,lineHeight:44,fontFamily:'serif',letterSpacing:-1.4,fontWeight:'600' as const},quote:{fontSize:v.quote,lineHeight:23,fontFamily:'serif',fontStyle:'italic' as const}};
 return <Text numberOfLines={lines} ellipsizeMode="tail" accessibilityRole={['section','greeting','display'].includes(kind)?'header':undefined} style={[{color:color??(muted?colors.muted:colors.text)},type[kind],style]}>{children}</Text>;
}
export function TapIcon({name,label,onPress}:{name:React.ComponentProps<typeof Ionicons>['name'];label:string;onPress:()=>void}){
 const {colors}=useTheme();return <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={({pressed})=>({width:v.tap,height:v.tap,alignItems:'center',justifyContent:'center',borderRadius:16,backgroundColor:pressed?colors.container:undefined})}><Ionicons name={name} size={v.icon} color={colors.text}/></Pressable>;
}
export function TextAction({label,onPress,disabled=false}:{label:string;onPress:()=>void;disabled?:boolean}){
 const {colors}=useTheme();return <Pressable accessibilityRole="button" accessibilityState={{disabled}} disabled={disabled} hitSlop={8} onPress={onPress} style={({pressed})=>({minHeight:32,minWidth:32,justifyContent:'center',opacity:disabled?.45:pressed?.6:1})}><Copy color={colors.muted}>{label}</Copy></Pressable>;
}
export function Surface({children,style}:{children:React.ReactNode;style?:StyleProp<ViewStyle>}){
 const {colors,radius}=useTheme();return <View style={[{backgroundColor:colors.surface,borderColor:colors.outline,borderWidth:1,borderRadius:radius,borderCurve:'continuous',padding:v.cardPadding},style]}>{children}</View>;
}
export function Action({label,onPress,aura=false,secondary=false,disabled=false}:{label:string;onPress:()=>void;aura?:boolean;secondary?:boolean;disabled?:boolean}){
 const {colors,dark}=useTheme();return <Pressable accessibilityRole="button" accessibilityState={{disabled}} disabled={disabled} onPress={onPress} style={({pressed})=>({minHeight:v.tap,borderWidth:1,borderColor:secondary?colors.outline:aura?colors.aura:colors.button,borderRadius:12,padding:10,alignItems:'center',justifyContent:'center',flex:1,backgroundColor:secondary?colors.surface:aura?colors.aura:colors.button,opacity:disabled?.45:pressed?.75:1})}><Copy color={secondary?colors.text:aura?(dark?colors.background:colors.surface):colors.buttonText} style={{fontWeight:'600',textAlign:'center'}}>{label}</Copy></Pressable>;
}
export function FloatingButton({name,label,onPress,bottom=15}:{name:React.ComponentProps<typeof Ionicons>['name'];label:string;onPress:()=>void;bottom?:number}){
 const {colors,dark}=useTheme();return <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={({pressed})=>({position:'absolute',right:v.page,bottom,width:v.fab,height:v.fab,borderRadius:v.fab/2,borderWidth:1,borderColor:colors.outline,alignItems:'center',justifyContent:'center',backgroundColor:colors.button,opacity:pressed?.75:1,boxShadow:dark?'0 0 16px '+mix(colors.rest,colors.background,.5):'0 5px 18px #00000022'})}><Ionicons name={name} color={colors.buttonText} size={23}/></Pressable>;
}
