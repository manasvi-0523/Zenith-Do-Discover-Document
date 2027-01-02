import type {SQLiteDatabase} from 'expo-sqlite';

const tables=[
 ['memories','memories'],['collections','collections'],['collectionLinks','collection_memories'],
 ['photoMetadata','memory_photos'],['journeys','journeys'],['journeyMemories','journey_memories'],
 ['journeySessions','journey_sessions'],['milestones','journey_milestones'],['aspirations','journey_aspirations'],
 ['sessions','sessions'],['tasks','tasks'],['savedRecords','saved_items']
] as const;
// The share sheet is a bounded text export, not a binary backup.
export const MAX_EXPORT_CHARACTERS=120000;
export const MAX_EXPORT_ROWS=5000;
type SQL=Pick<SQLiteDatabase,'getAllAsync'|'getFirstAsync'>;
async function snapshot(tx:SQL,exportedAt:string){
 const records:Record<string,unknown>={};
 let count=0;
 for(const [key,table] of tables){
  const n=await tx.getFirstAsync<{n:number}>('SELECT COUNT(*) AS n FROM '+table);
  if(!n||!Number.isSafeInteger(n.n)||n.n<0)throw new Error('Could not verify export completeness.');
  count+=n.n;
  if(count>MAX_EXPORT_ROWS)throw new Error('Too many records for a text export. Nothing was shared.');
  // Explicit column selection prevents device-local paths from leaking.
  const columns=table==='memory_photos'?'id,memory_id,width,height,position,mime':'*';
  const rows=await tx.getAllAsync<Record<string,unknown>>('SELECT '+columns+' FROM '+table+' ORDER BY rowid');
  if(rows.length!==n.n)throw new Error('Records changed during export. Nothing was shared.');
  records[key]=rows;
 }
 const settings=await tx.getFirstAsync<{value:string}>("SELECT value FROM preferences WHERE key='settings'");
 const preferences:unknown=settings?JSON.parse(settings.value):{};
 if(!preferences||typeof preferences!=='object'||Array.isArray(preferences))throw new Error('Settings could not be exported safely.');
 // Consent is never portable to another device or account.
 const {auraConsent:_,auraSchedule:__,...portable}=preferences as Record<string,unknown>;
 const payload=JSON.stringify({format:'zenith-local-v4-text',exportedAt,scope:'ordinary-records-only',includesMediaFiles:false,includesDrafts:false,...records,preferences:portable},null,2);
 if(payload.length>MAX_EXPORT_CHARACTERS)throw new Error('This archive is too large for the text share sheet. Nothing was shared.');
 return payload;
}
export async function readLocalExport(db:SQLiteDatabase,exportedAt=new Date().toISOString()):Promise<string>{
 let result:string|undefined;
 await db.withExclusiveTransactionAsync(async tx=>{result=await snapshot(tx,exportedAt);});
 if(result===undefined)throw new Error('Could not create an export.');
 return result;
}
export async function clearOrdinaryRecords(db:SQLiteDatabase){
 // Delete links first even on a connection without foreign-key cascades.
 await db.withExclusiveTransactionAsync(async tx=>{
  await tx.execAsync('DELETE FROM collection_memories; DELETE FROM journey_memories; DELETE FROM journey_sessions; DELETE FROM journey_milestones; DELETE FROM journey_aspirations; DELETE FROM memory_photos; DELETE FROM journeys; DELETE FROM collections; DELETE FROM memories; DELETE FROM capture_drafts; DELETE FROM sessions; DELETE FROM tasks; DELETE FROM saved_items; DELETE FROM aura_pilot_estimates; DELETE FROM aura_pilot_feedback; DELETE FROM preferences WHERE key=\'aura-pilot-v1\';');
 });
}
