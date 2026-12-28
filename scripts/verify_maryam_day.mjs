import assert from 'node:assert/strict';
import {hostAt,withinGreeting} from '../public/games/petal-lane/house/host-plan.mjs';
import {lightAt} from '../public/games/petal-lane/house/day-plan.mjs';
import {rise,makePlan,createWalker} from '../public/games/petal-lane/house/layout.mjs';

const plan=makePlan(),{body:p,travel}=createWalker(plan);
let prev=hostAt(0),steps=0,flights=0;
Object.assign(p,{x:prev.x,y:0,z:prev.z});
const visits=[];
for(let i=0;i<=28800;i++){
  const m=i/20,q=hostAt(m);
  assert(Math.hypot(q.x-prev.x,q.y-prev.y,q.z-prev.z)<.057);
  const before=p.flight;
  travel(q.x-prev.x,q.z-prev.z);
  if(!before&&p.flight)flights++;
  assert(Math.hypot(q.x-p.x,q.y-p.y,q.z-p.z)<.002,'Route mismatch at minute '+m+' '+JSON.stringify(p));
  for(const w of plan.walls){
    if(q.y+.06<w.y||q.y>=w.y+w.h-.02)continue;
    assert(Math.abs(w.x-q.x)>=w.w/2+.36||Math.abs(w.z-q.z)>=w.d/2+.36);
  }
  if(q.moving)steps++;
  else if(visits.at(-1)!==q.id)visits.push(q.id);
  assert(!withinGreeting({...p,y:q.y+rise},q));
  prev=q;
}
assert.equal(flights,4);
assert.deepEqual(visits,['desk','kitchen','studio','kitchen','desk','kitchen','desk']);
assert(withinGreeting({x:-3.6,z:12.15,y:0},hostAt(980)));
assert(!withinGreeting({x:18.35,z:7,y:2*rise},hostAt(700)));
for(const weather of ['rain','snow','clouds','clear']){
  let last=lightAt(0,weather);
  for(let minute=1;minute<=1440;minute++){
    const v=lightAt(minute,weather);
    for(const key of ['shutters','sun','lamps','direct','dusk']){
      assert(v[key]>=0&&v[key]<=1);assert(Math.abs(last[key]-v[key])<.05);
    }
    assert(Math.abs(v.x-last.x)<.05);assert(Math.abs(v.z-last.z)<.05);
    last=v;
  }
  assert.deepEqual(last,lightAt(0,weather));
}
assert.equal(lightAt(300).shutters,0);assert.equal(lightAt(400).shutters,1);
assert.equal(lightAt(720).lamps,0);assert.equal(lightAt(1250).lamps,1);
assert(lightAt(1040).z>lightAt(800).z+1);
assert(lightAt(810,'clouds').direct<lightAt(810).direct);
assert(lightAt(780).x>0&&lightAt(480).x<0);
console.log('Full day, 28,800 intervals,',steps,'walking intervals, four flights, three greetings, four weather cycles, shutters and sunset passed.');
