import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import ts from 'typescript';
test('native layout children do not contain raw text or inline whitespace',()=>{
 const textParents=new Set(['Text','Body','Title','Label','Heading','Copy','Editorial','Eyebrow']),failures=[];
 function scan(dir){for(const entry of fs.readdirSync(dir,{withFileTypes:true})){
  const file=path.join(dir,entry.name);if(entry.isDirectory()){scan(file);continue;}if(!file.endsWith('.tsx'))continue;
  const source=ts.createSourceFile(file,fs.readFileSync(file,'utf8'),ts.ScriptTarget.Latest,true,ts.ScriptKind.TSX);
  function visit(node){if(ts.isJsxText(node)){
   const parent=node.parent,tag=ts.isJsxElement(parent)?parent.openingElement.tagName.getText(source):'fragment';
   if(!textParents.has(tag)&&node.text.length&&(!/^\s*$/.test(node.text)||!/[\r\n]/.test(node.text)))failures.push(file+':'+(source.getLineAndCharacterOfPosition(node.pos).line+1));
  }ts.forEachChild(node,visit);}visit(source);
 }}scan('app');scan('src');assert.deepEqual(failures,[]);
});
