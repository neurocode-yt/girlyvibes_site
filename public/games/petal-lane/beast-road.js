// A straight causeway in its own coordinate space. Only the tiles within
// the camera's far plane move, even after thousands of kilometres.
function buildBeastRoad(parent,pavement,ar,traffic=false){
  const T=THREE,{width,beastLimit,rushLimit}=ScenicDrive;
  const edge=traffic?ScenicDrive.rushEdge:ScenicDrive.beastEdge;
  const length=250,ink=0x152441,steel=0x506486,white=0xe1f0fe,cyan=0x57f7f4,gold=0xffb847;
  const reduced=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  const highway=new T.Group();highway.name=traffic?'Rush expressway':'Beast expressway';parent.add(highway);
  const lit=new T.MeshLambertMaterial(),light=new T.MeshBasicMaterial();
  const cube=new T.BoxGeometry(),dummy=new T.Object3D();
  const solid=[],glowing=[];
  function beam(colour,x,y,d,w,h,l,angle=0,glow=false){
    dummy.position.set(x,y,-d);dummy.scale.set(w,h,l);dummy.rotation.z=angle;
    dummy.updateMatrix();
    (glow?glowing:solid).push([dummy.matrix.clone(),new T.Color(colour)]);
  }
  function batch(group){
    for(const parts of [solid,glowing]){
      if(!parts.length)continue;
      const mesh=new T.InstancedMesh(cube,parts===solid?lit:light,parts.length);
      parts.forEach(([matrix,colour],i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,colour);});
      group.add(mesh);parts.length=0;
    }
  }

  // Long dashes stay legible when a frame covers 18.5 m at 30 fps.
  const pos=[],rgb=[],uv=[],tint=new T.Color();
  function strip(x,w,a,b,y,colour){
    tint.set(colour);
    for(const [u,d] of [[x,a],[x+w,a],[x,b],[x,b],[x+w,a],[x+w,b]]){
      pos.push(u,y,-d);rgb.push(tint.r,tint.g,tint.b);uv.push(u/8,-d/10);
    }
  }
  strip(-edge-3,2*edge+6,0,length,0,0x42475e);
  const dash=traffic?12.5:50;
  for(let x=width;x<edge;x+=width)for(const k of [-1,1]){
    if(x===edge/2)strip(k*x-.11,.22,0,length,.014,0x76d7de);
    else for(let i=0;i<length;i+=dash)strip(k*x-.086,.172,i,i+dash*.48,.014,white);
  }
  for(const k of [-1,1]){
    strip(k*.16-.085,.17,0,length,.017,gold);
    strip(k*edge-.12,.24,0,length,.018,white);
    strip(k*(edge+1.55)-1.4,2.8,0,length,.012,ink);
    strip(k*(edge+1.55)-.4,.8,0,length,.018,cyan);
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.computeVertexNormals();
  const road=new T.Mesh(geo,pavement);

  // Two moving waterfront skylines, barrier lights and swept-back lamp arms.
  const sections=Array.from({length:4},(_,index)=>{
    const random=Art.random(76+index),tile=new T.Group();
    tile.add(road.clone());
    beam(0x378da5,0,-7,125,900,1,length);
    for(const k of [-1,1]){
      const rail=k*(edge+2.8);
      beam(ink,rail,.6,125,.9,1.65,length);
      beam(steel,rail,1.45,125,1.15,.22,length);
      beam(cyan,rail-k*.5,1.13,125,.11,.18,length,0,true);
      for(let i=0;i<5;i++){
        const d=i*50+19;
        beam(steel,rail,4.5,d,.5,9,.64);
        beam(white,rail-k*2,9.5,d,4.8,.38,.64,-k*.31);
        beam(cyan,rail-k*3,9.65,d,2.3,.16,.66,-k*.31,true);
        beam(i%2?white:gold,rail-k*.51,.43,d,.12,.29,24,0,true);
      }
      // Window ribbons and varying roof lines give a sense of parallax.
      for(let i=0;i<7;i++){
        const d=20+i*35,x=k*(edge+45+random()*77);
        const h=17+random()*65,w=12+random()*14;
        const colour=[0x386087,0x4e5786,0x395879,0x637698][(i+index)%4];
        beam(steel,x,-3,d,w+11,9,w+9);
        beam(colour,x,h*.5,d,w,h,w*.86);
        beam(ink,x,h+1,d,w*.75,2,w*.6);
        beam(i%2?cyan:gold,x-k*w*.49,h*.5,d,w*.045,h,w*.05,0,true);
        for(let j=4;j<h;j+=6)beam(0x90b5cf,x,j,d,w+.32,.62,w*.86+.35);
      }
    }
    batch(tile);return tile;
  });

  // The pylons sit beyond the shoulders. No columns interrupt any lane.
  const arch=new T.Group();
  for(const k of [-1,1]){
    const x=k*(edge+4);
    beam(ink,x,14,0,4,30,5);
    beam(steel,x+k*2,15,0,2.7,33,6,k*.15);
    beam(cyan,x-k*1.6,14,-2.6,.55,28,.35,0,true);
    const arm=traffic?4:8;
    beam(steel,x-k*arm,12,0,arm*2.5,2.4,3.5,k*.49);
    beam(gold,x-k*arm,11.2,-1.9,arm*2.5,.34,.46,k*.49,true);
    for(let i=0;i<(traffic?3:7);i++){
      const offset=7+i*7.2,h=13-i*1.8;
      beam(white,x-k*offset/2,16+h/2,0,Math.hypot(offset,h),.17,.25,k*Math.atan(h/offset));
    }
    for(let i=1;i<edge/16;i++){
      const u=k*(8+16*i);
      for(const side of [-1,1])beam(cyan,u+side*.73,13.9,-1.35,1.95,.36,.31,side*.66,true);
    }
  }
  beam(ink,0,15,0,2*edge+6,2.3,2.35);
  beam(white,0,16.25,0,2*edge+6,.29,2.6);
  beam(cyan,0,15.77,-1.24,2*edge+6,.17,.14,0,true);
  batch(arch);
  const sign=Art.texture(1024,192,ctx=>{
    ctx.fillStyle='#10213c';ctx.fillRect(0,0,1024,192);
    ctx.fillStyle='#60f3ed';ctx.fillRect(0,0,1024,7);ctx.fillRect(0,185,1024,7);
    ctx.textAlign='center';ctx.fillStyle='#fff4d6';ctx.font='italic 900 109px Nunito,sans-serif';
    const title=traffic?(ar?'تحدي المرور':'TRAFFIC RUSH'):(ar?'وضع الوحش':'BEAST MODE');
    ctx.fillText(title,512,134,880);
  });
  const panel=new T.Mesh(new T.PlaneGeometry(23,4.31),new T.MeshBasicMaterial({map:sign}));
  panel.position.set(0,15,1.45);arch.add(panel);
  const back=panel.clone();back.position.z=-1.45;back.rotation.y=Math.PI;arch.add(back);

  // A continuous band of light reads at high speed without flashing a
  // succession of short lamps past the windscreen. Leave the lanes open.
  const tunnel=new T.Group(),roof=new T.Group();
  const span=traffic?348:804,period=traffic?2000:3000,centre=traffic?850:1100;
  tunnel.name='Harbour tunnel';tunnel.add(roof);parent.add(tunnel);
  const half=span/2,wall=edge+3.5;
  for(const k of [-1,1]){
    beam(ink,k*wall,5,0,1.1,16,span);
    beam(steel,k*(wall-.5),4.7,0,.4,5.8,span);
    beam(0x295583,k*(wall-.74),3.4,0,.12,1.48,span);
    beam(cyan,k*(wall-.84),2.54,0,.08,.22,span,0,true);
    beam(gold,k*(wall-.84),7.45,0,.25,.14,span,0,true);
    for(let d=14;d<span;d+=traffic?28:64){
      beam(0x364766,k*(wall-.82),5,d-half,.44,9.5,3.7);
      beam(0x61e9ef,k*(wall-1.1),4.55,d-half,.08,2.9,.26,0,true);
    }
  }
  batch(tunnel);
  beam(0x212b4a,0,13,0,2*wall+1.2,1.55,span);
  for(const k of [-1,1]){
    beam(steel,k*(wall-2),11,0,6,.78,span,k*.68);
    for(let x=4;x<edge;x+=8){
      beam(0x101732,k*x,12.13,0,1.39,.36,span);
      beam(x===4?0x93fff6:0x89acff,k*x,11.9,0,.55,.14,span,0,true);
    }
    beam(cyan,0,12.74,k*(half+.03),2*wall,.27,.12,0,true);
    beam(ink,0,13.98,k*(half-2),2*wall+1.23,.43,4);
  }
  batch(roof);
  const shade=new T.Mesh(new T.PlaneGeometry(edge*2+5,span),
    new T.MeshBasicMaterial({color:0x111936,transparent:true,opacity:.33,depthWrite:false}));
  shade.rotation.x=-Math.PI/2;shade.position.y=.025;tunnel.add(shade);

  // Use a fixed pool. Both the wrapping tiles and the camera stay near
  // the origin, so lane lines never shake from float precision loss.
  const tiles=Array.from({length:7},(_,i)=>{
    const tile=sections[i%4].clone();highway.add(tile);return tile;
  });
  const arches=Array.from({length:3},()=>{const a=arch.clone();highway.add(a);return a;});
  const trails=buildTyreTrails(parent,false);
  const rush=reduced?null:beastStreaks(parent);
  return (car,camera,dt)=>{
    highway.position.x=-car.x;
    const first=Math.floor(car.d/length)-3;
    for(let i=0;i<tiles.length;i++){
      const n=first+i;
      const tile=tiles[T.MathUtils.euclideanModulo(n,tiles.length)];
      tile.position.z=car.d-n*length;
      tile.visible=Math.abs(tile.position.z-length/2-camera.position.z)<735;
    }
    const z0=car.d-centre-Math.round((car.d-centre)/period)*period;
    const inset=half-Math.abs(z0);
    tunnel.position.set(-car.x,0,z0);
    tunnel.visible=inset> -610;
    roof.visible=camera.position.y<10.9;
    const nearby=Math.round((car.d-96)/500);
    for(let i=0;i<arches.length;i++){
      const a=arches[i],z=car.d-96-(nearby+i-1)*500;
      a.position.z=z;
      a.visible=Math.abs(z)<605&&Math.abs(z0-z)>half&&(camera.position.y<11||Math.abs(z)>32);
    }
    trails(car,dt);
    if(rush)rush(camera,car.speed/(traffic?rushLimit:beastLimit),dt);
    return T.MathUtils.smoothstep(inset,-8,traffic?18:64);
  };
}

// Tapered peripheral streaks only occupy the outer part of the view.
// The centre stays clear for the road, the car and the cockpit instruments.
function beastStreaks(parent){
  const T=THREE,random=Art.random(1656),count=42;
  const vertices=new T.BufferAttribute(new Float32Array(count*9),3).setUsage(T.DynamicDrawUsage);
  const geometry=new T.BufferGeometry();geometry.setAttribute('position',vertices);
  const material=new T.MeshBasicMaterial({color:0xd3fcff,transparent:true,depthWrite:false,
    depthTest:false,side:T.DoubleSide,fog:false});
  const mesh=new T.Mesh(geometry,material);mesh.renderOrder=8;mesh.frustumCulled=false;parent.add(mesh);
  const rays=Array.from({length:count},(_,i)=>({side:i%2?1:-1,slope:random()*1.38-.78,
    phase:random(),length:.08+random()*.18,rate:.62+random()*.5}));
  return (camera,speed,dt)=>{
    const strength=T.MathUtils.smoothstep(speed,.29,.97);
    mesh.visible=strength>0;
    if(!mesh.visible)return;
    material.opacity=.25*strength;
    const h=Math.tan(camera.fov*Math.PI/360);
    mesh.position.copy(camera.position);mesh.quaternion.copy(camera.quaternion);
    mesh.scale.set(h*camera.aspect,h,1);
    rays.forEach((r,i)=>{
      r.phase=(r.phase+dt*r.rate*(.9+speed))%1;
      const t=.54+.72*r.phase,end=t+r.length*strength;
      const w=.0036*Math.sin(Math.PI*r.phase);
      vertices.setXYZ(3*i,r.side*t,r.slope*t,-1);
      vertices.setXYZ(3*i+1,r.side*end,r.slope*end-w,-1);
      vertices.setXYZ(3*i+2,r.side*end,r.slope*end+w,-1);
    });
    vertices.needsUpdate=true;
  };
}
