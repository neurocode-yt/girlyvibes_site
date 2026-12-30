// Static ornament is instanced by primitive and finish, including each little
// glass pendant, carved capital, flower and spindle. Measurements are in metres.
import {surfaceLibrary,surfaceOf} from './finishes.mjs';
const T = THREE, pi = Math.PI, tau = 2*pi;
export const ink = {
  cream:0xfff1da, white:0xfff9fb, shell:0xf4d6bd, peach:0xf1c5ae, sand:0xe0b896,
  brass:0xe4b56c, gold:0xffde91, dark:0x904632, oak:0x9b5941, berry:0xa34365,
  velvet:0xad405f, pink:0xffafc4, blush:0xffd9e7, lilac:0xc9b3e0, mint:0xa8d6bf,
  leaf:0x567957, moss:0x85a963, roof:0x674c75, slate:0x443451, iron:0x624047,
};
const {cream,white,shell,sand,brass,gold,dark,oak,berry,velvet,pink,blush,lilac,leaf,moss}=ink;
export function atelier(scene) {
  const random=Art.random(987654);
  const geo = {
    film:new T.PlaneGeometry(),box:new T.BoxGeometry(), post:new T.CylinderGeometry(1,1,1,20),
    cone:new T.CylinderGeometry(.01,1,1,24), bud:new T.SphereGeometry(1,9,6),
    drop:new T.OctahedronGeometry(), ring:new T.TorusGeometry(1,.033,7,44),
    heart:Art.heartGeometry(), beam:new T.CylinderGeometry(1,1,1,6,1,true),
    pin:new T.CylinderGeometry(1,1,1,8),
    pearl:new T.SphereGeometry(1,6,4),
  };
  const finishes=surfaceLibrary(T,Art);
  // Keep a single instance buffer per batch. Only swap the shared unit
  // shapes, so a quality change never rebuilds a room or its moving parts.
  const simple={
    pearl:()=>new T.SphereGeometry(1,6,3),
    bud:()=>new T.SphereGeometry(1,6,4),
    ring:()=>new T.TorusGeometry(1,.033,4,24),
    post:()=>new T.CylinderGeometry(1,1,1,12),
    pin:()=>new T.CylinderGeometry(1,1,1,5),
    beam:()=>new T.CylinderGeometry(1,1,1,4,1,true),
  };
  const ornaments=[],reduced={};
  let lowDetail=false;
  function shape(type){
    return lowDetail?(reduced[type]??=simple[type]()):geo[type];
  }
  function lighter(enabled){
    if(enabled===lowDetail)return;
    lowDetail=enabled;
    for(const [m,type] of ornaments)m.geometry=shape(type);
  }
  const o=new T.Object3D(), transform=new T.Matrix4(), batches=new Map(), up=new T.Vector3(0,1,0);
  let parent=scene;
  function group(x=0,y=0,z=0) {
    const g=new T.Group();parent.add(g);g.position.set(x,y,z);return g;
  }
  function inGroup(target,fn) {
    const prev=parent;parent=target;fn();parent=prev;
  }
  function local(x,y,z,angle,fn) {
    const old=transform.clone();
    transform.multiply(new T.Matrix4().makeRotationY(angle).setPosition(x,y,z));
    fn();transform.copy(old);
  }
  function use(type,x,y,z,w,h,d,c,rx=0,ry=0,rz=0,finish) {
    const material=surfaceOf(ink,type,c,Math.max(w,h,d),finish);
    const key=parent.id+'/'+type+'/'+material;
    let batch=batches.get(key);
    if(!batch)batches.set(key,batch={parent,type,material,instances:[]});
    o.position.set(x,y,z);o.scale.set(w,h,d);
    if(rx?.isQuaternion)o.quaternion.copy(rx);else o.rotation.set(rx,ry,rz,'YXZ');
    o.updateMatrix();batch.instances.push([o.matrix.clone().premultiply(transform),c]);
  }
  const box=(...a)=>use('box',...a), ball=(...a)=>use('bud',...a);
  const post=(x,y,z,r,h,c,finish)=>use(r<.19?'pin':'post',x,y,z,r,h,r,c,0,0,0,finish);
  const cone=(x,y,z,r,h,c)=>use('cone',x,y,z,r,h,r,c);
  const hoop=(x,y,z,r,c,flat=false)=>use('ring',x,y,z,r,r,r,c,flat?pi/2:0);
  const heart=(x,y,z,r,c)=>use('heart',x,y,z,r,r,r,c);
  const pearl=(x,y,z,r,c,finish)=>use('pearl',x,y,z,r,r,r,c,0,0,0,finish);
  function beam(ax,ay,az,bx,by,bz,r,c,finish) {
    const v=new T.Vector3(bx-ax,by-ay,bz-az),len=v.length();
    use('beam',(ax+bx)/2,(ay+by)/2,(az+bz)/2,r,len,r,c,
      new T.Quaternion().setFromUnitVectors(up,v.normalize()),0,0,finish);
  }
  function path(points,r,c,finish) {
    for(let i=1;i<points.length;i++)beam(...points[i-1],...points[i],r,c,finish);
  }
  function mesh(geometry,material,x,y,z,rx=0,ry=0,rz=0) {
    const m=new T.Mesh(geometry,material);
    m.position.set(x,y,z);m.rotation.set(rx,ry,rz,'YXZ');m.updateMatrix();
    m.applyMatrix4(transform);parent.add(m);return m;
  }
  function finish(stage) {
    const temp=new T.Color();
    for(const {instances,type,material,parent} of batches.values()) {
      const build=()=>{
        const m=new T.InstancedMesh(geo[type],finishes[material],instances.length);
        // Only the parent room or hinge moves. The instance transforms are baked.
        m.matrixAutoUpdate=false;
        instances.forEach(([matrix,c],i)=>{m.setMatrixAt(i,matrix);m.setColorAt(i,temp.set(c))});
        // Use the original bounds for both settings, including batches
        // first requested while a guest is already using lighter effects.
        m.computeBoundingSphere();
        if(simple[type]){
          ornaments.push([m,type]);
          m.geometry=shape(type);
        }
        parent.add(m);
      };
      if(stage)stage(parent,build);else build();
    }
    batches.clear();
  }
  // Variable falloff for contact shadows, candle halos and reflected sunset.
  const radial=(rgb,opacity,add=false)=>new T.MeshBasicMaterial({
    map:Art.texture(96,96,(g,w)=>{const gradient=g.createRadialGradient(48,48,0,48,48,48);
      for(const [at,a] of [[0,1],[.23,.72],[.57,.22],[1,0]])
        gradient.addColorStop(at,'rgba('+rgb+','+a+')');
      g.fillStyle=gradient;g.fillRect(0,0,w,w)}),
    transparent:true,opacity,depthWrite:false,
    blending:add?T.AdditiveBlending:T.NormalBlending,
  });
  const ao=radial('81,26,49',.43), lit=radial('255,178,91',.56,true);
  finishes.contact=ao;
  finishes.rose=radial('255,130,99',.25,true);
  function contact(x,y,z,w,d){use('film',x,y+.013,z,w,d,1,0xffffff,-pi/2,0,0,'contact')}
  function shade(x,y,z,w,d) {return mesh(new T.PlaneGeometry(w,d),ao,x,y+.013,z,-pi/2)}
  function glow(x,y,z,r) {return mesh(new T.PlaneGeometry(r,r),lit,x,y,z)}
  function bloom(x,y,z,r,c=pink) {
    for(let i=0;i<5;i++){
      const a=tau*i/5;
      use('pearl',x+Math.cos(a)*r*.5,y+Math.sin(a)*r*.43,z,r*.58,r*.46,r*.4,c,0,0,a);
    }
    pearl(x,y,z+r*.36,r*.42,c===white?gold:berry);
    pearl(x,y+.012,z+r*.62,r*.22,blush);
  }
  function bouquet(x,y,z,s=1) {
    post(x,y+.31*s,z,.29*s,.58*s,cream);
    ball(x,y+.51*s,z,.415*s,.34*s,.415*s,shell);
    for(const [h,r] of [[.04,.37],[.13,.32],[.71,.34],[.78,.39]])post(x,y+h*s,z,r*s,.064*s,brass);
    for(let i=0;i<15;i++){
      const a=i*2.4,d=s*(.19+.31*random());
      const X=x+Math.sin(a)*d,Z=z+Math.cos(a)*d,Y=y+s*(1+.29*random()-.12*i/15);
      beam(x,y+.65*s,z,X,Y,Z,.018*s,leaf);
      use('pearl',X,Y-.1*s,Z,.12*s,.25*s,.09*s,i%2?moss:leaf,.3,a,.8);
      bloom(X,Y,Z,(.116+random()*.09)*s,[white,pink,blush,0xd25578][i%4]);
    }
  }
  function spindle(x,y,z,h=1) {
    post(x,y+h*.5,z,.042,h,shell);
    ball(x,y+.4*h,z,.097,h*.222,.097,cream);
    for(const v of [.08,.7,.87])post(x,y+v*h,z,.078,.066,v===.7?brass:cream);
  }
  function rail(ax,az,bx,bz,y) {
    const n=Math.ceil(Math.hypot(ax-bx,az-bz)/.46);
    for(let i=0;i<=n;i++)spindle(ax+(bx-ax)*i/n,y,az+(bz-az)*i/n);
    beam(ax,y+.1,az,bx,y+.1,bz,.11,sand);
    beam(ax,y+1,az,bx,y+1,bz,.105,cream);
    beam(ax,y+1.088,az,bx,y+1.088,bz,.047,brass);
  }
  function column(x,y,z,h,r=.32) {
    post(x,y+h/2,z,r,h,cream);
    for(const [v,s,t] of [[0,1.52,.12],[.16,1.37,.16],[.36,1.14,.12],[h-.46,1.12,.12],[h-.27,1.34,.17],[h-.1,1.58,.14]])
      post(x,y+v+.06,z,r*s,t,s===1.14||s===1.12?brass:shell);
    for(let i=0;i<10;i++){
      const a=i*tau/10;
      post(x+Math.cos(a)*r,y+h*.5,z+r*Math.sin(a),.019,h-.96,white);
    }
  }
  function arch(x,y,z,w,h,c=shell,depth=.14) {
    const r=w/2,top=y+h-r;
    for(const side of [-1,1])box(x+side*r,(top+y)/2,z,depth,top-y,.23,c);
    const arc=Array.from({length:25},(_,i)=>[x+r*Math.cos(pi*i/24),top+r*Math.sin(pi*i/24),z]);
    path(arc,depth*.56,c);
    box(x,y+h,z,depth*1.45,depth*2.1,depth*1.42,brass);
  }
  function bow(x,y,z,r,c=berry) {
    for(const side of [-1,1]){
      ball(x+side*.3*r,y+.03*r,z,r*.34,r*.215,r*.16,c,0,0,side*.34,'silk');
      box(x+side*.21*r,y-.3*r,z-.042*r,.165*r,.64*r,.058*r,c,0,0,side*.42,'silk');
    }
    ball(x,y,z+.07*r,r*.146,r*.172,r*.16,brass);
  }
  function light(x,y,z,s=1) {
    post(x,y,z,.039*s,.78*s,brass);
    post(x,y+.27*s,z,.14*s,.066*s,brass);
    use('bud',x,y+.47*s,z,.115*s,.226*s,.115*s,0xffe7ad,0,0,0,'light');
    use('drop',x,y-.45*s,z,.09*s,.15*s,.09*s,gold);
  }
  return {random,group,inGroup,local,use,box,ball,post,cone,hoop,heart,pearl,beam,path,mesh,
    finishes,finish,lighter,contact,shade,glow,bloom,bouquet,spindle,rail,column,arch,bow,light};
}
