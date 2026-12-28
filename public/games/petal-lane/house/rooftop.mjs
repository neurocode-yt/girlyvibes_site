import {clockRoom} from './clock-room.mjs';
import {domeLights} from './dome-lights.mjs';
import {lanternX} from './lantern-show.mjs';
import {sundial} from './sundial.mjs';
import {petalMask} from './petals.mjs';
import {ink} from './atelier.mjs';
import {rise,clamp} from './layout.mjs';
import {columns,roofRails,scopeZ,tileX} from './roof-plan.mjs';
import {angles,jewels,stars} from './roof-state.mjs';

const T=THREE,pi=Math.PI,tau=pi*2,y=3*rise;
const {gold,brass,white,sand,shell,cream,berry,pink,blush,roof,slate,leaf,moss,dark}=ink;

export function rooftop(kit,floor){
  const {inGroup,local,group,mesh,box,beam,ball,post,pearl,cone,bow,heart,bloom,
    path,column,arch,light,rail,hoop,shade}=kit;
  const root=group(),lamps=[],keys=[],shutters=[],targets=[];
  let scope,lens,rotor;
  const glowMap=Art.texture(64,64,g=>{
    const c=g.createRadialGradient(32,32,0,32,32,32);
    for(const [pos,a] of [[0,.88],[.19,.56],[.49,.18],[1,0]])c.addColorStop(pos,'rgba(255,255,255,'+a+')');
    g.fillStyle=c;g.fillRect(0,0,64,64);
  });
  function halo(parent,x,h,z,size){
    const sprite=new T.Sprite(new T.SpriteMaterial({map:glowMap,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
    sprite.scale.setScalar(size);sprite.position.set(x,h,z);parent.add(sprite);return sprite;
  }

  // The centre of the bridge has no opaque floor or backing plane. The clear
  // panes see the real jets, stairs and tiled flower court below.
  const glass=new T.MeshPhongMaterial({color:0x99e2e4,transparent:true,opacity:.24,
    depthWrite:false,side:T.DoubleSide,specular:0xffffff,shininess:64});
  const bulbs=new T.InstancedMesh(new T.SphereGeometry(1,7,5),new T.MeshBasicMaterial(),146);
  const pose=new T.Object3D(),color=new T.Color();
  const darkLamp=0xffdaa5;
  function bridge(){
    for(const [ax,az,bx,bz] of roofRails)rail(ax,az,bx,bz,y);
    for(const side of [-1,1]){
      const x=12.5*side;
      floor(x,21.6,y,4,9.2);
      floor(x,19.27,y+.014,2.56,4.48,'carpet');
      local(x,y,17.5,0,()=>{
        for(const z of [-.19,.19])bow(0,4.1,z,.69,berry);
        arch(0,0,0,4,4.34,cream,.23);
        arch(0,0,.11,3.72,4.17,brass,.061);
        for(const s of [-1,1]){
          column(1.99*s,0,0,3,.23);
          light(1.71*s,1.8,.26,.7);
          
        }
      });
      for(const xSide of [-1,1]){
        for(const z of [18.25,20.85]){
          const X=x+xSide*1.91;
          post(X,y+1.02,z,.117,2.05,cream);
          post(X,y+2.08,z,.209,.085,brass);
          ball(X,y+2.35,z,.182,.263,.182,0xffe195,0,0,0,'light');
          cone(X,y+2.68,z,.23,.25,roof);
        }
      }
    }
    for(const z of [22.2,25.6])floor(0,z,y,21,1.2);
    for(const z of [22.8,25]){
      box(0,y-.13,z,21,.31,.103,brass);
      box(0,y-.31,z,21,.082,.126,cream);
    }
    for(let i=-7;i<=7;i++){
      box(i*1.5,y-.093,23.9,.069,.212,2.27,brass);
      if(i<7)mesh(new T.PlaneGeometry(1.46,2.18),glass,i*1.5+.75,y+.006,23.9,-pi/2);
      for(const z of [22.95,24.85])pearl(i*1.5,y+.032,z,.062,gold);
    }
    for(let i=0;i<8;i++){
      const x=tileX(i),z=22.25;
      box(x,y+.024,z,1.91,.038,1.004,brass);
      const m=mesh(new T.BoxGeometry(1.78,.037,.893),
        new T.MeshPhongMaterial({color:jewels[i][0],shininess:45}),x,y+.052,z);
      keys.push(m);
      for(const side of [-1,1]){
        const at=x+side*.68;
        box(at,y+.074,z,.147,.021,.147,cream,0,pi/4);
      }
      for(let n=0;n<=i+2;n++){
        const a=tau*n/(i+3);
        ball(x+Math.sin(a)*.205,y+.076,z+Math.cos(a)*.205,.048,.013,.111,cream,0,a);
      }
      post(x,y+.08,z,.087,.022,gold);
    }
    root.add(bulbs);
    for(let i=0;i<146;i++){
      const j=i%73,x=(j-36)*.31;
      pose.position.set(x,y+1.19,i<73?21.6:26.2);
      pose.scale.set(.135,.088,.102);pose.updateMatrix();
      bulbs.setMatrixAt(i,pose.matrix);bulbs.setColorAt(i,color.set(darkLamp));
    }
    for(let i=-3;i<=3;i++){
      const ax=i*3.0;
      box(ax,y-.154,26.23,2.96,.23,.12,shell);
      for(let j=0;j<=8;j++){
        const x=ax-1.46+.365*j,h=y-.24-.36*Math.sin(pi*j/8);
        ball(x,h,26.24,.25,.2,.199,j%2?leaf:moss);
        bloom(x,h,26.443,.144,j%3?blush:pink);
      }
      bow(ax,y-.59,26.54,.48,berry);
    }
  }

  function garden(){
    // Eight flower boxes project beyond the front moulding. Their glass shades
    // have a second, downward-facing lens visible from the lawn.
    floor(-11.7,27.25,y,5.6,2.1,'oak');
    box(-11.7,y+.29,28.024,5.51,.48,.55,shell);
    for(const h of [.085,.472])box(-11.7,y+h,28.06,5.63,.073,.62,brass);
    for(let j=0;j<37;j++){
      const x=-14.36+j*.148,h=y+.62+.118*Math.sin(j*.65);
      ball(x,h,28.18,.217,.234,.237,j%2?leaf:moss);
      bloom(x,h+.094,28.37,.128,j%2?pink:white);
    }
    for(let i=0;i<jewels.length;i++){
      const x=lanternX(i);
      post(x,y+.59,27.87,.294,.28,cream);
      post(x,y+.758,27.87,.315,.067,brass);
      post(x,y+.805,27.87,.247,.034,dark);
      const frame=group(x,y+.787,27.89);
      let cap,shadeLens,globe;
      inGroup(frame,()=>{
        post(0,.414,0,.057,.87,brass);
        beam(0,.85,0,0,1.09,.97,.054,brass);
        for(let j=0;j<3;j++)pearl(0,.356+.226*j,0,.088,gold);
        cap=group(0,1,.95);cap.scale.setScalar(.81);
        inGroup(cap,()=>{
          const mat=new T.MeshBasicMaterial({color:gold});
          globe=mesh(new T.CylinderGeometry(.293,.209,.64,8),mat,0,0,0);
          shadeLens=mesh(new T.SphereGeometry(.218,10,6),mat,0,-.285,0);
          for(let j=0;j<8;j++){
            const a=j*pi/4;
            beam(.213*Math.sin(a),-.31,.213*Math.cos(a),.298*Math.sin(a),.31,.298*Math.cos(a),.021,brass);
          }
          post(0,.319,0,.337,.068,brass);
          cone(0,.476,0,.399,.277,slate);
          hoop(0,.682,0,.105,gold);
          post(0,-.301,0,.262,.049,brass);
          beam(0,-.434,0,0,-.73,0,.02,gold);pearl(0,-.75,0,.076,berry);
          // The gold visor and hanging leaf make shade orientation visible.
          ball(0,.23,.237,.282,.082,.282,brass,.24);
          heart(0,.106,.419,.141,berry);
        });
      });
      lamps.push({frame,cap,mat:globe.material,halo:halo(frame,0,.88,.95,1.64)});
    }
    // This patch is flush with the walkable court and clear of its return path.
    box(-12.3,-.954,33.77,13.7,.025,6.31,moss);
    for(let i=0;i<7;i++)box(-12.22,-.932,31.22+i*.83,1.99,.035,.742,cream);
    for(const x of [-18.92,-5.82])for(let i=0;i<18;i++){
      const z=30.84+i*.33;
      ball(x,-.833,z,.27,.22,.246,leaf);
      bloom(x,-.68,z,.117,i%2?blush:berry);
    }
  }

  function observatory(){
    const c=scopeZ,base=y+3.12;
    const sector=(r,start,width,material,host)=>{
      inGroup(host,()=>mesh(new T.SphereGeometry(r,48,19,start,width,0,pi/2),
        material,0,0,0));
    };
    const shellMat=new T.MeshPhongMaterial({color:0x554069,side:T.DoubleSide,specular:0x987080,shininess:24});
    const doorMat=new T.MeshPhongMaterial({color:0x845579,side:T.DoubleSide,specular:0xcf899b,shininess:29});
    const hood=group(0,base,c),az=1.5*pi,gap=.87;
    sector(4.49,az+gap,tau-2*gap,shellMat,hood);
    function rib(a,r,material){
      path(Array.from({length:16},(_,k)=>{
        const t=k*pi/30;
        return [-Math.cos(a)*Math.sin(t)*r,Math.cos(t)*r,Math.sin(a)*Math.sin(t)*r];
      }),.039,material);
    }
    inGroup(hood,()=>{
      for(let i=0;i<19;i++)rib(az+gap+(tau-2*gap)*i/18,4.503,brass);
      for(const d of [-.06,.105])hoop(0,d,0,4.51,brass,true);
      post(0,4.626,0,.109,.528,brass);pearl(0,4.95,0,.18,gold);
    });
    for(const side of [-1,1]){
      const door=group(0,base,c),start=az+(side>0?0:-gap);
      sector(4.59,start,gap+.005,doorMat,door);
      inGroup(door,()=>{for(let i=0;i<=4;i++)rib(start+gap*i/4,4.6,gold)});
      shutters.push({door,side});
    }
    for(const [x,dz] of columns){
      column(x,y,c+dz,3.12,.194);
      light(x,y+1.76,c+dz+.272,.73);
    }
    for(let n=0;n<48;n++){
      const a=n*tau/48;
      box(Math.sin(a)*4.173,y+.028,c+Math.cos(a)*4.173,.048,.039,n%4?.18:.42,brass,0,a);
    }
    hoop(0,y+.015,c,3.48,brass,true);
    for(const r of [1.339,1.26])hoop(0,y+.043,c,r,gold,true);
    for(let i=0;i<3;i++){
      const a=tau*i/3;
      beam(0,y+1.29,c,.75*Math.sin(a),y+.04,c+.75*Math.cos(a),.072,dark);
    }
    post(0,y+1.37,c,.147,.466,brass);
    rotor=group(0,y+1.59,c);
    inGroup(rotor,()=>{
      scope=group();
      inGroup(scope,()=>{
        for(const [from,to,r,tint] of [[-.97,1,.182,slate],[-1.12,-.84,.143,brass],
          [.69,1.18,.226,brass],[1.18,1.21,.204,0x78dcf8],[-.4,-.31,.19,gold],[.31,.37,.19,gold]])
          beam(0,0,-from,0,0,-to,r,tint);
        lens=group();
        inGroup(lens,()=>{
          beam(0,0,1,0,0,1.215,.124,roof);
          beam(0,0,1.203,0,0,1.256,.145,gold);
        });
        for(const s of [-1,1])ball(s*.189,0,0,.059,.12,.12,gold);
      });
    });
    for(const [azimuth,elevation] of stars){
      const [a,h]=angles(azimuth,elevation);
      const point=group(-Math.sin(a)*Math.cos(h)*10,y+1.59+Math.sin(h)*10,c-Math.cos(a)*Math.cos(h)*10);
      const mat=new T.MeshBasicMaterial({color:0xffe69a});
      inGroup(point,()=>mesh(new T.OctahedronGeometry(.216),mat,0,0,0));
      const light=halo(point,0,0,0,1.36);light.material.color.set(0xffd077);
      targets.push({point,mat,light});
    }
  }

  let dial,lights,clock;
  inGroup(root,()=>{bridge();garden();observatory();dial=sundial(kit,y);clock=clockRoom(kit,y)});
  // Create the celebration only on first use. Other guests reuse the geometry.
  function playShow(play,dt,reduced){
    if(play&&!lights)inGroup(root,()=>{lights=domeLights(kit,y,halo)});
    lights?.update(play,dt,reduced,lamps);
  }
  let progress=0,age=99,choice=-1,origin=0,wasReduced=false;
  function flash(i){
    if(i<0||i>=keys.length)return;
    choice=i;age=0;origin=tileX(i);
  }
  function update(p,state,dt,day,reduced,overlook,play){
    root.visible=p.y>rise*2||p.z>13||overlook;
    if(!root.visible)return;
    const r=state.roof;
    clock.update(r.clock,dt,reduced,state.ball);
    progress=reduced?Number(r.open):T.MathUtils.damp(progress,Number(r.open),5,dt);
    for(const {door,side} of shutters)door.rotation.y=side*progress*.92;
    const [a,h]=angles(r.az,r.alt);
    rotor.rotation.y=a;scope.rotation.x=h;lens.position.z=r.focus*.19;
    targets.forEach(({point,mat,light},i)=>{
      point.visible=r.open&&!state.bow;
      const lit=r.links&(1<<i);
      mat.color.set(lit?0xff9af8:gold);light.scale.setScalar(lit?2.14:1.16);
    });
    lamps.forEach(({frame,cap,mat,halo},i)=>{
      const {color,turn}=play?.lamps[i]??r.beds[i];
      frame.visible=color>=0;
      if(!frame.visible)return;
      mat.color.set(jewels[color][0]);halo.material.color.copy(mat.color);
      halo.scale.setScalar(1.64);
      halo.material.opacity=.38+.59*(1-day);
      cap.rotation.y=turn*pi/4;
    });
    playShow(play,dt,reduced);
    const mask=petalMask(state);
    keys.forEach((m,i)=>{
      const active=i===r.tile;
      m.material.emissive.set(jewels[i][0]).multiplyScalar(active?.52:(mask&(1<<i))?.29:.037);
    });
    const restored=r.tile!==choice;
    if(restored){choice=r.tile;age=99}
    if(restored||((age<=4||reduced!==wasReduced)&&choice>=0)){
      age=reduced?99:age+dt;wasReduced=reduced;
      const tint=color.clone().set(choice<0?darkLamp:jewels[choice][0]);
      for(let i=0;i<146;i++){
        const dist=Math.abs((i%73-36)*.31-origin);
        const glow= reduced?1:clamp(1-Math.abs(dist-8.1*age)/3.5,0,1);
        color.set(darkLamp).lerp(tint,.19+.81*glow);
        bulbs.setColorAt(i,color);
      }
      bulbs.instanceColor.needsUpdate=true;
    }
  }
  return {dial,clock,get lights(){return lights},update,flash,keys,lamps,scope,rotor,shutters};
}
