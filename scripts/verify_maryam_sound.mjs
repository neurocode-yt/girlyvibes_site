import assert from 'node:assert/strict';
import {comfortSave,underfoot,transmission,soundscape} from '../public/games/petal-lane/house/soundscape.mjs';
import {memories} from '../public/games/petal-lane/house/journey.mjs';
const defaults={ambience:1,hints:false,still:false};
for(const val of [undefined,null,42,{ambience:-1,still:1,hints:'yes'}])assert.deepEqual(comfortSave(val),defaults);
for(const [x,z,floor,material] of [[0,12,0,'stone'],[16,6,0,'carpet'],[15,-3,0,'oak'],
  [-6.9,24,0,'stone'],[0,31,0,'court'],[0,-4,1,'carpet'],[-6,8,2,'carpet'],
  [0,-15,3,'stone'],[0,0,-1,'carpet']])assert.equal(underfoot({x,z,floor}),material);
const door={x:0,z:15.8,floor:0},windowSeat={x:22.8,z:0,floor:0};
for(const p of [door,windowSeat]){
  const level=n=>transmission(p,n,n*1.27);assert(level(0)<level(.5)&&level(.5)<level(1));
  assert(level(1)<transmission({x:0,z:22,floor:0},0,0));
}
assert.equal(transmission(door,0,1.27),transmission(door,0,0));
assert.equal(transmission(windowSeat,1,0),transmission(door,0,0));
const map=new Map(),storage={getItem:k=>map.get(k),setItem:(k,v)=>map.set(k,v)};
const b=memories(storage),prefs={ambience:0,hints:true,still:true};
b.data.comfort=prefs;b.reset('hall');assert.deepEqual(b.data.comfort,prefs);assert(b.save());
assert.deepEqual(memories(storage).data.comfort,prefs);
b.choose('moon');assert.deepEqual(b.data.comfort,defaults);b.choose('rose');assert.deepEqual(b.data.comfort,prefs);
const silent=soundscape(b.data,{sound:false});silent.start();silent.step(door,2,0);
assert(!silent.speak('Hint')&&!silent.context);silent.pause();
console.log('Material choices, two independent openings, mute priority, guest switching, settings and reload passed.');
