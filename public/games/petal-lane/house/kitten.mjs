import {visitCot} from './nursery-plan.mjs';
import {lift,spots,rise,stairWeight} from './layout.mjs';
import {carryReach} from './clearance.mjs';

// Follow points actually walked, including the height of each tread. A direct
// line to the player would cut through the balustrades at the stairheads.
export function companion(p,adopted=false,plan=null){
  const [f,x,z]=spots.guest,at={x,y:f*rise,z};
  let following=adopted,queue=[],trail=0,phase=0,pace=0;
  const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z);
  let offset=0,position=at;
  function reset(x,y,z){
    Object.assign(at,{x,y,z});queue=[];trail=offset=0;
  }
  // Keep the walked trail intact. Step to the left of the player's boots
  // where there is room, tucking back in at a wall, doorway or stair rail.
  function beside(dt,riding,bed){
    if(!plan||!following||bed||riding||visit){offset=0;return at}
    const dx=-Math.cos(p.yaw),dz=Math.sin(p.yaw);
    const x=at.x-p.x,z=at.z-p.z,side=x*dx+z*dz,behind=x*dz-z*dx;
    const origin={...at,floor:p.floor};
    const space=Math.min(1-stairWeight(origin,plan),17-Math.abs(at.z));
    const target=behind>.16&&side>-.42?Math.min(.84,Math.max(0,.84-side)):0;
    offset+=(target-offset)*(1-Math.exp(-10*dt));
    if(offset<.002||space<=0||Math.abs(at.y-p.floor*rise)>.01){offset=0;return at}
    // Bound the separation even while turning through a corner.
    const room=Math.sqrt(Math.max(0,1.35**2-behind**2))-side;
    offset=Math.max(0,Math.min(room,offset,space));
    offset*=carryReach(plan,origin,dx*offset,dz*offset,.27,.27,at.y+.05,at.y+.96,false);
    return {x:at.x+dx*offset,y:at.y,z:at.z+dz*offset};
  }
  if(adopted)reset(p.x+.68,p.y,p.z+.51);
  // Only the original bridge perch has a clear metre on every side.
  // Keep the interaction anchored there while the kitten steps out of
  // the walking line. A parked pet elsewhere stays exactly where left.
  let greeting=!adopted&&f===1&&x===-3.4&&z===-4.5,side=null;
  function greet(dt,still){
    const dx=p.x-x,dz=p.z-z,d=Math.hypot(dx,dz);
    if(p.floor!==f||d>1.94)side=null;
    else if(!side&&d<1.66){
      const sign=dz<0||!dz&&dx<0?-1:1;
      side=d>.01?[-sign*dz/d*.95,sign*dx/d*.95]:[0,.95];
    }
    let tx=x+(side?.[0]||0),tz=z+(side?.[1]||0);
    // If the visitor turns back toward her, step around the same perch.
    if(side&&Math.hypot(p.x-tx,p.z-tz)<.82){
      const length=Math.max(.001,d);
      side=side[0]*dz-side[1]*dx<0?[-dz/length*.95,dx/length*.95]:[dz/length*.95,-dx/length*.95];
      tx=x+side[0];tz=z+side[1];
    }
    const ax=tx-at.x,az=tz-at.z,far=Math.hypot(ax,az);
    if(far<.001)return 0;
    const n=still?far:Math.min(far,dt*4.2);
    at.x+=ax*n/far;at.z+=az*n/far;
    return still?0:n;
  }
  function toggle(){
    if(p.flight)return;
    greeting=false;following=!following;
    if(!following){
      reset(position.x,position.y,position.z);
      spots.guest[0]=Math.round(at.y/rise);
      spots.guest[1]=at.x;spots.guest[2]=at.z;
    }
  }
  let visit=null,idle=0;
  function tick(dt,riding,bed=false,still=false){
    let step=greeting&&dt>0?greet(dt,still):0;
    if(following){
      if(riding&&Math.abs(p.z-lift.z)<.2){
        // The kitten rides on the same physical platform for the vertical leg.
        reset(p.x+.47,p.y,p.z+.43);
      }else{
        const last=queue.at(-1)||at;
        const moved=distance(last,p);
        if(moved>.035){
          queue.push({x:p.x,y:p.y,z:p.z});trail+=moved;
        }
        // Catch up once the player pauses inside a doorway, especially
        // in the front theatre aisle where a full metre is unavailable.
        idle=moved>.035?0:idle+dt;
        const gap=bed?0:riding?.47:Math.max(.57,1.04-Math.max(0,idle-.22)*1.3);
        let left=visit?0:Math.min(bed&&still?Infinity:dt*(riding?8:6.88),Math.max(0,trail-gap));
        while(left>.00001&&queue.length){
          const next=queue[0],length=distance(at,next);
          if(length<.00001){queue.shift();continue}
          const n=Math.min(length,left);
          for(const axis of ['x','y','z'])at[axis]+=(next[axis]-at[axis])*n/length;
          if(n>=length)queue.shift();
          trail-=n;left-=n;step+=n;
        }
      }
    }
    if(bed&&following&&!visit&&trail<.04)visit=visitCot(at);
    if(visit){
      const sample=visit(dt,!bed,still);
      if(!sample.done)return sample;
      visit=null;
    }
    pace+=(Math.min(1,step/Math.max(dt*2.7,.001))-pace)*(1-Math.exp(-14*dt));
    phase+=step*(8.2-2.6*pace);
    const aim=pace>.1&&queue.length?queue[0]:p;
    position=beside(dt,riding,bed);
    const face=pace>.1?at:position;
    return {at:position,pace,phase,yaw:Math.atan2(aim.x-face.x,aim.z-face.z)};
  }
  return {tick,toggle,get visiting(){return !!visit},get following(){return following}};
}
