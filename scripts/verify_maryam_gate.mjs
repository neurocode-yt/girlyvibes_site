import assert from 'node:assert/strict';
import {gateSave,gateAction} from '../public/games/petal-lane/house/gate-plan.mjs';
import {memories,near} from '../public/games/petal-lane/house/journey.mjs';
import {makePlan,createWalker} from '../public/games/petal-lane/house/layout.mjs';
import {directions} from '../public/games/petal-lane/house/directions.mjs';
import {gateState,parkBike,enterCourt,leaveCourt} from '../public/games/petal-lane/house/approach.mjs';
const bad=gateSave({pouch:true,ribbon:'__proto__',latch:4,bow:1});
assert.deepEqual(bad,gateSave());
for(const dir of ['east','west']){
  const map=new Map(),storage={getItem:k=>map.get(k),setItem:(k,v)=>map.set(k,v)};
  const b=memories(storage),s=b.data.gate,v={};
  const act=id=>gateAction(s,v,id);
  assert(!act('take')&&!act('pouch')&&!act(dir));
  assert(act('key')&&v.locked);assert(act('latch')&&act('key')&&v.view==='peek');
  assert(act('bow')&&act('bell')&&s.bow&&v.ring===1);
  assert(act('stand')&&act('pouch')&&act('take'));assert(!act('take'));
  assert(act('put')&&act('take')&&act(dir));assert(!act(dir)&&s.ribbon===dir);
  b.choose('moon');assert.deepEqual(b.data.gate,bad);b.choose('rose');assert(b.save());
  const c=memories(storage);assert.deepEqual(c.data.gate,s);
  assert(act('untie')&&act('stand')&&!s.pouch);assert(c.reset('gate'));assert.deepEqual(c.data.gate,bad);
}
for(const connected of [true,false]){
  const plan=makePlan(connected),{body:p,travel}=createWalker(plan),guide=directions(plan);
  Object.assign(p,{x:0,y:0,z:11.64});
  for(let i=0;i<700&&near(p)!=='gate';i++){
    const [x,z]=guide(p,'gate'),d=Math.hypot(x-p.x,z-p.z);
    travel((x-p.x)*.04/d,(z-p.z)*.04/d);
  }
  assert.equal(near(p),'gate');
  if(!connected)continue;
  const site={x:-84,z:-298,gate:-261,halfGate:3.45};
  const s={x:site.x,z:site.gate+4,y:0,vy:0,riding:true,speed:13};
  assert.equal(gateState(site,s),'park');parkBike(s);assert(!s.riding&&!s.speed);
  s.z-=4.03;assert.equal(gateState(site,s),'enter');enterCourt(site,s,p);
  assert.equal(near(p),'gate');for(let i=0;i<6;i++)travel(0,.04);
  leaveCourt(site,p,s);assert.equal(gateState(site,s),'');
  s.riding=true;assert.equal(gateState(site,s),'');
  s.vz=1;assert.equal(gateState(site,s),'');
  s.vz=-.02;assert.equal(gateState(site,s),'park');
  s.z=site.gate;s.vz=0;assert.equal(gateState(site,s),'park');
}
console.log('Gate guide, bike stop, guest lanterns, latch, bow, bell, ribbon transfers and return passed.');
