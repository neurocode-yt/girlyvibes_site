// Rosefinch GT. Nose points towards -Z. The body is lofted through
// transverse profiles; steering knuckles and wheel hubs move separately.
function buildRoadster(scene) {
  const T=THREE, pi=Math.PI;
  function group(parent,x=0,y=0,z=0){
    const g=new T.Group();parent.add(g);g.position.set(x,y,z);return g;
  }
  const root=group(scene), coach=group(root,0,.46), shell=group(coach,0,-.46);
  const mat=(color,shine=36)=>new T.MeshPhongMaterial({color,shininess:shine,specular:0x9c8897});
  const paint=mat(0xe32365,86), glass=mat(0x102339,95), trim=mat(0x322636);
  const rim=mat(0xffdb9b), chrome=mat(0xdddfe9), carbon=mat(0x171928);
  const red=mat(0xec1233), head=new T.MeshBasicMaterial({color:0xfffee1});
  const rubber=new T.MeshLambertMaterial({color:0x251f2c});
  const cube=new T.BoxGeometry(), sphere=new T.SphereGeometry(1,16,10);
  function part(parent,geo,m,x,y,z,w=1,h=1,d=1,rx=0,ry=0,rz=0){
    const mesh=new T.Mesh(geo,m);
    mesh.position.set(x,y,z);mesh.scale.set(w,h,d);mesh.rotation.set(rx,ry,rz,'YXZ');
    parent.add(mesh);return mesh;
  }
  const box=(...args)=>part(shell,cube,...args);
  const oval=(...args)=>part(shell,sphere,...args);
  function pipe(m,r,...points){
    const path=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));
    part(shell,new T.TubeGeometry(path,16,r,7,false),m,0,0,0);
  }
  function loft(m,rows) {
    const pos=[],idx=[],n=20;
    for(const [z,w,b,t] of rows){
      for(let j=0;j<n;j++){
        const a=j*2*pi/n;
        const rounded=u=>Math.sign(u)*Math.pow(Math.abs(u),.32);
        pos.push(w*rounded(Math.cos(a)),(b+t)/2+(t-b)*.5*rounded(Math.sin(a)),z);
      }
    }
    for(let i=0;i<rows.length-1;i++)for(let j=0;j<n;j++){
      const a=i*n+j,b=i*n+(j+1)%n;
      idx.push(a,b,a+n,b,b+n,a+n);
    }
    const end=(rows.length-1)*n;
    for(let j=1;j<n-1;j++)idx.push(0,j+1,j,end,end+j,end+j+1);
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();
    part(shell,g,m,0,0,0);
  }
  // Long wedge nose, inset canopy, wide shoulders and vented engine cover.
  loft(paint,[[-2.34,.81,.174,.37],[-2.18,.934,.155,.49],[-1.67,.96,.18,.675],
    [-1.3,.958,.17,.771],[-.95,.957,.168,.758],[-.55,.94,.17,.71],
    [.33,.945,.155,.703],[.79,.966,.15,.824],[1.35,.965,.16,.855],
    [1.8,1.015,.164,.813],[2.02,1.04,.171,.802],[2.22,.984,.24,.76]]);
  loft(glass,[[-1.3,.793,.61,.66],[-1.14,.812,.66,.77],[-.34,.687,.69,1.15],
    [-.07,.679,.69,1.204],[.37,.685,.695,1.19],[.67,.726,.71,1.116],[1.37,.82,.776,.845]]);
  loft(trim,[[-.32,.653,1.132,1.164],[-.078,.684,1.186,1.232],[.38,.691,1.174,1.222],[.62,.68,1.101,1.155]]);
  // Fade the individual spokes into a brushed disc above the speed
  // where discrete frames make the wheels look as if they turn backwards.
  const spokes=rim.clone(),spin=mat(0xb09173,26);
  for(const m of [spokes,spin]){m.transparent=true;m.depthWrite=false;}
  const wheels=[],wing=group(coach,0,.48,1.965);
  part(wing,cube,trim,0,0,0,2.05,.055,.295,-.09);
  part(wing,cube,paint,0,.019,.137,2.08,.035,.047);
  const reverseLamp=mat(0x9cb7d7);
  for(const k of [-1,1]){
    part(wing,cube,trim,k*1.016,.018,0,.035,.15,.367);
    part(wing,cube,chrome,k*.594,-.15,0,.04,.34,.084,-.22);
    pipe(paint,.045,[k*.826,.702,-1.16],[k*.674,1.15,-.31],[k*.69,1.203,.335],[k*.768,1.06,.89],[k*.905,.817,1.65]);
    pipe(trim,.027,[k*.85,.755,-.948],[k*.902,.759,0],[k*.942,.846,.79]);
    pipe(trim,.04,[k*.838,.746,.206],[k*.68,1.172,.223]);
    // Side intakes, sills and mirrors
    box(trim,k*.937,.19,0,.147,.105,1.91);
    box(rim,k*1.012,.218,-.04,.012,.017,1.68);
    box(trim,k*.962,.494,.552,.066,.386,.475,-.45);
    for(let j=0;j<3;j++)box(chrome,k*.995,.39+j*.09,.56-j*.035,.018,.012,.31);
    box(trim,k*.944,.855,-.668,.228,.034,.046,0,0,k*.25);
    oval(paint,k*1.088,.899,-.709,.132,.062,.09);
    oval(glass,k*1.087,.901,-.649,.111,.045,.058);
    // Blade lighting, splitter and cooling ducts
    pipe(trim,.067,[k*.44,.536,-2.12],[k*.779,.555,-2.074],[k*.91,.665,-1.7]);
    pipe(head,.029,[k*.436,.57,-2.155],[k*.784,.589,-2.109],[k*.913,.71,-1.71]);
    box(trim,k*.67,.304,-2.307,.338,.129,.105,0,-k*.15);
    box(trim,k*.49,.603,-1.848,.125,.024,.396,.39,0,-k*.055);
    box(trim,k*.756,.702,2.209,.458,.127,.084);
    pipe(red,.029,[k*.263,.689,2.251],[k*.765,.692,2.266],[k*.969,.743,2.225]);
    box(reverseLamp,k*.823,.539,2.239,.16,.036,.025);
    for(let i=0;i<2;i++){
      const x=k*(.607+i*.184);
      oval(chrome,x,.332,2.245,.103,.086,.088);
      oval(trim,x,.333,2.29,.083,.068,.063);
    }
    for(let j=0;j<4;j++)box(trim,k*(.12+j*.113),.192,2.162,.032,.185,.41,-.19);
    for(const axle of [-1,1]){
      const z=axle*ScenicDrive.wheelbase/2;
      const knuckle=group(root,k*.95,ScenicDrive.radius,z), hub=group(knuckle);
      wheels.push({knuckle,hub,front:axle<0,side:k});
      const fender=new T.TorusGeometry(.398,.047,8,28,pi*1.13);
      part(shell,fender,trim,k*.976,.357,z,1,1,1,0,pi/2,-.21);
      const disc=(r,width,m,x)=>part(hub,new T.CylinderGeometry(r,r,width,32),m,k*x,0,0,1,1,1,0,0,pi/2);
      disc(.344,.289,rubber,0);
      for(let j=-1;j<=1;j++)disc(.356,.066,carbon,j*.087);
      for(let j=0;j<24;j++){
        const a=j*pi/12;
        part(hub,cube,rubber,0,.354*Math.cos(a),.354*Math.sin(a),.26,.007,.018,a,.18);
      }
      part(hub,new T.TorusGeometry(.285,.072,12,32),rubber,k*.093,0,0,1,1,1,0,pi/2);
      disc(.235,.025,trim,.156);
      part(hub,new T.TorusGeometry(.222,.016,7,28),chrome,k*.178,0,0,1,1,1,0,pi/2);
      for(let j=0;j<5;j++){
        const a=j*2*pi/5;
        part(hub,cube,spokes,k*.18,.127*Math.cos(a),.127*Math.sin(a),.022,.181,.045,a+.19);
      }
      disc(.209,.005,spin,.177);
      disc(.066,.03,chrome,.192);
      disc(.039,.032,paint,.211);
    }
  }
  box(carbon,0,.153,-2.226,1.98,.058,.381);
  box(trim,0,.293,-2.347,.922,.154,.042);
  box(carbon,0,.478,2.22,1.79,.386,.032);
  box(red,0,.693,2.256,.579,.035,.028);
  box(trim,0,.162,2.057,1.897,.067,.365);
  for(let i=0;i<6;i++)box(carbon,0,1.104-i*.045,.785+i*.135,1.015,.054,.102,.25);
  for(let i=0;i<3;i++)box(trim,0,.848,1.57+i*.101,1.052,.026,.052);
  part(shell,Art.heartGeometry(),rim,0,.777,2.238,.079,.079,.046);
  const plate=Art.texture(384,96,c=>{
    c.fillStyle='#fff4d9';c.fillRect(0,0,384,96);
    c.fillStyle='#502849';c.font='1000 57px Nunito,sans-serif';c.textAlign='center';c.fillText('P E T A L',192,68);
  });
  box(trim,0,.486,2.25,.628,.18,.052);
  part(shell,new T.PlaneGeometry(.598,.149),new T.MeshBasicMaterial({map:plate}),0,.486,2.281);
  const shade=part(scene,new T.PlaneGeometry(3.97,7.04),
    new T.MeshBasicMaterial({map:Art.shadeMap,depthWrite:false,transparent:true}),0,.022,0,1,1,1,-pi/2);
  // Batch rigid parts per material. Each wheel remains independently steerable.
  function bake(parent) {
    const batches=new Map();
    for(const o of [...parent.children]){
      if(!o.isMesh)continue;
      o.updateMatrix();
      const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();
      g.applyMatrix4(o.matrix);
      if(!batches.has(o.material))batches.set(o.material,[]);
      batches.get(o.material).push(g);parent.remove(o);
    }
    for(const [m,parts] of batches){
      const g=new T.BufferGeometry();
      for(const a of ['position','normal','uv']){
        const attr=parts.map(p=>p.attributes[a]);
        if(!attr.every(Boolean))continue;
        const out=new Float32Array(attr.reduce((n,p)=>n+p.array.length,0));
        let i=0;
        for(const p of attr){out.set(p.array,i);i+=p.array.length;}
        g.setAttribute(a,new T.BufferAttribute(out,attr[0].itemSize));
      }
      parent.add(new T.Mesh(g,m));
    }
  }
  bake(shell);
  for(const w of wheels)bake(w.hub);
  function update(car){
    root.position.set(0,car.y+.035,0);
    root.rotation.set(car.tilt,-car.yaw,car.bank,'YXZ');
    coach.rotation.set(car.pitch,0,car.roll);
    coach.position.y=.46-car.impact;
    const h=ScenicDrive.height, {x,d}=car;
    const floor=car.ramp||car.deck?car.y:h(x,d), gap=car.y-floor;
    shade.position.set(0,floor+.065,0);
    shade.rotation.set(Math.atan(h(x,d+.5)-h(x,d-.5)),
      0,Math.atan(h(x+.5,d)-h(x-.5,d)),'XYZ');
    shade.rotateY(-car.yaw);
    if(car.ramp)shade.rotateX(car.tilt);
    shade.rotateX(-pi/2);
    shade.material.opacity=1/(1+gap*.16);
    for(const {knuckle,front,hub,side} of wheels){
      knuckle.rotation.y=front?-Math.atan(Math.tan(car.steer)/(1-side*.35*Math.tan(car.steer))):0;
      hub.rotation.x=car.wheel;
    }
    const blur=T.MathUtils.smoothstep(Math.abs(car.speed),4,15);
    spokes.opacity=1-.94*blur;spin.opacity=.49*blur;
    const aero=T.MathUtils.smoothstep(Math.abs(car.speed),14,32);
    wing.position.y=.444+aero*.177;
    wing.rotation.x=-aero*.14;
    reverseLamp.emissive.setHex(car.speed<-.12?0xe5f8ff:0x000000);
    red.emissive.setHex(car.braking?0xff3339:0x770012);
  }
  return {root,update};
}
