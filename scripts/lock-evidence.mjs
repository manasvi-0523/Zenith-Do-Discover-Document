import {readFileSync} from 'node:fs';
const encoded=readFileSync('package-lock.json').toString('base64');
for(let i=0;i<encoded.length;i+=10000)console.log('ZENITH_LOCK '+encoded.slice(i,i+10000));

try{console.log('ZENITH_AUDIT '+JSON.stringify(JSON.parse(readFileSync('audit.json','utf8'))));}catch{}
