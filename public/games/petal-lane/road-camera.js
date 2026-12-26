// The moving origin is at the car's horizontal position. Chase the tyre
// path during a slide so that both the exit and the rear wheels remain visible.
function roadCamera(camera){
  const {clamp,damp,smoothstep}=THREE.MathUtils;
  let yaw=0,lift=0,velocity=0,boost=0,was=null,reverse=0,tilt=0;
  let side=0,sideSign=1;
  function update(c,dt,aspect,mode,orbit,elevation,zoom,lookBack,reduced,jumpCam=!reduced){
    const hood=mode===2&&!lookBack, high=mode===3,inside=mode===4&&!lookBack;
    // Keep tracking behind the scenes in overhead view for an instant cut back.
    const target=c.course+.22*c.slip;
    const speed=Math.abs(c.speed);
    if(c!==was){
      yaw=target;lift=c.y;velocity=speed;boost=reverse=tilt=side=0;was=c;
    }
    const angle=target-yaw;
    yaw+=damp(0,Math.atan2(Math.sin(angle),Math.cos(angle)),10,dt);
    // Reverse only pivots the view after the car starts backing up.
    reverse=damp(reverse,(c.speed<-1.2&&!reduced)?Math.PI:0,5.3,dt);
    velocity=damp(velocity,speed,4,dt);
    boost=damp(boost,+c.boosting,6,dt);
    const push=reduced?0:smoothstep(velocity,3,80);
    const motion=reduced?0:boost;
    // Show alternate sides on substantial jumps. Skip small bumps and respect
    // manual camera controls. Estimate touchdown to return with the road ahead.
    const canPan=jumpCam&&mode<2&&!lookBack&&!orbit&&!elevation;
    if(!canPan)side=0;
    else if(c.air>.1){
      const gap=Math.max(0,c.y-ScenicDrive.height(c.x,c.d));
      const landing=(c.vy+Math.sqrt(c.vy*c.vy+19.62*gap))/9.81;
      if(side<.01)sideSign=c.jumps%2===0?1:-1;
      const amount=smoothstep(c.air,.1,.59)*smoothstep(gap,.28,1.36)*smoothstep(landing,0,.46);
      side=damp(side,amount,15,dt);
    }else side=damp(side,0,13,dt);
    const tracking=(high?0:yaw)+(lookBack?Math.PI:high?0:reverse)+orbit;
    const a=hood||inside?c.yaw:tracking+sideSign*side*1.51;
    const x=Math.sin(a),z=Math.cos(a);
    lift=damp(lift,c.y,c.ramp?15:10,dt);
    tilt=damp(tilt,c.tilt,6,dt);
    const base=clamp(lift,c.y-.75,c.y+.75);
    camera.aspect=aspect;
    const narrow=clamp((1.44-aspect)/1.02,0,1);
    if(inside){
      // Driver's eye is left of the centre line, just behind the windscreen.
      camera.fov=67+push*5+motion*3+15*narrow;
      const h=c.y+1.015+.12*tilt-.24*c.impact;
      const dx=x*.12-z*.33,dz=-z*.12-x*.33;
      camera.position.set(dx,h,dz);
      camera.lookAt(dx+x*20,h-1.17+20*tilt,dz-z*20);
      camera.rotateZ(clamp(c.bank*.64+c.roll*.3,-.19,.19));
    }else if(hood){
      camera.fov=71+push*5+motion*4+15*narrow;
      const h=c.y+1.14+c.tilt*.98;
      camera.position.set(x*.98,h,-z*.98);
      camera.lookAt(x*24,h-1.66+24*tilt,-z*24);
    }else{
      const far=mode===1||high;
      camera.fov=(high?49:far?56:47)+push*7+motion*4+13*narrow;
      const range=((high?14.6:far?10.8:7.08)+push*.6+motion*.27+2*narrow+side*narrow*3)*zoom;
      const pitch=clamp((high?.86:far?.364:.212)+elevation-side*.10,.055,1.43);
      const behind=Math.cos(pitch)*range;
      const floor=ScenicDrive.height(c.x-x*behind,c.d-z*behind);
      const rise=(reduced?0:c.hit*.10-c.impact*.73);
      const h=Math.max(base+.69+Math.sin(pitch)*range+rise,floor+.8,c.y+.84);
      camera.position.set(-x*behind,h,z*behind);
      const lead=high?0:(far?3.8:2.62)*zoom*(1-side*.92);
      const ahead=side*.72*(1-narrow*.8);
      camera.lookAt(x*lead+Math.sin(c.course)*ahead,base+(high?.5:far?.82:.90)+tilt*.44,
        -z*lead-Math.cos(c.course)*ahead);
    }
    camera.updateProjectionMatrix();
    return a;
  }
  return update;
}
