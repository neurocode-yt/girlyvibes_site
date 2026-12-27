import assert from 'node:assert/strict';
import {memories} from '../public/games/petal-lane/house/journey.mjs';
import {newBatch,canPull,prepare,cook,restoreDish} from '../public/games/petal-lane/house/breakfast.mjs';
import {tables,pickUp,preview,putDown} from '../public/games/petal-lane/house/placement.mjs';

const [floor,x,z]=tables.kitchen;
assert(!canPull({floor,x,z:z+1.65}));
assert(canPull({floor,x,z:z+1.9}));
assert(canPull({floor,x:x+1.54,z:z+1.1}));
assert(!canPull({floor,x,z:z+2,flight:{}}));
assert.equal(restoreDish('unknown'),'pancakes');
for(const reduced of [false,true])for(const fruit of ['berry','apricot']){
  const b=newBatch(),advance=n=>{for(let i=0;i<n;i++)cook(b,.05,reduced)};
  assert(!prepare(b,'serve'));advance(14);assert.equal(b.slide,1);
  assert(!prepare(b,'oats'));assert(prepare(b,fruit));
  assert(!prepare(b,'stir'));assert(prepare(b,'oats'));
  assert(!prepare(b,3));
  for(let i=0;i<3;i++)assert(prepare(b,'stir'));
  assert(!prepare(b,'stir'));advance(40);
  assert.equal(b.angle,3);assert.equal(b.stage,'timer');
  assert(!prepare(b,0));assert(!prepare(b,4));
  const duration=fruit==='berry'?3:5;
  assert(prepare(b,duration));advance(duration*20-1);
  assert(!prepare(b,'serve'));assert.equal(b.stage,'rest');
  advance(1);assert(prepare(b,'serve'));advance(18);assert.equal(b.flight,1);
  assert.equal(b.stage,'done');assert(!prepare(b,'serve'));
  let raw;
  const store={getItem:()=>raw,setItem:(_,v)=>{raw=v}};
  const book=memories(store);
  book.data.dish=fruit;const {items}=book.data;
  assert(pickUp(items,'kitchen','tray'));
  assert(putDown(items,'pavilion',preview(items.tray,'pavilion')));
  book.save();const again=memories(store);
  assert.equal(again.data.items.tray.room,'pavilion');
  assert.equal(again.data.dish,fruit);
  again.choose('moon');assert.equal(again.data.dish,'pancakes');
  again.choose('rose');assert.equal(again.data.dish,fruit);
}
console.log('Board clearance, ingredients, stir queue, timer, serving, guest isolation and rooftop breakfast passed.');
