import assert from 'node:assert/strict';
import * as THREE from 'three';
import {cart,cartX,restorePaper,pieces,finished,movePaper,matchTask,turnSubject,repeatPaper} from '../public/games/petal-lane/house/subject-plan.mjs';
import {spots,makePlan,createWalker} from '../public/games/petal-lane/house/layout.mjs';
import {near,memories} from '../public/games/petal-lane/house/journey.mjs';
import {temporaryStore} from '../public/games/petal-lane/house/playtest-plan.mjs';

const blank=restorePaper();
assert.deepEqual(restorePaper({subject:3,open:1,quarters:38,bee:1.2,river:-1}),blank);
assert.deepEqual(restorePaper(['__proto__']),blank);
for(const invalid of [undefined,NaN,1.2,Infinity,'1',null,-1,8]){
  const p=restorePaper();
  assert(!turnSubject(p,invalid));assert(!matchTask(p,invalid));
  assert.deepEqual(p,blank);assert(matchTask(p,0));assert(!movePaper(p,invalid));
}
for(let mask=0;mask<16;mask++){
  const p=restorePaper();assert(!movePaper(p,0));assert(matchTask(p,0));
  for(let i=0;i<4;i++)if(mask&1<<i)assert(movePaper(p,i));
  assert.equal(p.quarters,mask);assert.equal(finished(p,0),[7,11,13,14].includes(mask));
  assert.equal(pieces(p),mask.toString(2).replaceAll('0','').length);
}
const storage=temporaryStore(),book=memories(storage),paper=book.data.paper;
for(let id=0;id<3;id++){
  assert(turnSubject(paper,id));assert(!matchTask(paper,(id+1)%3));assert(matchTask(paper,id));
  for(let i=0;i<[3,2,3][id];i++){
    if(id>0)assert(!movePaper(paper,i+1));
    assert(movePaper(paper,i));assert(book.save());
    assert.deepEqual(memories(storage).data.paper,paper);
  }
  assert(finished(paper,id));
}
for(let id=0;id<3;id++){
  const replay=restorePaper(paper);turnSubject(replay,id);repeatPaper(replay);
  for(let i=0;i<3;i++)assert.equal(finished(replay,i),id!==i);
}
for(const guest of ['moon','butterfly']){
  assert(book.choose(guest));assert.deepEqual(book.data.paper,blank);
}
assert(book.choose('rose'));assert.deepEqual(book.data.paper,paper);
const complete=restorePaper(paper);
assert(book.reset('kitchen'));assert.deepEqual(book.data.paper,complete);
assert(book.reset('library'));assert.deepEqual(book.data.paper,blank);

// Walk along the entire brass track in both versions of the house.
const [,x,z]=spots.library;
for(const link of [true,false]){
  const plan=makePlan(link);
  const barrier=plan.walls.find(w=>w.x===x+(cart.rest+cart.dock)/2&&w.z===z+cart.depth);
  assert(barrier?.camera&&barrier.h>1.7);
  for(let i=0;i<=42;i++){
    const {body:p,travel}=createWalker(plan);
    Object.assign(p,{x:x+cart.dock-.45+i*.033,z:-13.46,y:0,floor:0});
    for(let j=0;j<52;j++)travel(0,-.04);
    assert(p.z>=barrier.z+barrier.d/2+.355);
    assert.equal(near(p),'subjects');
    for(let j=0;j<48;j++)travel(0,.03);
    assert(p.z> -13.01);
  }
}
// Use the real Three hinges. Verify both stops, an interrupted return,
// wheel arc, reduced motion and no new geometry on replay.
globalThis.THREE=THREE;
const g=new Proxy({},{get:(o,k)=>o[k]??(()=>{})});
globalThis.Art={random:()=>()=>.5,texture:(w,h,paint)=>{paint(g,w,h);return new THREE.Texture()},heartGeometry:()=>new THREE.BufferGeometry()};
g.createLinearGradient=g.createRadialGradient=()=>({addColorStop(){}});
const {atelier}=await import('../public/games/petal-lane/house/atelier.mjs');
const {bookCart}=await import('../public/games/petal-lane/house/book-cart.mjs');
const group=new THREE.Group(),kit=atelier(group),model=bookCart(kit,group);kit.finish();
let total=0;group.traverse(()=>total++);
const s=restorePaper();
for(const hz of [15,30,60,120]){
  model.update(0,null,s,true);
  for(let f=0;f<=2*hz;f++){
    model.update(1/hz,f<hz/3||f>hz*.5?{}:null,s,false);
    const u=model.base.position.x;
    assert.equal(u,cartX(model.arrival));
    assert(u>=cart.dock-1e-6&&u<=cart.rest);
    for(const w of model.wheels)assert(Math.abs(w.rotation.z*cart.wheel+u-cart.rest)<1e-7);
  }
  assert.equal(model.arrival,1);
  for(let i=0;i<3;i++){
    turnSubject(s,i);model.update(0,{},s,true);
    assert(!model.page.visible);
    matchTask(s,i);
    for(let j=0;j<hz;j++)model.update(1/hz,{},s,false);
    assert.equal(model.open,1);assert(model.page.visible);
    assert.equal(model.models[i].targets.length,[4,2,3][i]);
    const dial=model.menu.targets.find(t=>t.id==='choose'+i);
    const top=dial.node.localToWorld(dial.point.clone());
    assert(top.y>1.505&&Math.abs(top.x-(cart.dock-.319))<1e-5);
    for(let j=0;j<3;j++){movePaper(s,j);model.update(.04,{},s,true)}
    repeatPaper(s);
  }
}
model.update(.01,null,s,true);
assert.equal(model.arrival,0);assert(!model.page.visible);
group.updateMatrixWorld(true);
group.traverse(o=>{total--;assert(o.matrixWorld.elements.every(Number.isFinite))});
assert.equal(total,0);
console.log('Three subjects, 16 fraction patterns, 86 track approaches, four animation rates, three guests, selective reset and replay passed.');
