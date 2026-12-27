// Run with node scripts/verify_petal_cat.mjs. No browser or player saves needed.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
const dir = new URL('../public/games/petal-lane/', import.meta.url);
const store = new Map();
let now=Date.UTC(2026,11,28);
class GameDate extends Date { static now(){return now;} }
const context = vm.createContext({ AbortController,Date:GameDate,
  localStorage: {getItem:k=>store.get(k)??null, setItem:(k,v)=>store.set(k,v)},
  document: {createElement:()=>({getContext:()=>({
    fillRect(){},createRadialGradient:()=>({addColorStop(){}}),
  })})},
});
for (const f of ['vendor/three.min','art','cat-care','cat-model']) {
  vm.runInContext(readFileSync(new URL(f+'.js',dir),'utf8'),context,{filename:f});
}
const {CatCare,createKitten} = vm.runInContext('({CatCare,createKitten})',context);
const start=new Date(2026,11,28,12).getTime(),day=86400000;
const cat=CatCare.start(99);
assert(!cat.wear(1));
assert(!cat.adopt('Mimi',start));
cat.earn(100);
assert(!cat.adopt(' ',start));
assert(cat.adopt('مشمش',start));
assert(!cat.adopt('Mimi',start));
assert.equal(cat.balance(),0);
assert(!cat.wear(1));
for(const a of ['feed','brush','brush'])assert.equal(cat.care(a,start),0);
assert.equal(cat.care('play',start),15);
assert.equal(cat.care('nap',start),0);
assert.equal(cat.care('water',start),0);
assert(cat.health(start).every(v=>v===100));
assert(cat.health(start+30*day).every(v=>v===30));
assert.equal(cat.today(start+day).length,0);
for(const a of ['water','nap','play'])cat.care(a,start+day);
assert.equal(cat.balance(),30);
assert(cat.wear(1));assert(cat.wear(0));assert(cat.wear(1));
assert.equal(cat.balance(),5);
const reload=CatCare.start(0);
assert.equal(reload.data.name,'مشمش');
assert.equal(reload.data.worn,1);
assert.equal(reload.data.days,2);
reload.earn(100);assert.equal(reload.balance(),5);
reload.earn(125);assert.equal(reload.balance(),30);
assert(reload.rename('Lulu'));assert.equal(CatCare.start(0).data.name,'Lulu');
const rig=createKitten();
// Try the crown first to exercise non-sequential wardrobe previews.
const choices=CatCare.outfits.map((_,i)=>i).reverse();
const seen=new Set();
for(const i of choices){
  rig.dress(i);
  for(const action of [...CatCare.needs,'hug','pet','']){
    rig.pose(2.5,1,.5,action,1);
    rig.root.updateMatrixWorld();
    let draws=0,triangles=0;
    rig.root.traverseVisible(o=>{
      if(!o.isMesh)return;
      draws++;
      const geo=o.geometry;
      triangles+=geo.index.count/3;
      if(!seen.has(geo)){
        seen.add(geo);
        for(const attr of Object.values(geo.attributes))assert(attr.array.every(Number.isFinite));
        geo.computeBoundingSphere();
        assert(Number.isFinite(geo.boundingSphere.radius));
      }
      assert(o.matrixWorld.elements.every(Number.isFinite));
    });
    assert(draws>5&&draws<24);
    assert(triangles<75000,'Only one outfit should render at a time');
  }
}
for(const i of choices){
  rig.dress(i);
  rig.root.traverseVisible(o=>{if(o.isMesh)assert(seen.has(o.geometry),'Reuse cached outfits');});
}
// Measure the actual face surface through the transition, ignoring hidden hats.
let face;
rig.root.traverseVisible(o=>{if(o.isMesh&&o.material.map&&o.material.isMeshStandardMaterial)face=o;});
function faceHeight(action,dt){
  rig.pose(1,0,0,action,1,{},dt);
  rig.root.updateMatrixWorld();
  return face.matrixWorld.elements[13];
}
const sitting=faceHeight('');
const lowering=faceHeight('nap',.04);
const napping=faceHeight('nap');
assert(sitting>lowering && lowering>napping && napping>.24 && napping<.34);
assert.equal(faceHeight(''),sitting);

// Both eyes track a toy. During a greeting only the eye next to the lifted
// paw should close. The next ordinary frame must clear the wink and gaze.
const eyes=[];
let tail;
rig.root.traverseVisible(o=>{
  if(o.material?.isMeshBasicMaterial && o.material.map)eyes.push(o);
  if(o.morphTargetInfluences?.length)tail=o;
});
assert.equal(eyes.length,2);
assert(tail);
for(const morphs of Object.values(tail.geometry.morphAttributes)){
  for(const attr of morphs)assert(attr.array.every(Number.isFinite));
}
const bends=tail.morphTargetInfluences.slice();
for(const side of [-1,1]){
  rig.pose(2,0,0,'play',0,{lookX:side,lookY:.6});
  assert(eyes.every(eye=>eye.parent.visible && eye.material.map.offset.x*side<0));
  assert.notDeepEqual(tail.morphTargetInfluences,bends);
  rig.pose(2,0,0,'pet',1,{lookX:side,hello:1});
  for(const eye of eyes)assert.equal(eye.parent.visible,eye.parent.position.x*side<0);
}
rig.pose(1,0,0);
assert(eyes.every(eye=>eye.parent.visible && eye.material.map.offset.length()===0));
console.log('Kitten ownership, calendar, wardrobe, restart, tracking, wink and pose checks passed.');

// Trial credit is independent of the hunt and permanent purchases.
const {trialStart,trialEnd}=CatCare;
assert.equal(trialEnd-trialStart,86400000);
now=trialStart-1;
assert.equal(reload.balance(),30);
now++;
assert.equal(reload.balance(),1030);
assert(reload.wear(5));
assert.equal(CatCare.start(0).balance(),955);
now=trialEnd;
assert.equal(CatCare.start(0).balance(),30);
assert(!reload.wear(3));
store.clear();
now=trialStart;
const newcomer=CatCare.start(0);
assert.equal(newcomer.balance(),1000);
assert(newcomer.adopt('Mochi'));
assert(newcomer.wear(2));
newcomer.earn(15);
now=trialEnd-1;
assert.equal(CatCare.start(0).balance(),880);
now++;
assert.equal(newcomer.balance(),15);
assert.equal(CatCare.start(0).balance(),15);
assert.equal(newcomer.data.spent,0);
console.log('Trial wallet, reload, purchase and expiry checks passed.');
