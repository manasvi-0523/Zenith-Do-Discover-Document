import React,{useState} from 'react';
import {Image,Pressable,Text,View,StyleSheet} from 'react-native';
import {Ionicons} from '@expo/vector-icons';
import {useTheme} from './theme';
import {dimensions,archiveGeometry as g,mix} from './theme-tokens';
import {AttachmentPreview} from './attachment-preview';
import {memoryHeading,type Memory,type PhotoAsset} from './archive';
export function ArchivePhoto({photo,label,wide=false}:{photo:PhotoAsset;label:string;wide?:boolean}){
 const {colors}=useTheme(),[failed,setFailed]=useState(false);
 if(!photo.mime.startsWith('image/'))return <AttachmentPreview asset={photo} interactive={false} height={wide?135:182}/>;
 return failed?<View style={{aspectRatio:wide?g.wideRatio:g.photoRatio,backgroundColor:colors.container,justifyContent:'center',padding:16}}><Text style={{color:colors.muted}}>This photo is unavailable on this device.</Text></View>:<Image accessibilityLabel={label} source={{uri:photo.uri}} resizeMode="cover" onError={()=>setFailed(true)} style={{width:'100%',aspectRatio:wide?g.wideRatio:g.photoRatio,backgroundColor:colors.container}}/>;
}
export function MemoryTile({memory:m,photos,wide,list,onPress}:{memory:Memory;photos:PhotoAsset[];wide:boolean;list:boolean;onPress:()=>void}){
 const {colors,dark}=useTheme(),accent=(dimensions[m.category as keyof typeof dimensions]??dimensions.Neutral)[0],heading=memoryHeading(m),letter=m.kind==='letter',quote=m.kind==='quote';
 return <Pressable accessibilityRole="button" accessibilityLabel={m.occurred_on+'. '+heading+(m.favourite?'. Favourite':'')+'. Open memory'} onPress={onPress} style={({pressed})=>({flex:1,opacity:pressed?.75:1,backgroundColor:photos.length?colors.surface:mix(accent,colors.surface,dark?.1:.06),borderRadius:g.tileRadius,overflow:'hidden',borderWidth:StyleSheet.hairlineWidth,borderColor:colors.outline})}>
 {photos[0]&&!list&&<View><ArchivePhoto photo={photos[0]} label={m.title||'Your photograph'} wide={wide}/>{photos.length>1&&<View style={{position:'absolute',right:10,top:10,backgroundColor:colors.surface,borderRadius:20,paddingHorizontal:9,paddingVertical:5}}><Text style={{fontSize:12,color:colors.text}}>{photos.length} attachments</Text></View>}</View>}
 {(!photos[0]||list)&&<View style={{padding:wide?16:13,gap:9}}>
 <View style={{flexDirection:'row',justifyContent:'space-between',gap:8}}><Text style={{fontSize:g.captionSize,color:colors.muted}}>{m.occurred_on}</Text>{Boolean(m.favourite)&&<Ionicons name="heart" size={16} color={colors.text}/>}</View>
 {quote&&<Ionicons name="chatbox-ellipses-outline" size={22} color={colors.text}/>}
 <Text numberOfLines={list?2:photos.length?2:6} style={{fontFamily:'serif',fontSize:wide?23:g.textSize,lineHeight:wide?29:25,color:colors.text,fontStyle:quote?'italic':'normal'}}>{letter?'Dear future me,':heading}</Text>
 {(Boolean(m.title)||letter)&&Boolean(m.body)&&<Text numberOfLines={3} style={{color:colors.muted,fontSize:14,lineHeight:21}}>{m.body}</Text>}
 <View style={{flexDirection:'row',alignItems:'center',gap:6}}><View style={{width:6,height:6,borderRadius:3,backgroundColor:accent}}/><Text numberOfLines={1} style={{color:colors.muted,fontSize:12,flex:1}}>{m.location||m.category}{m.session_id?' · experience':''}</Text></View>
 </View>}{photos[0]&&!list&&<View style={{position:'absolute',top:8,left:8,backgroundColor:colors.surface,borderRadius:18,padding:6}}><Ionicons name={m.favourite?'heart':'heart-outline'} size={16} color={m.favourite?colors.auraText:colors.text}/></View>}</Pressable>;
}
