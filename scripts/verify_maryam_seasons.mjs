import assert from 'node:assert/strict';
import {letters,seasonalSave,seasonalView,seasonalAction} from '../public/games/petal-lane/house/season-letters.mjs';
import {memories} from '../public/games/petal-lane/house/journey.mjs';
const blank={theme:null,read:0};
for(const invalid of [null,0,'winter',{}, {theme:'__proto__',read:-1},{theme:2,read:16}])
  assert.deepEqual(seasonalSave(invalid),blank);
let topics=new Set();
for(let w=-100;w<100;w++){
  const d=Date.UTC(2026,11,28)+w*604800000,v=seasonalView(blank,d);
  assert.equal(v.featured,seasonalView(blank,d+604799999).featured);
  assert.notEqual(v.featured,seasonalView(blank,d+604800000).featured);topics.add(v.featured);
}
assert.equal(topics.size,4);
const map=new Map(),storage={getItem:k=>map.get(k),setItem:(k,v)=>map.set(k,v)};
const b=memories(storage),s=b.data.season,v=seasonalView(s);
for(const [i,l] of letters.entries()){
  for(const text of [l.title,l.name,l.text,l.event]){
    assert(/[a-z]/i.test(text[0])&&/[\u0621-\u064a]/.test(text[1]));
  }
  assert(seasonalAction(s,v,i));assert(!seasonalAction(s,v,'hang'));
  assert(seasonalAction(s,v,'read'));assert(seasonalAction(s,v,'hang'));
  assert.equal(s.theme,l.id);
  for(let n=0;n<100;n++){v.time=5.2;assert(seasonalAction(s,v,'hang'));assert.equal(v.time,0)}
  assert(b.save());assert.deepEqual(memories(storage).data.season,s);
}
assert.equal(s.read,15);assert(b.choose('moon'));assert.deepEqual(b.data.season,blank);
assert(b.choose('butterfly'));assert.deepEqual(b.data.season,blank);assert(b.choose('rose'));
assert.equal(b.data.season.theme,'winter');assert(b.reset('kitchen'));assert.equal(b.data.season.read,15);
assert(seasonalAction(b.data.season,v,'clear'));assert.deepEqual(b.data.season,{theme:null,read:15});
assert(b.reset('hall'));assert.deepEqual(b.data.season,blank);
console.log('Four bilingual letters, 200 weekly boundaries, 400 replays, three guests, reloads and independent room resets passed.');
