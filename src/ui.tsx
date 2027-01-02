import React,{createContext,useContext} from 'react';
import {Pressable,ScrollView,Text,TextInput,View,KeyboardAvoidingView,Platform,ActivityIndicator,FlatList,StyleSheet,type ListRenderItem,type TextInputProps,type StyleProp,type ViewStyle} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {Ionicons} from '@expo/vector-icons';
import {useRouter} from 'expo-router';
import {useTheme} from './theme';
import {dimensions,controls,typeScale} from './theme-tokens';
const TintedSurface=createContext(false);
export function Screen({children,footer}:{children:React.ReactNode;footer?:React.ReactNode}){
 const {colors}=useTheme();
 return <SafeAreaView style={{flex:1,backgroundColor:colors.background}} edges={['top','left','right','bottom']}>
  <KeyboardAvoidingView style={{flex:1}} behavior={Platform.OS==='ios'?'padding':undefined}>
   <ScrollView contentInsetAdjustmentBehavior="automatic" keyboardShouldPersistTaps="handled" contentContainerStyle={{padding:20,gap:16,paddingBottom:36}}>{children}</ScrollView>
   {footer&&<View style={{flexDirection:'row',paddingHorizontal:20,paddingVertical:8,borderTopWidth:1,borderTopColor:colors.outline,backgroundColor:colors.background}}>{footer}</View>}
  </KeyboardAvoidingView>
 </SafeAreaView>;
}
export function Title({children,small=false}:{children:React.ReactNode;small?:boolean}){const {colors}=useTheme();return <Text accessibilityRole="header" style={{...(small?typeScale.subheading:typeScale.heading),fontWeight:'500',fontFamily:'serif',color:colors.text,marginTop:4}}>{children}</Text>;}
export function Body({children,muted=false}:{children:React.ReactNode;muted?:boolean}){const {colors}=useTheme();const tinted=useContext(TintedSurface);return <Text selectable style={{color:muted&&!tinted?colors.muted:colors.text,...typeScale.body}}>{children}</Text>;}
export function Card({children,style}:{children:React.ReactNode;style?:StyleProp<ViewStyle>}){const {colors,radius}=useTheme();const background=StyleSheet.flatten(style)?.backgroundColor;const tinted=Boolean(background&&![colors.surface,colors.background,colors.container].includes(background as string));return <TintedSurface.Provider value={tinted}><View style={[{backgroundColor:colors.surface,borderColor:colors.outline,borderWidth:1,borderRadius:radius,borderCurve:'continuous',padding:16,gap:12},style]}>{children}</View></TintedSurface.Provider>;}
export function Button({label,onPress,disabled=false,secondary=false}:{label:string;onPress:()=>void;disabled?:boolean;secondary?:boolean}){const {colors}=useTheme();return <Pressable accessibilityRole="button" accessibilityState={{disabled}} disabled={disabled} onPress={onPress} style={({pressed})=>({minHeight:controls.height,padding:controls.padding,justifyContent:'center',alignItems:'center',borderRadius:controls.radius,backgroundColor:secondary?colors.surface:colors.button,borderWidth:secondary?1:0,borderColor:colors.muted,opacity:disabled?.45:pressed?.85:1})}><Text style={{color:secondary?colors.text:colors.buttonText,fontWeight:'600',...typeScale.control,textAlign:'center'}}>{label}</Text></Pressable>;}
export function IconButton({name,label,onPress}:{name:React.ComponentProps<typeof Ionicons>['name'];label:string;onPress:()=>void}){const {colors}=useTheme();return <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={{minHeight:48,minWidth:48,alignItems:'center',justifyContent:'center'}}><Ionicons name={name} size={24} color={colors.text}/></Pressable>;}
export function Field(props:TextInputProps){const {colors}=useTheme();return <TextInput {...props} placeholderTextColor={colors.muted} style={[{color:colors.text,backgroundColor:colors.surface,borderColor:colors.muted,borderWidth:1,borderRadius:controls.radius,padding:14,minHeight:controls.height,fontSize:typeScale.body.fontSize},props.style]}/>;}
export function Row({children}:{children:React.ReactNode}){return <View style={{flexDirection:'row',flexWrap:'wrap',alignItems:'center',gap:8}}>{children}</View>;}
export function Chip({label,selected=false,onPress}:{label:string;selected?:boolean;onPress:()=>void}){const {colors}=useTheme();return <Pressable accessibilityRole="button" accessibilityState={{selected}} onPress={onPress} style={{minHeight:48,paddingHorizontal:16,paddingVertical:12,borderRadius:24,borderWidth:1,borderColor:colors.outline,backgroundColor:selected?colors.auraContainer:colors.surface}}><Text style={{color:selected?colors.auraOnContainer:colors.text,fontSize:14}}>{label}</Text></Pressable>;}
export function Header({title}:{title:string}){const router=useRouter();return <Row><IconButton name="arrow-back" label="Go back" onPress={()=>router.back()}/><View style={{flex:1}}><Title small>{title}</Title></View></Row>;}
export function Loading(){const {colors}=useTheme();return <View accessibilityLabel="Loading local records" style={{padding:24}}><ActivityIndicator color={colors.text}/><Body muted>Opening your space…</Body></View>;}
export function ErrorCard({message,retry}:{message:string;retry?:()=>void}){const {colors}=useTheme();return <View accessibilityLiveRegion="polite" style={{borderColor:colors.error,borderWidth:1,borderRadius:16,padding:16,gap:8}}><Body>{message}</Body>{retry&&<Button secondary label="Retry" onPress={retry}/>}</View>;}
export function categoryStyle(dimension:string,dark:boolean){const pair=dimensions[dimension as keyof typeof dimensions]??dimensions.Neutral;return {borderLeftWidth:4,borderLeftColor:pair[0],backgroundColor:dark?pair[0]+'26':pair[1]} as const;}

export function ListScreen<T>({data,renderItem,keyExtractor,header,empty}:{data:T[];renderItem:ListRenderItem<T>;keyExtractor:(item:T)=>string;header:React.ReactElement;empty?:React.ReactElement}){
 const {colors}=useTheme();return <SafeAreaView style={{flex:1,backgroundColor:colors.background}} edges={['top','left','right','bottom']}><FlatList data={data} renderItem={renderItem} keyExtractor={keyExtractor} ListHeaderComponent={<View style={{gap:16,paddingBottom:16}}>{header}</View>} ListEmptyComponent={empty} contentInsetAdjustmentBehavior="automatic" keyboardShouldPersistTaps="handled" contentContainerStyle={{padding:20,paddingBottom:40}} ItemSeparatorComponent={()=> <View style={{height:16}}/>} initialNumToRender={8} maxToRenderPerBatch={8} windowSize={7}/></SafeAreaView>;
}
