// Run from the repository root with node scripts/verify_maryam_house.mjs.
// No game save, rendering context or remote dependency is used.
import assert from 'node:assert/strict';
import {createWalker,makePlan,rise,flights,lift,ground} from '../public/games/petal-lane/house/layout.mjs';
import {near,memories,elevator,schoolRound,key} from '../public/games/petal-lane/house/journey.mjs';

const plan=makePlan();
const {body:p,travel,boom}=createWalker(plan);
const place=(x,floor,z)=>Object.assign(p,{x,z,floor,y:floor*rise,flight:null});
function approx(a,b,tol=.001){assert(Math.abs(a-b)<=tol,a+' differs from '+b)}
function walk(dx,dz,opening=1){
  const n=Math.ceil(Math.hypot(dx,dz)/.033);
  for(let i=0;i<n;i++){
    const old=p.y;
    travel(dx/n,dz/n,opening);
    assert(Math.abs(p.y-old)<.105,'Discontinuous floor change');
    assert(Number.isFinite(p.x+p.y+p.z));
  }
}
function to(x,z){walk(x-p.x,z-p.z);approx(p.x,x,.035);approx(p.z,z,.035)}

for(const s of flights) {
  place(s.center(0),s.level,s.start+.8);
  for(const off of [1.3,4.5,7.65]){
    walk(0,-off-.8);assert.equal(p.flight,s);
    approx(p.y,(s.level+off/9)*rise);
    walk(0,off+.8);assert.equal(p.flight,null);approx(p.y,s.level*rise);
  }
  walk(0,-10.6);
  assert.equal(p.floor,s.level+1);approx(p.y,(s.level+1)*rise);approx(p.x,s.center(1),.033);
  walk(0,10.6);assert.equal(p.floor,s.level);approx(p.y,s.level*rise);
  walk(0,-5.3);walk(s.side*4,0);
  assert(Math.abs(p.x-s.center(.5))<=s.width/2-.35);
  walk(0,5.3);assert(!p.flight);
}
for(const side of [-1,1]){
  place(20.6*side,-1,-2.65);
  for(let f=0;f<=3;f++){
    to(20.6*side,-14.96);assert.equal(p.floor,f);
    to(17.86*side,-14.96);to(17.86*side,-2.65);to(20.6*side,-2.65);
  }
  for(let f=2;f>=-1;f--){
    to(17.86*side,-2.65);to(17.86*side,-14.96);to(side*20.6,-14.96);
    to(side*20.6,-2.65);assert.equal(p.floor,f);
  }
}
console.log('All 10 flights in both directions, midflight reversals and both full tower circuits passed.');

place(0,0,32);p.y=ground(p.x,p.z);
to(0,18);approx(p.y,0);walk(0,-2,0);assert(p.z>17);
to(0,11.85);to(-4.3,11.85);assert.equal(near(p),'desk');
to(-6.25,11.85);to(-6.25,-4.31);assert.equal(p.floor,1);
to(-3.4,-4.31);assert.equal(near(p),'guest');
to(-11.68,-4.31);to(-11.68,4.26);to(-14.6,4.26);assert.equal(near(p),'school');
to(-11.68,4.26);to(-11.68,-4.31);to(6.25,-4.31);to(6.25,12.16);
assert.equal(p.floor,0);to(0,12.16);to(0,18.49);to(-6.9,18.49);to(-6.9,31);approx(p.y,-.96);
to(-6.9,18.49);approx(p.y,0);to(0,18.49);to(0,12.1);to(0,-20.1);to(0,12.1);
place(0,2,15);walk(0,3,0);assert(p.z<17);walk(0,12);assert(p.z>20&&p.z<21.4);walk(16,0);assert(p.x<9);
place(0,1,-4);walk(0,8);assert(p.z< -2.1);
place(0,3,15);walk(0,4);assert(p.z<16.6);
place(-22.8,0,2);assert(boom(p,-3.8,.8,0)<.4);
console.log('Court, ramp, double doors, desk, gallery, bag, return, balcony, roof and one camera obstruction passed.');

const gates=[-1,0,1,2,3].flatMap(f=>[-1,1].map(side=>({f,side,gate:{position:{}}})));
const cab={position:{y:0}},car=elevator(p,{gates,cab});
for(let f=-1;f<=3;f++)for(let to=-1;to<=3;to++){
  place(lift.x+1.21,f,lift.stop+.83);
  assert.equal(near(p),'lift');
  assert.equal(car.go(to),f!==to);if(f===to)continue;
  let tick=0;
  while(car.active){
    car.tick(.016);assert(++tick<700);
    if(p.z< -6.58)approx(p.y,cab.position.y);
    if(Math.abs(p.y/rise-Math.round(p.y/rise))>.01){
      for(const {gate} of gates)approx(Math.abs(gate.position.x-lift.x),.72);
    }
  }
  assert.equal(p.floor,to);approx(p.y,rise*to);approx(p.z,lift.stop);
  for(const {gate} of gates)approx(Math.abs(gate.position.x-lift.x),.72);
  walk(0,1);assert(p.z>lift.stop);
}
console.log('All 20 directed lift journeys, including empty calls and gate interlocks, passed.');

const values=new Map([['petal-lane.street.v1','untouched'],[key,'invalid JSON']]);
const store={getItem:k=>values.get(k),setItem:(k,v)=>values.set(k,v)};
let save=memories(store);
assert.equal(save.data.charm,null);
const round=schoolRound(save.data);
assert.equal(round.toggle('book'),false);assert.equal(round.zip(),false);
round.toggle('pencil');round.toggle('sketchbook');assert(!round.zip());
assert.equal(save.data.charm,null);
round.toggle('eraser');round.toggle('ruler');round.packed.pop();assert(round.zip());
assert.equal(save.data.charm,'suite');assert(save.save());
save=memories(store);assert.equal(save.data.charm,'suite');
for(const id of ['held','roof','suite']){
  save.data.charm=id;assert(save.save());save=memories(store);
  assert.equal(save.data.charm,id);
  assert(schoolRound(save.data).zip(true));assert.equal(save.data.charm,id);
}
assert.equal(values.get('petal-lane.street.v1'),'untouched');
save=memories({getItem(){throw Error('denied')},setItem(){throw Error('denied')}});
assert(schoolRound(save.data).zip(true));assert.equal(save.data.charm,'suite');assert(!save.save());
console.log('Manual, guided and repeat packing, charm locations and blocked or malformed storage passed.');

import {directions} from '../public/games/petal-lane/house/directions.mjs';
import {companion} from '../public/games/petal-lane/house/kitten.mjs';
const direction=directions(plan);
function follow(id,expected=id){
  for(let n=0;n<2000;n++){
    if(near(p)===expected)return;
    const [x,z]=direction(p,id);
    const len=Math.hypot(x-p.x,z-p.z);
    assert(len>.001,'Arrow stopped short of '+id);
    travel(.04*(x-p.x)/len,.04*(z-p.z)/len);
  }
  assert.fail('Could not reach '+id+' from guided walk');
}
place(0,0,11.64);follow('desk');follow('school');follow('suite','lift');
place(lift.x,2,lift.stop);follow('suite');follow('telescope','lift');
place(lift.x,3,lift.stop);follow('telescope');
place(0,0,11.64);follow('fountain');follow('desk');
console.log('Guidance to the letter, school, lift, suite, telescope and courtyard passed.');

place(-3.4,1,-4.5);
const friend=companion(p);assert(!friend.following);friend.toggle();
function withKitten(x,z){
  const dx=x-p.x,dz=z-p.z,n=Math.ceil(Math.hypot(dx,dz)/.05);
  for(let i=0;i<n;i++){
    travel(dx/n,dz/n);
    const {at}=friend.tick(.016,false);
    assert(Math.hypot(p.x-at.x,p.z-at.z)<1.28);
    if(at.z<6.92&&at.z> -1.9&&Math.abs(at.x)<9){
      approx(at.y,(7-at.z)*rise/9,.04);
    }
  }
}
withKitten(-6.25,-4.5);withKitten(-6.25,9);assert.equal(p.floor,0);
withKitten(-6.25,-4.5);assert.equal(p.floor,1);
withKitten(lift.x,-4.5);assert(car.go(3));
while(car.active){
  car.tick(.016);const {at}=friend.tick(.016,true);
  if(Math.abs(p.y/rise-Math.round(p.y/rise))>.01)approx(at.y,p.y);
}
withKitten(0,-5.4);assert.equal(near(p),'telescope');
assert.equal(companion(p,true).following,true);
console.log('Kitten down and up the gallery, along the bridge and in the moving lift passed.');

import {onRoof,roofRails,tileAt,tileX} from '../public/games/petal-lane/house/roof-plan.mjs';
import {restoreRoof,linkStar,aim,stars,setLantern,turnLantern,earnedColors} from '../public/games/petal-lane/house/roof-state.mjs';

// Approach each opening from its stair tower, turn both corners and
// walk along the clear glass to the other tower. Try crossing each guard.
for(const s of [-1,1]){
  place(s*20.6,3,-14.8);
  to(s*17.86,-14.8);to(s*17.86,11);to(s*12.5,11);to(s*12.5,23.9);
  to(0,23.9);assert.equal(near(p),'bridge');approx(p.y,3*rise);
  to(-s*12.5,23.9);to(-s*12.5,11);to(-s*17.86,11);
  to(-s*17.86,-14.8);to(-s*20.6,-14.8);
  place(s*12.5,3,19.4);walk(s*6,0);assert(Math.abs(p.x)<14.12);
  walk(-s*7,0);assert(Math.abs(p.x)>10.91);
  place(s*17.86,3,11);walk(0,9);assert(p.z<15.05);
}
for(const [x,z,u,v] of roofRails){
  const a=(x+u)/2,b=(z+v)/2;
  const dx=x===u?1:0,dz=v===z?1:0;
  const sign=onRoof(a+dx,b+dz)?1:-1;
  place(a+sign*dx,3,b+sign*dz);
  walk(-dx*sign*3,-dz*sign*3);
  assert(onRoof(p.x,p.z));
  assert((p.x-a)*dx*sign+(p.z-b)*dz*sign>.36);
}
place(lift.x,3,lift.stop);follow('bridge');follow('lanterns');follow('telescope');
place(-12.5,3,26.7);follow('suite','lift');
for(let i=0;i<8;i++){
  assert.equal(tileAt(tileX(i),22.25),i);
  assert.equal(tileAt(tileX(i),23.9),-1);
}
console.log('Both tower routes, pitched roofs, 11 guards, glass, 8 jewels and all roof directions passed.');

values.set(key,JSON.stringify({charm:'roof',bedding:2,bow:true,lang:'ar'}));
const old=memories(store);
assert.equal(old.data.roof.links,0);assert.equal(old.data.bow,true);
assert.deepEqual(earnedColors(old.data),[0,6]);
assert.deepEqual(earnedColors({court:{mark:true}}),[6]);
assert.deepEqual(earnedColors({archive:{mark:true},bow:true}),[6]);
assert.deepEqual(earnedColors({charm:'held'}),[0]);
const fresh={roof:restoreRoof(),bow:false};
assert.deepEqual(earnedColors(fresh),[]);
aim(fresh.roof,...stars[0]);assert(!linkStar(fresh));
fresh.roof.open=true;fresh.roof.focus=.98;assert(!linkStar(fresh));
fresh.roof.focus=.55;
for(const i of [2,2,0]){
  aim(fresh.roof,...stars[i]);assert(linkStar(fresh));assert(!fresh.bow);
}
assert.equal(fresh.roof.links,5);
fresh.roof=restoreRoof(JSON.parse(JSON.stringify(fresh.roof)));
aim(fresh.roof,...stars[1]);assert(linkStar(fresh));assert(fresh.bow);
old.data.roof=fresh.roof;
old.data.roof.tile=4;
for(let i=0;i<5;i++){setLantern(old.data.roof,i,i+2);turnLantern(old.data.roof,i,-1)}
const earlier=restoreRoof({beds:old.data.roof.beds.slice(0,5)});
assert.deepEqual(earlier.beds.map(b=>b.color),[2,3,4,5,6,-1,-1,-1]);
assert.equal(earlier.beds[4].turn,7);assert(!earlier.pattern);
for(let i=5;i<8;i++){setLantern(old.data.roof,i,(i+2)%8)}
assert.deepEqual(earnedColors(old.data),[0,4,6]);
assert(old.save());const restored=memories(store);assert.deepEqual(restored.data,old.data);
turnLantern(restored.data.roof,0,1);assert.equal(restored.data.roof.beds[0].turn,0);
setLantern(restored.data.roof,3,-1);assert.equal(restored.data.roof.beds[3].color,-1);
assert.deepEqual(earnedColors(restored.data),[0,4,6]);
assert(restored.save());
const after=memories(store);assert.deepEqual(earnedColors(after.data),[0,4,6]);
assert(after.choose('moon'));assert.deepEqual(earnedColors(after.data),[]);
assert(after.choose('rose'));assert.deepEqual(earnedColors(after.data),[0,4,6]);
assert.deepEqual(restoreRoof({beds:[null,{turn:9,color:31}],az:'no',tile:10,links:15}),restoreRoof());
assert.equal(values.get('petal-lane.street.v1'),'untouched');
console.log('Dome, aim, focus, repeat stars, three petals, eight lanterns, shade rotation, old and damaged saves passed.');
