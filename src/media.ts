import * as FS from 'expo-file-system/legacy';
import type {ImagePickerAsset} from 'expo-image-picker';
import {accountDatabase} from './session-policy';
import {newId} from './ids';
import type {PhotoAsset} from './archive';
export function mediaDirectory(accountId:string){if(!FS.documentDirectory)throw new Error('Media storage is unavailable on this device.');return FS.documentDirectory+'zenith-media/'+accountDatabase(accountId).replace('.db','')+'/';}
export function isOwnedPhoto(directory:string,uri:string){const suffix=uri.startsWith(directory)?uri.slice(directory.length):'';return /^[a-zA-Z0-9_-]+\.[a-zA-Z0-9]{2,5}$/.test(suffix);}
export async function importPhotos(accountId:string,assets:ImagePickerAsset[]):Promise<PhotoAsset[]>{
 const directory=mediaDirectory(accountId),added:PhotoAsset[]=[];await FS.makeDirectoryAsync(directory,{intermediates:true});
 try{for(const asset of assets){
 const video=asset.type==='video',info=await FS.getInfoAsync(asset.uri);
 if(!info.exists||info.isDirectory)throw new Error('The selected media is no longer available. Choose it again.');
 if(info.size>(video?150:25)*1024*1024)throw new Error(video?'Choose a video smaller than 150 MB.':'Choose a photograph smaller than 25 MB.');
 const mime=asset.mimeType&&/^(image|video)\/[a-zA-Z0-9.+-]+$/.test(asset.mimeType)?asset.mimeType:video?'video/mp4':'image/jpeg';
 const extension=({'image/png':'png','image/webp':'webp','image/heic':'heic','image/heif':'heif','image/avif':'avif','image/gif':'gif','video/quicktime':'mov','video/mp4':'mp4'} as Record<string,string>)[mime]??(video?'mp4':'jpg');
 const id=newId(),uri=directory+id+'.'+extension;await FS.copyAsync({from:asset.uri,to:uri});added.push({id,uri,width:asset.width||1,height:asset.height||1,position:added.length,mime});
 }return added;}catch(e){for(const a of added)await FS.deleteAsync(a.uri,{idempotent:true}).catch(()=>{});throw e;}
}
export async function importRecording(accountId:string,source:string):Promise<PhotoAsset>{
 const directory=mediaDirectory(accountId),info=await FS.getInfoAsync(source);if(!info.exists||info.isDirectory||info.size>100*1024*1024)throw new Error('The recording is missing or exceeds 100 MB.');
 await FS.makeDirectoryAsync(directory,{intermediates:true});const id=newId(),uri=directory+id+'.m4a';await FS.copyAsync({from:source,to:uri});return {id,uri,width:1,height:1,position:0,mime:'audio/mp4'};
}
export async function removeOwnedPhotos(accountId:string,photos:PhotoAsset[]){
 const directory=mediaDirectory(accountId),results=await Promise.allSettled(photos.filter(p=>isOwnedPhoto(directory,p.uri)).map(p=>FS.deleteAsync(p.uri,{idempotent:true})));
 if(results.some(r=>r.status==='rejected'))throw new Error('The record was updated, but some unused media remains on this device.');
}
export async function validateStoredPhotos(accountId:string,photos:PhotoAsset[]){
 const directory=mediaDirectory(accountId);for(const p of photos){if(!isOwnedPhoto(directory,p.uri))throw new Error('This media is outside your account storage. Choose it again.');if(!(await FS.getInfoAsync(p.uri)).exists)throw new Error('An attachment is no longer on this device. Remove it or choose it again.');}
}

export async function clearAccountMedia(accountId:string){const directory=mediaDirectory(accountId);const info=await FS.getInfoAsync(directory);if(!info.exists)return;const names=await FS.readDirectoryAsync(directory);for(const name of names){const uri=directory+name;if(isOwnedPhoto(directory,uri))await FS.deleteAsync(uri,{idempotent:true});}}
