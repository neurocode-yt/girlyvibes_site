import assert from 'node:assert/strict';
import {restoreRoof,setLantern,turnLantern} from '../public/games/petal-lane/house/roof-state.mjs';
import {petalMask} from '../public/games/petal-lane/house/petals.mjs';
import {lanternShow,nearestPot,lanternX,petalLight,nightView} from '../public/games/petal-lane/house/lantern-show.mjs';

const roof=restoreRoof();
const guest={roof};
assert.equal(lanternShow(roof,0),null);
for(let i=0;i<8;i++){
  assert.equal(nearestPot(lanternX(i)),i);
  assert.equal(nearestPot(lanternX(i)+.31),i);
  assert.equal(nearestPot(lanternX(i)-.31),i);
  assert.equal(lanternShow(roof,0),null);
  setLantern(roof,i,7-i);
  for(let n=0;n<i;n++)turnLantern(roof,i,1);
}
assert.equal(petalMask(guest),16);
const sample=lanternShow(roof,petalMask(guest));
assert(!sample.complete);assert.deepEqual(sample.lamps,roof.beds);
assert(lanternShow(roof,255).complete);
for(let i=0;i<8;i++){
  for(let turn=0;turn<8;turn++){
    let old=0;
    for(let t=0;t<=5;t+=.025){
      const v=petalLight(t,i,turn,false);
      assert(v>=old&&v<=1);old=v;
      assert.equal(petalLight(t,i,turn,true),1);
    }
    assert.equal(old,1);
  }
}
setLantern(roof,2,-1);
turnLantern(roof,1,1);
assert.deepEqual(lanternShow(restoreRoof(roof),16),sample);
setLantern(roof,2,4);
assert.notDeepEqual(lanternShow(roof,16),sample);
assert.equal(petalMask(guest),16);
const damaged=restoreRoof({beds:[{color:3}],lastShow:[0,1,4,-1,null,5,3,1]});
assert.equal(lanternShow(damaged,0),null);
const finale=lanternShow(damaged,255);
assert.deepEqual(finale.lamps.map(lamp=>lamp.color),[0,1,2,3,4,5,6,7]);
assert.equal(damaged.beds[1].color,-1);
for(const page of ['bloom','glow','lightPath','lawn'])assert(nightView(page));
assert(!nightView('lanterns'));assert(!nightView('sundial'));
console.log('Eight planters, last complete pattern, replay, still projection, guest mask and damaged saves passed.');
