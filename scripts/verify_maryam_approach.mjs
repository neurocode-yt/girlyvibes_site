// Node, no browser or dependencies. Uses the same Catmull–Rom samples, town
// pickup list, water and terrain functions as the playable garden.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const folder=new URL('../public/games/petal-lane/',import.meta.url);
function valley(search) {
  const ctx=vm.createContext({AbortController,location:{search},URLSearchParams,localStorage:{getItem:()=>null,setItem:()=>{}}});
  for(const file of ['vendor/three.min','routes','cavern-route','wave-rides','swimming',
    'high-dive','shore','cycling','park','sky-clock','wardrobe','state']){
    vm.runInContext(readFileSync(new URL(file+'.js',folder),'utf8'),ctx,{filename:file});
  }
  return vm.runInContext('({Valley,Town,StarPark,Cavern})',ctx);
}

const {Valley,Town,StarPark,Cavern}=valley('');
const x=-84, z=-298, gate=z+37;
const boxGap=(a,b)=>Math.hypot(Math.max(0,Math.abs(a-x)-24),Math.max(0,z-23-b,b-gate));
const roadGap=Math.min(...Valley.roads.flatMap(r=>r.points.map(p=>boxGap(p.x,p.z)-r.width/2)));
const coinGap=Math.min(...Town.coins.map(c=>boxGap(c.x,c.z)));
const waterGap=Math.min(...Valley.ponds.map(([a,b,r])=>boxGap(a,b)-r));
const chestGap=Math.min(...Valley.secrets.map(p=>boxGap(p.x,p.z)));
assert(roadGap>0&&coinGap>1.05&&waterGap>0&&chestGap>1.85);
const join=Valley.roads.find(r=>r.points.some(p=>Math.hypot(p.x-x,p.z+223)<.5));
assert(join&&join.points.some(p=>Math.hypot(p.x,p.z+120)<.5));
for(let i=0;i<=152;i++) {
  const b=-223-i*.25;
  assert.equal(StarPark.height(x,b),0);
  assert(Cavern.clearance(x,b)>1);
}
console.log('West fork to court: 38 m at grade 0,',Town.coins.length,'original coins.');
console.log('Minimum parcel clearances (m)',{roadGap,coinGap,waterGap,chestGap});
