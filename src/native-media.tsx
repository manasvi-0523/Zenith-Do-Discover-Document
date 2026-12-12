import React from 'react';
import {View} from 'react-native';
import type {PhotoAsset} from './archive';
import {AttachmentPreview} from './attachment-preview';
import {VoiceCapture as NativeVoiceCapture} from './voice-capture';
export function MediaPreview({asset,label}:{asset:PhotoAsset;label:string}){return <View accessibilityLabel={label}><AttachmentPreview asset={asset} height={245}/></View>;}
export function VoiceCapture({onRecorded,onError,onRecordingChange,onClose}:{onRecorded:(uri:string)=>Promise<void>;onError:(s:string)=>void;onRecordingChange:(b:boolean)=>void;onClose?:()=>void}){return <NativeVoiceCapture onSave={async uri=>{try{await onRecorded(uri);}catch(e){onError(e instanceof Error?e.message:'The recording could not be attached.');throw e;}}} onBusy={onRecordingChange} onClose={()=>{onRecordingChange(false);onClose?.();}}/>;}
