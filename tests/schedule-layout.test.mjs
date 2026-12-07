import {readFileSync} from 'node:fs';
import {inflateSync} from 'node:zlib';
import test from 'node:test';
import assert from 'node:assert/strict';
import {atLocal,dayWindow} from '../src/domain.ts';
import {timelineLayout,mondayOf} from '../src/schedule-layout.ts';
import {studioDefaults,validateStudioTokens,studioPalette,paper,night,visual,contrast,scheduleAccents,mix} from '../src/theme-tokens.ts';
const date='2026-12-07',at=t=>atLocal(date,t);
const session=(id,start,end,extra={})=>({id,title:id,start:at(start),end:at(end),kind:'event',status:'planned',activityId:null,taskId:null,buffer:5,dimension:'Neutral',revision:1,approvalKey:id,...extra});
test('timeline positions and heights use one real elapsed-time scale, including short events',()=>{
 const layout=timelineLayout(date,dayWindow(date,'07:00','23:00'),[session('a','09:00','10:00'),session('b','10:30','10:35')],2);
 assert.equal(layout.events[0].top,120*2);assert.equal(layout.events[0].height,60*2);
 assert.equal(layout.events[1].top,210*2);assert.equal(layout.events[1].height,5*2);
 assert.equal(layout.y(at('09:30')),150*2);assert.equal(layout.height,960*2);
});
test('overlap groups receive reusable lanes and adjacent events do not overlap',()=>{
 const result=timelineLayout(date,dayWindow(date),[session('a','09:00','10:00'),session('b','09:30','11:00'),session('c','10:00','10:30'),session('d','11:00','12:00')]);
 const [a,b,c,d]=result.events;assert.equal(a.columns,2);assert.equal(b.columns,2);assert.equal(c.lane,a.lane);assert.equal(d.columns,1);
});
test('buffers are clipped around actual events and gaps exclude protected rest',()=>{
 const rows=[session('a','09:00','10:00',{buffer:10}),session('b','10:05','10:20',{buffer:10}),session('rest','11:00','12:00',{kind:'rest',buffer:0})];
 const result=timelineLayout(date,dayWindow(date),rows);
 for(const b of result.buffers)for(const e of result.events)assert.ok(b.end<=e.start||b.start>=e.end);
 assert.ok(!result.gaps.some(g=>g.start<at('12:00')&&g.end>at('11:00')));
 assert.ok(result.buffers.some(b=>b.start===at('10:00')&&b.end===at('10:05')));
});
test('overnight events clip to the selected civil day; paused releases time; abandoned is hidden',()=>{
 const overnight={...session('night','00:00','01:00'),start:at('00:00')-3600000};
 const result=timelineLayout(date,dayWindow(date),[overnight,session('paused','09:00','10:00',{status:'paused'}),session('gone','10:00','11:00',{status:'abandoned'})]);
 assert.equal(result.events[0].start,at('00:00'));assert.ok(result.events.some(e=>e.session.id==='paused'));assert.ok(!result.events.some(e=>e.session.id==='gone'));
 assert.ok(result.gaps.some(g=>g.start<=at('09:00')&&g.end>=at('10:00')));
});
test('week selector is Monday anchored across year boundaries',()=>{assert.equal(mondayOf('2027-01-03'),'2026-12-28');assert.equal(mondayOf(date),date);});
test('exact Studio JSON is accepted; invalid, unreadable or geometry-changing custom themes are rejected',()=>{
 assert.deepEqual(validateStudioTokens(studioDefaults),validateStudioTokens(JSON.parse(JSON.stringify(studioDefaults))));
 for(const mutation of [t=>t.light.bg='red',t=>t.light.radius=100,t=>t.dark.tint=NaN,t=>t.light.ink=t.light.bg,t=>t.dark.radius=23]){
 const value=structuredClone(studioDefaults);mutation(value);assert.throws(()=>validateStudioTokens(value));
 }
 assert.throws(()=>validateStudioTokens(null));assert.throws(()=>validateStudioTokens({light:{}}));
 const light=studioPalette(studioDefaults.light,paper),dark=studioPalette(studioDefaults.dark,night);
 assert.equal(light.background,paper.background);assert.equal(dark.rail,night.rail);assert.ok(visual.pixelsPerMinute>0);
});
test('schedule event text and current-time labels have readable semantic contrast in both themes',()=>{
 for(const p of [paper,night]){for(const c of Object.values(scheduleAccents))assert.ok(contrast(p.text,mix(c,p.surface,.18))>=4.5);assert.ok(contrast(p.text,p.surface)>=4.5);}
});

test('offline native stripe tile is a valid tiny RGBA PNG with transparent and visible pixels',()=>{
 const source=readFileSync(new URL('../src/schedule-rail.tsx',import.meta.url),'utf8');
 const image=Buffer.from(source.match(/data:image\/png;base64,([A-Za-z0-9+/=]+)/)[1],'base64');
 assert.equal(image.subarray(1,4).toString(),'PNG');assert.equal(image.readUInt32BE(16),8);assert.equal(image.readUInt32BE(20),8);
 let offset=8,compressed=[];while(offset<image.length){const length=image.readUInt32BE(offset),type=image.subarray(offset+4,offset+8).toString();if(type==='IDAT')compressed.push(image.subarray(offset+8,offset+8+length));offset+=length+12;}
 const pixels=inflateSync(Buffer.concat(compressed));assert.equal(pixels.length,8*(1+8*4));assert.ok(pixels.includes(255));assert.ok(pixels.includes(0));
});

test('showing an event outside availability never turns surrounding hours into feasible free time',()=>{
 const availability=dayWindow(date,'09:00','17:00'),result=timelineLayout(date,availability,[session('late','20:00','21:00')]);
 assert.ok(result.window.end>=at('21:00'));
 assert.ok(result.gaps.every(g=>g.start>=availability.start&&g.end<=availability.end));
 assert.equal(result.gaps.at(-1).end,at('17:00'));
});

test('custom themes also validate tinted intention text and the non-text time rail',()=>{
 const hiddenRail=structuredClone(studioDefaults);hiddenRail.light.rail=hiddenRail.light.bg;assert.throws(()=>validateStudioTokens(hiddenRail),/rail/);
 const unreadableTint=structuredClone(studioDefaults);unreadableTint.light.sage='#000000';assert.throws(()=>validateStudioTokens(unreadableTint),/intention/);
 assert.doesNotThrow(()=>validateStudioTokens(studioDefaults));
});

test('small AURA labels meet contrast while original Studio accent colours remain unchanged',()=>{
 assert.equal(paper.aura,'#6D5EF0');assert.equal(night.aura,'#9B8FFF');
 for(const p of [paper,night,studioPalette(studioDefaults.light,paper),studioPalette(studioDefaults.dark,night)])assert.ok(contrast(p.auraText,p.background)>=4.5);
});
