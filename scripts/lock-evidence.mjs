import {readFileSync} from 'node:fs';
try{console.log('ZENITH_AUDIT '+JSON.stringify(JSON.parse(readFileSync('audit.json','utf8'))));}catch{console.log('Audit evidence unavailable.');}
