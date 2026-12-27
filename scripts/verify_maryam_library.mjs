import assert from 'node:assert/strict';
import * as THREE from 'three';
import {restoreFlowers,catalogue,stories} from '../public/games/petal-lane/house/stories.mjs';
import {makePlan,createWalker,spots} from '../public/games/petal-lane/house/layout.mjs';
import {directions} from '../public/games/petal-lane/house/directions.mjs';
import {memories,near} from '../public/games/petal-lane/house/journey.mjs';

assert.equal(catalogue({}).length,3);
assert.equal(catalogue({minutes:1}).length,2);
assert.deepEqual(catalogue({topic:'Nature',minutes:1}),[]);
for(const s of stories){
  assert(spots[s.room]);
  for(const line of [s.title,s.topic,s.mood,s.link,...s.pages]){
    assert(/[a-z]/i.test(line[0]));assert(/[\u0600-\u06ff]/.test(line[1]));
  }
  assert.deepEqual(catalogue({minutes:s.minutes,mood:s.mood[0],topic:s.topic[0]}),[s]);
}
assert.deepEqual(restoreFlowers({beans:5,tarts:-1,note:2.1,other:1}),{});
assert.deepEqual(restoreFlowers({beans:0,tarts:2,note:'0'}),{beans:0,tarts:2});
let raw=null;
const store={getItem:()=>raw,setItem:(_,s)=>{raw=s}};
let book=memories(store);
book.data.bookmarks={beans:4,tarts:0};
assert(book.choose('moon'));assert.deepEqual(book.data.bookmarks,{});
book.data.bookmarks={note:1};assert(book.save());book=memories(store);
assert(book.reset('kitchen'));assert.equal(book.data.bookmarks.note,1);
assert(book.reset('library'));assert.deepEqual(book.data.bookmarks,{});
assert(book.choose('rose'));assert.deepEqual(book.data.bookmarks,{beans:4,tarts:0});

const plan=makePlan(),walker=createWalker(plan),p=walker.body,arrow=directions(plan);
Object.assign(p,{x:0,z:11.64,y:0});
for(let i=0;i<1100&&near(p)!=='library';i++){
  const [x,z]=arrow(p,'library'),len=Math.hypot(x-p.x,z-p.z);
  assert(len>.001);walker.travel(.042*(x-p.x)/len,.042*(z-p.z)/len);
}
assert.equal(near(p),'library');
for(let i=0;i<80;i++)walker.travel(0,-.03);
assert(Math.abs(p.z-(spots.library[2]+1.82))<.002);

// A canvas stub leaves colour and type checks to Chromium. Use the actual
// hinges and paper geometry for the length, opening and reversal checks.
globalThis.THREE=THREE;
const ctx=new Proxy({measureText:t=>({width:t.length*16}),createLinearGradient:()=>({addColorStop(){}})},
  {get:(target,key)=>target[key]??(()=>{})});
globalThis.Art={random:()=>()=>.5,texture:()=>new THREE.Texture({getContext:()=>ctx}),heartGeometry:()=>new THREE.BufferGeometry()};
const {atelier}=await import('../public/games/petal-lane/house/atelier.mjs');
const {storyLibrary,curl}=await import('../public/games/petal-lane/house/library.mjs');
const floor=new THREE.Group(),kit=atelier(floor),model=storyLibrary(kit,floor);
kit.finish();
const reader={book:stories[1],page:4},b=model.books[1];
function tick(n=1,reduce=false){
  for(let i=0;i<n;i++)model.update(.01,reader,book.data,reduce);
}
tick(21);assert(b.binding.position.z>.72&&b.hinge.rotation.y===0);
tick(58);assert(b.hinge.rotation.y<0&&b.hinge.rotation.y>-Math.PI);
tick(28);assert(model.flower.visible);assert.equal(b.hinge.rotation.y,-Math.PI);
reader.page=3;tick(21);assert(model.front.m.visible);assert(!model.flower.visible);
reader.page=4;tick(24);assert(model.flower.visible);assert(!model.front.m.visible);
const attr=model.front.m.geometry.attributes.position;
for(let i=0;i<=100;i++){
  curl(attr,i/100);let length=0;
  for(let k=1;k<attr.count/2;k++){
    assert(attr.getZ(k)>=.0049);
    length+=Math.hypot(attr.getX(k)-attr.getX(k-1),attr.getZ(k)-attr.getZ(k-1));
  }
  assert(Math.abs(length-.381)<1e-6);
}
book.data.lang='ar';reader.page=0;tick(1,true);
assert(!model.front.m.visible&&!model.flower.visible);
reader.book=null;tick(1,true);assert(!model.spread.visible);assert(b.binding.position.equals(b.home));
assert(b.mark.visible);
reader.ringing=true;assert(!model.update(.13,reader,book.data,false));
assert(model.bell.position.y<1.02);assert(model.update(.42,reader,book.data,false));
console.log('Library walk, filters, guest flowers, cover stops, paper length, reversal, reduced motion and map bell passed.');
