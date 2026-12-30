// Walk continuous routes. An isolated still at either end of a doorway
// won't catch a one-frame jump or a camera that crosses a wall in between.
import assert from 'node:assert/strict';
import {makePlan,createWalker,flights,rise,ground,lift} from '../public/games/petal-lane/house/layout.mjs';
import {elevator} from '../public/games/petal-lane/house/journey.mjs';
import {secretFlight} from '../public/games/petal-lane/house/secret-plan.mjs';
import {destinations} from '../public/games/petal-lane/house/floorplan.mjs';
import {followCamera,nearDoors} from '../public/games/petal-lane/house/clearance.mjs';

const plan=makePlan(true),{body:p,travel,boom}=createWalker(plan);
plan.ball.update(true,null,null,1,true);
plan.passage.update({open:true},null,null,1,true);
let count=0,maxStep=0,maxTilt=0;
function start(x,z,f,yaw,pitch){
  Object.assign(p,{x,z,y:f===0&&z>17?ground(x,z):f*rise,floor:f,flight:null,yaw,pitch});
}
function track(name,dt,first,still,minDistance=0,limit=13){
  const camera=followCamera();
  let last;
  return (open=1)=>{
    const a=camera.sample(p,boom,open,dt,first,still);
    const x=a.x-p.x,y=a.y-p.y-1.51,z=a.z-p.z;
    const where=name+' at '+[p.x,p.y,p.z].map(n=>n.toFixed(2)).join(', ');
    if(first)assert(a.fp&&Math.hypot(x,y,z)<1e-6,where);
    else{
      assert(Math.hypot(x,z)>=minDistance,where+' lost the player');
      // Two landings back directly onto a room wall. By the time we
      // clear that wall the player should be fully visible again.
      if(p.flight&&p.z<p.flight.start-1.7)assert.equal(a.visibility,1,where);
      // Sweep the actual final pose, including any easing, back to the eyes.
      if(Math.hypot(x,y,z)>.001)assert.equal(boom(p,x,y,z,open),1,where+' blocked');
    }
    if(last){
      const move=Math.hypot(a.x-last.x,a.y-last.y,a.z-last.z);
      const tilt=Math.abs(a.pitch-last.pitch);
      assert(move<=limit*dt,where+' moved '+move);
      assert(tilt<=1.25*dt,where+' rotated '+tilt);
      if(minDistance&&dt===1/60){
        maxStep=Math.max(maxStep,move);maxTilt=Math.max(maxTilt,tilt);
      }
    }
    last=a;count++;
    return a;
  };
}
for(const s of [...flights,secretFlight])for(const dir of [1,-1]){
  for(const [dt,speed,first,still,pitch] of [
    [1/60,3.082,false,false,.105],[1/60,3.082,false,true,.04],
    [1/30,6.072,false,false,.049],[1/60,3.082,true,false,.105],
  ]){
    const upper=dir===1?0:1;
    start(s.center(upper),upper?s.end-.85:s.start+.85,s.level+upper,upper?Math.PI:0,pitch);
    const sample=track('stairs '+[s.side,s.level,dir,speed],dt,first,still,first?0:.75);
    const steps=Math.ceil(speed*dt/.052);
    sample();
    for(let i=0;i<Math.ceil(10.7/(speed*dt));i++){
      for(let j=0;j<steps;j++)travel(0,-dir*speed*dt/steps,1);
      sample();
    }
    assert.equal(p.floor,s.level+1-upper);assert.equal(p.flight,null);
  }
}
// The camera can graze a lamp while the player is following the outside
// curve. Cross both edges facing both ways and reverse on the last steps.
for(const s of flights.filter(s=>s.central))for(const side of [-1,1]){
  for(const yaw of [0,Math.PI])for(const margin of [.36,.48]){
    start(s.center(0)+side*(s.width/2-margin),s.start+.45,0,yaw,.105);
    const sample=track('curved rail '+[s.side,side,yaw,margin],1/60,false,false,2);
    sample();
    for(const [direction,frames] of [[-1,16],[1,16],[-1,198],[1,198]]){
      for(let frame=0;frame<frames;frame++){
        travel(0,direction*.05,1);sample();
      }
      assert.equal(p.floor,frames===198&&direction<0?1:0);
    }
    assert.equal(p.flight,null);
  }
}
for(const dir of [1,-1]){
  start(0,dir===1?36:10,0,dir===1?0:Math.PI,.105);
  const sample=track('court and front steps',1/60,false,false,4.4,4);
  let open=0;
  for(let i=0;i<510;i++){
    travel(0,-dir*.05,open);
    open+=(Number(nearDoors(p))-open)*(1-Math.exp(-8/60));
    sample(open);
  }
  assert(dir===1?p.z<11:p.z>35);
  for(const {id,f,door:[x,z,dx,dz]} of destinations){
    start(x-dir*.62*dx,z-dir*.62*dz,f,Math.atan2(-dir*dx,-dir*dz),.04);
    const cross=track(id,1/60,false,false);
    for(let i=0;i<25;i++){
      cross();travel(dir*dx*.05,dir*dz*.05,1);
    }
    assert(Math.hypot(p.x-x-dir*.63*dx,p.z-z-dir*.63*dz)<.01,id+' blocked');
  }
  start(-dir*2.4,16,0,0,.04);
  const sidestep=track('sliding past jamb',1/60,false,false);
  const horizon=sidestep().pitch;
  for(let i=0;i<106;i++){
    travel(dir*.05,0,1);
    assert.equal(sidestep().pitch,horizon,'The wall tilted the camera');
  }
  for(const fps of [30,60,120]){
    start(0,16,0,0,.04);
    const sprint=track('sprint past doorpost',1/fps,false,false,0,17);
    for(let i=0;i<fps;i++){
      assert.equal(sprint().pitch,horizon);
      const steps=Math.ceil(6.072/fps/.052);
      for(let j=0;j<steps;j++)travel(dir*6.072/fps/steps,0,1);
    }
  }
  start(3.25,8.95,0,dir===1?0:Math.PI,.105);
  const pass=track('walking across the hall',1/60,false,false);
  for(let i=0;i<117;i++){pass();travel(.051,0,1)}
  start(3.25,-4.4,1,dir===1?0:Math.PI,.105);
  const level=track('walking past the stair in first person',1/60,true,false);
  for(let i=0;i<117;i++){assert.equal(level().pitch,p.pitch);travel(.051,0,1)}
}
// Check the low balcony rail at the steepest part of the upward look.
start(0,20.9,2,Math.PI,.04);
const balcony=followCamera();
const look=()=>balcony.sample(p,boom,1,.05,false,true);
assert(!look().fp);
p.yaw=0;p.pitch=.87;
for(let i=0;i<3;i++)look();
assert(look().fp);
p.pitch=.04;
for(let i=0;i<30;i++)look();
assert.equal(look().visibility,1);
for(const [x,z,f] of [[6.25,7,0],[6.25,-3,1],[-2.15,16,0],[15,-5.45,0],[20.6,-14.7,2]]){
  for(const dir of [1,-1]){
    start(x,z,f,0,.105);
    const turn=track('orbit',1/60,false,false,0,18);
    for(let i=0;i<=162;i++){turn();p.yaw+=dir*2.35/60}
  }
}
for(const yaw of [0,-1.1,Math.PI,7.85]){
  start(lift.x,lift.stop,0,yaw,.105);
  const car=elevator(p,{cab:{position:{y:0}},gates:[]}),lens=followCamera();
  const sample=()=>lens.sample(p,boom,0,1/60,false,false,car.boarding);
  let a=sample();
  assert(car.go(2));
  while(car.active){
    const heading=p.yaw;
    car.tick(1/60);
    const b=sample();
    assert(Math.abs(p.yaw-heading)<.05,'Lift turn snapped');
    assert(Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z)<.22,'Lift camera jumped');
    if(p.z< -6.5)assert(b.fp,'Camera outside cabin');
    a=b;count++;
  }
  assert.equal(p.floor,2);
  assert(Math.abs(Math.cos(p.yaw)+1)<1e-6);
}
console.log(count,'continuous camera samples on 11 staircases, 30 thresholds, court, turns and lift rides passed.');
console.log('Largest 60 Hz step on stairs and front approach',maxStep.toFixed(3),'m, pitch',(maxTilt*180/Math.PI).toFixed(2),'degrees.');
