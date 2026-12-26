function buildScenicRoad(scene){
  const T=THREE, {height,profile,zone,first,spacing,layouts}=ScenicDrive;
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
  // The asphalt and paint share one UV grid, including the curved parts.
  // No scrolling texture, overlay planes or depth fighting at pad edges.
  const palette=['#df8194','#68bfb5','#b095cb','#e4aa68'];
  const pads=layouts.map(([type,u,v])=>{
    const map=Art.texture(512,512,c=>{
      c.scale(.5,.5);
      c.fillStyle='#777581';c.fillRect(0,0,1024,1024);
      const noise=Art.random(449);
      for(let i=0;i<22000;i++){
        c.fillStyle=i%2?'#211e310e':'#fff7e814';
        c.fillRect(noise()*1024,noise()*1024,4,4);
      }
      // Occasional curved tyre scuffs give the eye fixed reference points.
      c.lineWidth=2;c.strokeStyle='#352f421c';
      for(const r of [104,114]){
        c.beginPath();c.arc(u>0?260:780,380+v*9,r,.35,2.7);c.stroke();
      }
      if(type===4)return;
      const scale=1024/spacing;
      c.translate(512+u*scale,512-v*scale);
      c.strokeStyle=palette[type];c.lineWidth=5;
      if(type===1||type===2){
        for(const r of type===1?[15,28]:[12,31]){
          c.beginPath();c.arc(0,0,r*scale,0,Math.PI*2);c.stroke();
        }
      }else{
        if(type===3)c.rotate(Math.PI/2);
        for(let side=0;side<2;side++){
          c.rotate(Math.PI);
          c.fillStyle=palette[type];c.fillRect(59,-124,7,248);
          c.beginPath();c.moveTo(-33,143);c.lineTo(0,125);c.lineTo(33,143);c.stroke();
        }
      }
    });
    map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=4;
    // Extra vertices only where the tarmac curves. Every border is flat.
    const n=type===1||type===4?1:70;
    const g=new T.PlaneGeometry(spacing,spacing,n,n);
    g.rotateX(-Math.PI/2);
    const {position:p,uv}=g.attributes;
    for(let i=0;i<p.count;i++){
      const col=i%(n+1),row=Math.floor(i/(n+1));
      const x=col===0||col===n?p.getX(i):u+col-35;
      const d=row===0||row===n?-p.getZ(i):v+35-row;
      p.setXYZ(i,x,profile(type,x-u,d-v),-d);
      uv.setXY(i,.5+x/spacing,.5+d/spacing);
    }
    g.computeVertexNormals();
    return [g,new T.MeshLambertMaterial({map})];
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
    hill.scale.set(54,44+seed()*31,53);horizon.add(hill);
    if(i%3===0){
      const cloud=new T.Mesh(peak,clouds);
      cloud.position.set(225*Math.sin(a),42+seed()*35,225*Math.cos(a));
      cloud.scale.set(32,7,29);horizon.add(cloud);
    }
  }
  // Fixed bearings on the skyline make north and west easy to distinguish.
  const balloon=new T.SphereGeometry(1,18,12);
  const basket=new T.BoxGeometry();
  for(const [x,y,z,r,color] of [[-109,40,-310,11,0xd56b84],[-82,30,-321,7,0xffb36a],
      [-316,27,74,13,0x3f989c],[171,31,270,10,0x956ebb]]){
    const envelope=new T.Mesh(balloon,new T.MeshLambertMaterial({color,fog:false}));
    envelope.position.set(x,y,z);envelope.scale.set(r,1.18*r,r);horizon.add(envelope);
    const gondola=new T.Mesh(basket,new T.MeshBasicMaterial({color:0xa37250,fog:false}));
    gondola.position.set(x,y-r*1.36,z);gondola.scale.set(r*.38,r*.34,r*.38);horizon.add(gondola);
  }
  const tracks=new T.InstancedMesh(new T.PlaneGeometry(.27,1),
    new T.MeshBasicMaterial({color:0x332e42,transparent:true,opacity:.63,depthWrite:false}),480);
  tracks.frustumCulled=false;tracks.count=0;scene.add(tracks);
  const dummy=new T.Object3D();
  let previous,head=0,owner;
  return (car,camera)=>{
    sky.position.copy(camera.position);

    const i=Math.round(car.x/spacing),j=Math.round((car.d-first)/spacing);
    let index=0;
    for(let dx=-3;dx<=3;dx++)for(let dz=-3;dz<=3;dz++){
      const x=i+dx,d=j+dz,cell=cells[index++];
      [cell.geometry,cell.material]=pads[zone(x,d)];
      cell.position.set(x*spacing-car.x,0,car.d-first-d*spacing);
      cell.visible=cell.position.lengthSq()<515*515;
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
