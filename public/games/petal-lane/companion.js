function createCompanion(scene, exterior, view, canvas, input) {
  const T=THREE, s=Town.state, care=CatCare.start(s.amount);
  const kitten=createKitten(), cat=kitten.root, basket=scene.getObjectByName('kitten-basket');
  kitten.dress(care.data.worn);
  const home=new T.Group(), shadow=new T.Mesh(new T.PlaneGeometry(1.21,.99),
    new T.MeshBasicMaterial({map:Art.shadeMap,transparent:true,depthWrite:false}));
  shadow.rotation.x=-Math.PI/2;
  exterior.add(home,shadow,cat);
  // A little adoption cushion beside the start of the garden walk.
  const mat=Art.scenery(home);
  mat.ball(0,.055,0,.57,.092,.49,0xd54c77);
  mat.ball(0,.104,0,.545,.076,.465,0xffbdd0);
  for(let j=0;j<16;j++)
    mat.ball(.54*Math.sin(j*.393),.104,.466*Math.cos(j*.393),.025,.024,.025,0xffecd3);
  mat.heart(.52,.52,-.23,.25,0xff568a);
  mat.post(.52,.26,-.23,.02,.48,0xffbf56);
  mat.finish();
  home.position.set(1.19,0,Valley.destinations.home.z-1.45);
  let phase=0, idle=0, pace=0, seated=0, waiting=false, placed=false, stuck=0;
  const greeting={lookX:0,lookY:0,hello:0};
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  function greet(time,watch){
    const {smoothstep}=T.MathUtils;
    greeting.hello=reduced.matches?0:smoothstep(time,0,.34)*(1-smoothstep(time,.87,1.25));
    greeting.lookX=-greeting.hello*.13;
    greeting.lookY=-.56*watch;
  }
  const target=new T.Vector3(), pointer=new T.Vector2(), ray=new T.Raycaster();
  const before=new T.Vector3();
  const panel=createCatPanel(care,kitten,()=>{
    before.copy(cat.position);
    input.reset();
    s.running=false;
  },()=>{
    exterior.add(cat);
    kitten.dress(care.data.worn);
    cat.position.copy(before);
    input.reset();
    s.running=true;
  });
  let tap=null;
  canvas.addEventListener('pointerdown',e=>{
    if(e.button===0&&s.running)tap={id:e.pointerId,x:e.clientX,y:e.clientY};
  });
  canvas.addEventListener('pointermove',e=>{
    if(tap?.id===e.pointerId&&Math.hypot(tap.x-e.clientX,tap.y-e.clientY)>9) tap=null;
  });
  canvas.addEventListener('pointerup',e=>{
    if(tap?.id!==e.pointerId||!s.running) return;
    tap=null;
    if(!cat.visible||s.tower||s.ride||s.swim?.depth>.35||s.firstPerson&&s.riding) return;
    const box=canvas.getBoundingClientRect();
    pointer.set(2*(e.clientX-box.left)/box.width-1,1-2*(e.clientY-box.top)/box.height);
    ray.setFromCamera(pointer,view);
    cat.localToWorld(target.set(0,.39,.07));
    if(view.position.distanceTo(target)<13 && ray.ray.distanceToPoint(target)<.45*cat.scale.x)
      panel.open(true);
  });
  function safe(x,z) {
    return Town.canStand(x,z,.22);
  }
  function place(x,z) {
    cat.position.set(x,StarPark.height(x,z)+.036,z);
    placed=true;
  }
  function follow(dt) {
    const p=cat.position, sn=Math.sin(s.facing), cs=Math.cos(s.facing);
    let x=s.x+.93*cs-.065*sn, z=s.z-.93*sn-.065*cs;
    if(!safe(x,z)) {
      x=s.x-.93*cs-.065*sn; z=s.z+.93*sn-.065*cs;
      if(!safe(x,z)){x=s.x;z=s.z;}
    }
    if(!placed || Math.hypot(p.x-s.x,p.z-s.z)>6 || stuck>.92){
      place(x,z);
      cat.rotation.y=s.facing;
      stuck=0;
    }
    const dx=x-p.x,dz=z-p.z,d=Math.hypot(dx,dz);
    // Catch up a little faster during a sprint so she stays in the camera frame.
    const run=T.MathUtils.smoothstep(s.speed,2.8,6);
    let step=Math.min(8.4*dt,d*(1-Math.exp(-(5.4+2.6*run)*dt)));
    if(d<.065)step=0;
    if(step>0){
      const tx=p.x+dx*step/d,tz=p.z+dz*step/d;
      if(safe(tx,tz)) place(tx,tz);
      else if(Math.abs(dx)>.07&&safe(tx,p.z))place(tx,p.z);
      else if(Math.abs(dz)>.07&&safe(p.x,tz))place(p.x,tz);
      else step=0;
    }
    stuck=!step&&d>.5?stuck+dt:0;
    phase+=step*(8.2-2.6*run);
    pace=T.MathUtils.damp(pace,Math.min(1,step/Math.max(.001,dt*2.7)),13,dt);
    idle=pace<.08?idle+dt:0;
    seated=T.MathUtils.damp(seated,T.MathUtils.smoothstep(idle,1.1,1.65),12,dt);
    // When she catches up, turn to greet the player as she sits down.
    const yaw=idle>1?Math.atan2(view.position.x-p.x,view.position.z-p.z):d>.12?Math.atan2(dx,dz):cat.rotation.y;
    const delta=yaw-cat.rotation.y;
    cat.rotation.y+=Math.atan2(Math.sin(delta),Math.cos(delta))*(1-Math.exp(-9*dt));
    greet(idle-1.8,seated);
    kitten.pose(s.time,phase,pace,'',seated,greeting);
  }
  function update(dt){
    care.earn(s.amount);
    panel.update();
    home.visible=!care.data.name;
    const away=!!(s.swim||s.tower||s.ride);
    const ride=!away&&s.riding&&care.data.name&&basket;
    const parent=ride?basket:exterior;
    if(cat.parent!==parent){parent.add(cat);placed=false;}
    if(ride||away||!placed)idle=pace=seated=0;
    cat.visible=true;
    cat.scale.setScalar(ride?.66:home.visible?1.18:1.08);
    if(home.visible){
      cat.position.copy(home.position); cat.position.y=.166;
      cat.rotation.y=-.21;
      greet(s.time%15-2,1);
      kitten.pose(s.time,0,0,'',1,greeting);
    } else if(ride){
      cat.position.set(0,1.176,.728);
      cat.rotation.y=.12*Math.sin(s.time*2);
      kitten.pose(s.time,0,0,'',1);
    } else if(away){
      // Stay at the last dry position. Map travel to the tower has no approach.
      if(s.tower&&(!placed||
          Math.hypot(cat.position.x-s.x,cat.position.z-s.z)>48)){
        const tower=Valley.destinations.tower;
        place(tower.x+1.6,tower.z+.8);
      } else if(!placed&&s.swim){
        const edge=Shoreline.plan(s);
        place(edge.x+edge.nx*edge.end,edge.z+edge.nz*edge.end);
      }
      cat.visible=placed&&Math.hypot(cat.position.x-s.x,cat.position.z-s.z)<52;
      cat.rotation.y=Math.atan2(s.x-cat.position.x,s.z-cat.position.z);
      kitten.pose(s.time,0,0,'',1);
    } else {
      if(waiting) placed=false;
      follow(dt);
    }
    waiting=away;
    shadow.visible=cat.visible&&!ride&&!home.visible;
    shadow.position.copy(cat.position);
    return !!care.data.name && !away && !ride;
  }
  // The indoor guide owns the visible model only during a visit. Keep the
  // outdoor companion and its adoption record intact for the return trip.
  update.enterHouse=()=>{
    cat.visible=shadow.visible=false;
    placed=false;
    return care.data;
  };
  return update;
}
