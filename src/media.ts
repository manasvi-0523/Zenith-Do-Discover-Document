import * as FS from 'expo-file-system/legacy';
import type {ImagePickerAsset} from 'expo-image-picker';
import {accountDatabase} from './session-policy';
import {newId} from './ids';
import type {PhotoAsset} from './archive';
export function mediaDirectory(accountId:string){if(!FS.documentDirectory)throw new Error('Photo storage is unavailable on this device.');return FS.documentDirectory+'zenith-media/'+accountDatabase(accountId).replace('.db','')+'/';}
export function isOwnedPhoto(directory:string,uri:string){const suffix=uri.startsWith(directory)?uri.slice(directory.length):'';return /^[a-zA-Z0-9_-]+\.[a-zA-Z0-9]{2,5}$/.test(suffix);}
export async function importPhotos(accountId:string,assets:ImagePickerAsset[]):Promise<PhotoAsset[]>{
 const directory=mediaDirectory(accountId),added:PhotoAsset[]=[];
 await FS.makeDirectoryAsync(directory,{intermediates:true});
 try{for(const asset of assets){
  if(asset.type&&asset.type!=='image')throw new Error('Choose photographs for this capture. Video support is still in development.');
  const info=await FS.getInfoAsync(asset.uri);
  if(!info.exists||info.isDirectory)throw new Error('The selected photo is no longer available. Choose it again.');
  if(info.size>25*1024*1024)throw new Error('Choose photos smaller than 25 MB each.');
  const mime=asset.mimeType&&/^image\/[a-zA-Z0-9.+-]+$/.test(asset.mimeType)?asset.mimeType:'image/jpeg';
  const extension=({ 'image/png':'png','image/webp':'webp','image/heic':'heic','image/heif':'heif','image/avif':'avif','image/gif':'gif'} as Record<string,string>)[mime]??'jpg';
  const id=newId(),uri=directory+id+'.'+extension;
  await FS.copyAsync({from:asset.uri,to:uri});
  added.push({id,uri,width:asset.width,height:asset.height,position:added.length,mime});
 }return added;}catch(error){for(const p of added)await FS.deleteAsync(p.uri,{idempotent:true}).catch(()=>{});throw error;}
}
/** Deletes only exact files inside this account's media directory, never arbitrary paths. */
export async function removeOwnedPhotos(accountId:string,photos:PhotoAsset[]){
 const directory=mediaDirectory(accountId);
 const outcomes=await Promise.allSettled(photos.filter(p=>isOwnedPhoto(directory,p.uri)).map(p=>FS.deleteAsync(p.uri,{idempotent:true})));
 if(outcomes.some(r=>r.status==='rejected'))throw new Error('The record was updated, but some unused photos remain on this device.');
}
export async function validateStoredPhotos(accountId:string,photos:PhotoAsset[]){
 const directory=mediaDirectory(accountId);
 for(const photo of photos){if(!isOwnedPhoto(directory,photo.uri))throw new Error('This photo is outside your account storage. Select it again.');if(!(await FS.getInfoAsync(photo.uri)).exists)throw new Error('A selected photo is missing. Remove it or choose it again.');}
}

export async function clearAccountMedia(accountId:string){await FS.deleteAsync(mediaDirectory(accountId),{idempotent:true});}
