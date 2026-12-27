function buildScenicRoad(scene,ar=false){
  const T=THREE, {profile,spacing,base,center,width,pads,garage:g,arc,total,path,fieldStart,fieldSize,signX}=ScenicDrive;
  scene.fog=new T.FogExp2(0xffc7b9,.00435);
  const sun=new T.DirectionalLight(0xffeacf,2.38);
  sun.position.set(-4,7,2);
  const fill=new T.HemisphereLight(0xfffaff,0xe3b69e,1.48);
  scene.add(fill,sun);
  const seed=Art.random(2299);
  // Bake one repeating section. Use local coordinates even on long trips.
  const asphalt=0x505063,ivory=0xfff4da,teal=0x224367,gold=0xf7ba58,pink=0xd95680;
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
  const edge=ScenicDrive.edge;
  const coast=d=>d>=398&&d<=844;
  const verge=(side,d)=>center(d)+side*(edge(d)+2.2);
  // Build a local collision index from the same geometry as the skyline.
  const obstacles=new Map();
  function solid(x,d,rx,rd,h){
    const o={x,d,rx:rx+1,rd:rd+1,h};
    for(let i=Math.floor((d-o.rd)/24);i<=Math.floor((d+o.rd)/24);i++){
      if(!obstacles.has(i))obstacles.set(i,[]);
      obstacles.get(i).push(o);
    }
  }
  const water=0x3ea9b8;
  const shore=0xe6b785;
  // Road UVs come from world coordinates. Fine stone, seams, painted curbs
  // and slight rubber darkening make speed readable from the hood camera.
  const grain=Art.texture(512,512,c=>{
    c.fillStyle='#f2f1fa';c.fillRect(0,0,512,512);
    for(let i=0;i<22000;i++){
      c.fillStyle=i%2?'#25203520':'#ffffff54';
      c.fillRect(Math.floor(seed()*512),Math.floor(seed()*512),1+seed()*2,1+seed()*3);
    }
    for(const x of [72,184,328,440]){
      const g=c.createLinearGradient(x-36,0,x+36,0);
      g.addColorStop(0,'#17182800');g.addColorStop(.5,'#17182813');g.addColorStop(1,'#17182800');
      c.fillStyle=g;c.fillRect(x-36,0,72,512);
    }
  });
  grain.wrapS=grain.wrapT=T.RepeatWrapping;grain.anisotropy=4;
  const pavement=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,map:grain});
  for(let begin=-340;begin<spacing-340;begin+=120){
    ribbons(template,quad=>{
      for(let d=begin;d<begin+120;d+=2){
        const a=center(d),b=center(d+2),entry=d>=10&&d<270;
        const w=edge(d),w2=edge(d+2);
        function strip(l,r,y,c,u=l,v=r){
          quad([a+l,y,d],[a+r,y,d],[b+u,y,d+2],[b+v,y,d+2],c);
        }
        strip(-w-2,w+2,0,asphalt,-w2-2,w2+2);
        strip(-.135,-.025,.011,gold);
        strip(.025,.135,.011,gold);
        if(((d%12)+12)%12<6){
          for(let i=4;i<Math.min(w,w2)-.2;i+=width)for(const k of [-1,1])
            strip(i*k-.07,i*k+.07,.013,ivory);
        }
        for(const k of [-1,1]){
          const band=(l,r,y,c)=>strip(k*(w+l),k*(w+r),y,c,k*(w2+l),k*(w2+r));
          if(!entry||d%12<6)band(-.1,.1,.016,ivory);
          if(entry){
            strip(k*(w+2),k<0?-188:172,0,asphalt);
            strip(k<0?-188:172,k*fieldStart,0,0x79ab86);
          }else{
            band(.24,1.4,.008,0x434054);
            band(1.48,2,.018,d%4?0xed5472:ivory);
            if(coast(d)&&k<0){
              // A shallow tidal flat connects the coast to the open fields.
              band(2,6,0,shore);band(6,146,0,water);band(146,152,0,shore);
              strip(k*(w+152),k*fieldStart-a,0,0x79ab86,k*(w2+152),k*fieldStart-b);
              for(let i=0;i<4;i++){
                const p=6+seed()*130;
                band(p,p+seed()*6,.012,0x8be6d8);
              }
            }else strip(k*(w+2),k*fieldStart-a,0,0x79ab86,k*(w2+2),k*fieldStart-b);
          }
        }
      }
    });
    const slab=template.children.at(-1),geo=slab.geometry,pos=geo.attributes.position;
    slab.userData.midpoint=begin+60;
    const uv=new Float32Array(pos.count*2);
    for(let j=0;j<pos.count;j++){
      uv[j*2]=(pos.getX(j)-center(-pos.getZ(j)))/8;
      uv[j*2+1]=pos.getZ(j)/8;
    }
    geo.setAttribute('uv',new T.BufferAttribute(uv,2));slab.material=pavement;
  }
  function plant(x,d,i){
    solid(x,d,.24,.24,4.3);
    box(0x83554b,x,2,d,.48,4.3,.48);
    const leaf=i%5===0?0xff89ad:i%3?0x327665:0x6ba176;
    item(tree,leaf,x,5.8,d,3.3,3.7,3.3);
    item(tree,leaf,x+1.6,5.1,d+.6,2.4,2.7,2.4);
    item(tree,0x579465,x,.48,d,3.3,.77,3.3);
    for(let j=-1;j<=1;j++)item(tree,j?ivory:pink,x-1+j*1.3,1.1,d-1,.61,.58,.68);
  }
  // A single frond mesh is shared across every palm.
  const leaf=new T.BufferGeometry(),fronds=[];
  function frond(t,k){return [t*4,1.05*Math.sin(t*Math.PI)-t*t-.26*Math.abs(k),k*.59*Math.sin(Math.PI*t)];}
  for(let j=0;j<5;j++)for(const k of [-1,1]){
    const u=j/5,v=(j+1)/5;
    fronds.push(...frond(u,0),...frond(u,k),...frond(v,k),...frond(u,0),...frond(v,k),...frond(v,0));
  }
  leaf.setAttribute('position',new T.Float32BufferAttribute(fronds,3));leaf.computeVertexNormals();
  const trunk=new T.CylinderGeometry(.135,.31,1,7);
  function palm(x,d,h){
    solid(x,d,.24,.24,h);
    item(trunk,0x88514b,x,h/2-.1,d,1,h,1);
    for(let j=0;j<9;j++){
      const r=.79+seed()*.44;
      item(leaf,[0x19645a,0x29755b,0x419768][j%3],x,h-.16,d,r,j%2?1.1:.66,1,j*2.399);
    }
    item(tree,0x436961,x,.26,d,1.7,.56,1.9);
  }
  // Glazed towers with irregular setbacks, balconies and illuminated penthouses.
  function tower(x,d,h,w,i){
    // Leave clear landing strips beyond the two jumps.
    if(d>=270&&d<=470&&(Math.abs(x-g.launch)<32||Math.abs(x+87)<24))return;
    if(coast(d)&&x<center(d))return;
    solid(x,d,w*.51,w*.43,h+.5);
    const tint=[0x506387,0x616991,0x53799b,0x635881,0x60889f][i%5];
    box(tint,x,h/2-.2,d,w,h,w*.84);
    for(let j=2;j<h;j+=3.4)box(j%7<3?0xadc2ce:0x8595b4,x,j,d,w+.22,.26,w*.84+.2);
    for(const k of [-1,1]){
      box(0xc5bcdc,x+k*w*.42,h/2,d,.42,h+.6,w*.86);
      box(0x9acbd4,x,h/2,d+k*w*.32,w*1.022,h,.59);
    }
    box(i%3===0?pink:ivory,x,h,d,w+.42,.83,w*.84+.38);
    box(0x475677,x,h+1.42,d,w*.68,2.8,w*.52);
    if(i%3===1)box(gold,x,h+4,d,.19,6.5,.19);
  }
  for(const k of [-1,1]){
    for(let d=-340;d<spacing-340;d+=12){
      const entry=d>=4&&d<=276;
      const x=entry?(k<0?-195:179):verge(k,d)+k*3.6;
      if(!(coast(d)&&k<0)){
        if(d<390||d>970||k<0)palm(x,d,6+seed()*5);
        else plant(x,d,Math.floor(d/12));
      }
      if(entry)continue;
      const u=verge(k,d);
      if(d%24===8||d%24===-16){
        solid(u,d,.08,.08,7.6);
        box(0x304966,u,3.8,d,.15,7.6,.15);
        box(0x263555,u-k*1.14,7.6,d,2.4,.15,.34);
        box(0xffe3a4,u-k*1.75,7.46,d,1.09,.12,.31);
        box(k<0?0xe63c73:0x159da0,u+k*.82,4.53,d,1.42,3.04,.07);
        box(ivory,u+k*.82,5.58,d,1.44,.12,.085);
      }
    }
    for(const d of [5,276])for(let j=68;j<182;j+=12){
      if(d===276&&(Math.abs(k*j-g.launch)<18||Math.abs(k*j+87)<15))continue;
      plant(k*j,d,j);
    }
    for(let i=0;i<23;i++){
      const d=-227+i*29;
      const x=center(d)+k*(d>-4&&d<288?217+seed()*45:edge(d)+21+seed()*54);
      tower(x,d,12+seed()*61,10+seed()*14,i);
    }
    for(let i=0;i<11;i++){
      const d=324+i*22;
      tower(center(d)+k*(66+seed()*72),d,17+seed()*78,13+seed()*15,i);
    }
  }
  // Two open pylons at the start of the coastal expressway.
  for(const d of [-121,-69]){
    const span=edge(d)+2.8;
    for(const k of [-1,1]){
      const x=k*span;
      box(0x313e63,x,10.6,d,1.17,21.6,1.38);
      box(pink,x,10.6,d-.72,.54,21.6,.08);
      box(0x435785,x,20.8,d,1.66,1.22,1.66);
      for(let n=1;n<=5;n++){
        const end=20-n*2.16;
        for(const sign of [-1,1]){
          const length=sign*(4+n*3);
          const line=new T.Object3D();
          line.position.set(x,end/2,-d-length/2);
          line.scale.set(.11,Math.hypot(end,length),.11);
          line.rotation.x=Math.atan2(length,end);line.updateMatrix();
          batches.get(block).push([line.matrix.clone(),new T.Color(ivory)]);
        }
      }
    }
    box(0x415176,0,15,d,2*span+.8,1.12,1.41);
    box(0xff637f,0,14.6,d-.746,2*span+.4,.16,.07);
  }
  for(const k of [-1,1])box(0x313e63,k*5.3,11.6,-121.65,.13,6.3,.14);
  label(template,ar?'درب الزهور':'P E T A L   /   G T',0,7.46,-121.8,'#17243c');
  // Paint and terrain are generated from the same ramp profile.
  for(const [type,u,v] of pads){
    const g=new T.PlaneGeometry(66,66,66,66);g.rotateX(-Math.PI/2);
    const p=g.attributes.position;
    for(let i=0;i<p.count;i++)p.setY(i,profile(type,p.getX(i),-p.getZ(i))+.026);
    g.computeVertexNormals();
    const map=Art.texture(512,512,c=>{
      c.fillStyle='#575369';c.fillRect(0,0,512,512);
      c.translate(256,256);c.strokeStyle=['#ff859b','#65d7be','#c7a8ff','#ffc36c'][type];c.lineWidth=6;
      if(type===1){
        // Two tangent guides meet at the spawn so the player can link circles.
        c.lineWidth=2;c.beginPath();c.arc(0,0,222,0,Math.PI*2);c.stroke();
        for(const side of [-1,1]){
          c.strokeStyle=side<0?'#74ebce':'#ffcd79';c.lineWidth=2.5;
          for(let i=0;i<24;i++){
            c.beginPath();
            c.arc(side*51,-8,50,i*Math.PI/12,(i+.65)*Math.PI/12);
            c.stroke();
          }
          c.lineWidth=4;c.beginPath();c.arc(side*51,-8,7,0,Math.PI*2);c.stroke();
        }
      }else if(type===2){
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
  for(const [x,title,tint] of [[-signX,ar?'ساحة القفز':'←  STUNTS','#ad3e63'],[signX,ar?'المواقف':'SKY GARAGE  →','#17676a']]){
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
  const west=g.launch-g.opening,east=g.launch+g.opening;
  for(const [a,b] of [[L,west],[east,R]])slab(teal,(a+b)/2,H+.52,K,b-a,1.45,.6);
  for(const side of [-1,1]){
    const x=g.launch+side*g.opening;
    slab(pink,x,H+2,K,.36,4,.36);
    slab(ivory,x,H+4,K,.68,.46,.68);
    slab(pink,x,H+.036,K-20,.38,.05,40);
    for(let i=0;i<5;i++){
      slab(i%2?ivory:gold,g.launch+side*3,H+.046,K-6-i*6,7,.05,1);
      deck.children.at(-1).rotation.y=-side*.52;
    }
  }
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
          if(i===0||i===5)strip(k*(W-.015),k*(W-.015),.12,.73,ivory);
          // The chevrons follow the same elevation as the tyre contact.
          if((lap%2===0&&i===4)||(lap===32&&i%3===0)){
            const s=a+(b-a)*.5;
            quad(point(s-.63,1.7*k,.048),point(s-.18,1.7*k,.048),
              point(s+.43,0,.048),point(s+.88,0,.048),0x74efd5);
          }
        }
      }
    });
    spiral.children[lap].userData.floor=path(start,0).y;
  }
  const leafMat=new T.MeshLambertMaterial({side:T.DoubleSide});
  for(const [geo,parts] of batches){
    // Split by distance so the renderer can cull trees behind the car.
    const bins=new Map();
    for(const entry of parts){
      const id=Math.floor(entry[0].elements[14]/120);
      if(!bins.has(id))bins.set(id,[]);
      bins.get(id).push(entry);
    }
    for(const [id,bin] of bins){
      const batch=new T.InstancedMesh(geo,leafMat,bin.length);
      batch.userData.midpoint=-id*120-60;
      bin.forEach(([m,c],i)=>{batch.setMatrixAt(i,m);batch.setColorAt(i,c);});
      template.add(batch);
    }
  }
  const sections=[template,template.clone(),template.clone()];
  const ranges=sections.map(part=>part.children.filter(child=>child.userData.midpoint!==undefined));
  const valley=new T.Group(),highway=new T.Group(),city=new T.Group();
  valley.add(...sections);scene.add(valley,highway,city);
  let beastRoad,rushRoad;
  // Distant skyline stays beyond the fogged edge of the driving surface.
  const horizon=new T.Group();scene.add(horizon);
  const peak=new T.DodecahedronGeometry(1,0);
  const mountains=new T.MeshBasicMaterial({color:0x958daa,fog:false});
  const clouds=new T.MeshBasicMaterial({color:0xffd3c5,fog:false});
  for(let i=0;i<52;i++){
    const a=i*Math.PI/26;
    const hill=new T.Mesh(peak,mountains);
    hill.position.set(370*Math.sin(a),-30,370*Math.cos(a));
    hill.scale.set(54,44+seed()*31,53);horizon.add(hill);
    if(i%3===0){
      const cloud=new T.Mesh(peak,clouds);
      cloud.position.set(225*Math.sin(a),54+seed()*35,225*Math.cos(a));
      cloud.scale.set(27,3,19);horizon.add(cloud);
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
  const trails=buildTyreTrails(valley);
  const fields=buildDriveFields(valley,grain);
  function update(car,camera,dt=0){
    valley.visible=!car.highway;highway.visible=car.beast;city.visible=car.rush;
    if(car.rush){
      rushRoad??=buildBeastRoad(city,pavement,ar,true);
      return rushRoad(car,camera,dt);
    }
    if(car.beast){
      beastRoad??=buildBeastRoad(highway,pavement,ar);
      return beastRoad(car,camera,dt);
    }
    fields(car);

    const current=base(car.d);
    for(let i=-1;i<=1;i++){
      const part=sections[i+1],level=current+i*spacing,d=car.d-level;
      part.position.set(-car.x,0,d);
      part.visible=d>=-850&&d<=spacing+170&&Math.abs(car.x)<fieldStart+560;
      if(!part.visible)continue;
      // Skip full 120 m batches beyond the fog, including on repeating sections.
      for(const child of ranges[i+1])child.visible=Math.abs(d-camera.position.z-child.userData.midpoint)<610;
      const inside=car.x>44&&car.x<180&&d>110&&d<284;
      // Cut away overhead surfaces while inside, leaving the lane visible.
      part.children[entranceIndex].visible=!inside||d<138;
      part.children[0].visible=!inside||d<171||car.deck||car.y>g.top-5;
      for(const segment of part.children[1].children)
        segment.visible=!inside||car.x>151||d>202||segment.userData.floor<car.y+4.5;
    }
    trails(car,dt);
  }
  update.lights={sun,fill,road:true};
  update.pavement=pavement;
  update.clouds=clouds;
  update.mountains=mountains;
  update.save=trails.save;
  update.obstacles=obstacles;
  return update;
}

// A fixed pool of meadow tiles tracks the car. Each tile has flat edges.
// A winding dirt trail threads through the rolling hills on the same grid
// used by tyre contact. Only tiles within the fog distance are drawn.
function buildDriveFields(scene,grain){
  const T=THREE,{fieldSize:size,fieldStart:start,height}=ScenicDrive;
  const geo=new T.PlaneGeometry(size,size,80,80);
  geo.rotateX(-Math.PI/2);geo.translate(size/2,0,-size/2);
  const {position:p,uv}=geo.attributes;
  const rgb=[],tint=new T.Color();
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),d=-p.getZ(i),y=height(start+x,d);
    p.setY(i,y);uv.setXY(i,x/7.5,d/7.5);
    const trail=60+13*Math.sin(2*Math.PI*d/size);
    const track=Math.min(Math.abs(x-trail),Math.abs(d-124-16*Math.cos(2*Math.PI*x/size)));
    tint.setHex(track<6?0xdab477:track<9?0xc8b974:y>2?0x98bf66:0x79ab86);
    tint.multiplyScalar(1+.036*Math.sin(x*Math.PI/15)*Math.cos(d*Math.PI/24));
    rgb.push(tint.r,tint.g,tint.b);
  }
  geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));geo.computeVertexNormals();
  // Distant tiles share the vertex buffers but only draw every second row
  // and column. The border is flat at either resolution.
  const distant=new T.BufferGeometry(),indices=[];
  for(const [key,attribute] of Object.entries(geo.attributes))distant.setAttribute(key,attribute);
  for(let row=0;row<80;row+=2)for(let col=0;col<80;col+=2){
    const a=row*81+col,b=a+162;
    indices.push(a,b,a+2,b,b+2,a+2);
  }
  distant.setIndex(indices);
  const material=new T.MeshLambertMaterial({map:grain,vertexColors:true,side:T.DoubleSide});
  const tiles=[];
  for(let i=0;i<36;i++){
    const mesh=new T.Mesh(geo,material);mesh.visible=false;
    scene.add(mesh);tiles.push(mesh);
  }
  return car=>{
    let n=0;
    const range=510;
    for(const side of [-1,1]){
      const offset=side*car.x-start;
      const first=Math.max(0,Math.floor((offset-range)/size));
      const last=Math.floor((offset+range)/size);
      for(let i=first;i<=last;i++){
        const dx=Math.max(0,Math.abs(offset-(i+.5)*size)-size/2);
        for(let j=Math.floor((car.d-range)/size);j<=Math.floor((car.d+range)/size);j++){
          const dd=Math.max(0,Math.abs(car.d-(j+.5)*size)-size/2);
          if(dx*dx+dd*dd>range*range)continue;
          const tile=tiles[n++];
          tile.geometry=dx*dx+dd*dd<160*160?geo:distant;
          tile.scale.x=side;tile.position.set(side*(start+i*size)-car.x,0,car.d-j*size);
          tile.visible=true;
        }
      }
    }
    for(;n<tiles.length;n++)tiles[n].visible=false;
  };
}

// Store compact axle samples, never animation frames. A rolling 128 blocks
// keeps storage bounded and only the active geometry needs to be uploaded.
function buildTyreTrails(scene,persist=true){
  const T=THREE, size=128, count=persist?128:6, prefix='petal.tyres.v1.';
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
      data[i++]=(roof?ScenicDrive.garage.top:persist?ScenicDrive.height(u,v):0)+.065;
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
    if(!persist||!dirty)return;
    try{
      localStorage.setItem(prefix+current,JSON.stringify(blocks.get(current).rows));
      localStorage.setItem(prefix+'head',String(current));dirty=false;
    }catch{} // Private browsing or a full device still retains the live marks.
  }
  if(persist)try{
    const head=Number(localStorage.getItem(prefix+'head'));
    if(Number.isInteger(head)&&head>=0&&head<count)current=head;
    for(let i=0;i<count;i++){
      const rows=JSON.parse(localStorage.getItem(prefix+i)||'[]');
      if(Array.isArray(rows))for(const row of rows.slice(0,size)){
        if(Array.isArray(row)&&row.length===7&&row.every(Number.isFinite))append(block(i),row);
      }
    }
  }catch{}
  if(persist&&typeof window!=='undefined')window.addEventListener('pagehide',save);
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
          const strength=Math.min(1,Math.abs(car.slip)*car.hand+.18);
          const driftX=k*.8*Math.cos(a)-Math.sin(a)*.65;
          const driftD=-k*.8*Math.sin(a)-Math.cos(a)*.65;
          Object.assign(puff,{x:x+k*.95*Math.cos(a),d:d-k*.95*Math.sin(a),y:car.y+.19,
            strength,driftX,driftD,age:0});
        }
      }
    }else if(previous){save();previous=null;}
    for(const p of puffs){
      p.age+=dt;
      const s=p.sprite;
      s.visible=p.age<.8;
      if(!s.visible)continue;
      s.position.set(p.x-car.x+p.driftX*p.age,p.y+p.age*.93,car.d-p.d-p.driftD*p.age);
      s.scale.setScalar(.52+p.age*(1.5+1.35*p.strength));
      s.material.opacity=(.16+.26*p.strength)*(1-p.age/.8);
    }
  }
  update.save=save;
  return update;
}
