import {cart,librarySpot,cartSpot} from './subject-plan.mjs';
import {cameraReach} from './clearance.mjs';
import {vanity,alcove,guardSuite} from './suite-plan.mjs';
import {guardDestinations,gallerySpots,guardFurnishings} from './floorplan.mjs';
import {gateSpot} from './gate-plan.mjs';
import {crib,guardNursery} from './nursery-plan.mjs';
import {festiveSpots,festiveWalls} from './festive-plan.mjs';
import {outings,protectOutings} from './outings-plan.mjs';
import {creativeSpots,guardCreative} from './creative-plan.mjs';
import {guardWinter,winterSpots} from './winter-plan.mjs';
import {guardGrotto,grottoSpot} from './grotto-plan.mjs';
import {secretSpots,guardPassage,secretFlight} from './secret-plan.mjs';
import {guardSalon,salonSpots} from './salon-plan.mjs';
import {guardPost,stations} from './post-plan.mjs';
import {clockSpot} from './clock-plan.mjs';
import {dialSpot} from './sundial-plan.mjs';
import {archiveSpot} from './letters.mjs';
import {pantry,eastWall} from './pantry-plan.mjs';
import {guardPavilion,swing} from './pavilion-plan.mjs';
import {tables} from './placement.mjs';
import {terraceWalls,walkTerrace} from './terrace.mjs';
import {guardRoof,onRoof,scopeZ} from './roof-plan.mjs';
// Metres. Positive z faces the front court. Every storey shares one frame.
export const rise = 4.8;
export const levels = [
  ['B', 'Garden vaults', 'الحديقة السفلية'],
  ['G', 'Grand Hall', 'البهو الكبير'],
  ['1', 'Rose Bridge', 'جسر الورد'],
  ['2', 'My Suite', 'جناحي'],
  ['R', 'Observatory', 'المرصد'],
];
export const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
export const lift = { x: 15.2, z: -8.5, stop: -5.45 };
export const spots = {
  ...gallerySpots,
  vanity,alcove,service:[0,19,11.9],
  gate:gateSpot,nursery:crib,...festiveSpots,...outings,...creativeSpots,...winterSpots,grotto:grottoSpot,swing,pantry,...secretSpots,...salonSpots,...stations,...tables,archive:archiveSpot,library:librarySpot,subjects:cartSpot,
  clock:clockSpot,sundial:dialSpot,
  bridge:[3,0,23.9], lanterns:[3,-11.7,26.54],
  fountain: [0, 6.6, 26], desk: [0, -3.69, 10.7], school: [1, -14.6, 2],
  bed: [2, -5.75, 1.62], suite: [2, -6, 9.3], telescope: [3, 0, scopeZ], guest: [1, -3.4, -4.5],
};
export function flight(side, central, level) {
  const start = central ? 7 : -4;
  const width = central ? 3.3 : 3.6;
  return {
    side, level, central, width, start, end: start - 9,
    center: t => side * (central ? 6.25 + 1.45 * Math.sin(Math.PI * t) : 20.6),
  };
}
export const flights = [-1,1].flatMap(side => [
  flight(side,true,0), ...[-1,0,1,2].map(level => flight(side,false,level)),
]);
export function makePlan(connected=false) {
  const walls = [];
  function block(x, z, w, d, y, h, camera = true) {
    const wall={x,z,w,d,y,h,camera};walls.push(wall);return wall;
  }
  // Upper slabs have openings for both stair towers and the lift.
  for (let f = -1; f <= 3; f++) {
    const y = f * rise;
    for (const side of [-1, 1]) {
      block(side * 24, 0, .45, 34, y, f === 3 ? 1.18 : rise);
      block(side * 19, -8.5, .16, 9, y, 1.2);
      block(side * 22.25, -8.5, .16, 9, y, 1.2);
    }
    for (const sign of [-1, 1]) {
      if(f===3&&sign===1)continue;
      const gap = (f === 0 || (f === 2 && sign > 0) || (f === -1 && sign < 0)) ? 2.85 : 0;
      for (const side of [-1, 1]) block(side*(12+gap/2), sign*17, 24-gap,.42,y,f===3 ? 1.18 : rise);
    }
    block(lift.x,lift.z,3.52,3.8,y,rise);
    if (f < 3) for (const side of [-1,1]) {
      // The gallery arches have real open bays, clear of the stair landings.
      for (const z of [-14.7,-8.2,-2,4.3,10.6,16.6]) block(side*10.3,z,1.03,1.03,y,rise);
    }
  }
  for (const side of [-1,1]) {
    block(side*10.3,7.5,.26,18.9,rise,1.18);
  }
  block(0,-6.33,5.34,.62,rise,4.8);
  block(0,-2,9.1,.23,rise,1.18);
  for (const side of [-1,1]) block(side*9.2,-2,2.2,.2,rise,1.18);
  for (const id of ['desk','school','suite','telescope','fountain']) {
    const [f,x,z] = spots[id];
    const [w,d] = id==='fountain' ? [5.15,5.15] : id==='telescope' ? [1.5,1.5] : [3.3,1.35];
    block(x,z,w,d,f*rise-(id==='fountain'?1:0),id==='fountain'?2.2:1.4,false);
  }
  block(archiveSpot[1],archiveSpot[2]+.52,4.19,2.04,-rise,3.94);
  block(spots.library[1],spots.library[2]+.94,2.45,1.04,0,1.48);
  // The brass tracks enclose the full sweep, including both wheel stops.
  block(cartSpot[1],cartSpot[2],cart.width+cart.rest-cart.dock,cart.length,0,1.775);
  block(eastWall-.51,0,1.02,3.76,0,1.19);
  for(const [f,x,z] of Object.values(tables))block(x,z,2.46,1.26,f*rise,1.05,false);
  block(spots.bed[1],spots.bed[2],4.21,4.57,2*rise,4.15);
  for(const s of [-1,1])block(spots.bed[1]+s*2.88,spots.bed[2]-1.7,1.1,1,2*rise,2.1);
  block(0,21.4,18,.22,2*rise,1.2);
  for (const side of [-1,1]) block(side*9,19.2,.22,4.4,2*rise,1.2);
  for (const f of [-1,0]) {
    for (const side of [-1,1]) block(side*24,-20,.25,6,f*rise,1.2);
  }
  for (const side of [-1,1]) {
    block(side*23.7,27,.3,20,-1,1.3);
    block(side*17.85,18.02,4.68,4.82,-1,16);
    block(side*4.8,34,.6,.6,-1,4);
  }
  // The leaves park against the façade. Reserve their two shallow
  // returns, leaving the full crossway to the west ramp unobstructed.
  for(const f of [0,2])for(const side of [-1,1]){
    block(side*3.47,17.23,1.65,.71,f*rise,4.3);
    block(side*4.94,17.48,1.51,.85,f*rise,4.3);
  }
  guardDestinations(block,rise);
  guardSuite(block,rise);
  guardNursery(block,rise);
  protectOutings(block,rise);
  guardWinter(block,rise);
  guardCreative(block,rise);
  guardGrotto(block,rise);
  guardPost(block,rise);
  guardSalon(block,rise);
  guardRoof(block,3*rise);
  guardPavilion(block,3*rise);
  terraceWalls(block,rise);
  if(connected){
    for(const side of [-1,1])block(side*13.725,37,20.55,.3,-1,1.3);
  }else block(0,37,48,.3,-1,1.3);
  const ball=festiveWalls(block,rise),passage=guardPassage(block,rise);
  guardFurnishings(block,rise);
  return {walls,block,connected,ball,passage};
}
export function ground(x,z) {
  if (z <= 19.2 && x>=-8.8 && x<=3.6) return 0;
  if (x>=-3.6 && x<=3.6) return -clamp((z-19.2)/2.4,0,1)*.96;
  if (x>=-8.8 && x<=-5) return -clamp((z-19.2)/8.8,0,1)*.96;
  return -.96;
}
export function createWalker(plan) {
  const body = {x:0, y:-.96, z:32.2, floor:0, flight:null, yaw:0, pitch:.12};
  const r = .36;
  const routes=flights.concat(secretFlight);
  function travel(dx,dz,open=1) {
    const p = body;
    let x=p.x+dx, z=p.z+dz;
    const f=p.floor;
    if(walkTerrace(p,x,z,rise))return;
    // Enter a flight only from an end. Slide along the rail if approaching sideways.
    if (!p.flight) {
      for (const stair of routes) {
        if (f!==stair.level && f!==stair.level+1) continue;
        if (stair.central && f!==0 && f!==1) continue;
        const half=stair.width/2;
        // The unopened stair is sealed behind two solid bookcases.
        if(stair.secret&&!plan.passage.passable)continue;
        const a=stair.start,b=stair.end;
        if (z<=b || z>=a) continue;
        const cx=stair.center((a-z)/9);
        if (Math.abs(x-cx)>half+r) continue;
        if (p.z>=a || p.z<=b) {
          const up = p.z>=a;
          if (Math.abs(x-cx)<half-.08 && f===stair.level+(up?0:1)) {
            p.flight=stair;
            break;
          }
          // At stacked stairs, the other flight on this floor may own this end.
          if (!stair.central && ((up && f<3)||(!up && f>-1))) continue;
          z = up ? a : b;
        } else if (!stair.central || f===0) {
          x=cx+Math.sign(p.x-cx)*(half+r);
        }
      }
    }
    if (p.flight) {
      const s=p.flight;
      const u=clamp((s.start-z)/9,0,1);
      const old=clamp((s.start-p.z)/9,0,1);
      const margin=s.width/2-r;
      x=s.center(u)+clamp(x-s.center(old),-margin,margin);
      p.y=(s.level+u)*rise;
      if (u===0 || u===1) { p.floor=s.level+u; p.flight=null; }
      p.x=x; p.z=z;
      return;
    }
    // Keep feet on the gallery when approaching its open central atrium.
    if (f===1 && z>-2 && Math.abs(x)<10.3)
      z=p.z<=-2 ? -2 : p.z, x=p.z<=-2 ? x : p.x;
    if ((f===0||f===2) && Math.abs(z-17)<.45 && Math.abs(x)<3 && open<.65) z=p.z>17?17.46:16.54;
    if (f===0 && z>=17 && Math.abs(ground(x,z)-ground(p.x,p.z))>.16) {
      if (Math.abs(ground(p.x,z)-ground(p.x,p.z))>.16) z=p.z;
      else x=p.x;
    }
    for (const w of plan.walls) {
      if (f*rise < w.y-.06 || f*rise >= w.y+w.h-.01) continue;
      const rx=w.w/2+r, rz=w.d/2+r;
      if (Math.abs(x-w.x)>=rx || Math.abs(z-w.z)>=rz) continue;
      if (Math.abs(p.x-w.x)>=rx-.0001) x=w.x+(p.x<w.x?-rx:rx);
      else z=w.z+(p.z<w.z?-rz:rz);
    }
    if(f===3&&!onRoof(x,z))return;
    p.x=clamp(x,-23.43,23.43);
    p.z=clamp(z,f===0||f===-1?-23:-16.42,f===0?(plan.connected?37.6:36.45):f===2?20.92:f===3?28.3:16.42);
    p.y=f===0&&p.z>17?ground(p.x,p.z):f*rise;
  }
  const boom=(p,dx,dy,dz,open)=>cameraReach(plan,p,dx,dy,dz,open);
  return { body, travel, boom };
}
