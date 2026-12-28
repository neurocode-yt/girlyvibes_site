// R10b. The sign serves both sides of the arch. The carried items retain
// their original table-local transforms during the crossing.
import assert from 'node:assert/strict';
import {kitchenPath} from '../public/games/petal-lane/house/cooking-visit.mjs';
import {near,memories} from '../public/games/petal-lane/house/journey.mjs';
import {makePlan,createWalker,lift} from '../public/games/petal-lane/house/layout.mjs';
import {directions} from '../public/games/petal-lane/house/directions.mjs';
import {companion} from '../public/games/petal-lane/house/kitten.mjs';
import {pickUp} from '../public/games/petal-lane/house/placement.mjs';

for(const lang of ['ar','en','',null,'xx']){
  const url=new URL(kitchenPath(lang),'https://example.org');
  assert.equal(url.pathname,'/games');assert.equal(url.hash,'#kitchen');
  assert.equal(url.searchParams.get('lang'),lang==='ar'?'ar':'en');
}
for(const {x,z} of [{x:lift.x,z:lift.stop},{x:15.6,z:8.44},{x:0,z:12}]){
  const plan=makePlan(),guide=directions(plan),{travel,body:p}=createWalker(plan);
  Object.assign(p,{x,z,y:0});
  for(let i=0;i<1800&&near(p)!=='service';i++){
    const [a,b]=guide(p,'service'),d=Math.hypot(a-p.x,b-p.z);
    assert(d>.001);
    travel((a-p.x)*.05/d,(b-p.z)*.05/d);
  }
  assert.equal(near(p),'service');
}
let trips=0;
for(const guest of ['rose','moon','butterfly'])for(const dish of ['berry','apricot']){
  let raw;
  const store={getItem:()=>raw,setItem:(_,value)=>raw=value};
  const book=memories(store),plan=makePlan(),{body:p,travel}=createWalker(plan);
  book.choose(guest);book.data.dish=dish;
  assert(pickUp(book.data.items,'kitchen','tray'));assert(book.save());
  Object.assign(p,{x:19,z:10.36,y:0});
  const friend=companion(p,true);
  for(const side of [1,-1]){
    for(let i=0;i<77;i++){
      travel(0,.04*side);friend.tick(.015,false);
      assert.equal(near(p),'service');
    }
    let at;
    for(let i=0;i<23;i++)at=friend.tick(.05,false).at;
    assert((p.z-11.9)*side>1.5&&(at.z-11.9)*side>.8);
    const reload=memories(store);
    assert.equal(reload.active,guest);assert.equal(reload.data.dish,dish);
    assert.deepEqual(reload.data.items.tray,book.data.items.tray);trips++;
  }
}
console.log(trips,'service arch crossings, both breakfasts, three slots, three guided approaches and kitchen locale passed.');
