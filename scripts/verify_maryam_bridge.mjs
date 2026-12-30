import assert from 'node:assert/strict';
import {companion} from '../public/games/petal-lane/house/kitten.mjs';
import {rise,makePlan,spots} from '../public/games/petal-lane/house/layout.mjs';
import {near} from '../public/games/petal-lane/house/journey.mjs';

const [f,x,z]=spots.guest;
const walls=makePlan().walls.filter(w=>w.h>0&&w.y<=rise+.6&&w.y+w.h>rise);
let checks=0;
for(const fps of [20,30,60,120])for(const still of [true,false])for(let j=0;j<32;j++){
  const a=j*Math.PI/16;
  const p={x,y:rise,z,floor:f},cat=companion(p);
  const tick=(dx,dz)=>{
    p.x=x+dx;p.z=z+dz;
    const {at,pace}=cat.tick(1/fps,false,false,still);
    assert(Math.hypot(at.x-x,at.z-z)<1);
    assert(Math.hypot(at.x-p.x,at.z-p.z)>.59,JSON.stringify({fps,still,j,p,at}));
    for(const w of walls)assert(Math.abs(at.x-w.x)>=w.w/2+.22||Math.abs(at.z-w.z)>=w.d/2+.22);
    if(still)assert.equal(pace,0);
    checks++;
  };
  for(let d=2;d>=0;d-=6.08/fps)tick(Math.sin(a)*d,Math.cos(a)*d);
  tick(0,0);
  assert.equal(near(p),'guest');
  for(let i=0;i<fps*3;i++){
    const r=Math.min(.96,i*2/fps),theta=a+i*2/fps;
    tick(r*Math.sin(theta),r*Math.cos(theta));
  }
  cat.toggle();assert(cat.following);
}
assert.deepEqual(spots.guest,[f,x,z]);
console.log('Bridge steps, circling, reduced motion, clearance, greeting and unchanged pickup across '+checks+' frames passed.');
