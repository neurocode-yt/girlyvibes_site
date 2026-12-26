// Petal V12. Metres, +Y up, nose towards -Z. Hand-built body panels with
// open wheel wells, a vented engine bay and a separate sprung chassis.
function buildRoadster(scene) {
  const T=THREE, pi=Math.PI;
  function group(parent,x=0,y=0,z=0){
    const g=new T.Group();parent.add(g);g.position.set(x,y,z);return g;
  }
  const root=group(scene),coach=group(root,0,.46),shell=group(coach,0,-.46);
  const mat=(color,shine=36,specular=0x555566)=>new T.MeshPhongMaterial({
    color,shininess:shine,specular,side:T.DoubleSide
  });
  const paint=mat(0xff6409,85,0xffd5ae),glass=mat(0x071326,92,0x847a9e);
  const trim=mat(0x161421,25,0x282637),carbon=mat(0x080a13,32,0x282736);
  const rim=mat(0x494958,76),chrome=mat(0xaab0bf,90),caliper=mat(0xff9f11);
  const rubber=new T.MeshLambertMaterial({color:0x11111a});
  const light=color=>new T.MeshBasicMaterial({color,side:T.DoubleSide});
  const red=light(0xff153d),lens=light(0x660927),head=light(0xe5fdff),reverseLamp=light(0x596277);
  // An analytic sky reflection costs no cubemap or extra render pass.
  for(const [m,strength] of [[paint,.34],[glass,.68]]){
    m.onBeforeCompile=shader=>{
      shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
        vec3 eye=normalize(vViewPosition);
        vec3 ray=inverseTransformDirection(reflect(-eye,normal),viewMatrix);
        float edge=pow(1.0-clamp(dot(eye,normal),0.0,1.0),3.0);
        float line=smoothstep(-.04,.01,ray.y)-smoothstep(.03,.28,ray.y);
        vec3 cloud=mix(vec3(.028,.025,.05),vec3(.30,.53,.9),smoothstep(-.15,.8,ray.y));
        cloud+=vec3(.95,.72,.6)*line*(.72+.28*sin(15.*ray.x));
        outgoingLight+=cloud*(.16+edge)*${strength.toFixed(2)};
        #include <opaque_fragment>`);
    };
    m.customProgramCacheKey=()=>String(strength);
  }
  const cube=new T.BoxGeometry(),sphere=new T.SphereGeometry(1,16,10);
  function part(parent,geo,m,x,y,z,w=1,h=1,d=1,rx=0,ry=0,rz=0){
    const mesh=new T.Mesh(geo,m);
    mesh.position.set(x,y,z);mesh.scale.set(w,h,d);mesh.rotation.set(rx,ry,rz,'YXZ');
    parent.add(mesh);return mesh;
  }
  const box=(...args)=>part(shell,cube,...args);
  const oval=(...args)=>part(shell,sphere,...args);
  function panel(m,...points){
    const data=[];
    for(let i=1;i+1<points.length;i++)data.push(...points[0],...points[i],...points[i+1]);
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(data,3));
    geo.computeVertexNormals();part(shell,geo,m,0,0,0);
  }
  function bar(m,r,a,b){
    const p=new T.Vector3(...a),q=new T.Vector3(...b);
    const mesh=part(shell,cube,m,...p.clone().lerp(q,.5).toArray(),r,r,p.distanceTo(q)+.004);
    mesh.lookAt(q);
  }
  function skin(m,rows){
    for(let i=1;i<rows.length;i++){
      const a=rows[i-1],b=rows[i];
      for(let j=1;j<a.length;j++)panel(m,a[j-1],a[j],b[j],b[j-1]);
    }
  }
  const spokes=mat(0xadb0c0,84),spin=mat(0x878797,26);
  for(const m of [spokes,spin]){m.transparent=true;m.depthWrite=false;}
  const wheels=[],wing=group(coach,0,.41,2.035);
  part(wing,cube,paint,0,0,0,1.55,.042,.238,-.04);
  part(wing,cube,trim,0,-.019,.11,1.54,.02,.028);
  const body=[
    // z, half width, centre height, outer crease height, wheel arch
    [-2.39,.77,.423,.37,.13],[-2.19,.942,.50,.52,.135],[-1.84,.975,.58,.715,.14],
    [-1.753,.979,.611,.753,.357],[-1.707,.981,.63,.784,.55],[-1.616,.984,.65,.813,.663],
    [-1.498,.986,.675,.834,.737],[-1.35,.987,.704,.848,.762],[-1.20,.984,.71,.842,.737],
    [-1.08,.981,.722,.819,.663],[-.99,.976,.728,.803,.55],[-.945,.969,.729,.784,.357],
    [-.89,.96,.73,.771,.135],[-.2,.933,.74,.732,.13],[.36,.936,.755,.79,.135],
    [.88,1.014,.792,.875,.135],[.945,1.018,.80,.89,.357],[.99,1.02,.81,.89,.55],
    [1.08,1.024,.814,.896,.663],[1.2,1.028,.818,.904,.737],[1.35,1.03,.818,.91,.762],
    [1.50,1.03,.819,.906,.737],[1.616,1.029,.82,.899,.663],[1.707,1.026,.824,.89,.55],
    [1.753,1.024,.828,.882,.357],[1.82,1.021,.834,.87,.154],[2.16,1.005,.837,.806,.16],
    [2.31,.96,.802,.752,.203]
  ];
  box(carbon,0,.225,0,1.46,.19,4.34);
  for(const k of [-1,1]){
    const P=(x,y,z)=>[k*x,y,z];
    const face=(m,...pts)=>panel(m,...pts.map(p=>P(...p)));
    const line=(m,r,a,b)=>bar(m,r,P(...a),P(...b));
    skin(paint,body.map(([z,w,h,t,arch])=>[
      P(0,h,z),P(w*.71,h+.026,z),P(w*.956,t,z),P(w,t-.052,z),
      P(w-.018,Math.max(arch,t-.14),z),P(w-(arch<.2?.074:.014),arch,z)
    ]));
    skin(glass,[
      [P(0,.738,-1.216),P(.77,.751,-1.19),P(.82,.755,-1.11)],
      [P(0,1.104,-.407),P(.646,1.072,-.437),P(.904,.752,-.38)],
      [P(0,1.165,-.126),P(.643,1.136,-.13),P(.91,.772,.05)],
      [P(0,1.159,.43),P(.653,1.13,.42),P(.89,.813,.66)],
      [P(0,1.103,.68),P(.666,1.079,.67),P(.854,.868,1.09)],
      [P(0,.872,1.72),P(.662,.869,1.74),P(.81,.86,1.76)]
    ]);
    skin(paint,[
      [P(0,1.122,-.38),P(.636,1.093,-.403),P(.681,1.067,-.39)],
      [P(0,1.184,-.106),P(.64,1.165,-.11),P(.69,1.119,-.096)],
      [P(0,1.182,.43),P(.658,1.155,.42),P(.698,1.12,.47)],
      [P(0,1.147,.61),P(.657,1.137,.62),P(.718,1.093,.67)]
    ]);
    line(paint,.042,[.806,.759,-1.144],[.66,1.073,-.397]);
    line(trim,.025,[.903,.77,.119],[.68,1.118,.00]);
    face(paint,[.699,1.128,.429],[.909,.814,.669],[.985,.872,1.811],[.723,.895,1.748],[.607,1.13,.63]);
    face(paint,[.60,1.132,.609],[.736,.89,1.789],[.475,.862,1.864],[.488,1.116,.63]);
    face(trim,[.745,.942,.935],[.94,.895,1.469],[.776,.901,1.576]);
    face(carbon,[.945,.706,.066],[1.007,.785,.812],[.968,.223,.899],[.932,.242,.501]);
    line(paint,.035,[.951,.698,.056],[1.016,.801,.812]);
    line(trim,.012,[.965,.721,-.842],[.944,.269,-.676]);
    line(trim,.012,[.944,.269,-.676],[.937,.232,.497]);
    box(trim,k*.945,.144,.006,.122,.075,1.91);
    box(paint,k*.992,.182,-.025,.012,.017,1.80);
    line(trim,.036,[.848,.791,-.69],[1.108,.874,-.771]);
    oval(paint,k*1.072,.892,-.751,.145,.05,.083);
    oval(glass,k*1.079,.892,-.69,.114,.038,.033);
    // Headlight blades and two deep outer air scoops.
    face(trim,[.405,.505,-2.227],[.858,.565,-2.158],[.926,.716,-1.827],[.677,.65,-1.887]);
    line(head,.019,[.459,.532,-2.19],[.739,.583,-2.113]);
    line(head,.018,[.739,.583,-2.113],[.886,.696,-1.888]);
    line(head,.019,[.739,.583,-2.113],[.857,.58,-2.145]);
    face(paint,[0,.423,-2.391],[.773,.372,-2.39],[.938,.501,-2.196],[.9,.14,-2.224],[0,.153,-2.415]);
    face(carbon,[.42,.17,-2.428],[.636,.36,-2.402],[.865,.402,-2.319],[.918,.157,-2.317]);
    face(trim,[0,.301,-2.433],[.322,.31,-2.433],[.483,.138,-2.443],[0,.126,-2.445]);
    line(paint,.027,[.441,.189,-2.433],[.817,.222,-2.365]);
    // Trace the crease over the curved bonnet, following each panel join.
    let last;
    for(const [z,w,h] of body.slice(1,9)){
      const x=.14+.405*(z+2.19),p=[x,h+.026*x/(w*.71)+.002,z];
      if(last)line(trim,.008,last,p);
      last=p;
    }
    // Rear light cluster, reversing lamps and sculpted diffuser.
    part(wing,cube,trim,k*.503,-.12,0,.038,.232,.076,-.18);
    face(paint,[0,.366,2.369],[.687,.323,2.377],[.619,.432,2.372],[0,.46,2.364]);
    face(paint,[.687,.323,2.377],[.954,.215,2.318],[.966,.435,2.345],[.619,.432,2.372]);
    face(paint,[.912,.416,2.35],[.967,.426,2.345],[.982,.707,2.313],[.928,.683,2.345]);
    face(carbon,[.193,.152,2.352],[.905,.166,2.329],[.687,.323,2.377],[.18,.342,2.383]);
    line(paint,.022,[.486,.445,2.37],[.913,.456,2.362]);
    face(lens,[.397,.778,2.347],[.929,.746,2.349],[.912,.656,2.35],[.478,.659,2.351]);
    for(let i=0;i<3;i++){
      const x=.47+i*.146;
      line(red,.016,[x,.724,2.362],[x+.078,.724,2.362]);
      line(red,.016,[x+.078,.724,2.362],[x+.126,.756,2.362]);
      line(red,.016,[x+.078,.724,2.362],[x+.132,.68,2.362]);
    }
    line(reverseLamp,.015,[.36,.701,2.359],[.409,.701,2.359]);
    face(carbon,[.42,.622,2.361],[.904,.623,2.362],[.915,.472,2.359],[.488,.458,2.36]);
    for(let j=0;j<4;j++)box(rim,k*.70,.493+j*.034,2.362,.404,.006,.012);
    for(let j=0;j<3;j++)box(carbon,k*(.35+j*.157),.193,2.228,.028,.15,.386,.108);
    line(rim,.026,[.267,.308,2.388],[.683,.31,2.389]);
    line(rim,.026,[.683,.31,2.389],[.913,.167,2.329]);
    for(const axle of [-1,1]){
      const z=axle*ScenicDrive.wheelbase/2;
      const knuckle=group(root,k*.859,ScenicDrive.radius,z), hub=group(knuckle);
      wheels.push({knuckle,hub,front:axle<0,side:k});
      const fender=new T.TorusGeometry(.391,.015,8,28,pi*1.10);
      part(shell,fender,trim,k*.952,.357,z,1,1,1,0,pi/2,-.21);
      const disc=(r,width,m,x)=>part(hub,new T.CylinderGeometry(r,r,width,32),m,k*x,0,0,1,1,1,0,0,pi/2);
      disc(.344,.289,rubber,0);
      for(let j=-1;j<=1;j++)disc(.356,.066,carbon,j*.087);
      for(let j=0;j<24;j++){
        const a=j*pi/12;
        part(hub,cube,rubber,0,.354*Math.cos(a),.354*Math.sin(a),.26,.007,.018,a,.18);
      }
      part(hub,new T.TorusGeometry(.285,.072,12,32),rubber,k*.093,0,0,1,1,1,0,pi/2);
      disc(.235,.025,trim,.156);
      disc(.192,.012,rim,.165);
      part(knuckle,cube,caliper,k*.173,0,.14,.02,.205,.072);
      part(hub,new T.TorusGeometry(.222,.016,7,28),chrome,k*.178,0,0,1,1,1,0,pi/2);
      for(let j=0;j<10;j++){
        const a=j*2*pi/10;
        part(hub,cube,spokes,k*.188,.127*Math.cos(a),.127*Math.sin(a),.022,.181,.024,a+(j%2?.13:-.13));
      }
      disc(.209,.005,spin,.177);
      disc(.066,.03,chrome,.192);
      disc(.039,.032,paint,.211);
    }
  }
  box(carbon,0,.123,-2.259,1.888,.05,.435);
  box(trim,0,.59,2.294,1.864,.398,.073);
  box(carbon,0,.20,2.14,1.73,.115,.4);
  box(red,0,.826,2.308,.368,.013,.021);
  for(let i=0;i<6;i++){
    const h=1.104-i*.046,z=.732+i*.203,w=.976-i*.013;
    box(trim,0,h,z,w,.026,.165,.223);
    box(rim,0,h+.004,z+.062,w,.008,.021,.223);
  }
  for(let i=0;i<3;i++)box(trim,0,.864,1.836+i*.074,.996,.023,.039);
  // Centre hexagonal exhaust surround and three polished outlets.
  for(const [m,r,z] of [[rim,.155,2.395],[carbon,.133,2.407]]){
    part(shell,new T.CylinderGeometry(r,r,.069,6,1,false,pi/6),m,0,.246,z,1.74,1,1,pi/2);
  }
  for(const [x,y] of [[0,.298],[-.086,.208],[.086,.208]]){
    for(const [m,r,z] of [[chrome,.055,2.45],[carbon,.043,2.46]]){
      part(shell,new T.CylinderGeometry(r,r,.029,16),m,x,y,z,1,1,1,pi/2);
    }
  }
  const flare=group(shell,0,.246,2.47);
  for(const [r,h,tint] of [[.093,.73,0x359fff],[.07,.38,0xffdab4]]){
    const glow=light(tint);glow.blending=T.AdditiveBlending;glow.transparent=true;glow.opacity=.72;glow.depthWrite=false;
    for(const x of [-.086,.086])part(flare,new T.ConeGeometry(r,h,12),glow,x,0,h/2,1,1,1,pi/2);
  }
  const plate=Art.texture(384,96,c=>{
    c.fillStyle='#101327';c.fillRect(0,0,384,96);
    c.fillStyle='#ffdb80';c.textAlign='center';c.font='bold 68px Nunito, sans-serif';c.fillText('P E T A L',192,73,357);
  });
  box(rim,0,.543,2.347,.554,.156,.041);
  part(shell,new T.PlaneGeometry(.526,.132),new T.MeshBasicMaterial({map:plate}),0,.543,2.371);
  const badge=Art.texture(512,96,c=>{
    c.fillStyle='#eef1ff';c.textAlign='center';c.font='italic bold 78px serif';c.fillText('Petal Lane',256,76);
  });
  part(shell,new T.PlaneGeometry(.374,.074),new T.MeshBasicMaterial({map:badge,transparent:true}),0,.724,2.362);
  const shadow=Art.texture(128,128,c=>{
    const g=c.createRadialGradient(64,64,0,64,64,64);
    g.addColorStop(0,'#080914fa');g.addColorStop(.55,'#0d0b1ada');g.addColorStop(1,'#17163400');
    c.fillStyle=g;c.fillRect(0,0,128,128);
  });
  const shade=part(scene,new T.PlaneGeometry(3.94,7.48),
    new T.MeshBasicMaterial({map:shadow,depthWrite:false,transparent:true}),0,.022,0,1,1,1,-pi/2);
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
    coach.position.y=.46-Math.min(.072,car.impact);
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
    wing.position.y=.41+aero*.138;
    wing.rotation.x=-aero*.14;
    reverseLamp.color.setHex(car.speed<-.12?0xe5f8ff:0x505776);
    red.color.setHex(car.braking?0xffad91:0xff1740);
    lens.color.setHex(car.braking?0xff1329:0x660927);
    flare.visible=car.boosting||car.shift>.102;
    flare.scale.z=car.boosting?.78+.11*Math.sin(car.wheel*5):.33;
  }
  return {root,update,colour:value=>paint.color.setHex(value)};
}
