import assert from 'node:assert/strict';
import {ballSave} from '../public/games/petal-lane/house/festive-plan.mjs';
import {placeSave,order,offer,clearPlace,request,inward,tableX,vaseX} from '../public/games/petal-lane/house/party-plan.mjs';
import {memories,key} from '../public/games/petal-lane/house/journey.mjs';
import {makePlan} from '../public/games/petal-lane/house/layout.mjs';
import {petalMask} from '../public/games/petal-lane/house/petals.mjs';

const walls=makePlan().walls;
let runs=0;
for(const i of [0,1]){
  const x=tableX(i);
  assert.equal(Math.sign(x-vaseX(i)),inward(i));
  assert(walls.some(w=>w.y===0&&w.x===x&&w.z===-14.56&&w.w>=1.06&&w.d>=.75));
  for(const bad of [undefined,null,'0',true,3,-1,3.5,[],{}]){
    assert.deepEqual(placeSave({drink:bad,sweet:bad,served:true},i),placeSave(null,i));
  }
  for(const party of [true,false])for(const swap of [true,false])
    for(const flower of [-1,0,1,2])for(const drink of [-1,0,1])for(const sweet of [-1,0,1]){
      const s=ballSave({party}),other=structuredClone(s.places[1-i]);
      s.flowers[i]=flower;
      const t=s.places[i]={drink,sweet,swap,served:false},n=order(t,i);
      const success=party&&flower!==-1&&drink===n&&sweet===1-n;
      assert.equal(request(s,i)==='ready',success);
      assert.equal(offer(s,i),success);
      assert.equal(offer(s,i),false);
      assert.equal(t.served,success);
      assert.deepEqual(ballSave(s),s);
      clearPlace(s,i);
      assert.equal(order(s.places[i],i),success?1-n:n);
      assert.equal(s.places[i].drink,-1);assert.equal(s.places[i].sweet,-1);
      assert.deepEqual(s.places[1-i],other);assert.equal(s.flowers[i],flower);
      runs++;
    }
}
const store={text:JSON.stringify({ball:{party:true,flowers:[0,1],chair:2,bows:31,ribbon:true}}),
  getItem:k=>k===key?store.text:null,setItem:(k,v)=>{assert.equal(k,key);store.text=v}};
const b=memories(store),s=b.data.ball;
assert.deepEqual(s.places,ballSave().places);
const petals=petalMask(b.data);
for(let j=0;j<11;j++)for(let i=0;i<2;i++){
  const t=s.places[i];if(t.served)clearPlace(s,i);
  const n=order(s.places[i],i);
  Object.assign(s.places[i],{drink:n,sweet:1-n});
  assert(offer(s,i));
}
assert.equal(petalMask(b.data),petals);
assert(b.save());
const copy=memories(store);
assert.deepEqual(copy.data.ball,s);
copy.choose('moon');assert.deepEqual(copy.data.ball,ballSave());
copy.choose('rose');assert.deepEqual(copy.data.ball,s);
copy.reset('ballroom');assert.deepEqual(copy.data.ball,ballSave({bows:31,chair:2,ribbon:true}));
console.log(runs+' party settings, mismatches, table clearance, replay, guest saves, old chair and ribbon passed.');
