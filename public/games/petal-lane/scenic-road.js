function buildScenicRoad(scene,ar=false){
  const T=THREE, {height,profile,spacing,base,center,lanes,width,pads,garage:g,arc,total,path}=ScenicDrive;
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
  // Bake one repeating section. Use local coordinates even on long trips.
  const asphalt=0x74717f,ivory=0xfff4da,teal=0x27777b,gold=0xf7ba58,pink=0xd95680;
  const block=new T.BoxGeometry(),tree=new T.DodecahedronGeometry(1,0);
  const batches=new Map(),dummy=new T.Object3D();
  function item(geo,color,x,y,d,w,h,l,yaw=0){
    if(!batches.has(geo))batches.set(geo,[]);
    dummy.position.set(x,y,-d);dummy.scale.set(w,h,l);dummy.rotation.set(0,-yaw,0);
    dummy.updateMatrix();batches.get(geo).push([dummy.matrix.clone(),new T.Color(color)]);
  }
  const box=(...args)=>item(block,...args);
  const surface=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
  function ribbons(parent,paint){
    const positions=[],colors=[],color=new T.Color();
    function quad(a,b,c,d,tint){
      color.set(tint);
      for(const p of [a,b,c,c,b,d]){
        positions.push(p[0],p[1],-p[2]);colors.push(color.r,color.g,color.b);
      }
    }
    paint(quad);
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
    geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    geo.computeVertexNormals();parent.add(new T.Mesh(geo,surface));
  }
  function label(parent,title,x,y,d,color){
    const map=Art.texture(512,112,c=>{
      c.fillStyle=color;c.fillRect(0,0,512,112);
      c.fillStyle='#fff5dc';c.textAlign='center';c.font='900 55px Nunito,sans-serif';
      c.fillText(title,256,77,492);
    });
    const sign=new T.Mesh(new T.PlaneGeometry(13,2.85),new T.MeshBasicMaterial({map}));
    sign.position.set(x,y,-d);parent.add(sign);
  }
  const template=new T.Group(),deck=new T.Group(),spiral=new T.Group();
  template.add(deck,spiral);
  const edge=lanes*width/2;
  box(0x9dc776,0,-.32,140,980,.4,spacing);
  for(let begin=-340;begin<620;begin+=120){
    ribbons(template,quad=>{
      for(let d=begin;d<begin+120;d+=2){
        const a=center(d),b=center(d+2),entry=d>=10&&d<270;
        function strip(l,r,y,c){
          quad([a+l,y,d],[a+r,y,d],[b+l,y,d+2],[b+r,y,d+2],c);
        }
        strip(-43,43,0,asphalt);
        if(((d%12)+12)%12<6){
          for(let i=1;i<lanes;i++){
            const x=i*width-edge;
            strip(x-.074,x+.074,.016,i===10?0xffd584:0xe3dfe0);
          }
        }
        for(const side of [-1,1]){
          if(!entry||d%12<6)strip(side*(edge-.1),side*(edge+.1),.019,ivory);
          if(!entry){
            strip(side*43,side*43.6,0,0xe9cfa7);
            strip(side*43.6,side*46,-.018,0xb4d884);
          }
        }
        if(entry){
          strip(-188,-43,0,asphalt);strip(43,172,0,asphalt);
        }
      }
    });
  }
  function plant(x,d,i){
    box(0x946849,x,2,d,.61,4.4,.61);
    const leaf=i%5===0?0xf998ac:i%3?0x529868:0x80af56;
    item(tree,leaf,x,5.8,d,3.3,3.7,3.3);
    item(tree,leaf,x+1.6,5.1,d+.6,2.4,2.7,2.4);
    item(tree,0x679d50,x,.48,d,3.3,.77,3.3);
    for(let j=-1;j<=1;j++)item(tree,j?ivory:pink,x-1+j*1.3,1.1,d-1,.61,.58,.68);
  }
  for(const k of [-1,1]){
    for(let d=-340;d<620;d+=12){
      const entry=d>=4&&d<=276;
      const x=entry?(k<0?-195:179):center(d)+k*51;
      plant(x,d,Math.floor(d/12));
      if(entry)continue;
      const u=center(d)+k*47;
      box(teal,u,3.2,d,.21,6.4,.21);
      box(gold,u-k*.91,6.4,d,2.1,.18,.33);
      box(ivory,u-k*1.72,6.21,d,.88,.28,.54);
      if(d+12<10||d>=270){
        const dx=center(d+12)-center(d);
        box(ivory,u+dx/2,.77,d+6,.19,.34,Math.hypot(12,dx),Math.atan2(dx,12));
      }
    }
    for(let d of [5,276])for(let j=55;j<182;j+=12)plant(k*j,d,j);
  }
  // Paint and terrain are generated from the same ramp profile.
  for(const [type,u,v] of pads){
    const g=new T.PlaneGeometry(66,66,66,66);g.rotateX(-Math.PI/2);
    const p=g.attributes.position;
    for(let i=0;i<p.count;i++)p.setY(i,profile(type,p.getX(i),-p.getZ(i))+.026);
    g.computeVertexNormals();
    const map=Art.texture(512,512,c=>{
      c.fillStyle='#777581';c.fillRect(0,0,512,512);
      c.translate(256,256);c.strokeStyle=['#ff859b','#65d7be','#c7a8ff','#ffc36c'][type];c.lineWidth=6;
      if(type===1||type===2){
        for(const r of [100,217]){
          c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.stroke();
        }
      }else{
        if(type===3)c.rotate(Math.PI/2);
        for(let j=0;j<2;j++){
          c.rotate(Math.PI);c.fillStyle=c.strokeStyle;c.fillRect(68,-170,8,340);
          c.beginPath();c.moveTo(-50,181);c.lineTo(0,157);c.lineTo(50,181);c.stroke();
        }
      }
    });
    map.anisotropy=4;
    const pad=new T.Mesh(g,new T.MeshLambertMaterial({map,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}));
    pad.position.set(u,0,-v);template.add(pad);
  }
  const gx=g.x-g.r;
  for(const [x,title,tint] of [[-51,ar?'ساحة القفز':'←  STUNTS','#ad3e63'],[51,ar?'المواقف':'SKY GARAGE  →','#17676a']]){
    box(teal,x,3,12,.39,6,.39);
    label(template,title,x,6,12,tint);
  }
  for(const [x,d] of [[gx,135],[-87,52]]){
    for(let i=0;i<2;i++)for(const side of [-1,1])
      box(gold,x+side*1.5,.04,d+i*6,3.84,.04,.56,-side*.57);
  }
  // Open shell with a clear floor, twin helix rails and a fenced rooftop.
  const {left:L,right:R,bridge:B,back:K,top:H,half:W}=g;
  for(const x of [L+1,R-1]){
    for(let d=B+1;d<K;d+=17){
      box(teal,x,H/2,d,1.25,H,1.25);
      box(gold,x,1,d,1.65,2,1.65);
    }
  }
  for(const x of [gx-W-1,gx+W+1]){
    box(teal,x,H/2,186,1.4,H,1.4);
    box(ivory,x,H/2,154,1.1,H,1.1);
  }
  for(let i=0;i<12;i++){
    const a=i*Math.PI/6;
    box(teal,g.x-17*Math.cos(a),8,g.d+17*Math.sin(a),1.1,16,1.1);
  }
  label(template,ar?'إلى السطح':'↑  ROOFTOP',gx,6.2,149,'#17676a');
  const entranceIndex=template.children.length-1;
  for(const k of [-1,1])box(teal,gx+k*7.5,3.1,149,.42,6.2,.42);
  function slab(color,x,y,d,w,h,l){
    const mesh=new T.Mesh(block,new T.MeshLambertMaterial({color}));
    mesh.scale.set(w,h,l);mesh.position.set(x,y,-d);deck.add(mesh);
  }
  slab(asphalt,(L+R)/2,H-.55,(B+K)/2,R-L,1.1,K-B);
  for(const x of [L,R])slab(teal,x,H+.52,(B+K)/2,.6,1.45,K-B);
  slab(teal,(L+R)/2,H+.52,K,R-L,1.45,.6);
  for(const [a,b] of [[L,gx-W],[gx+W,R]])slab(gold,(a+b)/2,H+.52,B,b-a,1.45,.6);
  label(deck,ar?'خروج':'↓  EXIT',gx,H+4.3,B+2,'#ab405b');
  deck.children[deck.children.length-1].rotation.y=Math.PI;
  for(const side of [-1,1])slab(teal,gx+side*7,H+2,B+2,.23,4.3,.23);
  ribbons(deck,quad=>{
    for(let i=0;i<80;i++){
      const at=(j,r)=>[113+r*Math.cos(j*Math.PI/40),H+.025,230+r*Math.sin(j*Math.PI/40)];
      quad(at(i,23),at(i,23.5),at(i+1,23),at(i+1,23.5),gold);
    }
  });
  for(let lap=0;lap<33;lap++){
    const start=lap*arc/32,end=lap===32?total:start+arc/32;
    ribbons(spiral,quad=>{
      for(let i=0;i<10;i++){
        const a=start+(end-start)*i/10,b=start+(end-start)*(i+1)/10;
        function point(s,l,y){const p=path(s,l);return [p.x,p.y+y,p.d];}
        const strip=(l,r,y,h,c)=>quad(point(a,l,y),point(a,r,h),point(b,l,y),point(b,r,h),c);
        strip(-W,W,0,0,asphalt);
        for(const k of [-1,1]){
          strip(k*(W-.72),k*(W-.45),.03,.03,ivory);
          strip(k*W,k*W,-.53,.76,teal);
          strip(k*W,k*(W-.33),.77,.77,gold);
        }
      }
    });
    spiral.children[lap].userData.floor=path(start,0).y;
  }
  const leafMat=new T.MeshLambertMaterial();
  for(const [geo,parts] of batches){
    // Split by distance so the renderer can cull trees behind the car.
    const bins=new Map();
    for(const entry of parts){
      const id=Math.floor(entry[0].elements[14]/120);
      if(!bins.has(id))bins.set(id,[]);
      bins.get(id).push(entry);
    }
    for(const bin of bins.values()){
      const batch=new T.InstancedMesh(geo,leafMat,bin.length);
      bin.forEach(([m,c],i)=>{batch.setMatrixAt(i,m);batch.setColorAt(i,c);});
      template.add(batch);
    }
  }
  const sections=[template,template.clone(),template.clone()];
  for(const part of sections)scene.add(part);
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
  const trails=buildTyreTrails(scene);
  function update(car,camera,dt=0){
    sky.position.copy(camera.position);

    const current=base(car.d);
    for(let i=-1;i<=1;i++){
      const part=sections[i+1],level=current+i*spacing,d=car.d-level;
      part.position.set(-car.x,0,d);
      part.visible=d>=-830&&d<=1110;
      if(!part.visible)continue;
      const inside=car.x>44&&car.x<180&&d>110&&d<284;
      // Cut away overhead surfaces while inside, leaving the lane visible.
      part.children[entranceIndex].visible=!inside||d<138;
      part.children[0].visible=!inside||d<171||car.deck||car.y>g.top-5;
      for(const segment of part.children[1].children)
        segment.visible=!inside||car.x>151||d>202||segment.userData.floor<car.y+4.5;
    }
    trails(car,dt);
  }
  update.save=trails.save;
  return update;
}

// Store compact axle samples, never animation frames. A rolling 128 blocks
// keeps storage bounded and only the active geometry needs to be uploaded.
function buildTyreTrails(scene){
  const T=THREE, size=128, count=128, prefix='petal.tyres.v1.';
  const material=new T.MeshBasicMaterial({color:0x251f30,side:T.DoubleSide,
    transparent:true,opacity:.79,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2});
  const group=new T.Group(),blocks=new Map();
  group.name='Rear tyre marks';scene.add(group);
  let current=0,previous=null,owner=null,dirty=false;
  function block(id){
    if(blocks.has(id))return blocks.get(id);
    const data=new Float32Array(size*36),geometry=new T.BufferGeometry();
    geometry.setAttribute('position',new T.BufferAttribute(data,3).setUsage(T.DynamicDrawUsage));
    geometry.setDrawRange(0,0);
    const mesh=new T.Mesh(geometry,material);mesh.frustumCulled=false;
    group.add(mesh);
    const b={mesh,data,rows:[],min:Infinity,max:-Infinity};blocks.set(id,b);
    return b;
  }
  function append(b,row){
    const [ax,ad,aa,bx,bd,ba,roof]=row;
    const {mesh,data,rows}=b;
    if(!rows.length)mesh.position.z=-ad/100;
    let i=rows.length*36;
    function vertex(x,d,yaw,w){
      const u=x/100+w*Math.cos(yaw/1000),v=d/100-w*Math.sin(yaw/1000);
      data[i++]=u;
      data[i++]=(roof?ScenicDrive.garage.top:ScenicDrive.height(u,v))+.065;
      data[i++]=-v-mesh.position.z;
    }
    for(const side of [-.95,.95]){
      const l=side-.16,r=side+.16;
      vertex(ax,ad,aa,l);vertex(ax,ad,aa,r);vertex(bx,bd,ba,l);
      vertex(bx,bd,ba,l);vertex(ax,ad,aa,r);vertex(bx,bd,ba,r);
    }
    b.min=Math.min(b.min,ad/100,bd/100);b.max=Math.max(b.max,ad/100,bd/100);
    rows.push(row);
    mesh.geometry.setDrawRange(0,rows.length*12);
    mesh.geometry.attributes.position.needsUpdate=true;
  }
  function save(){
    if(!dirty)return;
    try{
      localStorage.setItem(prefix+current,JSON.stringify(blocks.get(current).rows));
      localStorage.setItem(prefix+'head',String(current));dirty=false;
    }catch{} // Private browsing or a full device still retains the live marks.
  }
  try{
    const head=Number(localStorage.getItem(prefix+'head'));
    if(Number.isInteger(head)&&head>=0&&head<count)current=head;
    for(let i=0;i<count;i++){
      const rows=JSON.parse(localStorage.getItem(prefix+i)||'[]');
      if(Array.isArray(rows))for(const row of rows.slice(0,size)){
        if(Array.isArray(row)&&row.length===7&&row.every(Number.isFinite))append(block(i),row);
      }
    }
  }catch{}
  if(typeof window!=='undefined')window.addEventListener('pagehide',save);
  const mist=Art.texture(64,64,c=>{
    const g=c.createRadialGradient(32,32,0,32,32,32);
    g.addColorStop(0,'#fff');g.addColorStop(.45,'#f4eeff91');g.addColorStop(1,'#fff0');
    c.fillStyle=g;c.fillRect(0,0,64,64);
  });
  const puffs=Array.from({length:28},()=>{
    const sprite=new T.Sprite(new T.SpriteMaterial({map:mist,transparent:true,depthWrite:false}));
    sprite.visible=false;scene.add(sprite);return {sprite,age:1};
  });
  let timer=0,index=0;
  function update(car,dt){
    if(owner!==car){
      save();owner=car;previous=null;
      for(const puff of puffs)puff.age=1;
    }
    group.position.set(-car.x,0,car.d);
    for(const b of blocks.values())b.mesh.visible=b.min<car.d+320&&b.max>car.d-320;
    if(car.drifting&&!car.air&&!car.ramp){
      const a=car.yaw,x=car.x-Math.sin(a)*ScenicDrive.wheelbase/2,d=car.d-Math.cos(a)*ScenicDrive.wheelbase/2;
      const sample=[Math.round(x*100),Math.round(d*100),Math.round((a%(2*Math.PI))*1000)];
      if(!previous)previous=sample;
      const length=Math.hypot(sample[0]-previous[0],sample[1]-previous[1]);
      if(length>=56){
        let b=block(current);
        if(b.rows.length===size){
          save();current=(current+1)%count;b=block(current);
          b.rows=[];b.min=Infinity;b.max=-Infinity;
        }
        append(b,[...previous,...sample,+car.deck]);dirty=true;previous=sample;
        if(b.rows.length%48===0)save();
      }
      timer-=dt;
      if(timer<=0){
        timer=.06;
        for(const k of [-1,1]){
          const puff=puffs[index++%puffs.length];
          Object.assign(puff,{x:x+k*.95*Math.cos(a),d:d-k*.95*Math.sin(a),y:car.y+.19,age:0});
        }
      }
    }else if(previous){save();previous=null;}
    for(const p of puffs){
      p.age+=dt;
      const s=p.sprite;
      s.visible=p.age<.8;
      if(!s.visible)continue;
      s.position.set(p.x-car.x,p.y+p.age*1.1,car.d-p.d);
      s.scale.setScalar(.54+p.age*2.3);
      s.material.opacity=.35*(1-p.age/.8);
    }
  }
  update.save=save;
  return update;
}
