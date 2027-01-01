import {isAttachmentMime,type PhotoAsset} from './archive.ts';
export type CaptureDraft={body:string;title:string;date:string;location:string;category:string;tags:string;collectionIds:string[];journeyIds:string[];photos:PhotoAsset[];captureKey:string;legacyCollection?:string};
export function restoreCaptureDraft(value:unknown,base:CaptureDraft):CaptureDraft{
 if(!value||typeof value!=='object'||Array.isArray(value))throw new Error('Invalid capture draft.');
 const raw=value as Record<string,unknown>,result={...base};
 for(const key of ['body','title','date','location','category','tags','captureKey','legacyCollection'] as const){
  if(raw[key]!==undefined){if(typeof raw[key]!=='string'||raw[key].length>(key==='body'?10000:2000))throw new Error('Invalid capture draft.');result[key]=raw[key];}
 }
 for(const key of ['collectionIds','journeyIds'] as const)if(raw[key]!==undefined){if(!Array.isArray(raw[key])||raw[key].length>30||raw[key].some(id=>typeof id!=='string'||id.length>100))throw new Error('Invalid capture links.');result[key]=[...new Set(raw[key] as string[])];}
 if(raw.photos!==undefined){if(!Array.isArray(raw.photos)||raw.photos.length>8)throw new Error('Invalid capture photos.');
  result.photos=raw.photos.map((photo,index)=>{if(!photo||typeof photo!=='object'||typeof photo.id!=='string'||typeof photo.uri!=='string'||!photo.uri.startsWith('file://')||typeof photo.width!=='number'||!Number.isFinite(photo.width)||photo.width<=0||typeof photo.height!=='number'||!Number.isFinite(photo.height)||photo.height<=0||!isAttachmentMime(photo.mime))throw new Error('Invalid capture photo.');return {...photo,position:index} as PhotoAsset;});
 }
 if(typeof raw.collection==='string'&&!Array.isArray(raw.collectionIds))result.legacyCollection=raw.collection;
 return result;
}
