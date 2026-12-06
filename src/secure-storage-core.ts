export type SecureBackend={getItemAsync:(key:string)=>Promise<string|null>;setItemAsync:(key:string,value:string)=>Promise<void>;deleteItemAsync:(key:string)=>Promise<void>};
type Manifest={generation:string;count:number};
export function createSecureStorage(backend:SecureBackend){
 const queues=new Map<string,Promise<unknown>>();
 function serial<T>(key:string,fn:()=>Promise<T>):Promise<T>{const next=(queues.get(key)??Promise.resolve()).catch(()=>{}).then(fn);queues.set(key,next);void next.finally(()=>{if(queues.get(key)===next)queues.delete(key);}).catch(()=>{});return next;}
 async function manifest(key:string):Promise<Manifest|null>{const raw=await backend.getItemAsync(key+'.manifest');if(!raw)return null;const m=JSON.parse(raw) as Manifest;if(!/^[a-z0-9]+$/.test(m.generation)||!Number.isInteger(m.count)||m.count<1||m.count>1000)throw new Error('Invalid secure storage manifest');return m;}
 const part=(key:string,m:Manifest,i:number)=>key+'.'+m.generation+'.'+i;
 async function clean(key:string,m:Manifest|null){if(m)await Promise.all(Array.from({length:m.count},(_,i)=>backend.deleteItemAsync(part(key,m,i)).catch(()=>{})));}
 return {
 getItem:(key:string)=>serial(key,async()=>{const m=await manifest(key);if(!m)return null;const chunks=await Promise.all(Array.from({length:m.count},(_,i)=>backend.getItemAsync(part(key,m,i))));if(chunks.some(c=>c===null))throw new Error('Incomplete secure record');return chunks.join('');}),
 setItem:(key:string,value:string)=>serial(key,async()=>{const old=await manifest(key),chunks=value.match(/[\s\S]{1,400}/gu)??[''];if(chunks.length>1000)throw new Error('Secure record capacity reached. Export and remove older entries first.');const m={generation:Date.now().toString(36)+Math.random().toString(36).slice(2),count:chunks.length};try{for(let i=0;i<chunks.length;i++)await backend.setItemAsync(part(key,m,i),chunks[i]!);await backend.setItemAsync(key+'.manifest',JSON.stringify(m));}catch(e){await clean(key,m);throw e;}await clean(key,old);}),
 removeItem:(key:string)=>serial(key,async()=>{const old=await manifest(key);await backend.deleteItemAsync(key+'.manifest');await clean(key,old);})
 };
}
