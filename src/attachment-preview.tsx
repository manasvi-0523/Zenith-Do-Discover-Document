import React,{useState} from 'react';
import {Image,View} from 'react-native';
import {useEvent} from 'expo';
import {Ionicons} from '@expo/vector-icons';
import {useAudioPlayer,useAudioPlayerStatus} from 'expo-audio';
import {useVideoPlayer,VideoView} from 'expo-video';
import {attachmentKind,type PhotoAsset} from './archive';
import {Copy,TapIcon} from './visual-ui';
import {useTheme} from './theme';

function Video({uri,height}:{uri:string;height:number}){
 const player=useVideoPlayer(uri);
 const {status}=useEvent(player,'statusChange',{status:player.status});
 if(status==='error')return <Copy muted>This video cannot be played on this device.</Copy>;
 return <VideoView player={player} nativeControls contentFit="contain" style={{width:'100%',height}}/>;
}
function Voice({uri}:{uri:string}){
 const player=useAudioPlayer(uri),status=useAudioPlayerStatus(player),[error,setError]=useState(false);
 return <View style={{flexDirection:'row',alignItems:'center',gap:9,padding:8}}>
  <TapIcon name={status.playing?'pause':'play'} label={status.playing?'Pause voice note':'Play voice note'} onPress={()=>{void (async()=>{try{if(status.playing)player.pause();else{if(status.didJustFinish||status.currentTime>=status.duration&&status.duration>0)await player.seekTo(0);player.play();}}catch{setError(true);}})();}}/>
  <Copy muted>{error?'Voice note unavailable':'Voice note'}</Copy>
 </View>;
}
export function AttachmentPreview({asset,height=180,interactive=true}:{asset:PhotoAsset;height?:number;interactive?:boolean}){
 const {colors}=useTheme(),kind=attachmentKind(asset.mime),[failed,setFailed]=useState(false);
 if(kind==='Photo'&&!failed)return <Image source={{uri:asset.uri}} accessibilityLabel="Memory photograph" onError={()=>setFailed(true)} style={{width:'100%',height,borderRadius:12,backgroundColor:colors.container}}/>;
 if(kind==='Video'&&interactive)return <Video uri={asset.uri} height={height}/>;
 if(kind==='Voice note'&&interactive)return <Voice uri={asset.uri}/>;
 return <View style={{height,backgroundColor:colors.container,alignItems:'center',justifyContent:'center',gap:6}}><Ionicons name={kind==='Video'?'videocam-outline':kind==='Voice note'?'mic-outline':'image-outline'} size={25} color={colors.text}/><Copy muted>{failed?'Photo unavailable':kind}</Copy></View>;
}
