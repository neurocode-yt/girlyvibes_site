// Node, no browser or dependencies. Uses the same Catmull–Rom samples, town
// pickup list, water and terrain functions as the playable garden.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const folder=new URL('../public/games/petal-lane/',import.meta.url);
function valley(search) {
  const ctx=vm.createContext({AbortController,location:{search},URLSearchParams,localStorage:{getItem:()=>null,setItem:()=>{}}});
  for(const file of ['vendor/three.min','routes','cavern-route','wave-rides','swimming',
    'high-dive','shore','cycling','park','sky-clock','wardrobe','state','cameras']){
    vm.runInContext(readFileSync(new URL(file+'.js',folder),'utf8'),ctx,{filename:file});
  }
  return vm.runInContext('({Valley,Town,StarPark,Cavern,createCamera})',ctx);
}

const {Valley,Town,StarPark,Cavern}=valley('?house=0');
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

import {gateState,parkBike,enterCourt,leaveCourt,gardenBarriers} from '../public/games/petal-lane/house/approach.mjs';
import {makePlan,createWalker} from '../public/games/petal-lane/house/layout.mjs';
const connected=valley('');
for(const query of ['?lang=en','?lang=ar','?start=path','?house=1&start=path']){
  const {Valley:v}=valley(query);
  assert.equal(v.destinations.house?.x,x,query);
  assert.equal(v.destinations.house.name,query==='?lang=ar'?'بيت مريم':'Maryam’s House');
}
assert.equal(Valley.destinations.house,undefined);
assert.equal(JSON.stringify(connected.Town.coins),JSON.stringify(Town.coins));
assert.equal(JSON.stringify(connected.Valley.secrets),JSON.stringify(Valley.secrets));
const site=connected.Valley.house;
assert.deepEqual([site.x,site.z,site.gate,site.fork],[x,z,gate,-223]);
const town=connected.Town, s=town.state;
gardenBarriers(site,town.barrier);
const walk=(forward=1)=>town.update(1/90,{motion:()=>({right:0,forward,sprint:false})},()=>{});
for (const ride of [false,true]) {
  s.riding=ride;
  town.travel('house');
  const sky=s.sky;s.sky.held=true;s.sky.weather='rain';
  let parked=false;
  const {body:p,travel}=createWalker(makePlan(true));
  for(let i=0;i<1200;i++){
    walk();
    const status=gateState(site,s);
    if(status==='park'){parkBike(s);parked=true}
    if(status==='enter'){enterCourt(site,s,p);break}
  }
  assert.equal(parked,ride);assert(!s.riding);
  assert(Math.abs(p.z-37)<.09&&Math.abs(p.x)<.01);
  assert(Math.abs(s.z-p.z-site.z)<.001);
  assert(Math.abs(s.y-p.y-site.y)<.025);
  for(let i=0;i<830;i++)travel(0,-.03);
  assert(p.z<13&&p.y===0&&p.floor===0);
  for(let i=0;i<850&&p.z<=37.08;i++)travel(0,.03);
  assert(p.z>37.08);leaveCourt(site,p,s);
  for(let i=0;i<1100;i++)walk(-1);
  assert(s.z>site.fork-2);
  assert.equal(s.sky,sky);assert(s.sky.held&&s.sky.weather==='rain');
  for(const side of [-1,1]){
    Object.assign(p,{x:9*side,z:35,y:-.96});
    for(let i=0;i<90;i++)travel(0,.04);
    assert(p.z<37,'Outside the gate, the balustrade must block the path.');
  }
}
console.log('Both approaches, dismount, hall, exit, rails and unchanged pickup IDs passed.');

// Single directions and stick gestures settle onto one world bearing.
// The next forward input must continue along the new heading.
for(const fps of [30,60,120]){
  const dt=1/fps;
  for(const [right,forward] of [[1,0],[-1,0],[0,-1],[-.6,.8]]){
    const camera=connected.createCamera();
    town.travel('house');
    const stick=Math.abs(right)===.6;
    const tick=(right,forward,stick)=>{
      town.update(dt,{motion:()=>({right,forward,stick})},()=>{});
      camera.follow(s,dt);
      const {position,rotation}=camera.view;
      const dx=position.x-s.x,dz=position.z-s.z;
      assert(Math.abs(dx*Math.cos(s.facing)-dz*Math.sin(s.facing))<1e-6);
      assert(dx*Math.sin(s.facing)+dz*Math.cos(s.facing)<0);
      assert(Math.cos(rotation.y-s.facing)<-.999999);
    };
    const initial=s.yaw,expected=initial-Math.atan2(right,forward);
    for(let i=0;i<2*fps;i++){
      const last=s.yaw;
      tick(right,forward,stick);
      assert(Math.abs(s.yaw-last)<=4.2*dt+1e-8);
    }
    assert(Math.cos(s.yaw-expected)>.99999);
    const x=s.x,z=s.z;
    tick(0,0,false);
    for(let i=0;i<fps/2;i++)tick(0,1,false);
    const dx=s.x-x,dz=s.z-z;
    assert(-dx*Math.sin(expected)-dz*Math.cos(expected)>1);
    assert(Math.abs(dx*Math.cos(expected)-dz*Math.sin(expected))<.01);
  }
  for(const side of [-1,1]){
    town.travel('house');
    const step=(right,forward)=>town.update(dt,{motion:()=>({right,forward})},()=>{});
    const x=s.x,z=s.z;
    connected.Valley.turnKey(s,side>0?'ArrowRight':'KeyA');
    for(let i=0;i<fps;i++)step(0,0);
    assert(Math.abs(s.yaw+side*.36)<.001&&s.x===x&&s.z===z);
    const initial=s.yaw;
    for(let i=0;i<fps;i++){
      const yaw=s.yaw;
      step(side,1);
      assert((s.yaw-yaw)*side<0&&Math.abs(s.yaw-yaw)<2.41*dt);
    }
    assert((initial-s.yaw)*side>2.25&&Math.hypot(s.x-x,s.z-z)>2);
    const heading=s.yaw;
    for(let i=0;i<fps;i++)step(0,1);
    assert.equal(s.yaw,heading);
  }
}
const visitor={x,z:gate,y:0,pitch:0,yaw:.3,moveYaw:null};
const {body:guest}=createWalker(makePlan(true));
const startBearing=Valley.walkDirection(visitor,-.6,.8,.05,true);
enterCourt(site,visitor,guest);
assert.equal(guest.walkRemaining,visitor.walkRemaining);
assert.deepEqual(Valley.walkDirection(guest,-.6,.8,.05,true),startBearing);
leaveCourt(site,guest,visitor);
assert.equal(visitor.walkRemaining,guest.walkRemaining);
assert.deepEqual(Valley.walkDirection(visitor,-.6,.8,.05,true),startBearing);
console.log('Rear camera, held turns and continuous stick bearing through both sides of the gate passed.');

import {companion} from '../public/games/petal-lane/house/kitten.mjs';
import {rise} from '../public/games/petal-lane/house/layout.mjs';
const {body:p,travel}=createWalker(makePlan(true));
Object.assign(p,{x:0,z:-14,floor:-1,y:-rise});
const pet=companion(p,true);
function to(x,z,blocked=false){
  const dx=x-p.x,dz=z-p.z,n=Math.ceil(Math.hypot(dx,dz)/.042);
  for(let i=0;i<n;i++){
    const y=p.y;
    travel(dx/n,dz/n);
    assert(Math.abs(y-p.y)<.01);
    const {at}=pet.tick(1/60,false);
    assert(Math.hypot(at.x-p.x,at.y-p.y,at.z-p.z)<1.36);
  }
  if(!blocked)assert(Math.hypot(x-p.x,z-p.z)<.01,JSON.stringify(p));
}
for(const end of [1,-1]){
  to(0,-20);to(0,-25,true);assert(p.z> -23);
  to(0,-20);to(end*22,-20);to(end*22,-26);
  to(0,-26);assert(Math.abs(p.y+rise/2)<.01);
  to(0,-20,true);assert(p.z< -23);
  to(0,-32,true);assert(p.z> -29);to(0,-26);
  to(5*end,-26);to(-22*end,-26);
  to(-22*end,-20);to(0,-20);to(0,-14);
  assert.equal(p.floor,end===1?0:-1);
}
console.log('Archive to Grand Hall, reverse, mid-ramp turn, terrace guards and pet passed.');
