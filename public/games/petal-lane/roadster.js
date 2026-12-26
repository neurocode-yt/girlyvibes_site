// Rosefinch coupe. Nose points towards -Z. The body is lofted through
// transverse profiles; steering knuckles and wheel hubs move separately.
function buildRoadster(scene) {
  const T=THREE, pi=Math.PI;
  function group(parent,x=0,y=0,z=0){
    const g=new T.Group();parent.add(g);g.position.set(x,y,z);return g;
  }
  const root=group(scene), coach=group(root,0,.46), shell=group(coach,0,-.46);
  const mat=(color,shine=36)=>new T.MeshPhongMaterial({color,shininess:shine,specular:0x9c8897});
  const paint=mat(0xe84978,55), glass=mat(0x203857,76), trim=mat(0x322636);
  const rim=mat(0xffdb9b), chrome=mat(0xdddfe9), pearl=mat(0xfff2db);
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
    const pos=[],idx=[],n=16;
    for(const [z,w,b,t] of rows){
      for(let j=0;j<n;j++){
        const a=j*2*pi/n;
        const rounded=u=>Math.sign(u)*Math.pow(Math.abs(u),.45);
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
  loft(paint,[[-2.18,.68,.285,.59],[-2.07,.866,.214,.73],[-1.8,.949,.213,.81],
    [-1.3,.97,.221,.89],[-.93,.95,.221,.9],[-.4,.919,.208,.88],[.56,.925,.211,.865],
    [1.24,.988,.21,.969],[1.72,.964,.22,.956],[2.01,.91,.25,.903],[2.12,.773,.32,.815]]);
  loft(glass,[[-1.05,.812,.83,.88],[-.95,.825,.84,.96],[-.31,.755,.839,1.407],
    [-.1,.74,.832,1.468],[.45,.737,.836,1.467],[.65,.756,.84,1.398],[1.39,.844,.874,.955]]);
  loft(pearl,[[-.35,.659,1.39,1.42],[-.17,.753,1.431,1.49],[.45,.76,1.44,1.505],[.71,.689,1.356,1.394]]);
  const wheels=[];
  for(const k of [-1,1]){
    pipe(paint,.054,[k*.82,.886,-1.01],[k*.68,1.416,-.297],[k*.69,1.466,.36],[k*.81,.936,1.4]);
    pipe(chrome,.016,[k*.84,.9,-.971],[k*.84,.9,0],[k*.87,.94,1.36]);
    pipe(trim,.035,[k*.816,.886,.336],[k*.747,1.38,.296]);
    box(trim,k*.921,.249,0,.052,.103,1.92);
    oval(chrome,k*.932,.768,.285,.019,.022,.12);
    oval(trim,k*.903,.953,-.68,.175,.049,.062);
    oval(paint,k*1.052,1.008,-.69,.135,.081,.105);
    oval(glass,k*1.06,1.01,-.621,.11,.061,.037);
    oval(trim,k*.63,.665,-2.045,.244,.10,.088,k*.14);
    oval(head,k*.63,.675,-2.089,.195,.059,.066);
    pipe(trim,.078,[k*.254,.724,2.101],[k*.64,.735,2.065],[k*.872,.784,1.985]);
    pipe(red,.048,[k*.254,.734,2.156],[k*.64,.745,2.117],[k*.875,.78,2.036]);
    box(red,k*.66,.393,2.089,.225,.031,.05);
    oval(chrome,k*.587,.281,2.082,.108,.076,.102);
    oval(trim,k*.587,.282,2.126,.087,.059,.074);
    for(const axle of [-1,1]){
      const z=axle*ScenicDrive.wheelbase/2;
      const knuckle=group(root,k*.912,ScenicDrive.radius,z), hub=group(knuckle);
      wheels.push({knuckle,hub,front:axle<0,side:k});
      const fender=new T.TorusGeometry(.398,.047,8,28,pi*1.13);
      part(shell,fender,trim,k*.944,.357,z,1,1,1,0,pi/2,-.21);
      const disc=(r,width,m,x)=>part(hub,new T.CylinderGeometry(r,r,width,32),m,k*x,0,0,1,1,1,0,0,pi/2);
      disc(.337,.217,rubber,0);
      part(hub,new T.TorusGeometry(.285,.072,12,32),rubber,k*.05,0,0,1,1,1,0,pi/2);
      disc(.23,.025,trim,.121);
      part(hub,new T.TorusGeometry(.222,.016,7,28),chrome,k*.142,0,0,1,1,1,0,pi/2);
      for(let j=0;j<5;j++){
        const a=j*2*pi/5;
        part(hub,cube,rim,k*.144,.127*Math.cos(a),.127*Math.sin(a),.022,.181,.045,a+.19);
      }
      disc(.066,.03,chrome,.152);
      disc(.039,.032,paint,.16);
    }
  }
  box(trim,0,.424,-2.148,.94,.197,.094);
  for(let j=0;j<3;j++)box(chrome,0,.369+j*.054,-2.201,.827,.01,.017);
  box(trim,0,.299,2.035,1.5,.109,.123);
  box(chrome,0,.476,2.124,1.48,.022,.055);
  oval(paint,0,.926,1.961,.909,.052,.125);
  box(red,0,.982,1.412,.47,.036,.046);
  part(shell,Art.heartGeometry(),rim,0,.766,2.135,.133,.124,.09);
  const plate=Art.texture(384,96,c=>{
    c.fillStyle='#fff4d9';c.fillRect(0,0,384,96);
    c.fillStyle='#502849';c.font='1000 57px Nunito,sans-serif';c.textAlign='center';c.fillText('P E T A L',192,68);
  });
  box(trim,0,.604,2.12,.628,.18,.052);
  part(shell,new T.PlaneGeometry(.598,.149),new T.MeshBasicMaterial({map:plate}),0,.604,2.149);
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
    red.emissive.setHex(car.braking?0xff3339:0x770012);
  }
  return {root,update};
}
