import assert from 'node:assert/strict';
import {memories} from '../public/games/petal-lane/house/journey.mjs';
import {moments,routineSave,openRoutine,pickMoment,replay,advanceRoutine} from '../public/games/petal-lane/house/routine.mjs';
const empty=[null,null,null];
assert.deepEqual(routineSave(),empty);
assert.deepEqual(routineSave({0:1}),empty);
assert.deepEqual(routineSave([-1,'0',true]),empty);
assert.deepEqual(routineSave([1,0,2,1]),[1,0,null]);
assert.deepEqual(moments.map(m=>m.minute),[420,960,1200]);
for(let bits=0;bits<8;bits++){
  const expected=moments.map((_,i)=>(bits>>i)&1);
  const plan=routineSave(),v=openRoutine(plan,'bed');
  assert(!pickMoment(plan,v,2));assert(!replay(plan,v,false));
  for(let i=0;i<3;i++){
    assert.equal(v.slot,i);
    assert(pickMoment(plan,v,expected[i]));
  }
  assert.deepEqual(plan,expected);
  assert(replay(plan,v,false));assert(!pickMoment(plan,v,0));
  assert(!advanceRoutine(v,3.9,false));
  assert(advanceRoutine(v,.11,false));assert.equal(v.slot,1);
  assert(advanceRoutine(v,1,true));assert(v.paused);
  assert(!advanceRoutine(v,20,false));assert.equal(v.slot,1);
  assert(advanceRoutine(v,0,true,true));assert.equal(v.slot,2);
  assert(advanceRoutine(v,0,true,true));assert(!v.replaying);
  assert.deepEqual(plan,expected);
}
const files=new Map(),store={getItem:k=>files.get(k)??null,setItem:(k,v)=>files.set(k,v)};
const book=memories(store);
book.data.routine=[0,1,0];assert(book.choose('moon'));
assert.deepEqual(book.data.routine,empty);
book.data.routine[1]=0;assert(book.save());
const restored=memories(store);
assert.deepEqual(restored.data.routine,[null,0,null]);
assert(restored.choose('rose'));assert.deepEqual(restored.data.routine,[0,1,0]);
assert(restored.reset('school'));assert.deepEqual(restored.data.routine,[0,1,0]);
assert(restored.reset('suite'));assert.deepEqual(restored.data.routine,empty);
assert(restored.choose('moon'));assert.deepEqual(restored.data.routine,[null,0,null]);
console.log('All eight plans, recovery, manual playback, guest isolation and suite reset passed.');
