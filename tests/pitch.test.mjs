import {test} from 'node:test';
import assert from 'node:assert/strict';
import {activities} from '../src/catalog.ts';
import {pitchJourneys,pitchStories} from '../src/pitch-stories.ts';
import {editionPalette,editions} from '../src/theme-editions.ts';
import {contrast} from '../src/theme-tokens.ts';

test('every pitch story links to a real activity template and a journey',()=>{
 const titles = new Set();
 for(const [index,activityId,title,body] of pitchStories){
  assert.ok(pitchJourneys[index]);
  assert.ok(activities.some(activity=>activity.id===activityId));
  assert.ok(body.trim());
  assert.ok(!titles.has(title));
  titles.add(title);
 }
});

test('colour editions keep body text readable on every primary surface',()=>{
 for(const {id} of editions)for(const dark of [false,true]){
  const {background,surface,container,text,muted}=editionPalette(id,dark);
  for(const colour of [background,surface,container]){
   assert.ok(contrast(text,colour)>=4.5,id+' primary text');
   assert.ok(contrast(muted,colour)>=4.5,id+' secondary text');
  }
 }
});
