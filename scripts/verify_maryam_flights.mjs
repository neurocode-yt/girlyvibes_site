import assert from 'node:assert/strict';
import {stops,limit,restoreFlight,addStop,direct,perform,advanceFlight,flightPose} from '../public/games/petal-lane/house/flight-plan.mjs';
import {theatreSave,theatreAction} from '../public/games/petal-lane/house/outings-plan.mjs';
import {temporaryStore} from '../public/games/petal-lane/house/playtest-plan.mjs';
import {memories} from '../public/games/petal-lane/house/journey.mjs';
assert.equal(limit,6);assert.equal(stops.length,5);
for(const raw of [null,false,{},'abc',[1.2],['1'],[-1],[5]])assert.deepEqual(restoreFlight(raw),[]);
assert.deepEqual(restoreFlight([0,4,4,3]),[0,4]);
assert.deepEqual(restoreFlight([1,0,1,0,1,0,1]),[1,0,1,0,1,0]);
assert.deepEqual(theatreSave({lights:3,flight:[8]}),theatreSave());
const s=theatreSave();
assert(!theatreAction(s,'lights'));assert(theatreAction(s,'tear'));
for(const i of [1,2,0,1]){assert(theatreAction(s,'lights'));assert.equal(s.lights,i)}
const draft={};direct(draft,s.flight);assert(!perform(draft));assert(addStop(s.flight,0));assert(!perform(draft));
assert(!addStop(s.flight,0));assert(!addStop(s.flight,'tower'));
for(const i of [3,1,2,0,4])assert(addStop(s.flight,i));
assert(!addStop(s.flight,3));assert(theatreAction(s,'return'));
assert.deepEqual(s.flight,[0,3,1,2,0,4]);assert(!s.torn);assert.equal(s.lights,1);
const storage=temporaryStore(),a=memories(storage);
a.data.theatre=s;assert(a.save());
const b=memories(storage);assert.deepEqual(b.data.theatre,s);
assert(b.choose('moon'));assert.deepEqual(b.data.theatre,theatreSave());
assert(b.choose('rose'));assert.deepEqual(b.data.theatre,s);
assert(b.reset('theatre'));assert.deepEqual(b.data.theatre,theatreSave());
let journeys=0;
for(let i=0;i<5;i++)for(let j=0;j<5;j++){
  if(i===j)continue;
  for(const rate of [15,30,60,120]){
    const v={};direct(v,[i,j]);assert(perform(v));const start=flightPose(v);
    assert.equal(start.x,stops[i].x);assert.equal(start.y,stops[i].y);
    v.paused=true;advanceFlight(v,10,false);assert.deepEqual(start,flightPose(v));v.paused=false;
    for(let f=0;f<4*rate&&v.page!=='finale';f++){
      advanceFlight(v,1/rate,false);const p=flightPose(v);
      assert(Object.values(p).every(Number.isFinite));
      assert(p.y>=1.31&&p.y<3.55&&p.x>=-2.39&&p.x<=2.33);
    }
    assert.equal(v.page,'finale');
    const end=flightPose(v);
    assert(Math.abs(end.x-stops[j].x)<1e-8&&Math.abs(end.y-stops[j].y)<1e-8);
    assert.equal(end.rest>.99,j===4);
    assert(perform(v));assert.deepEqual(flightPose(v),start);journeys++;
  }
}
const motion={};direct(motion,s.flight);perform(motion);
for(let i=0;i<5;i++){
  assert(!advanceFlight(motion,300,true));assert.equal(motion.leg,i);
  assert.equal(flightPose(motion).x,stops[s.flight[i]].x);
  assert(advanceFlight(motion,0,true,true));
}
assert.equal(motion.page,'finale');
console.log(journeys+' routes at four rates, cue limits, pause, replay, six still frames, guest saves and ticket return passed.');
