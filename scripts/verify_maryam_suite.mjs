// R23b. Round-trip every arrangement using the real save migration and slot
// switcher. No browser, localStorage or credentials are needed.
import assert from 'node:assert/strict';
import {memories,key,schoolRound} from '../public/games/petal-lane/house/journey.mjs';
import {suiteSave,swap,basin,fabrics} from '../public/games/petal-lane/house/suite-plan.mjs';
import {petalMask} from '../public/games/petal-lane/house/petals.mjs';

for(const order of [[1,1,2],[null,0,1],['0',1,2],[0,1],[0,1,2,3],{},null]){
  assert.deepEqual(suiteSave({order,color:9,tap:true,plug:true}),suiteSave());
}
const choices=[suiteSave()];
for(const s of choices){
  for(let piece=0;piece<3;piece++)for(let bay=0;bay<3;bay++){
    const copy=suiteSave(s);
    assert.equal(swap(copy,piece,bay),s.order[bay]!==piece);
    assert.equal(copy.order[bay],piece);
    if(!choices.some(a=>a.order.every((v,i)=>v===copy.order[i])))choices.push(copy);
  }
  assert(!swap(s,-1,0));assert(!swap(s,1,.5));assert(!swap(s,1,3));
}
assert.equal(choices.length,6);
let n=0;
for(const {order} of choices)for(const color of fabrics.keys())for(const lamp of [true,false]){
  const data=new Map([[key,JSON.stringify({lang:'ar',bedding:1})],['petal-lane.companion.v1','Coco']]);
  const storage={getItem:k=>data.get(k),setItem:(k,v)=>{assert.equal(k,key);data.set(k,v)}};
  const a=memories(storage);
  assert.deepEqual(a.data.decor,suiteSave());assert.equal(a.data.bedding,1);
  const result={order,color,lamp};
  a.data.decor=suiteSave(result);
  assert(schoolRound(a.data).zip(true));assert(a.save());
  assert(a.choose('moon'));assert.deepEqual(a.data.decor,suiteSave());
  a.data.decor.color=3;assert(a.save());
  const b=memories(storage);
  assert.equal(b.active,'moon');assert.equal(b.data.decor.color,3);
  assert(b.choose('rose'));assert.deepEqual(b.data.decor,result);
  assert.equal(petalMask(b.data),1);
  assert(b.reset('suite'));assert.deepEqual(b.data.decor,suiteSave());
  assert.equal(petalMask(b.data),1);assert.equal(b.data.lang,'ar');
  assert(b.choose('moon'));assert.equal(b.data.decor.color,3);
  assert.equal(data.get('petal-lane.companion.v1'),'Coco');n++;
}
for(const still of [false,true])for(const fps of [12,30,60,120]){
  const water=basin();
  function run(view,duration){
    let result;
    for(let i=0;i<duration*fps;i++){
      result=water(view,1/fps,still);
      assert(result.water>=0&&result.water<=1);
      if(still)assert.equal(result.phase,.5);
    }
    return result;
  }
  assert.equal(run({tap:true},2).water,0);
  assert.equal(run({tap:true,plug:true},4).water,1);
  assert.equal(run({plug:true},1).water,1);
  assert.equal(run({tap:true},4).water,0);
  assert.equal(run({tap:true,plug:true},1).water>0,true);
  const closed=run(null,2);
  assert.equal(closed.tap+closed.plug+closed.water,0);
}
console.log(n,'saved layouts, colour and light combinations, legacy defaults, malformed data, guest isolation, rewards and tap/drain passed.');
