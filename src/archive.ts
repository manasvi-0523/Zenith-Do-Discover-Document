export type Memory={id:number;body:string;title:string;occurred_on:string;created_at:string;kind:string;favourite:number;session_id:string|null;legacy_session_id:string|null;collection:string;category:string;location:string;tags:string};
export type PhotoAsset={id:string;memory_id?:number;uri:string;width:number;height:number;position:number;mime:string};
// Legacy photo IDs, table, storage paths and export keys also hold account-owned media.
export const isAttachmentMime=(value:unknown):value is string=>typeof value==='string'&&/^(image|video|audio)\/[a-zA-Z0-9.+-]+$/.test(value);
export const attachmentKind=(mime:string)=>mime.startsWith('audio/')?'Voice note':mime.startsWith('video/')?'Video':'Photo';
export type Collection={id:string;name:string;created_at:string;cover_memory_id:number|null};
export type CollectionLink={collection_id:string;memory_id:number};
export const memoryKinds=['memory','writing','experience','achievement','idea','quote','letter','dream','funny incident','nostalgia','journey update','life event','goal reflection','reflection'] as const;
export const categories=['Creative','Physical','Adventure','Intellectual','Social','Professional','Contribution','Personal','Neutral'] as const;
export type ArchiveFilter={query?:string;date?:string;favourites?:boolean;collectionId?:string};
export function memoryHeading(m:Pick<Memory,'title'|'body'|'kind'>){return m.title||m.body.split('\n').find(x=>x.trim())?.slice(0,100)||'A moment worth keeping';}
export function filterArchive(memories:Memory[],filter:ArchiveFilter,links:CollectionLink[],collections:Collection[],sessions:{id:string;title:string}[],journeyContext?:{journeys:{id:string;title:string}[];links:{journey_id:string;memory_id:number}[]}){
 const q=(filter.query??'').trim().toLocaleLowerCase();
 return memories.filter(m=>(!filter.date||m.occurred_on===filter.date)&&(!filter.favourites||Boolean(m.favourite))&&(!filter.collectionId||links.some(l=>l.memory_id===m.id&&l.collection_id===filter.collectionId))&&(!q||[...(journeyContext?.links.filter(l=>l.memory_id===m.id).map(l=>journeyContext.journeys.find(j=>j.id===l.journey_id)?.title??'')??[]),m.title,m.body,m.kind,m.category,m.location,m.occurred_on,m.tags,sessions.find(s=>s.id===m.session_id)?.title??'',...links.filter(l=>l.memory_id===m.id).map(l=>collections.find(c=>c.id===l.collection_id)?.name??'')].join(' ').toLocaleLowerCase().includes(q)));
}
export type GalleryRow={key:string;month:string;items:Memory[]};
/** Consecutive pairs preserve chronological and screen-reader order; no random reflow. */
export function galleryRows(memories:Memory[],photos:PhotoAsset[],list=false):GalleryRow[]{
 const byMemory=new Map<number,{count:number;first:PhotoAsset}>();
 for(const photo of photos){if(photo.memory_id===undefined)continue;const entry=byMemory.get(photo.memory_id);if(entry){entry.count++;if(photo.position<entry.first.position)entry.first=photo;}else byMemory.set(photo.memory_id,{count:1,first:photo});}
 const rows:GalleryRow[]=[];let pending:Memory|null=null;
 const flush=()=>{if(pending){rows.push({key:String(pending.id),month:pending.occurred_on.slice(0,7),items:[pending]});pending=null;}};
 for(const m of memories){const p=byMemory.get(m.id),month=m.occurred_on.slice(0,7);
  const wide=list||(p?.count??0)>1||(p&&p.first.width/p.first.height>1.35)||m.body.length>240||m.kind==='letter';
  if(wide){flush();rows.push({key:String(m.id),month,items:[m]});}
  else if(pending&&pending.occurred_on.slice(0,7)===month){rows.push({key:pending.id+'-'+m.id,month,items:[pending,m]});pending=null;}
  else{flush();pending=m;}
 }flush();return rows;
}
export function captureDraftKey(id:number|undefined,kind:string,sessionId?:string|null,journeyId?:string){return id?'edit-'+id:sessionId?'new-'+kind+'-session-'+sessionId :journeyId?'new-'+kind+'-journey-'+journeyId:'new-'+kind;}

export function calendarDates(month:string):Array<string|null>{
 if(!/^\d{4}-\d{2}$/.test(month))return [];
 const [year,number]=month.split('-').map(Number);if(!year||!number||number>12)return [];
 const first=new Date(Date.UTC(year,number-1,1)),length=new Date(Date.UTC(year,number,0)).getUTCDate();
 return [...Array.from({length:first.getUTCDay()},()=>null),...Array.from({length},(_,i)=>month+'-'+String(i+1).padStart(2,'0'))];
}
export function shiftMonth(month:string,offset:number){const [year,number]=month.split('-').map(Number);const next=new Date(Date.UTC(year!,number!-1+offset,1));return next.getUTCFullYear()+'-'+String(next.getUTCMonth()+1).padStart(2,'0');}
