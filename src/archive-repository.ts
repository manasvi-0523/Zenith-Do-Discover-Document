import type {SQLiteDatabase} from 'expo-sqlite';
import {replaceJourneyLinks} from './journey-repository.ts';
import {validDate} from './domain.ts';
import {categories,type Memory,type PhotoAsset,type Collection,type CollectionLink} from './archive.ts';
type SQL=Pick<SQLiteDatabase,'execAsync'|'getAllAsync'|'getFirstAsync'|'runAsync'>;
export async function migrateArchive(tx:SQL){
 const version=await tx.getFirstAsync<{user_version:number}>('PRAGMA user_version');
 const memoryColumns=await tx.getAllAsync<{name:string}>('PRAGMA table_info(memories)');
 const needsArchive=!memoryColumns.some(c=>c.name==='title');
 if(needsArchive){
  await tx.execAsync(`CREATE TABLE memories_next(
   id INTEGER PRIMARY KEY AUTOINCREMENT,body TEXT NOT NULL DEFAULT '',title TEXT NOT NULL DEFAULT '',
   occurred_on TEXT NOT NULL,created_at TEXT NOT NULL,kind TEXT NOT NULL DEFAULT 'memory',
   favourite INTEGER NOT NULL DEFAULT 0 CHECK(favourite IN(0,1)),
   session_id TEXT REFERENCES sessions(id) ON DELETE SET NULL,legacy_session_id TEXT,
   collection TEXT NOT NULL DEFAULT '',capture_key TEXT,category TEXT NOT NULL DEFAULT 'Neutral',
   location TEXT NOT NULL DEFAULT '',tags TEXT NOT NULL DEFAULT '[]');
   INSERT INTO memories_next(id,body,occurred_on,created_at,kind,favourite,session_id,legacy_session_id,collection,capture_key)
    SELECT id,body,occurred_on,created_at,kind,CASE WHEN favourite<>0 THEN 1 ELSE 0 END,
     CASE WHEN session_id IN(SELECT id FROM sessions) THEN session_id ELSE NULL END,
     CASE WHEN session_id IS NOT NULL AND session_id NOT IN(SELECT id FROM sessions) THEN session_id ELSE NULL END,
     collection,capture_key FROM memories;
   DROP TABLE memories;
   ALTER TABLE memories_next RENAME TO memories;`);
 }
 await tx.execAsync(`
  CREATE UNIQUE INDEX IF NOT EXISTS memory_capture_key ON memories(capture_key) WHERE capture_key IS NOT NULL;
  CREATE INDEX IF NOT EXISTS memory_date ON memories(occurred_on DESC,id DESC);
  CREATE TABLE IF NOT EXISTS collections(id TEXT PRIMARY KEY,name TEXT NOT NULL COLLATE NOCASE UNIQUE CHECK(length(trim(name)) BETWEEN 1 AND 80),created_at TEXT NOT NULL,cover_memory_id INTEGER REFERENCES memories(id) ON DELETE SET NULL);
  CREATE TABLE IF NOT EXISTS collection_memories(collection_id TEXT NOT NULL REFERENCES collections(id) ON DELETE CASCADE,memory_id INTEGER NOT NULL REFERENCES memories(id) ON DELETE CASCADE,PRIMARY KEY(collection_id,memory_id));
  CREATE INDEX IF NOT EXISTS collection_memory_lookup ON collection_memories(memory_id,collection_id);
  CREATE TABLE IF NOT EXISTS memory_photos(id TEXT PRIMARY KEY,memory_id INTEGER NOT NULL REFERENCES memories(id) ON DELETE CASCADE,uri TEXT NOT NULL,width INTEGER NOT NULL CHECK(width>0),height INTEGER NOT NULL CHECK(height>0),position INTEGER NOT NULL CHECK(position>=0),mime TEXT NOT NULL,UNIQUE(memory_id,position));
  CREATE INDEX IF NOT EXISTS photo_memory ON memory_photos(memory_id,position);
  CREATE UNIQUE INDEX IF NOT EXISTS photo_uri ON memory_photos(uri);`);
 if(needsArchive)await tx.execAsync(`
  INSERT OR IGNORE INTO collections(id,name,created_at) SELECT 'legacy-'||MIN(id),trim(collection),MIN(created_at) FROM memories WHERE length(trim(collection))>0 GROUP BY trim(collection) COLLATE NOCASE;
  INSERT OR IGNORE INTO collection_memories(collection_id,memory_id) SELECT c.id,m.id FROM memories m JOIN collections c ON c.name=trim(m.collection) COLLATE NOCASE WHERE length(trim(m.collection))>0;`);
 if(needsArchive)await tx.execAsync('PRAGMA user_version = 3;');
}
export const listCollections=(db:SQLiteDatabase)=>db.getAllAsync<Collection>('SELECT * FROM collections ORDER BY name COLLATE NOCASE,id');
export const listCollectionLinks=(db:SQLiteDatabase)=>db.getAllAsync<CollectionLink>('SELECT * FROM collection_memories ORDER BY collection_id,memory_id');
export const listPhotos=(db:SQLiteDatabase)=>db.getAllAsync<PhotoAsset>('SELECT * FROM memory_photos ORDER BY memory_id,position');
function validId(id:string){return typeof id==='string'&&/^[a-zA-Z0-9_-]{1,100}$/.test(id);}
export async function putCollection(db:SQLiteDatabase,c:{id:string;name:string}){
 const name=c.name.trim();if(!validId(c.id)||!name||name.length>80)throw new Error('Choose a collection name of 1–80 characters.');
 await db.withExclusiveTransactionAsync(async tx=>{
  const duplicate=await tx.getFirstAsync<{id:string}>('SELECT id FROM collections WHERE name=? COLLATE NOCASE',name);
  if(duplicate&&duplicate.id!==c.id)throw new Error('A collection with that name already exists.');
  const old=await tx.getFirstAsync<{name:string}>('SELECT name FROM collections WHERE id=?',c.id);
  await tx.runAsync('INSERT INTO collections(id,name,created_at) VALUES(?,?,?) ON CONFLICT(id) DO UPDATE SET name=excluded.name',c.id,name,new Date().toISOString());
  if(old)await tx.runAsync('UPDATE memories SET collection=? WHERE collection=? COLLATE NOCASE',name,old.name);
 });
}
export async function deleteCollection(db:SQLiteDatabase,id:string){
 await db.withExclusiveTransactionAsync(async tx=>{
  const old=await tx.getFirstAsync<{name:string}>('SELECT name FROM collections WHERE id=?',id);
  await tx.runAsync('DELETE FROM collections WHERE id=?',id);
  if(old)await tx.runAsync("UPDATE memories SET collection=COALESCE((SELECT c.name FROM collections c JOIN collection_memories l ON c.id=l.collection_id WHERE l.memory_id=memories.id ORDER BY c.name LIMIT 1),'') WHERE collection=? COLLATE NOCASE",old.name);
 });
}
export async function setCollectionCover(db:SQLiteDatabase,collectionId:string,memoryId:number|null){
 if(memoryId!==null&&!await db.getFirstAsync('SELECT 1 FROM collection_memories WHERE collection_id=? AND memory_id=?',collectionId,memoryId))throw new Error('Choose a memory that belongs to this collection.');
 await db.runAsync('UPDATE collections SET cover_memory_id=? WHERE id=?',memoryId,collectionId);
}
async function replaceLinks(tx:SQL,memoryId:number,ids:string[]){
 if(ids.length>30||new Set(ids).size!==ids.length)throw new Error('Choose up to 30 different collections.');
 for(const id of ids)if(!await tx.getFirstAsync('SELECT id FROM collections WHERE id=?',id))throw new Error('A selected collection is no longer available.');
 await tx.runAsync('DELETE FROM collection_memories WHERE memory_id=?',memoryId);
 for(const id of ids)await tx.runAsync('INSERT INTO collection_memories VALUES(?,?)',id,memoryId);
 await tx.runAsync('UPDATE collections SET cover_memory_id=NULL WHERE cover_memory_id=? AND id NOT IN(SELECT collection_id FROM collection_memories WHERE memory_id=?)',memoryId,memoryId);
 const first=ids[0]?await tx.getFirstAsync<{name:string}>('SELECT name FROM collections WHERE id=?',ids[0]):null;
 await tx.runAsync('UPDATE memories SET collection=? WHERE id=?',first?.name??'',memoryId);
}
export async function setMemoryCollections(db:SQLiteDatabase,id:number,collectionIds:string[]){
 await db.withExclusiveTransactionAsync(async tx=>{
  if(!await tx.getFirstAsync('SELECT id FROM memories WHERE id=?',id))throw new Error('This memory is no longer available.');
  await replaceLinks(tx,id,collectionIds);
 });
}
export type MemoryInput={id?:number;body:string;date:string;kind:string;title?:string;location?:string;category?:string;tags?:string[];sessionId?:string|null;collection?:string;collectionIds?:string[];journeyIds?:string[];photos?:PhotoAsset[];captureKey?:string;draftKey?:string};
export async function saveMemory(db:SQLiteDatabase,m:MemoryInput):Promise<number>{
 if(m.id!==undefined&&(!Number.isSafeInteger(m.id)||m.id<=0))throw new Error('Invalid memory identifier.');
 if(typeof m.body!=='string'||m.body.length>10000)throw new Error('Writing must be at most 10,000 characters.');
 if(!validDate(m.date))throw new Error('Choose a real date (YYYY-MM-DD).');
 if((m.title??'').length>160||(m.location??'').length>160)throw new Error('Title and location must be at most 160 characters.');
 if(!m.kind.trim()||m.kind.length>40)throw new Error('Choose a valid memory type.');
 if(m.category!==undefined&&!categories.includes(m.category as typeof categories[number]))throw new Error('Choose a valid category.');
 if(m.tags&&(m.tags.length>12||m.tags.some(t=>typeof t!=='string'||!t.trim()||t.length>40)))throw new Error('Use up to 12 tags, each 1–40 characters.');
 if(m.captureKey!==undefined&&!validId(m.captureKey))throw new Error('This capture identity is invalid. Reopen the composer.');
 if(m.photos){if(m.photos.length>8||new Set(m.photos.map(p=>p.id)).size!==m.photos.length)throw new Error('Attach up to eight different media files.');
  for(const p of m.photos)if(!validId(p.id)||!p.uri.startsWith('file://')||p.uri.length>2048||!Number.isFinite(p.width)||!Number.isFinite(p.height)||p.width<=0||p.height<=0||p.width>100000||p.height>100000||!/^(image|video|audio)\/[a-zA-Z0-9.+-]+$/.test(p.mime))throw new Error('An attachment is invalid. Remove it and choose it again.');
 }
 let result=0;
 await db.withExclusiveTransactionAsync(async tx=>{
  if(!m.id&&m.captureKey){const duplicate=await tx.getFirstAsync<{id:number}>('SELECT id FROM memories WHERE capture_key=?',m.captureKey);if(duplicate){result=duplicate.id;if(m.draftKey)await tx.runAsync('DELETE FROM capture_drafts WHERE key=?',m.draftKey);return;}}
  const existing=m.id?await tx.getFirstAsync<Memory>('SELECT * FROM memories WHERE id=?',m.id):null;
  if(m.id&&!existing)throw new Error('This memory is no longer available.');
  const hasPhoto=m.photos?m.photos.length>0:Boolean(existing&&await tx.getFirstAsync('SELECT id FROM memory_photos WHERE memory_id=?',existing.id));
  if(!m.body.trim()&&!hasPhoto)throw new Error('Write something or attach a photo. Titles are optional.');
  const sessionId=m.sessionId===undefined?existing?.session_id??null:m.sessionId;
  const session=sessionId?await tx.getFirstAsync<{dimension:string}>('SELECT dimension FROM sessions WHERE id=?',sessionId):null;
  if(sessionId&&!session)throw new Error('The linked experience is no longer available.');
  const category=m.category??existing?.category??(session&&categories.includes(session.dimension as typeof categories[number])?session.dimension:'Neutral');
  const values=[m.body.trim(),m.title?.trim()??existing?.title??'',m.date,m.kind,sessionId,category,m.location?.trim()??existing?.location??'',m.tags?JSON.stringify(m.tags):existing?.tags??'[]'];
  if(existing){await tx.runAsync('UPDATE memories SET body=?,title=?,occurred_on=?,kind=?,session_id=?,category=?,location=?,tags=? WHERE id=?',...values,existing.id);result=existing.id;}
  else{const inserted=await tx.runAsync('INSERT INTO memories(body,title,occurred_on,kind,session_id,category,location,tags,created_at,capture_key) VALUES(?,?,?,?,?,?,?,?,?,?)',...values,new Date().toISOString(),m.captureKey??null);result=Number(inserted.lastInsertRowId);}
  if(m.photos){
   for(const p of m.photos){const owner=await tx.getFirstAsync<{memory_id:number}>('SELECT memory_id FROM memory_photos WHERE id=?',p.id);if(owner&&owner.memory_id!==result)throw new Error('This photo belongs to a different memory.');}
   await tx.runAsync('DELETE FROM memory_photos WHERE memory_id=?',result);
   for(const [position,p] of m.photos.entries())await tx.runAsync('INSERT INTO memory_photos(id,memory_id,uri,width,height,position,mime) VALUES(?,?,?,?,?,?,?)',p.id,result,p.uri,Math.round(p.width),Math.round(p.height),position,p.mime);
  }
  let ids=m.collectionIds;
  if(ids===undefined&&m.collection!==undefined){const name=m.collection.trim();if(name.length>80)throw new Error('Collection name must be at most 80 characters.');if(name){let c=await tx.getFirstAsync<{id:string}>('SELECT id FROM collections WHERE name=? COLLATE NOCASE',name);if(!c){c={id:'memory-'+result};await tx.runAsync('INSERT INTO collections(id,name,created_at) VALUES(?,?,?)',c.id,name,new Date().toISOString());}ids=[c.id];}else ids=[];}
  if(ids)await replaceLinks(tx,result,ids);
  if(m.journeyIds)await replaceJourneyLinks(tx,'memory',result,m.journeyIds);
  else if(!existing&&sessionId)await tx.runAsync('INSERT OR IGNORE INTO journey_memories(journey_id,memory_id) SELECT journey_id,? FROM journey_sessions WHERE session_id=?',result,sessionId);
  if(m.draftKey)await tx.runAsync('DELETE FROM capture_drafts WHERE key=?',m.draftKey);
 });
 return result;
}
