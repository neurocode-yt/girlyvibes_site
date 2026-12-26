function buildScenicRoad(scene){
  const T=THREE, {height,profile,zone,first,spacing}=ScenicDrive;
  const sky=new T.Mesh(new T.SphereGeometry(560,32,18),new T.ShaderMaterial({
    side:T.BackSide,depthWrite:false,
    vertexShader:`varying vec3 dir;
    void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec3 dir;
    void main(){
      vec3 d=normalize(dir);
      float sun=length(d-normalize(vec3(-.43,.29,-1.)));
      vec3 c=mix(vec3(1.,.815,.688),vec3(.115,.57,.995),smoothstep(.01,.49,d.y));
      c+=vec3(1.,.65,.26)*(.58*exp(-sun*5.)+1.-smoothstep(.044,.047,sun));
      gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
    }`
  }));
  scene.add(sky);
  scene.fog=new T.FogExp2(0xffe9d5,.0059);
  const sun=new T.DirectionalLight(0xffeacf,2.04);
  sun.position.set(-4,7,2);
  scene.add(new T.HemisphereLight(0xfffaff,0xe3b69e,1.62),sun);
  const seed=Art.random(2299);
  const texture=Art.texture(512,512,c=>{
    c.fillStyle='#faf8f4';c.fillRect(0,0,512,512);
    for(let j=0;j<32000;j++){
      c.fillStyle=j%2?'#41434329':'#7c81931a';
      c.fillRect(seed()*512,seed()*512,seed()*2+1,seed()*2+1);
    }
    c.fillStyle='#37324028';c.fillRect(0,0,2,512);c.fillRect(0,0,512,2);
  });
  texture.wrapS=texture.wrapT=T.RepeatWrapping;
  texture.repeat.set(64,64);texture.anisotropy=4;
  const ground=new T.Mesh(new T.PlaneGeometry(1024,1024),
    new T.MeshLambertMaterial({map:texture,color:0x716e7b}));
  ground.rotation.x=-Math.PI/2;scene.add(ground);
  // Each pad shares its geometry and painted surface across the visible cells.
  const pads=['#fa6182','#46cfc3','#bf92ff','#ffba50'].map((accent,type)=>{
    const map=Art.texture(1024,1024,c=>{
      c.fillStyle='#716e7b';c.fillRect(0,0,1024,1024);
      for(let i=0;i<48000;i++){
        c.fillStyle=i%2?'#15122129':'#ffffff1c';
        c.fillRect(seed()*1024,seed()*1024,2,2);
      }
      c.translate(512,512);
      function ring(r,w,color){
        c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.stroke();
      }
      if(type===1||type===2){
        for(const r of (type===1?[108,234,362,452]:[156,329,478])){
          ring(r,10,accent);ring(r+12,3,'#fff5dc');
        }
        for(let j=0;j<48;j++){
          c.rotate(Math.PI/24);c.fillStyle='#fff5dc';c.fillRect(-4,386,8,43);
        }
        ring(35,35,accent);
      }else{
        if(type===3)c.rotate(Math.PI/2);
        for(let j=0;j<2;j++){
          c.rotate(Math.PI);
          for(const x of [-135,135]){
            c.fillStyle=accent;c.fillRect(x-17,0,34,370);
            for(let k=0;k<12;k++){
              c.fillStyle='#fff4dd';c.fillRect(x-17,k*30,34,12);
            }
          }
          for(let i=0;i<5;i++){
            const y=82+i*74;
            c.strokeStyle=i%2?accent:'#fff6de';c.lineWidth=18;
            c.beginPath();c.moveTo(-92,y);c.lineTo(0,y-40);c.lineTo(92,y);c.stroke();
          }
        }
      }
    });
    map.anisotropy=4;
    const g=new T.PlaneGeometry(68,68,type===1?1:68,type===1?1:68);
    g.rotateX(-Math.PI/2);
    const p=g.attributes.position;
    for(let i=0;i<p.count;i++)p.setY(i,.018+profile(type,p.getX(i),-p.getZ(i)));
    g.computeVertexNormals();
    return [g,new T.MeshLambertMaterial({map,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2})];
  });
  const cells=Array.from({length:49},()=>{
    const mesh=new T.Mesh(...pads[0]);scene.add(mesh);return mesh;
  });
  // Distant skyline stays beyond the fogged edge of the driving surface.
  const horizon=new T.Group();scene.add(horizon);
  const peak=new T.DodecahedronGeometry(1,0);
  const mountains=new T.MeshBasicMaterial({color:0x8ab6bc,fog:false});
  const clouds=new T.MeshBasicMaterial({color:0xfff6eb,fog:false});
  for(let i=0;i<52;i++){
    const a=i*Math.PI/26;
    const hill=new T.Mesh(peak,mountains);
    hill.position.set(370*Math.sin(a),-30,370*Math.cos(a));
    hill.scale.set(54,49+seed()*59,53);horizon.add(hill);
    if(i%3===0){
      const cloud=new T.Mesh(peak,clouds);
      cloud.position.set(225*Math.sin(a),42+seed()*35,225*Math.cos(a));
      cloud.scale.set(32,7,29);horizon.add(cloud);
    }
  }
  const tracks=new T.InstancedMesh(new T.PlaneGeometry(.27,1),
    new T.MeshBasicMaterial({color:0x332e42,transparent:true,opacity:.63,depthWrite:false}),480);
  tracks.frustumCulled=false;tracks.count=0;scene.add(tracks);
  const dummy=new T.Object3D();
  let previous,head=0,owner;
  return (car,camera)=>{
    sky.position.copy(camera.position);
    texture.offset.set(car.x/16,-car.d/16);
    const i=Math.round(car.x/spacing),j=Math.round((car.d-first)/spacing);
    let index=0;
    for(let dx=-3;dx<=3;dx++)for(let dz=-3;dz<=3;dz++){
      const x=i+dx,d=j+dz,cell=cells[index++];
      [cell.geometry,cell.material]=pads[zone(x,d)];
      cell.position.set(x*spacing-car.x,0,car.d-first-d*spacing);
      cell.visible=cell.position.lengthSq()<430*430;
    }
    if(owner!==car){owner=car;head=tracks.count=0;previous=null;}
    tracks.position.set(-car.x,0,car.d);
    if(!car.drifting){previous=null;return;}
    const x=car.x-Math.sin(car.yaw)*1.31,d=car.d-Math.cos(car.yaw)*1.31;
    if(previous){
      const dx=x-previous.x,dd=d-previous.d,len=Math.hypot(dx,dd);
      if(len<.25)return;
      for(const side of [-.88,.88]){
        const u=x-dx*.5+side*Math.cos(car.yaw),v=d-dd*.5-side*Math.sin(car.yaw);
        dummy.position.set(u,height(u,v)+.05,-v);
        dummy.rotation.set(-Math.PI/2,-Math.atan2(dx,dd),0,'YXZ');
        dummy.scale.set(1,len+.08,1);dummy.updateMatrix();
        tracks.setMatrixAt(head,dummy.matrix);head=(head+1)%480;
        tracks.count=Math.min(480,tracks.count+1);
      }
      tracks.instanceMatrix.needsUpdate=true;
    }
    previous={x,d};
  };
}
