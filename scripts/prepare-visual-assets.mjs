import fs from 'node:fs/promises';
import crypto from 'node:crypto';
const images={landscape:'photo-1470770841072-f978cf4d019e',book:'photo-1507842217343-583bb7270b66',sketch:'photo-1455390582262-044cdead277a',forest:'photo-1441974231531-c6227db76b6e',together:'photo-1511988617509-a57c8a288659',work:'photo-1454165804606-c3d57bc86b40',food:'photo-1498837167922-ddd27525d352',flowers:'photo-1490750967868-88aa4486c946',tea:'photo-1544787219-7f47ccb76574',sunset:'photo-1472120435266-53107fd0c44a'};
await fs.mkdir('assets/photos',{recursive:true});await fs.mkdir('assets/fonts',{recursive:true});
const records=[];
for(const [name,id] of Object.entries(images)){
 const url='https://images.unsplash.com/'+id+'?auto=format&fit=crop&w=1000&q=85';
 const r=await fetch(url);if(!r.ok)throw Error(name+' '+r.status);
 const bytes=Buffer.from(await r.arrayBuffer());await fs.writeFile('assets/photos/'+name+'.jpg',bytes);
 records.push({file:'assets/photos/'+name+'.jpg',source:url,provider:'Unsplash',license:'https://unsplash.com/license',usage:'Illustrative activity photography, not evidence of participation or a venue recommendation',downloadedAt:new Date().toISOString(),sha256:crypto.createHash('sha256').update(bytes).digest('hex')});
}
for(const [name,file] of Object.entries({Lora:'ofl/lora/Lora[wght].ttf',DMSans:'ofl/dmsans/DMSans[opsz,wght].ttf'})){
 const url='https://raw.githubusercontent.com/google/fonts/main/'+file;
 const r=await fetch(url);if(!r.ok)throw Error(name+' '+r.status);
 await fs.writeFile('assets/fonts/'+name+'.ttf',Buffer.from(await r.arrayBuffer()));
 const license=await fetch('https://raw.githubusercontent.com/google/fonts/main/'+file.slice(0,file.lastIndexOf('/'))+'/OFL.txt');
 if(!license.ok)throw Error('Font license unavailable');await fs.writeFile('assets/fonts/'+name+'-OFL.txt',await license.text());
}
await fs.writeFile('assets/provenance.json',JSON.stringify({schema:1,templates:'Original authored, not verified external listings. All duration/cost values are estimates.',illustrations:'Original SVG artwork authored for Zenith',photography:records,fontLicense:'SIL Open Font License; bundled alongside font files'},null,2));console.log('Bundled '+records.length+' photographs and two licensed fonts');
