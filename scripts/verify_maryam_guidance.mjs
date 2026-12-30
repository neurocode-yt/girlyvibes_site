import assert from 'node:assert/strict';
import {createWalker,makePlan,rise,lift,spots} from '../public/games/petal-lane/house/layout.mjs';
import {houseGuide} from '../public/games/petal-lane/house/guidance.mjs';
import {near} from '../public/games/petal-lane/house/journey.mjs';

const plan=makePlan(true),{body:p,travel}=createWalker(plan);
const guide=houseGuide(plan),en=(a,b)=>a,ar=(a,b)=>b;
const place=(floor,x,z)=>Object.assign(p,{floor,x,z,y:floor*rise,flight:null,yaw:0});
spots.garden=[0,0,35.9];
const failures=[];
let walks=0,steps=0;
function check(id){
  let stuck=0;
  const start=[p.floor,p.x,p.z];
  for(let i=0;i<2200;i++){
    const n=near(p),cue=guide(p,id,n,en);
    if(cue.action==='open'||id==='garden'&&p.z>37.08){
      assert(n===id||id==='garden');
      walks++;return;
    }
    if(cue.action==='lift'){
      assert(n==='lift'&&spots[id][0]!==p.floor);
      place(spots[id][0],lift.x,lift.stop);continue;
    }
    const [x,z]=cue.point,dist=Math.hypot(x-p.x,z-p.z);
    if(dist<.001||stuck>3)break;
    p.yaw-=cue.angle;
    const lastX=p.x,lastZ=p.z;
    travel(-Math.sin(p.yaw)*.05,-Math.cos(p.yaw)*.05);
    stuck=Math.hypot(p.x-lastX,p.z-lastZ)<.001?stuck+1:0;
    steps++;
  }
  failures.push([id,start,p.floor,p.x.toFixed(2),p.z.toFixed(2),near(p),guide(p,id,near(p),en).point]);
}
for(const [id,[f]] of Object.entries(spots)){
  if(id==='waltz')plan.ball.update(true,null,null,1,true);
  place(f,lift.x,lift.stop);check(id);
  place(0,0,12);check(id);
}
for(const side of [-1,1]){
  place(1,side*11.8,7);check('dream');
  place(0,side*6.25,7.6);check('dream');
}
const [,deskX,deskZ]=spots.desk;
for(const z of [12,15,17,18.57,19.5,20,21,23,32,36]){
  place(0,0,z);
  const aim=guide(p,'garden',near(p),en).point;
  assert(aim[1]>z&&Math.abs(aim[0])<.01,'Garden exit detoured at '+z+' toward '+aim);
}
for(const offset of [-1.6,0,1.6,2.6])for(const depth of [1.035,1.12,1.5]){
  place(0,deskX+offset,deskZ+depth);
  const cue=guide(p,'school',near(p),en);
  assert.equal(cue.turn,6);
  assert.equal(cue.point[1],p.z,'Face path must not point through the desk');
  check('school');
}
assert.deepEqual(failures,[]);
console.log(walks,'guided walks and',steps,'steps reached their interaction, including the exit to the garden.');
place(1,-6.6,-8.5);
for(const [yaw,expected] of [[0,0],[Math.PI/2,2],[-Math.PI/2,6],[Math.PI,4],[-Math.PI+.03,4]]){
  p.yaw=yaw;
  const cue=guide(p,'dream',near(p),en),rtl=guide(p,'dream',near(p),ar);
  assert.equal(cue.turn,expected);
  assert.equal(cue.turn,rtl.turn);
  assert.notEqual(cue.headline,rtl.headline);
  assert.match(cue.hint,/17/);
}
place(1,-6.6,-12);assert.equal(guide(p,'dream',near(p),en).action,'open');
place(0,lift.x,lift.stop);assert.match(guide(p,'nursery',near(p),en).hint,/2 · My Suite/);
console.log('Screen-relative turns, arrival, signage, lift instructions and both languages passed.');
