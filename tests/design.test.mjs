import test from 'node:test';import assert from 'node:assert/strict';import {paper,night,dimensions,studioDefaults,validateStudioTokens,controls} from '../src/theme-tokens.ts';
function luminance(hex){const values=hex.slice(1).match(/../g).map(v=>{const c=parseInt(v,16)/255;return c<=.04045?c/12.92:((c+.055)/1.055)**2.4;});return values[0]*.2126+values[1]*.7152+values[2]*.0722;}
function contrast(a,b){const x=luminance(a),y=luminance(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05);}
function blend(accent,base,alpha){return '#'+[1,3,5].map(i=>Math.round(parseInt(accent.slice(i,i+2),16)*alpha+parseInt(base.slice(i,i+2),16)*(1-alpha)).toString(16).padStart(2,'0')).join('');}
test('normal text, secondary labels and buttons meet 4.5:1 in both semantic themes',()=>{for(const p of [paper,night]){for(const bg of ['background','surface','container'])for(const fg of ['text','muted'])assert.ok(contrast(p[fg],p[bg])>=4.5,fg+' on '+bg);for(const bg of ['auraContainer','urgencyContainer'])assert.ok(contrast(p.text,p[bg])>=4.5);assert.ok(contrast(p.button,p.buttonText)>=4.5);}});
test('category block text remains readable over light and composited dark tints',()=>{for(const [accent,tint]of Object.values(dimensions)){assert.ok(contrast(paper.text,tint)>=4.5);assert.ok(contrast(night.text,blend(accent,night.background,.15))>=4.5);}});

test('AURA text preserves violet while meeting contrast on its page and tinted surfaces',()=>{
 for(const p of [paper,night]){
  assert.notEqual(p.auraText,p.text.toLowerCase());
  assert.ok(contrast(p.auraText,p.background)>=4.5);
  assert.ok(contrast(p.auraOnContainer,p.auraContainer)>=4.5);
 }
});

test('Living Ink defaults survive Studio validation in both appearances',()=>{
 assert.deepEqual(validateStudioTokens(studioDefaults),studioDefaults);
 assert.ok(controls.height>=48);
});
test('feedback and field boundaries stay legible on default surfaces',()=>{
 for(const p of [paper,night]){
  for(const bg of [p.surface,p.background,p.container]){
   for(const fg of [p.error,p.urgency,p.rest,p.auraText])
    assert.ok(contrast(fg,bg)>=4.5,fg+' on '+bg);
  }
  assert.ok(contrast(p.muted,p.surface)>=3);
 }
});
