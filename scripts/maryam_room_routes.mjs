// Reconstruct reachable walk cells inside each signed room using the real
// walker. Explore only reversible steps. Count an alternate boundary only
// if the route crosses it both ways outside the signed opening.
import assert from 'node:assert/strict';
import {makePlan,createWalker,rise,ground} from '../public/games/petal-lane/house/layout.mjs';
import {near} from '../public/games/petal-lane/house/journey.mjs';
const plan=makePlan(),walker=createWalker(plan),p=walker.body;
plan.ball.update(true,p,null,1,true);
const targets={kitchen:'kitchen',ballroom:'waltz'};
const step=.28,dirs=[[1,0],[-1,0],[0,1],[0,-1]];
export function audit({id,f,bounds,door:[x,z,dx,dz,w]}){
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
  // Store turns as well as the sampled location. Replaying these points
  // with keyboard movement catches differences from isolated grid samples.
  const via=[-1],point=k=>[startX+queue[k][0]*step,startZ+queue[k][1]*step];
  const path=k=>{
    const points=[];
    for(;k!==-1;k=via[k]){
      const [x,z]=point(k),[a,b]=points.at(-1)||[],[c,d]=points.at(-2)||[];
      if(x===a&&x===c||z===b&&z===d)points.pop();
      points.push([x,z]);
    }
    return points.reverse();
  };
  const main=targets[id]||id;
  let other=null,activity=null,exit=null;
  for(let k=0;k<queue.length;k++){
    const [a,b]=queue[k],u=startX+a*step,v=startZ+b*step;
    enter(u,v);
    const name=near(p);if(name)controls.add(name);
    if(!activity&&name===main)activity=path(k);
    for(const [i,j] of dirs){
      const key=(a+i)*10000+b+j;
      if(seen.has(key))continue;
      const m=u+step*i,t=v+step*j;
      enter(u,v);
      if(m<l||m>r||t<n||t>s){
        // The west school aisle and the public door share a wall, but
        // two bookcases separate them. The pavilion exits around the
        // corner between the post and the tea table, on a different side.
        const same=i===-dx&&j===-dz;
        const apart=Math.hypot(m-x,t-z);
        const second=same?['salon','kitchen','school'].includes(id)&&apart>w*.5+.96:
          apart>(id==='swing'?1.7:w*.5+.96);
        if(!other&&second&&move(i,j,1.05)&&move(-i,-j,1.05)){
          other=[m,t].map(v=>v.toFixed(1));
          exit=path(k);
          exit.push([u+1.05*i,v+1.05*j]);
        }
      }else if(move(i,j,step)&&move(-i,-j,step)){
        seen.add(key);via.push(k);queue.push([a+i,b+j]);
      }
    }
  }
  return {id,main,found:!!activity,other,activity,exit,cells:queue.length,controls:[...controls]};
}
