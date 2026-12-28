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
function leafReach(reach,p,eye,dx,dy,dz,open,pad,height){
  if((p.floor!==0&&p.floor!==2)||Math.abs(p.z-17)>8||Math.abs(p.x)>11)return reach;
  const c=Math.cos(open*doorAngle),sin=Math.sin(open*doorAngle);
  for(const side of [-1,1]){
    const s=side*sin,x=p.x-side*2.8,z=p.z-17;
    reach=clip(reach,c*x-s*z,eye,s*x+c*z,c*dx-s*dz,dy,s*dx+c*dz,
      {x:-side*1.4,z:0,w:2.78,d:.43,y:p.floor*4.8,h:4.3},pad,height,pad);
  }
  return reach;
}
export function cameraReach(plan,p,dx,dy,dz,open=0){
  const eye=p.y+1.51;
  let reach=1;
  for(const w of plan.walls){
    if(w.h<=0||w.y>eye+Math.max(0,dy)+.16||w.y+w.h<eye+Math.min(0,dy)-.16)continue;
    // Include low furniture when looking up from a short arm.
    const trim=w.w>=12||w.d>=12?.59:.16;
    reach=clip(reach,p.x,eye,p.z,dx,dy,dz,w,trim,.14,trim);
  }
  reach=leafReach(reach,p,eye,dx,dy,dz,open,.16,.14);
  // Keep the near plane above the treads on an uphill reverse view.
  if(p.flight){
    const gap=dy+dz*4.8/9;
    if(gap<0)reach=Math.min(reach,1.17/-gap);
  }
  return reach;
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
export function followCamera(){
  let arm=1,nearEye=false,stairTilt=0;
  function reset(){arm=1;nearEye=false;stairTilt=0}
  function sample(p,boom,open,dt,firstPerson,still){
    const aim=p.flight?.secret ? .421*Math.cos(p.yaw):0;
    stairTilt=still?aim:aim+(stairTilt-aim)*Math.exp(-8*dt);
    const pitch=Math.max(-.87,Math.min(.97,p.pitch+stairTilt));
    const length=(p.flight?2.94:4.74)*Math.cos(pitch);
    const dx=Math.sin(p.yaw)*length,dz=Math.cos(p.yaw)*length;
    const behind=p.flight?Math.max(0,-dz*4.8/9):p.floor===0&&p.z>17?-p.y:0;
    const dy=Math.min(2.68,Math.max(behind-.91,1.03-4.4*Math.sin(pitch)));
    const reach=boom(p,dx,dy,dz,open);
    // Retract immediately, recover smoothly. Hysteresis at shoulder height
    // prevents rapid view switching on the edge of a column.
    arm=still||arm>reach?reach:reach+(arm-reach)*Math.exp(-10*dt);
    nearEye=length*arm<(nearEye?1.17:.91);
    const fp=firstPerson||nearEye,scale=fp?0:arm;
    const t=Math.min(1,Math.max(0,(arm-.36)/.58));
    const tilt=.122+.116*(1-t*t*(3-2*t));
    return {fp,x:p.x+dx*scale,y:p.y+1.51+dy*scale,z:p.z+dz*scale,pitch:pitch-(fp?0:tilt)};
  }
  return {sample,reset};
}
