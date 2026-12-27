import assert from 'node:assert/strict';
import {createWalker,makePlan,lift,rise} from '../public/games/petal-lane/house/layout.mjs';
import {directions} from '../public/games/petal-lane/house/directions.mjs';
import {memories,near,key} from '../public/games/petal-lane/house/journey.mjs';
import {aligned,dialAngle,dialHit,dialSpot,dialTarget,openDrawer,restoreDial,sunHour,takeSeal}
  from '../public/games/petal-lane/house/sundial-plan.mjs';

for(let h=6;h<=18;h++){
  const a=dialAngle(h);
  assert.equal(dialHit(.91*Math.sin(a),-.91*Math.cos(a)),h);
  assert(aligned(h,sunHour(h*60,'clear')));
  assert(!aligned(h+1,sunHour(h*60,'clear')));
}
assert.equal(dialHit(0,.8),null);assert.equal(dialHit(0,0),null);
assert.deepEqual(restoreDial({marker:9.1,seal:1}),{marker:9,seal:false});
assert.deepEqual(restoreDial({marker:999}),restoreDial());
for(const weather of ['rain','clouds','snow','clear']){
  for(const minute of [0,359,360,791,915,1079,1080,1081,1305]){
    const hour=sunHour(minute,weather);
    const live=weather==='clear'&&minute>=360&&minute<=1080;
    assert.equal(hour!==null,live);
    const view={open:false},dial={marker:15,seal:false};
    assert(!takeSeal(dial,view));
    assert.equal(openDrawer(dial,dialTarget(hour,false),view),live&&Math.round(hour)===15);
    assert(openDrawer(dial,dialTarget(hour,true),view));
    assert(takeSeal(dial,view));assert(!takeSeal(dial,view));
  }
}

const values=new Map([[key,JSON.stringify({roof:{beds:[{color:5,turn:1}]}})]]);
const store={getItem:k=>values.get(k),setItem:(k,v)=>values.set(k,v)};
let book=memories(store);
assert.deepEqual(book.data.roof.dial,restoreDial());
book.data.roof.dial={marker:15,seal:true};assert(book.save());
for(const guest of ['moon','butterfly']){
  assert(book.choose(guest));assert.deepEqual(book.data.roof.dial,restoreDial());assert(book.save());
}
book=memories(store);assert(book.choose('rose'));
assert.deepEqual(book.data.roof.dial,{marker:15,seal:true});
assert.equal(book.data.roof.beds[0].color,5);book.clear();
assert.deepEqual(book.data.roof.dial,restoreDial());

for(const linked of [false,true]){
  const plan=makePlan(linked),{body:p,travel}=createWalker(plan),guide=directions(plan);
  const [,dx,dz]=dialSpot;
  for(const [x,z] of [[lift.x,lift.stop],[-17.86,-3],[17.86,-3],[-12.5,23.9]]){
    Object.assign(p,{x,z,y:3*rise,floor:3});
    for(const id of ['sundial','swing','sundial','lanterns','sundial','telescope']){
      for(let i=0;i<2800&&near(p)!==id;i++){
        const [tx,tz]=guide(p,id),d=Math.hypot(tx-p.x,tz-p.z);
        assert(d>.001,'Guide stopped short of '+id);
        travel((tx-p.x)*.05/d,(tz-p.z)*.05/d);
        assert.equal(p.floor,3);
      }
      assert.equal(near(p),id);
    }
  }
  Object.assign(p,{x:dx,z:dz+3.1});
  for(let i=0;i<80;i++)travel(0,-.05);
  assert(p.z>dz+2.32);assert.equal(near(p),'sundial');
}
console.log('Sundial shadow, all stops, brass sun, drawer clearance, routes, single seal and guest saves passed.');
