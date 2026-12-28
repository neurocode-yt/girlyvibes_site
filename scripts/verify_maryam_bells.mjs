import assert from 'node:assert/strict';
import {nurserySave,bells,lullabies,chime,tuck} from '../public/games/petal-lane/house/nursery-plan.mjs';
import {memories} from '../public/games/petal-lane/house/journey.mjs';
import {petalMask} from '../public/games/petal-lane/house/petals.mjs';

for(const skies of [null,undefined,-1,17,2.9,'3',[1],false,NaN]){
  assert.deepEqual(nurserySave({skies,moon:0}),nurserySave());
}
assert.equal(bells.length,3);
assert.equal(new Set(lullabies.map(s=>s.join())).size,4);
for(let mask=0;mask<16;mask++)for(let quilt=0;quilt<4;quilt++){
  const s=nurserySave({quilt,skies:mask,moon:false}),v={};
  const song=lullabies[quilt];
  assert.deepEqual([...song].sort(),[0,1,2]);
  for(const i of [-1,1.5,3,'0',NaN])chime(s,v,i);
  assert.deepEqual(v,{});
  for(let i=0;i<3;i++){
    for(const j of song)if(j!==song[i]){
      chime(s,v,j);
      assert(v.miss);assert.equal(v.notes||0,i);
    }
    assert.equal(s.skies,mask);
    chime(s,v,song[i]);assert.equal(v.notes,i+1);assert(!v.miss);
  }
  const won=nurserySave({quilt,skies:mask|(1<<quilt),moon:false});
  assert.deepEqual(s,won);
  for(let j=0;j<10;j++)for(const i of song)chime(s,v,i);
  assert.deepEqual(s,won);assert.equal(v.strike,39);
}
const raw=new Map([['petal-lane.maryam-house.v1',JSON.stringify({nursery:{tucked:true,square:1,quilt:2,flap:true}})]]);
const storage={getItem:k=>raw.get(k),setItem:(k,v)=>raw.set(k,v)};
const b=memories(storage),s=b.data.nursery,v={};
assert.deepEqual(s,nurserySave({tucked:true,square:1,quilt:2,flap:true}));
s.moon=false;
for(const i of lullabies[2])chime(s,v,i);
assert.equal(petalMask(b.data),128);
b.choose('moon');assert.deepEqual(b.data.nursery,nurserySave());
for(const i of lullabies[0])chime(b.data.nursery,v,i);
assert.equal(petalMask(b.data),0);
tuck(b.data.nursery);assert.equal(petalMask(b.data),128);
b.choose('rose');b.save();
const second=memories(storage);
assert.deepEqual(second.data.nursery,s);
second.reset('nursery');assert.deepEqual(second.data.nursery,nurserySave({square:1}));
second.choose('moon');assert.equal(second.data.nursery.skies,1);
assert.deepEqual([...raw.keys()],['petal-lane.maryam-house.v1']);
console.log('All 64 fabric and sky states, wrong notes, replays, old slots, lamp, Care petal and room reset passed.');
