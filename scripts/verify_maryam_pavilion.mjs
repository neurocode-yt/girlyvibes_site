import assert from 'node:assert/strict';
import {makePlan,createWalker,rise,lift} from '../public/games/petal-lane/house/layout.mjs';
import {directions} from '../public/games/petal-lane/house/directions.mjs';
import {near} from '../public/games/petal-lane/house/journey.mjs';
import {swingMotion} from '../public/games/petal-lane/house/pavilion-plan.mjs';

const plan=makePlan(),{body:p,travel}=createWalker(plan),guide=directions(plan);
Object.assign(p,{x:lift.x,y:3*rise,z:lift.stop,floor:3});
for(const room of ['swing','pavilion','swing','bridge','pavilion','telescope']){
  for(let i=0;i<3000&&near(p)!==room;i++){
    const [x,z]=guide(p,room),d=Math.hypot(x-p.x,z-p.z);
    assert(d>0);
    travel((x-p.x)*.05/d,(z-p.z)*.05/d);
  }
  assert.equal(near(p),room);
}
for(const dt of [.086,.016,.003]){
  const m=swingMotion();
  let moved=false;
  for(let i=0;i<2000;i++){
    if(i%20===0)m.push();
    const {angle,yaw,cloth}=m.move(dt,true,1,true,false);
    moved ||= Math.abs(angle)>.02;
    assert(Math.abs(angle)<=.215&&yaw<=Math.PI/4&&cloth>0&&cloth<=1);
  }
  assert(moved);
  for(let t=0;t<12;t+=dt)m.move(dt,false,0,false,false);
  const still=m.move(dt,false,0,false,false);
  assert(Math.max(Math.abs(still.angle),Math.abs(still.yaw),still.cloth)<.0001);
  m.push();
  assert.deepEqual(m.move(dt,true,-1,true,true),{angle:0,yaw:-Math.PI/4,cloth:1});
}
console.log('Roof routes, swing and table clearance, damped movement, swivel and reduced motion passed.');
