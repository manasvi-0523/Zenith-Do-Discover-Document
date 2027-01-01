import * as FS from 'expo-file-system/legacy';
import type {ImagePickerAsset} from 'expo-image-picker';
import {accountDatabase} from './session-policy';
import {newId} from './ids';
import {isAttachmentMime,type PhotoAsset} from './archive';

export function mediaDirectory(accountId:string){
 if(!FS.documentDirectory)throw new Error('Media storage is unavailable on this device.');
 return FS.documentDirectory+'zenith-media/'+accountDatabase(accountId).replace('.db','')+'/';
}
export function isOwnedPhoto(directory:string,uri:string){
 const suffix=uri.startsWith(directory)?uri.slice(directory.length):'';
 return /^[a-zA-Z0-9_-]+\.[a-zA-Z0-9]{2,5}$/.test(suffix);
}
const extensions:Record<string,string>={
 'image/png':'png','image/webp':'webp','image/heic':'heic','image/heif':'heif','image/avif':'avif','image/gif':'gif',
 'video/quicktime':'mov','video/webm':'webm','video/3gpp':'3gp','audio/mp4':'m4a',
};
async function importFile(directory:string,asset:{uri:string;width:number;height:number;mimeType?:string|null;type?:string|null},position:number){
 const media=asset.type==='video'?'video':asset.type==='audio'?'audio':'image';
 const info=await FS.getInfoAsync(asset.uri);
 if(!info.exists||info.isDirectory||!info.size)throw new Error('The selected media is unavailable. Choose it again.');
 const limit=media==='video'?60:media==='audio'?12:25;
 if(info.size>limit*1024*1024)throw new Error('Choose a '+media+' smaller than '+limit+' MB.');
 const mime=asset.mimeType?.startsWith(media+'/')&&isAttachmentMime(asset.mimeType)?asset.mimeType:media==='video'?'video/mp4':media==='audio'?'audio/mp4':'image/jpeg';
 const extension=extensions[mime]??(media==='video'?'mp4':media==='audio'?'m4a':'jpg');
 const id=newId(),uri=directory+id+'.'+extension;
 try{await FS.copyAsync({from:asset.uri,to:uri});}catch(error){await FS.deleteAsync(uri,{idempotent:true}).catch(()=>{});throw error;}
 return {id,uri,width:Math.max(1,asset.width),height:Math.max(1,asset.height),position,mime};
}
export async function importPhotos(accountId:string,assets:ImagePickerAsset[]):Promise<PhotoAsset[]>{
 const directory=mediaDirectory(accountId),added:PhotoAsset[]=[];
 await FS.makeDirectoryAsync(directory,{intermediates:true});
 try{
  for(const asset of assets){
   if(asset.type&&asset.type!=='image'&&asset.type!=='video')throw new Error('Choose photos or videos.');
   added.push(await importFile(directory,asset,added.length));
  }
  return added;
 }catch(error){await removeOwnedPhotos(accountId,added).catch(()=>{});throw error;}
}
export async function importVoiceNote(accountId:string,uri:string){
 const directory=mediaDirectory(accountId);
 await FS.makeDirectoryAsync(directory,{intermediates:true});
 try{return await importFile(directory,{uri,width:1,height:1,type:'audio',mimeType:'audio/mp4'},0);}
 finally{await FS.deleteAsync(uri,{idempotent:true}).catch(()=>{});}
}
export async function removeOwnedPhotos(accountId:string,photos:PhotoAsset[]){
 const directory=mediaDirectory(accountId);
 const outcomes=await Promise.allSettled(photos.filter(p=>isOwnedPhoto(directory,p.uri)).map(p=>FS.deleteAsync(p.uri,{idempotent:true})));
 if(outcomes.some(r=>r.status==='rejected'))throw new Error('The record was updated. Some unused media remains on this device.');
}
export async function validateStoredPhotos(accountId:string,photos:PhotoAsset[]){
 const directory=mediaDirectory(accountId);
 for(const photo of photos){
  if(!isOwnedPhoto(directory,photo.uri))throw new Error('This attachment is outside your account storage.');
  if(!(await FS.getInfoAsync(photo.uri)).exists)throw new Error('An attachment is missing. Remove it or choose it again.');
 }
}
export async function clearAccountMedia(accountId:string){await FS.deleteAsync(mediaDirectory(accountId),{idempotent:true});}
