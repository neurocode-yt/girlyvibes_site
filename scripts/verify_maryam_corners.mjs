// Q01. Start at the lift on each floor. Use the actual controller for each
// edge so the survey cannot place a walker in an unreachable wall cavity.
import assert from 'node:assert/strict';
import {makePlan,createWalker,lift,rise,ground} from '../public/games/petal-lane/house/layout.mjs';
import {onRoof} from '../public/games/petal-lane/house/roof-plan.mjs';

const plan=makePlan(),{body:p,travel}=createWalker(plan);
const unit=.4,axes=[[1,0],[0,1],[-1,0],[0,-1]],traps=[];
function set(x,z,f){
  Object.assign(p,{x,z,floor:f,flight:null,y:f===0&&z>17?ground(x,z):f*rise});
}
function go(x,z,n){
  for(let i=0;i<n;i++)travel(x/n,z/n);
}
function exit(x,z,f){
  const a=p.x,b=p.z;
  for(const order of [0,1,2,-3,3]){
    set(a,b,f);
    if(order===0)go(x-a,z-b,8);
    else if(order===1){go(x-a,0,8);go(0,z-b,8)}
    else if(order===2){go(0,z-b,8);go(x-a,0,8)}
    else{
      // A curved stair flares at its foot. Step sideways around the post,
      // return along the rail, then close the gap to the original point.
      go(Math.sign(order)*unit,0,8);go(0,z-p.z,8);go(x-p.x,0,8);
    }
    if(!p.flight&&p.floor===f&&Math.hypot(p.x-x,p.z-z)<.001){
      if(Math.abs(order)===3)detours++;
      return true;
    }
  }
  return false;
}
let contacts=0,corners=0,detours=0;
for(let f=-1;f<=3;f++){
  const queue=[[0,0]],seen=new Set(['0,0']);
  let n=0;
  for(const [i,j] of queue){
    const x=lift.x+i*unit,z=lift.stop+j*unit;
    const blocked=[];
    for(const [dx,dz] of axes){
      const id=[i+dx,j+dz].join();
      if(seen.has(id))continue;
      set(x,z,f);go(dx*unit,dz*unit,4);
      // Stairs and the sloped rear terrace have separate continuous walks.
      if(p.flight||p.floor!==f||p.z< -22.99)continue;
      if(Math.hypot(x+dx*unit-p.x,z+dz*unit-p.z)<.001){
        queue.push([i+dx,j+dz]);seen.add(id);continue;
      }
      blocked.push([dx,dz]);
    }
    for(const [dx,dz] of blocked)for(const side of [-1,0,1]){
      set(x,z,f);go((dx+side*dz)*.47,(dz+side*dx)*.47,8);
      if(p.flight||p.floor!==f||p.z< -22.99)continue;
      assert(Number.isFinite(p.x+p.y+p.z));
      if(f===3)assert(onRoof(p.x,p.z));
      if(f===1&&p.z> -2)assert(Math.abs(p.x)>=10.3);
      if(f===2&&p.z>17)assert(Math.abs(p.x)<9&&p.z<21.4);
      contacts++;
      if(side&&Math.abs(p.x-x)<.46&&Math.abs(p.z-z)<.46){corners++;n++}
      const contact=[f,p.x,p.z];
      if(!exit(x,z,f))traps.push({contact,from:[x,z]});
    }
  }
  assert(queue.length>1200&&n>20);
  console.log('Floor',f,'reachable grid points',queue.length,'corner approaches',n);
}
console.log('Wall and rail approaches',contacts,'including corners',corners,'side steps',detours,'failed returns',traps.length);
assert.deepEqual(traps.slice(0,5),[]);
