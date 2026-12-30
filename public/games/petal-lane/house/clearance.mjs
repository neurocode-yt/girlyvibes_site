// Sweep a segment against a box expanded by the near plane or held model.
// Restrict the parameter to [0, limit] so the closest surface always wins.
function clip(limit,x,y,z,dx,dy,dz,b,rx,ry,rz){
  let near=0,far=limit;
  for(let i=0;i<3;i++){
    const v=i===0?dx:i===1?dy:dz;
    const delta=i===0?b.x-x:i===1?b.y+b.h/2-y:b.z-z;
    const r=i===0?b.w/2+rx:i===1?b.h/2+ry:b.d/2+rz;
    if(Math.abs(v)<1e-7){
      if(Math.abs(delta)>r)return limit;
    }else{
      const a=(delta-r)/v,c=(delta+r)/v;
      near=Math.max(near,Math.min(a,c));far=Math.min(far,Math.max(a,c));
      if(near>=far)return limit;
    }
  }
  return Math.max(0,near-.012);
}
// Swing the pair flush against the returns so a guest can turn left for
// the accessible ramp. A mid-swing leaf remains solid for hands and lenses.
export const doorAngle=2.90;
export function nearDoors(p){
  // Wait until the trailing camera has cleared the full 2.8 m swing.
  return Math.abs(p.x)<7.94&&Math.abs(p.z-17)<8.1&&(p.floor===0||p.floor===2);
}
function leafReach(reach,p,eye,dx,dy,dz,open,pad,height,probe){
  if((p.floor!==0&&p.floor!==2)||Math.abs(p.z-17)>8||Math.abs(p.x)>11)return reach;
  const c=Math.cos(open*doorAngle),sin=Math.sin(open*doorAngle);
  for(const side of [-1,1]){
    const s=side*sin,x=p.x-side*2.8,z=p.z-17;
    const w={x:-side*1.4,z:0,w:2.78,d:.43,y:p.floor*4.8,h:4.3};
    if(probe){
      const local={goal:probe.goal,grade:probe.grade,x:c*probe.x-s*probe.z,z:s*probe.x+c*probe.z};
      reach=sightBox(reach,{x:c*x-s*z,z:s*x+c*z},eye,c*dx-s*dz,dy,s*dx+c*dz,w,local);
      probe.goal=local.goal;
    }else reach=clip(reach,c*x-s*z,eye,s*x+c*z,c*dx-s*dz,dy,s*dx+c*dz,w,pad,height,pad);
  }
  return reach;
}
function smooth(t){
  t=Math.min(1,Math.max(0,t));
  return t*t*(3-2*t);
}
// The exact sweep stops the lens. A wider, tapered sweep starts drawing it
// in before a post or jamb crosses the sight line. Widen only in the
// direction of travel so moving away from a wall doesn't pin the camera.
function sightBox(reach,p,eye,dx,dy,dz,w,probe){
  if(w.h<=0)return reach;
  const x=p.x-w.x,y=eye-w.y-w.h/2,z=p.z-w.z;
  const pad=w.rail?.10:.16,height=w.rail?.09:.14;
  const a=w.w/2+pad,b=w.h/2+height,c=w.d/2+pad;
  const margin=probe?3:0;
  if(Math.abs(x)>a+Math.abs(dx)+margin||Math.abs(z)>c+Math.abs(dz)+margin||
     Math.abs(y)>b+Math.abs(dy)+margin)return reach;
  reach=clip(reach,p.x,eye,p.z,dx,dy,dz,w,pad,height,pad);
  if(!probe)return reach;
  const limit=Math.min(reach,probe.goal);
  const samples=w.rail?48:24;
  for(let i=1;i<samples*limit;i++){
    // Nearby balusters already follow the slope. Give them a small buffer
    // so that each new spindle doesn't pull a clear camera closer.
    const t=i/samples;
    const r=w.rail ? .1+.59*(1-probe.grade) :
      w.h>2.5 ? .17+Math.min(.91,2.4*t) : .09+Math.min(.92,1.45*t);
    const u=x+t*dx,v=y+t*dy,k=z+t*dz;
    const gx=Math.abs(u)-a,gy=Math.abs(v)-b,gz=Math.abs(k)-c;
    const gap=Math.max(gy*2.5,Math.min(Math.max(gx,gz),
      Math.max(Math.abs(u+probe.x)-a,Math.abs(k+probe.z)-c),
      Math.max(Math.abs(u+probe.x*.5)-a,Math.abs(k+probe.z*.5)-c)));
    if(gap<r)probe.goal=Math.min(probe.goal,t+(1-t)*smooth(gap/r));
  }
  return reach;
}
export function cameraReach(plan,p,dx,dy,dz,open=0,probe){
  const eye=p.y+1.51;
  let reach=1;
  for(const w of plan.walls)reach=sightBox(reach,p,eye,dx,dy,dz,w,probe);
  if(plan.sight)for(const w of plan.sight)reach=sightBox(reach,p,eye,dx,dy,dz,w,probe);
  return leafReach(reach,p,eye,dx,dy,dz,open,.16,.14,probe);
}
// First person uses a foreshortened model. In third person, the hands and
// the tray come back together as the leading edge reaches a jamb or rail.
export function carryReach(plan,p,dx,dz,rx,rz,low,high,riding){
  let reach=1;
  for(const w of plan.walls){
    if(w.h<=0||w.y>=high||w.y+w.h<=low)continue;
    if(riding&&w.x===15.2&&w.z===-8.5)continue;
    if(Math.abs(p.x-w.x)>w.w/2+rx+Math.abs(dx)||Math.abs(p.z-w.z)>w.d/2+rz+Math.abs(dz))continue;
    reach=clip(reach,p.x,(low+high)/2,p.z,dx,0,dz,w,rx,(high-low)/2,rz);
  }
  return leafReach(reach,p,(low+high)/2,dx,0,dz,plan.open??1,Math.max(rx,rz),(high-low)/2);
}
// At a diagonal a 71 × 41 cm tray can be 82 cm across. The walker's
// clearance is 72 cm. Retracting to the player's centre alone can leave
// a corner in the wall. Move the carrying pose a few cm off the jamb
// before sweeping the arms. Never change the walker's position or yaw.
export function trayOrigin(plan,p,rx,rz,low,high,riding){
  let x=p.x,z=p.z;
  // A correction on one axis can expose the other side of a corner.
  for(let pass=0;pass<2;pass++){
    const ox=x,oz=z;
    for(const w of plan.walls){
      if(w.h<=0||w.y>=high||w.y+w.h<=low)continue;
      if(riding&&w.x===15.2&&w.z===-8.5)continue;
      const dx=x-w.x,dz=z-w.z;
      const u=w.w/2+rx+.002-Math.abs(dx);
      const v=w.d/2+rz+.002-Math.abs(dz);
      if(u<=0||v<=0)continue;
      // Do not move across a different room or floor on a lift or stair.
      if(u<=v&&Math.abs(x+Math.sign(dx)*u-p.x)<=.058)x+=Math.sign(dx)*u;
      else if(v<u&&Math.abs(z+Math.sign(dz)*v-p.z)<=.058)z+=Math.sign(dz)*v;
    }
    if(x===ox&&z===oz)break;
  }
  return x===p.x&&z===p.z?p:{x,y:p.y,z,floor:p.floor};
}
function sightRay(p,grade,yaw,look){
  const forward=Math.cos(yaw);
  const tilt=.13+.18*Math.max(0,-forward);
  const pitch=Math.max(-.87,Math.min(.97,look+grade*Math.sqrt(grade)*forward*tilt));
  const length=(4.74-.82*grade)*Math.cos(pitch);
  const dx=Math.sin(yaw)*length,dz=forward*length;
  const behind=Math.max((-dz*4.8/9+1.63)*grade,p.floor===0&&p.z>17?-p.y:0);
  // Keep the tail above desk height when backing off the last step.
  const lift=.23*grade*Math.max(0,forward);
  const dy=Math.min(2.8,Math.max(behind-.91,1.03+lift-4.4*Math.sin(pitch)));
  return {length,dx,dy,dz,pitch};
}
export function followCamera(){
  let distance,last,velocity=0;
  function reset(){distance=last=undefined;velocity=0}
  function sample(p,boom,open,dt,firstPerson,still,boarding=0){
    const grade=boom.stairs?.(p)??0;
    const eye=p.y+1.51;
    if(firstPerson){
      reset();
      // Looking along the landing should keep a level horizon. Only tilt
      // once the first-person player has actually started climbing.
      const step=p.flight?smooth(Math.min(p.flight.start-p.z,p.z-p.flight.end)/3.6):0;
      const pitch=Math.max(-.87,Math.min(.97,p.pitch+.2*step*Math.cos(p.yaw)));
      return {fp:true,x:p.x,y:eye,z:p.z,pitch};
    }
    const {length,dx,dy,dz,pitch}=sightRay(p,grade,p.yaw,p.pitch);
    const probe={goal:1,grade,x:0,z:0};
    let incline=pitch-p.pitch;
    let turning=false;
    if(last&&dt>0){
      const speed=Math.hypot(p.x-last.x,p.z-last.z)/dt;
      if(speed<10){
        const k=Math.min(.36-.34*grade,1.8/speed)/dt;
        // Predict sideways crossings only. Extrapolating the player into
        // the wall ahead would pull the lens through her back as she stops.
        const side=((p.x-last.x)*dz-(p.z-last.z)*dx)*k/length;
        probe.x=side*dz/length;probe.z=-side*dx/length;
        const yaw=p.yaw-last.yaw;
        const rate=Math.atan2(Math.sin(yaw),Math.cos(yaw))/dt,pan=(p.pitch-last.pitch)/dt;
        // Limit only automatic pitch, leaving deliberate look input direct.
        // The arm still follows the full grade to clear the next tread.
        const limit=dt*(Math.max(.258,.083*speed)+.3*Math.abs(rate));
        incline=last.incline+Math.max(-limit,Math.min(limit,incline-last.incline));
        if(Math.abs(rate)+Math.abs(pan)>.08&&Math.abs(rate)+Math.abs(pan)<7&&!boarding){
          // A straight prediction misses short lamps when the arc also
          // changes height. Sweep ahead along the actual orbit.
          turning=true;
          const orbit=boom.orbit?.(p)??boom;
          const time=Math.min(.39,1.05/Math.max(.01,Math.abs(rate)));
          const steps=Math.ceil((Math.abs(rate)+Math.abs(pan))*time/.13);
          for(let i=1;i<=steps;i++){
            const t=i*time/steps;
            // Don't zoom for a wall beyond the end of an automatic turn.
            const turn=rate*t;
            const stop=p.moveYaw!=null&&p.walkRemaining*turn>0&&
              Math.abs(p.walkRemaining)<Math.abs(turn);
            const ray=sightRay(p,grade,p.yaw+(stop?p.walkRemaining:turn),p.pitch+pan*t);
            const clear=orbit(p,ray.dx,ray.dy,ray.dz,open);
            if(clear<1)probe.goal=Math.min(probe.goal,clear*ray.length/length);
          }
        }
      }
    }
    last={x:p.x,z:p.z,yaw:p.yaw,pitch:p.pitch,incline};
    const allowed=length*Math.min(1-boarding,boom(p,dx,dy,dz,open,probe));
    const target=Math.min(allowed,length*probe.goal);
    // When there is less than shoulder depth available, settle all the
    // way into the eye view, including the carried tray and hands.
    const goal=target*smooth((target-.56)/.26);
    if(distance===undefined)distance=goal;
    else{
      // Integrate a critically damped spring in metres. Limit its travel
      // speed, then apply the exact sweep even if a frame took too long.
      const omega=!goal?32:goal<distance?25:still?7:9;
      const speed=turning?14:13-8*grade;
      const offset=Math.max(-4.2*2/omega,Math.min(speed*2/omega,distance-goal));
      const impulse=velocity+omega*offset,decay=Math.exp(-omega*dt);
      const next=distance+(offset+impulse*dt)*decay-offset;
      velocity=(velocity-omega*impulse*dt)*decay;
      distance=Math.max(0,Math.min(next,allowed));
      if(!goal&&distance<.045)distance=0;
      if(distance!==next)velocity=0;
    }
    const scale=distance/length;
    // Keep the horizon steady at obstacles and leave room below the feet.
    return {fp:distance===0,x:p.x+dx*scale,y:eye+dy*scale,z:p.z+dz*scale,
      pitch:p.pitch+incline-.22,visibility:smooth((distance-.75)/1.18)};
  }
  return {sample,reset};
}
