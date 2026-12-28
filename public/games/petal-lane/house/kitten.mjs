import {visitCot} from './nursery-plan.mjs';
import {lift,spots,rise} from './layout.mjs';

// Follow points actually walked, including the height of each tread. A direct
// line to the player would cut through the balustrades at the stairheads.
export function companion(p,adopted=false){
  const [f,x,z]=spots.guest,at={x,y:f*rise,z};
  let following=adopted,queue=[],trail=0,phase=0,pace=0;
  const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z);
  function reset(x,y,z){
    Object.assign(at,{x,y,z});queue=[];trail=0;
  }
  if(adopted)reset(p.x+.68,p.y,p.z+.51);
  function toggle(){
    if(p.flight)return;
    following=!following;
    if(!following){
      reset(at.x,at.y,at.z);
      spots.guest[0]=Math.round(at.y/rise);
      spots.guest[1]=at.x;spots.guest[2]=at.z;
    }
  }
  let visit=null,idle=0;
  function tick(dt,riding,bed=false,still=false){
    let step=0;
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
    return {at,pace,phase,yaw:Math.atan2(aim.x-at.x,aim.z-at.z)};
  }
  return {tick,toggle,get visiting(){return !!visit},get following(){return following}};
}
