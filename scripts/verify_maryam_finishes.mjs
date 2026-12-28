import assert from 'node:assert/strict';
import * as T from 'three';
import {surfaceLibrary,surfaceOf} from '../public/games/petal-lane/house/finishes.mjs';
globalThis.THREE=T;
const {ink}=await import('../public/games/petal-lane/house/atelier.mjs');
const labels=['brass','oak','limestone','silk','velvet','glass'];
let calls=0;
const brush=new Proxy({createLinearGradient:()=>({addColorStop(){}})},{get:(t,k)=>t[k]??(()=>{calls++})});
const mats=surfaceLibrary(T,{random:()=>()=>.5,texture:(w,h,draw)=>{
  assert.equal(w*h,16384);draw(brush,w,h);return new T.Texture();
}});
const six=Object.values(mats).filter(m=>m.map);
assert.deepEqual(six.map(m=>m.name),labels);assert.equal(new Set(six.map(m=>m.map)).size,6);
assert(new Set(six.map(m=>m.shininess)).size===6&&calls>5000);
assert(six.every(m=>m.map.anisotropy<=2&&m.specular.r<.6));
assert(mats.glass.emissiveMap===mats.glass.map);
for(const [name,primitive,size,explicit,want] of [
  ['brass','beam',1,null,'gold'],['oak','box',.5,null,'oak'],['cream','post',4,null,'limestone'],
  ['cream','box',.25,null,'matte'],['velvet','bud',.3,'silk','velvet'],['pink','bud',1,'silk','silk'],
  ['gold','box',1,'light','light'],['brass','film',1,'rain','rain']
])assert.equal(surfaceOf(ink,primitive,ink[name],size,explicit),want);
console.log('Six unique swatches, soft highlights, explicit finishes, cloth, column and trim assignments passed.');
