import assert from 'node:assert/strict';
import {current,push,restoreCourt,aligned,docked,harbour} from '../public/games/petal-lane/house/boat-plan.mjs';
import {memories} from '../public/games/petal-lane/house/journey.mjs';

const c=restoreCourt();
assert.deepEqual(restoreCourt({leaf:-1,wheel:48,mark:'yes'}),c);
assert(!push(c,'leaf',-1,false));assert(!push(c,'mark',1,true));assert(!push(c,'wheel',2,true));
const step=current();
step(c,0,true);
for(const direction of [-1,1]){
  for(let i=0;i<8;i++){
    assert(push(c,'leaf',direction,true));
    const p=step(c,.033,false);assert.equal(Math.sign(p.thrust),direction);
    assert(Math.abs(step(c,1.2,false).leaf-c.leaf*Math.PI/4)<1e-6);
  }
  assert.equal(c.leaf,0);
  for(let i=0;i<48;i++){
    push(c,'wheel',direction,true);
    const p=step(c,.01,false);assert(!p.ready);
    const q=step(c,.85,false);
    assert.equal(aligned(c),Math.abs(Math.sin(4*q.wheel))<1e-6);
  }
  assert.equal(c.wheel,46);
}
for(let i=0;i<harbour;i++)push(c,'leaf',1,true);
push(c,'wheel',1,true);push(c,'wheel',1,true);
assert(aligned(c)&&docked(c));assert(!step(c,.05,false).ready);assert(step(c,2,false).ready);
push(c,'leaf',1,true);step(c,.11,false);push(c,'leaf',-1,true);
assert(step(c,.04,false).thrust<0);assert(step(c,0,true).ready);
let raw=null;
const store={getItem:()=>raw,setItem:(_,s)=>{raw=s}};
let book=memories(store);
Object.assign(book.data.court,c,{mark:true});book.data.water=false;
book.choose('moon');assert(!book.data.court.mark&&book.data.water);
book.choose('rose');assert(book.save());
book=memories(store);
assert(!book.data.water&&book.data.court.mark&&docked(book.data.court));
book.reset('court');assert.deepEqual(book.data.court,{...restoreCourt(),mark:true});assert(book.data.water);
book.clear();assert(!book.data.court.mark);
console.log('Boat at all eight petals, 48 wheel stops, both directions, jet pulses, valve, motion and guest stars passed.');
