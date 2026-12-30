// A11, A12 and M02. The browser test also crosses these thresholds in the
// live scene, carrying the tea tray and accompanied by an adopted kitten.
import assert from 'node:assert/strict';
import {makePlan,createWalker,lift,rise,spots,ground} from '../public/games/petal-lane/house/layout.mjs';
import {byRoom,roomAt,destinations} from '../public/games/petal-lane/house/floorplan.mjs';
import {directory,directoryRows,stopName,stopNumber,restoreStamp} from '../public/games/petal-lane/house/directory-plan.mjs';
import {followCamera,carryReach} from '../public/games/petal-lane/house/clearance.mjs';
import {directions} from '../public/games/petal-lane/house/directions.mjs';
import {near} from '../public/games/petal-lane/house/journey.mjs';

const plan=makePlan(),{body:p,travel,boom}=createWalker(plan);
const ids=directory.flat(),guide=directions(plan);
assert.equal(destinations.length,30);
assert.equal(new Set(ids).size,41);assert.equal(new Set(ids.map(stopNumber)).size,41);
for(const id of ['storyShelf','vaultShelf']){
  assert(!directoryRows(spots[id][0],false).includes(id));assert(!restoreStamp(id,false));
  assert.equal(restoreStamp(id,true),id);
}
for(const d of destinations){
  const {id,f,number,door:[x,z,dx,dz,w]}=d;
  const [floor,xx,zz]=spots[id];
  assert.equal(roomAt({floor,x:xx,z:zz})?.id,id);
  assert.equal(floor,f);assert(directoryRows(f,false).includes(id));
  assert.equal(Number(stopNumber(id)),number);
  for(const lang of ['ar','en'])assert.equal(stopName(id,lang),d[lang]);
  assert.equal(Math.hypot(dx,dz),1);assert(w>=2);
  assert.equal(roomAt({floor:f,x:x+dx*.5,z:z+dz*.5}),byRoom[id]);
}
const failed=[];
for(const id of ids){
  if(!restoreStamp(id,false))continue;
  const [floor]=spots[id];
  Object.assign(p,{x:lift.x,z:lift.stop,floor,y:floor*rise,flight:null,withKitten:true});
  const there=()=>near(p)===id;
  for(let i=0;i<1800&&!there();i++){
    const [x,z]=guide(p,id),d=Math.hypot(x-p.x,z-p.z);
    if(d<.001)break;
    travel(.05*(x-p.x)/d,.05*(z-p.z)/d);
  }
  if(!there())failed.push([id,near(p),p.x,p.z]);
}
assert.deepEqual(failed,[]);
console.log('30 numbered rooms, 39 initial stamp routes from the lift, 2 hidden stops and bilingual names passed.');

let sweeps=0;
const lens=followCamera();
plan.ball.update(true,null,null,1,true);
for(const {f,door:[x,z,dx,dz]} of destinations){
  for(const t of [-.62,.46]){
    p.x=x+t*dx;p.z=z+t*dz;p.floor=f;p.y=f===0?ground(p.x,p.z):f*rise;
    if(f===0&&p.z<=17)p.y=0;
    for(const tilt of [-.87,.04,.97])for(let i=0;i<24;i++){
      p.pitch=tilt;p.yaw=i*Math.PI/12;
      for(const reduced of [true,false])for(const fp of [true,false]){
        const a=lens.sample(p,boom,1,.05,fp,reduced);sweeps++;
        assert(Number.isFinite(a.x+a.y+a.z+a.pitch));
        if(fp||a.fp){
          assert.deepEqual([a.x,a.y,a.z],[p.x,p.y+1.51,p.z]);continue;
        }
        for(const w of plan.walls){
          if(w.h<=0||a.y<w.y-.04||a.y>w.y+w.h+.04)continue;
          assert(Math.abs(a.x-w.x)>=w.w/2+.04||Math.abs(a.z-w.z)>=w.d/2+.04);
        }
      }
    }
  }
}
const box={x:0,y:0,z:2,w:3,d:.25,h:3};
const scene={walls:[box]},q={floor:1,x:0,y:0,z:0};
const reach=carryReach(scene,q,0,2,.35,.21,.97,1.35,false);
assert(reach>0&&2*reach+.21<1.875);
assert.equal(carryReach(scene,q,0,-2,.35,.21,.97,1.35,false),1);
Object.assign(p,{floor:0,x:0,z:16,y:0,yaw:0,pitch:0});
assert(boom(p,0,0,4,0)<.25);assert(boom(p,0,0,4,1)>.98);
lens.reset();
const sample=(r,still=false)=>lens.sample(p,()=>r,0,.02,false,still);
assert(sample(.08).fp);
const opening=sample(1);assert(opening.z<20.74);
const reduced=sample(1,true);
assert(reduced.z>=opening.z&&reduced.z-opening.z<.09);
for(let i=0;i<300;i++)sample(1,true);
assert(Math.abs(sample(1,true).z-20.74)<1e-6);
assert(sample(.1).z<=p.z+.474);
for(let i=0;i<32;i++)sample(.1);
assert(sample(.1).fp);
console.log(sweeps,'camera samples, lens clearance, hinged doors, tray stop, instant retraction and smooth recovery passed.');
