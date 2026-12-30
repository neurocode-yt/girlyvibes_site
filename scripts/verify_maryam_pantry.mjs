import assert from 'node:assert/strict';
import * as THREE from 'three';
import {hasSpace,pantryMotion,restorePantry,stops} from '../public/games/petal-lane/house/pantry-plan.mjs';
import {directions} from '../public/games/petal-lane/house/directions.mjs';
import {makePlan,createWalker} from '../public/games/petal-lane/house/layout.mjs';
import {near,memories} from '../public/games/petal-lane/house/journey.mjs';

const state=pantryMotion(),open={door:true,drawer:true},shut={door:false,drawer:false};
const zero={door:0,drawer:0,window:0};
assert.deepEqual(state(0,open,true,false),zero);
const mid=state(.2,open,true,false);
for(const part of Object.keys(stops)){
  assert(mid[part]>0&&mid[part]<stops[part]);
  assert(!hasSpace({x:21,z:0,floor:1},part));
  assert(!hasSpace({x:21,z:0,floor:0,flight:{}},part));
}
const reverse=state(.06,shut,false,false);
for(const key in stops)assert(reverse[key]<mid[key]);
assert.deepEqual(state(1,open,true,false),stops);
assert.deepEqual(state(.01,null,true,false),{...zero,window:stops.window});
assert.deepEqual(state(.01,shut,false,true),zero);
assert.deepEqual(state(.01,open,true,true),stops);

const plan=makePlan(),walker=createWalker(plan),p=walker.body,arrow=directions(plan);
Object.assign(p,{x:0,z:11.64,y:0});
for(let i=0;i<1200&&near(p)!=='pantry';i++){
  const [x,z]=arrow(p,'pantry'),len=Math.hypot(x-p.x,z-p.z);
  assert(len>.001);walker.travel(.042*(x-p.x)/len,.042*(z-p.z)/len);
}
assert.equal(near(p),'pantry');
for(const part in stops)assert(hasSpace(p,part));
Object.assign(p,{x:21.4,z:0});
for(let i=0;i<60;i++)walker.travel(.04,0);
assert(Math.abs(p.x-22.62)<.001);
assert(!hasSpace(p,'drawer'));assert(!hasSpace(p,'door'));assert(hasSpace(p,'window'));
assert.deepEqual(restorePantry({window:'yes',linen:'unknown'}),{window:false,linen:'lilac'});

// Build the same batched meshes as the browser. The shade texture and unused
// heart primitive do not need a DOM. Measure each moving instance in world space.
globalThis.THREE=THREE;
globalThis.Art={random:()=>()=>.5,texture:()=>new THREE.Texture(),heartGeometry:()=>new THREE.BufferGeometry()};
const {atelier}=await import('../public/games/petal-lane/house/atelier.mjs');
const {makePantry}=await import('../public/games/petal-lane/house/pantry.mjs');
const floor=new THREE.Group(),kit=atelier(floor),model=makePantry(kit,floor);
kit.finish();
function bounds(node){
  const box=new THREE.Box3(),m=new THREE.Matrix4();
  node.traverse(o=>{
    if(!o.isMesh)return;
    if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();
    for(let i=0;i<(o.isInstancedMesh?o.count:1);i++){
      if(o.isInstancedMesh)o.getMatrixAt(i,m);else m.identity();
      box.union(o.geometry.boundingBox.clone().applyMatrix4(m.premultiply(o.matrixWorld)));
    }
  });
  return box;
}
for(let i=0;i<=180;i++){
  const outward=i<=90;
  model.update(i?1/120:0,outward?open:shut,{window:outward,linen:'rose'},false);
  floor.updateMatrixWorld(true);
  const drawer=bounds(model.drawer);
  // Keep the drawer between the two shelves, below the stone counter.
  assert(drawer.min.y>.824&&drawer.max.y<1.038);
  assert(drawer.min.x>22.39&&drawer.max.x<23.78);
  assert(drawer.min.z>-.825&&drawer.max.z<.825);
  for(const {side,pivot} of model.doors){
    const door=bounds(pivot);
    assert(door.max.y<.7695&&door.min.y>.155);
    assert(door.min.x>22.19&&door.max.x<23.25);
    assert(side===1?door.min.z>0:door.max.z<0);
    assert(!drawer.intersectsBox(door));
  }
  for(const {side,sash} of model.windows){
    const pane=bounds(sash);
    assert(pane.min.y>1.266&&pane.max.y<3.99);
    assert(pane.min.x>23.92&&pane.max.x<25.75);
    assert(side===1?pane.min.z>.042:pane.max.z<-.042);
    assert(pane.min.z> -1.6&&pane.max.z<1.6);
  }
}

let raw;
const storage={getItem:()=>raw,setItem:(_,v)=>{raw=v}};
const book=memories(storage);
book.data.pantry={window:true,linen:'mint'};book.data.dish='berry';book.save();
const again=memories(storage);assert.deepEqual(again.data.pantry,book.data.pantry);
again.choose('moon');assert.deepEqual(again.data.pantry,restorePantry());
again.choose('rose');again.data.items.tray.room='pavilion';again.reset('kitchen');
assert.deepEqual(again.data.pantry,{window:false,linen:'mint'});assert.equal(again.data.dish,'berry');
again.data.items.tray.room='kitchen';again.reset('kitchen');
assert.deepEqual(again.data.pantry,restorePantry());assert.equal(again.data.dish,'pancakes');
console.log('East kitchen guide, physical sweep, safe stops, reversal, linens, guest resets and reload passed.');
