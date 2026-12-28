import assert from 'node:assert/strict';
import {forecast,forecasts,sheltered,pawTrail} from '../public/games/petal-lane/house/weather-plan.mjs';
import {makePlan,createWalker} from '../public/games/petal-lane/house/layout.mjs';
for(const [key,en,ar] of forecasts){assert(en&&ar);assert.equal(forecast(key),key)}
for(const bad of ['','hail','__proto__',null,undefined,0])assert.equal(forecast(bad),'auto');
for(const [x,y,z,cover] of [[1,0,4,true],[-6.9,-.4,25,true],[6,-.7,25,false],[1,14.4,4,false],
  [15.7,-.96,28,true],[-15,-.96,25,true],[4,9.6,19,false],[0,-.96,35,false],[0,0,18,true]]){
  assert.equal(sheltered({x,y,z},false),cover);
}
for(const open of [true,false])assert.equal(sheltered({x:2,y:14.4,z:12},open),open);
for(const linked of [false,true]){
  const walker=createWalker(makePlan(linked)),p=walker.body;
  for(const [x,z] of [[0,35.64],[0,29.7],[-6.9,29.7],[-6.9,23.6],[-6.9,18.65],[0,18.65],[0,-3.6],[15.2,-3.6],[15.2,-5.45]]){
    const dx=x-p.x,dz=z-p.z,n=Math.ceil(Math.hypot(dx,dz)/.16);
    for(let i=0;i<n;i++)walker.travel(dx/n,dz/n);
    assert(Math.hypot(p.x-x,p.z-z)<.01);
  }
}
const trail=pawTrail(),walk=(x,z=34,dt=.05,sky='snow')=>trail.update({x,y:-.96,z},dt,sky,false);
walk(0);walk(.34);walk(.68);
assert(trail.prints[0].z<34&&trail.prints[1].z>34);
walk(9);walk(9);assert.equal(trail.prints.length,2);
walk(-6.9,23);walk(-6.9,23.4);assert.equal(trail.prints.length,2);
for(let i=0;i<3600;i++)walk(Math.sin(i*.17)*3);
assert.equal(trail.prints.length,32);assert.equal(walk(0,34,24).length,0);
walk(.35);assert.equal(walk(.71,34,.05,'rain').length,0);
walk(1.07,34,.05,'rain');assert.equal(walk(1.07,34,7,'rain').length,0);
assert.equal(walk(2,34,.05,'clear').length,0);
console.log('Weather choices, sheltered routes, 3,600 kitten steps, expiry, memory bound and linked paths passed.');
