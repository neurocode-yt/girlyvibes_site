// The moving origin is at the car's horizontal position. Chase the tyre
// path during a slide so that both the exit and the rear wheels remain visible.
function roadCamera(camera){
  const {clamp,damp,smoothstep}=THREE.MathUtils;
  let yaw=0,lift=0,velocity=0,boost=0,was=null,reverse=0,tilt=0;
  function update(c,dt,aspect,mode,orbit,elevation,zoom,lookBack,reduced){
    const hood=mode===2&&!lookBack, high=mode===3;
    // Keep tracking behind the scenes in overhead view for an instant cut back.
    const target=c.course+.22*c.slip;
    const speed=Math.abs(c.speed);
    if(c!==was){
      yaw=target;lift=c.y;velocity=speed;boost=reverse=tilt=0;was=c;
    }
    const angle=target-yaw;
    yaw+=damp(0,Math.atan2(Math.sin(angle),Math.cos(angle)),7.4,dt);
    // Reverse only pivots the view after the car starts backing up.
    reverse=damp(reverse,(c.speed<-1.2&&!reduced)?Math.PI:0,5.3,dt);
    velocity=damp(velocity,speed,4,dt);
    boost=damp(boost,+c.boosting,6,dt);
    const push=reduced?0:smoothstep(velocity,3,80);
    const motion=reduced?0:boost;
    const a=hood?c.yaw:(high?0:yaw)+(lookBack?Math.PI:high?0:reverse)+orbit;
    const x=Math.sin(a),z=Math.cos(a);
    lift=damp(lift,c.y,c.ramp?15:10,dt);
    tilt=damp(tilt,c.tilt,6,dt);
    const base=clamp(lift,c.y-.75,c.y+.75);
    camera.aspect=aspect;
    const narrow=clamp((1.44-aspect)/1.02,0,1);
    if(hood){
      camera.fov=71+push*5+motion*4+15*narrow;
      const h=c.y+1.14+c.tilt*.98;
      camera.position.set(x*.98,h,-z*.98);
      camera.lookAt(x*24,h-1.66+24*tilt,-z*24);
    }else{
      const far=mode===1||high;
      camera.fov=(high?49:far?56:47)+push*7+motion*4+13*narrow;
      const range=((high?14.6:far?9:7.08)+push*.6+motion*.27+2*narrow)*zoom;
      const pitch=clamp((high?.86:far?.364:.212)+elevation,.055,1.43);
      const behind=Math.cos(pitch)*range;
      const floor=ScenicDrive.height(c.x-x*behind,c.d-z*behind);
      const rise=(reduced?0:c.hit*.10-c.impact*.73);
      const h=Math.max(base+.69+Math.sin(pitch)*range+rise,floor+.8,c.y+.84);
      camera.position.set(-x*behind,h,z*behind);
      const lead=high?0:(far?3.8:2.62)*zoom;
      camera.lookAt(x*lead,base+(high?.5:far?.82:.90)+tilt*.44,-z*lead);
    }
    camera.updateProjectionMatrix();
    return a;
  }
  return update;
}
