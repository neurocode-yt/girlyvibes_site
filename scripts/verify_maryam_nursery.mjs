import assert from 'node:assert/strict';
import {makePlan,createWalker,lift,rise} from '../public/games/petal-lane/house/layout.mjs';
import {near,memories} from '../public/games/petal-lane/house/journey.mjs';
import {directions} from '../public/games/petal-lane/house/directions.mjs';
import {companion} from '../public/games/petal-lane/house/kitten.mjs';
import {petalMask} from '../public/games/petal-lane/house/petals.mjs';
import {nurserySave,tuck,visitCot} from '../public/games/petal-lane/house/nursery-plan.mjs';
import {loftSave,edit} from '../public/games/petal-lane/house/creative-plan.mjs';

assert.deepEqual(nurserySave({flap:1,tucked:true,square:-1,quilt:4}),nurserySave());
for(let i=0;i<4;i++){
  const raw=new Map([['petal-lane.companion.v1','care']]);
  const storage={getItem:k=>raw.get(k),setItem:(k,s)=>raw.set(k,s)};
  const b=memories(storage),s=b.data.nursery;
  s.quilt=i;s.flap=true;tuck(s);s.quilt=(i+2)%4;tuck(s);tuck(s);
  assert.equal(s.square,i);assert.equal(petalMask(b.data),128);
  b.choose('moon');assert.deepEqual(b.data.nursery,nurserySave());
  b.choose('rose');assert(b.save());const c=memories(storage);
  assert.deepEqual(s,c.data.nursery);assert(c.reset('nursery'));
  assert.deepEqual(c.data.nursery,nurserySave({square:i}));
  const film=loftSave();
  assert(edit(film,'print',null,{props:[0,1,2]}));assert(edit(film,'remove'));
  c.data.loft=film;c.reset('loft');assert.equal(petalMask(c.data),136);
  assert.equal(raw.get('petal-lane.companion.v1'),'care');
}
const plan=makePlan(),{body:p,travel}=createWalker(plan),guide=directions(plan);
for(const x of [lift.x,-12,7]){
  Object.assign(p,{floor:2,x,y:2*rise,z:lift.stop,flight:null});
  const pet=companion(p,true);
  for(let j=0;j<1300&&near(p)!=='nursery';j++){
    const [a,b]=guide(p,'nursery'),l=Math.hypot(a-p.x,b-p.z);
    assert(l>.005);travel(.05*(a-p.x)/l,.05*(b-p.z)/l);pet.tick(.012,false);
  }
  assert.equal(near(p),'nursery');
  let pose;
  for(let j=0;j<140;j++)pose=pet.tick(.05,false,true);
  assert(pose.nap);assert(Math.abs(pose.at.x-6.89)<.01);
  for(let j=0;j<140;j++)pose=pet.tick(.05,false);
  assert(!pet.visiting);assert(Math.hypot(p.x-pose.at.x,p.z-pose.at.z)<.05);
}
for(const n of [0,3,15,35,68,98,150]){
  const route=visitCot(p);
  for(let j=0;j<n;j++){
    const {at}=route(1/40,false,false);
    if(Math.abs(at.z+13.39)<.21)assert(Math.abs(at.x-8.44)<.04);
  }
  const result=route(0,true,true);
  assert(result.done&&result.at.x===p.x&&result.at.z===p.z);
}
console.log('Four quilts, Care square, first print, guided nursery routes, interrupted kitten walk, door clearance and guest isolation passed.');
