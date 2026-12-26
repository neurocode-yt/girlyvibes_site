// Fixed-size ring of reusable road sections. Position each tile relative to
// the car, and seed scenery from the section number so reversing retraces it.
function buildScenicRoad(scene){
  const T=THREE, {center,level,length,lanes,laneWidth,edgeLine,asphalt}=ScenicDrive;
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
    for(let lane=0;lane<lanes;lane++)for(const tire of [-.83,.83]){
      const x=256+256*((lane-(lanes-1)/2)*laneWidth+tire)/asphalt;
      const grad=c.createLinearGradient(x-12,0,x+12,0);
      grad.addColorStop(0,'#42415100');grad.addColorStop(.5,'#42415126');grad.addColorStop(1,'#42415100');
      c.fillStyle=grad;c.fillRect(x-12,0,24,512);
    }
  });
  texture.wrapT=texture.wrapS=T.RepeatWrapping;
  texture.anisotropy=4;
  const ground=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,map:texture});
  const foliage=new T.MeshLambertMaterial({flatShading:true});
  const shapes={
    leaf:[new T.DodecahedronGeometry(1,0),224],
    pine:[new T.ConeGeometry(1,1,9),110],
    block:[new T.BoxGeometry(),184],
    pole:[new T.CylinderGeometry(.72,1,1,7),48],
    petal:[new T.IcosahedronGeometry(1,0),270],
    shade:[new T.PlaneGeometry(1,1),52,new T.MeshBasicMaterial({map:Art.shadeMap,transparent:true,depthWrite:false})],
  };
  const dummy=new T.Object3D(),color=new T.Color();
  const palettes=[
    [0x41885a,0x71ab53,0xadd352,0xff98ae,0xffdea3],
    [0x225c52,0x277969,0x519858,0xc298ff,0xffebc7],
    [0xb65c7a,0xf590a9,0xffced4,0xff789e,0xfff3ce],
    [0x788e30,0xc7b444,0xffb144,0xff883c,0xffeca4],
  ];
  function tile(){
    const root=new T.Group();scene.add(root);
    const batches={};
    for(const [id,[geo,count,material]] of Object.entries(shapes)){
      const m=batches[id]=new T.InstancedMesh(geo,material||foliage,count);
      m.instanceMatrix.setUsage(T.DynamicDrawUsage);
      m.count=0;
      root.add(m);
    }
    const g=new T.BufferGeometry();
    // Grass, pavement, three strips per shoulder and dashed lane dividers.
    const max=(length/2)*(8+lanes-1)*6;
    const pos=new T.BufferAttribute(new Float32Array(max*3),3);
    const colors=new T.BufferAttribute(new Float32Array(max*3),3);
    const uv=new T.BufferAttribute(new Float32Array(max*2),2);
    g.setAttribute('position',pos);g.setAttribute('color',colors);g.setAttribute('uv',uv);
    root.add(new T.Mesh(g,ground));
    function item(id,c,x,y,z,w,h,d,rx=0,ry=0,rz=0){
      const mesh=batches[id];
      dummy.position.set(x,y,z);dummy.scale.set(w,h,d);
      dummy.rotation.set(rx,ry,rz,'YXZ');dummy.updateMatrix();
      mesh.setMatrixAt(mesh.count,dummy.matrix);
      mesh.setColorAt(mesh.count++,color.set(c));
    }
    let index;
    function refill(id){
      index=id;
      const a=index*length,rand=Art.random((id*9973+88577)>>>0);
      const zone=((Math.floor(id/12)%4)+4)%4;
      const palette=palettes[zone];
      for(const m of Object.values(batches))m.count=0;
      let cursor=0;
      function vertex(offset,t,y,c,u){
        const x=center(a+t)+offset;
        pos.setXYZ(cursor,x,level(a+t)+y,-t);
        color.set(c);
        colors.setXYZ(cursor,color.r,color.g,color.b);
        uv.setXY(cursor++,u,t/12);
      }
      function strip(l,r,t,y,c){
        vertex(l,t,y,c,0);vertex(r,t,y,c,1);vertex(l,t+2,y,c,0);
        vertex(r,t,y,c,1);vertex(r,t+2,y,c,1);vertex(l,t+2,y,c,0);
      }
      for(let t=0;t<length;t+=2){
        strip(-120,120,t,-.047,0x91c664);
        strip(-asphalt,asphalt,t,0,0x686476);
        if(t%12<6)for(let i=1;i<lanes;i++){
          const x=i*laneWidth-edgeLine;
          strip(x-.08,x+.08,t,.014,0xfff7e5);
        }
        for(const k of [-1,1]){
          strip(k*(edgeLine-.09),k*(edgeLine+.09),t,.012,0xffe6a2);
          strip(k*(asphalt-.01),k*(asphalt+.36),t,-.006,0xd4b692);
          strip(k*(asphalt+.35),k*(asphalt+1.95),t,-.019,0xa9cd60);
        }
      }
      g.setDrawRange(0,cursor);
      pos.needsUpdate=colors.needsUpdate=uv.needsUpdate=true;
      g.computeVertexNormals();g.computeBoundingSphere();
      for(const k of [-1,1]){
        // Painted timber fence and reflectors conform to the road grade.
        for(let t=0;t<length;t+=6){
          const d=a+t, x=center(d)+k*(asphalt+3.15),y=level(d);
          item('block',0xfff3d2,x,y+.51,-t,.16,1.09,.16);
          item('block',0xd85855,x,y+.88,-t,.18,.15,.18);
          const dx=center(d+6)-center(d),dy=level(d+6)-y;
          for(const h of [.34,.74])
            item('block',0xe7c18a,x+dx*.5,y+dy*.5+h,-t-3,.109,.106,
              Math.hypot(6,dx,dy)+.05,Math.atan2(dy,Math.hypot(dx,6)),-Math.atan2(dx,6));
        }
        for(let j=0;j<14;j++){
          const near=j<6,t=near?j*8+rand()*3:rand()*length,d=a+t;
          // Leave the cottage plots clear of trunks and overhanging branches.
          const x=center(d)+k*(asphalt+(near?5.6+rand()*3:32.6+rand()*23)),y=level(d),z=-t;
          const h=(near?5:7)+rand()*4;
          item('pole',0x83533b,x,y+.21*h,z,.29,.53*h,.29);
          item('shade',0x775845,x+1,y+.026,z,11,7,1,-Math.PI/2+Math.atan((level(d+1)-level(d-1))*.5));
          if(zone===1||rand()<.17){
            for(let i=0;i<3;i++){
              const w=h*(.31-.059*i);
              item('pine',palette[i],x,y+h*(.44+i*.204),z,w,h*.59,w);
            }
          }else{
            for(let i=0;i<4;i++){
              const phi=i*2.09+t,r=i===3?0:h*.147;
              item('leaf',palette[i===3?2:i%2],x+r*Math.cos(phi),y+h*(i===3?.9:.63),
                z+r*Math.sin(phi),h*.285,h*.284,h*.26,rand(),phi);
            }
          }
        }
        for(let j=0;j<22;j++){
          const t=rand()*length,d=a+t,x=center(d)+k*(asphalt+3.57+rand()*2.4);
          item('leaf',j%3?0x78ae47:0x458852,x,level(d)+.42,-t,1.84,.65+rand()*.83,1.75,0,t);
        }
        for(let j=0;j<25;j++){
          const t=rand()*length,d=a+t,x=center(d)+k*(asphalt+1.4+rand()*1.49),y=level(d);
          item('petal',0x609e3d,x,y+.093,-t,.49,.24,.46);
          for(let p=0;p<4;p++)item('petal',palette[3+p%2],x+rand()*.55-.26,y+.244+.15*rand(),
            -t+rand()*.54,.079,.092,.085);
        }
        // Distant wooded hills. Clusters of cottages and cypresses between them.
        for(let i=0;i<5;i++){
          const t=rand()*length,d=a+t;
          item('leaf',i%2?0x669b86:0x658e84,center(d)+k*(82+rand()*85),-9,-t,
            45,28+rand()*39,42,0,rand());
        }
        if(rand()<.58){
          const t=11+rand()*26,d=a+t,x=center(d)+k*(asphalt+19.6),y=level(d);
          item('block',0xffe1ab,x,y+2,-t,7,5,6);
          for(const side of [-1,1]){
            item('block',0xb85143,x+side*1.88,y+5.18,-t,4.82,.37,7,0,0,-side*.431);
            for(let j=-1;j<=1;j++)item('block',0x437383,x+side*3.53,y+2.6,-t+j*1.7,.15,1.3,.93);
          }
          for(let row=0;row<8;row++)
            item('block',0xffe1ab,x,y+4.57+row*.18,-t,6.74-row*.82,.2,6);
          for(const side of [-1,1]){
            const face=-t+side*3.05;
            item('block',0xb66950,x,y+1.26,face,1.36,2.65,.16);
            item('block',0x724244,x,y+2.72,face,1.83,.18,.83);
            item('block',0x437383,x,y+4.8,face,.84,.84,.14);
            for(const dx of [-2.17,2.17]){
              item('block',0xfff6dc,x+dx,y+2.23,face,1.51,1.82,.13);
              for(const w of [-.32,.32])item('block',0x477789,x+dx+w,y+2.23,face+side*.08,.54,1.5,.09);
              item('block',0xb66950,x+dx,y+1.32,face,1.74,.19,.56);
            }
          }
          item('block',0xc98768,x+2,y+5.66,-t,.77,2.4,.92);
        }
        for(let i=0;i<4;i++)item('leaf',0xfffaf2,k*(58+id%4*23+i*9),43+Math.sin(id*7+i)*5,-22,15,7,12);
      }
      for(const m of Object.values(batches)){
        m.instanceMatrix.needsUpdate=true;
        if(m.instanceColor)m.instanceColor.needsUpdate=true;
        m.computeBoundingSphere();
      }
    }
    return n=>{
      if(n!==index)refill(n);
      return root;
    };
  }
  const ring=Array.from({length:12},tile);
  return (car,camera,reverse=false)=>{
    sky.position.copy(camera.position);
    const base=Math.floor(car.d/length);
    const first=reverse?-9:-2;
    for(let i=first;i<ring.length+first;i++){
      const n=base+i;
      const section=ring[(n+ring.length)%ring.length](n);
      section.position.z=car.d-n*length;
    }
  };
}
