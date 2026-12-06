import * as SecureStore from 'expo-secure-store';
// Native secure storage: bounded chunks avoid the historical ~2KB per-item limit.
// Commit the new manifest last; retain the previous value if a write fails.
type Manifest={generation:string;count:number};
async function manifest(key:string):Promise<Manifest|null>{const s=await SecureStore.getItemAsync(key+'.manifest');if(!s)return null;const m=JSON.parse(s) as Manifest;if(!/^[a-z0-9]+$/.test(m.generation)||!Number.isInteger(m.count)||m.count<1||m.count>1000)throw new Error('Invalid secure storage manifest');return m;}
const part=(key:string,m:Manifest,i:number)=>key+'.'+m.generation+'.'+i;
async function clean(key:string,m:Manifest|null){if(m)await Promise.all(Array.from({length:m.count},(_,i)=>SecureStore.deleteItemAsync(part(key,m,i)).catch(()=>{})));}
export const secureStorage={
 async getItem(key:string){const m=await manifest(key);if(!m)return null;const chunks=await Promise.all(Array.from({length:m.count},(_,i)=>SecureStore.getItemAsync(part(key,m,i))));if(chunks.some(c=>c===null))throw new Error('Incomplete secure session');return chunks.join('');},
 async setItem(key:string,value:string){const old=await manifest(key);const chunks=value.match(/[\s\S]{1,400}/gu)??[''];if(chunks.length>1000)throw new Error('Session exceeds storage limit');const m={generation:Date.now().toString(36)+Math.random().toString(36).slice(2),count:chunks.length};try{for(let i=0;i<chunks.length;i++)await SecureStore.setItemAsync(part(key,m,i),chunks[i]!);await SecureStore.setItemAsync(key+'.manifest',JSON.stringify(m));}catch(e){await clean(key,m);throw e;}await clean(key,old);},
 async removeItem(key:string){const old=await manifest(key);await SecureStore.deleteItemAsync(key+'.manifest');await clean(key,old);}
};
