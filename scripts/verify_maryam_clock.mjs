import assert from 'node:assert/strict';
import {clockSpot,clockMotion,restoreClock,setClock,daylight,tappedHour,timeForPreview}
  from '../public/games/petal-lane/house/clock-plan.mjs';
import {makePlan,createWalker,rise,lift} from '../public/games/petal-lane/house/layout.mjs';
import {directions} from '../public/games/petal-lane/house/directions.mjs';
import {near,memories} from '../public/games/petal-lane/house/journey.mjs';

const sky=Object.freeze({minute:912.75,weather:'rain',held:true});
for(const bad of [-15,1440,16,NaN,Infinity,'0'])assert.deepEqual(restoreClock({minute:bad,open:'yes'}),restoreClock());
const clock=restoreClock(),tick=clockMotion();
for(let n=-48;n<=144;n++){
  setClock(clock,n*15);
  assert.equal(clock.minute,(n+96)%96*15);
  const m=tick(clock,.05,true);
  assert.equal(m.day,daylight(clock.minute));
  assert.equal(timeForPreview('clock',clock,sky),sky.minute);
  assert.equal(timeForPreview('hallPreview',clock,sky),clock.minute);
  assert(Math.abs(m.sunX**2+m.sunY**2-1)<1e-8);
  assert(Math.abs(m.hour*12-m.hand)<1e-8);
}
for(let i=0;i<24;i++){
  const a=i*Math.PI/6;
  assert.equal(tappedHour(Math.sin(a),Math.cos(a),i*60),i*60);
}
const midnight=clockMotion(),before=midnight({minute:1425,open:false},.016,false);
const after=midnight({minute:0,open:true},.016,false);
assert(after.minute>before.minute&&after.minute<1440);
assert(after.opening>0&&after.opening<1);
assert.equal(midnight({minute:0,open:false},.016,true).opening,0);
assert.equal(daylight(720),1);assert.equal(daylight(0),0);

const values=new Map(),store={getItem:k=>values.get(k),setItem:(k,v)=>values.set(k,v)};
const book=memories(store);
book.data.roof.clock={minute:990,open:true};
assert(book.save());assert(book.choose('butterfly'));assert.deepEqual(book.data.roof.clock,restoreClock());
assert(book.save());
const next=memories(store);assert(next.choose('rose'));assert.deepEqual(next.data.roof.clock,{minute:990,open:true});

for(const connected of [true,false]){
  const plan=makePlan(connected),guide=directions(plan),{body:p,travel}=createWalker(plan);
  Object.assign(p,{x:lift.x,y:3*rise,z:lift.stop,floor:3});
  for(const id of ['clock','sundial','clock','lanterns','clock','pavilion','clock','telescope']){
    for(let i=0;i<3000&&near(p)!==id;i++){
      const [x,z]=guide(p,id),d=Math.hypot(x-p.x,z-p.z);
      assert(d>0);
      travel((x-p.x)*.05/d,(z-p.z)*.05/d);
    }
    assert.equal(near(p),id);
  }
  const [,x,z]=clockSpot;
  for(const side of [-1,1]){
    Object.assign(p,{x,z:z+4*side});
    for(let i=0;i<220;i++)travel(0,-side*.036);
    assert(side*(p.z-z)>1.6,'The visitor must stop before the doors and glass.');
    p.x=side<0?-16.63:-9.17;p.z=z+4*side;
    for(let i=0;i<200;i++)travel(0,-side*.04);
    assert(Math.abs(p.z-(z-4*side))<1e-5);
  }
}
console.log('Clock passage, glass, miniature clearance, click, model time, midnight, guests and independent lighting passed.');
