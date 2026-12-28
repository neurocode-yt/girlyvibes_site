// Reconstruct reachable walk cells inside each signed room using the real
// walker. Explore only reversible steps. Count an alternate boundary only
// if the route crosses it both ways outside the signed opening.
import assert from 'node:assert/strict';
import {destinations,gallerySpots} from '../public/games/petal-lane/house/floorplan.mjs';
import {makePlan,createWalker,rise,ground} from '../public/games/petal-lane/house/layout.mjs';
import {near} from '../public/games/petal-lane/house/journey.mjs';
const plan=makePlan(),walker=createWalker(plan),p=walker.body;
plan.ball.update(true,p,null,1,true);
const targets={kitchen:'kitchen',ballroom:'waltz'};
const step=.28,dirs=[[1,0],[-1,0],[0,1],[0,-1]];
function audit({id,f,bounds,door:[x,z,dx,dz,w]}){
  const [l,r,n,s]=bounds;
  const enter=(x,z)=>Object.assign(p,{x,z,floor:f,y:f===0?ground(x,z):f*rise,flight:null,withKitten:true});
  function move(u,v,d){
    const n=Math.ceil(d/.07),a=p.x+u*d,b=p.z+v*d;
    for(let j=0;j<n;j++)walker.travel(u*d/n,v*d/n);
    return !p.flight&&p.floor===f&&Math.hypot(a-p.x,b-p.z)<.001;
  }
  enter(x-.7*dx,z-.7*dz);
  assert(move(dx,dz,1.4),id+' entrance');
  const startX=p.x,startZ=p.z;
  assert(move(-dx,-dz,1.4),id+' exit');
  const queue=[[0,0]],seen=new Set([0]),controls=new Set();
  let other=null;
  for(let k=0;k<queue.length;k++){
    const [a,b]=queue[k],u=startX+a*step,v=startZ+b*step;
    enter(u,v);
    const name=near(p);if(name)controls.add(name);
    for(const [i,j] of dirs){
      const key=(a+i)*10000+b+j;
      if(seen.has(key))continue;
      const m=u+step*i,t=v+step*j;
      enter(u,v);
      if(m<l||m>r||t<n||t>s){
        // Two separate west arches serve the salon. The kitchen has a
        // distinct service arch alongside its public door. Otherwise prefer
        // another side of the room over a second point on one broad opening.
        const distinct=i!==-dx||j!==-dz||id==='salon'||id==='kitchen';
        if(!other&&distinct&&Math.hypot(m-x,t-z)>w*.5+.96&&move(i,j,1.05)&&move(-i,-j,1.05))
          other=[m,t].map(v=>v.toFixed(1));
      }else if(move(i,j,step)&&move(-i,-j,step)){
        seen.add(key);queue.push([a+i,b+j]);
      }
    }
  }
  const main=targets[id]||id;
  console.log(id,queue.length,controls.has(main)?'reached':'inspect',other?.join(',')||'single',[...controls].join(','));
  return {id,main,found:controls.has(main),other};
}
const result=destinations.map(audit);
assert.equal(result.length,30);
for(const {id,found} of result)if(!Object.hasOwn(gallerySpots,id))assert(found,id+' activity');
for(const id of ['winter','kitchen','salon','post','suite','bridge','studio','loft','ballroom'])
  assert(result.find(r=>r.id===id).other,id+' alternate passage');
console.log('30 signed door pairs,',result.filter(v=>v.found).length,'primary activities,',result.filter(v=>v.other).length,'other traversable boundaries.');
