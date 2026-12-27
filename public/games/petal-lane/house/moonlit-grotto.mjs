import {ink} from './atelier.mjs';
import {pool,poolRails,partitions,portals,mirrors,source,paw,beamPath,tangent} from './grotto-plan.mjs';
import {cosmos,dialFace,waterVeil,plaque} from './grotto-art.mjs';

const T=THREE,pi=Math.PI;
const {cream,brass,gold,pink,mint,lilac,white}=ink;
const deep=0x2b2b51,stone=0x5b5480,jade=0x4a99a2,cyan=0x89f8ff,rose=0xffa8ce;
const lit=color=>new T.MeshBasicMaterial({color});
const glaze=map=>new T.MeshBasicMaterial({map});
const v3=(a,z)=>new T.Vector3(...a,z);

function hall(kit,room){
  const {inGroup,local,box,mesh,beam,pearl,rail,arch,post,ball,bloom,hoop,use,light}=kit;
  const rng=Art.random(9113);
  const {x,z,w,d}=pool;
  const sign=plaque('Moonlit Grotto','مغارة القمر');
  const veil=waterVeil();veil.wrapS=veil.wrapT=T.RepeatWrapping;veil.repeat.set(2.4,1.6);
  const spray=[];
  inGroup(room,()=>{
    for(const [x,z,w,d] of partitions){
      box(x,2.24,z,w,4.46,d,deep);
      for(const h of [.28,3.93])box(x,h,z,w+.065,.112,d+.065,brass);
    }
    box(17.19,4.43,8.15,12.45,.11,15.53,deep);
    box(17.1,.012,8.08,12.57,.022,15.21,stone);
    // Hand-set floor bands lead from both arches around the water.
    for(const ix of [12.23,21.79])for(const side of [-1,1])
      box(ix+side*.82,.029,7.69,.06,.008,13.8,brass);
    for(const iz of [2.41,12.76])for(const side of [-1,1])
      box(17,.029,iz+side*.83,9.55,.009,.062,gold);
    for(let k=0;k<26;k++){
      const t=k*pi/13;
      for(const [a,b] of [[17,2.27],[17,12.72]]){
        ball(a+Math.cos(t)*1.24,.04,b+Math.sin(t)*1.24,.082,.018,.082,k%2?lilac:gold);
      }
    }
    for(const [i,[x,z,turn]] of portals.entries())local(x,0,z,turn,()=>{
      box(0,4.1,0,3.63,.78,.3,deep);arch(0,.01,0,3.6,3.77,stone,.29);
      for(const side of [-1,1]){
        arch(0,.01,side*.17,3.4,3.66,gold,.068);
        for(const s of [-1,1])light(s*1.81,1.87,side*.34,.88);
      }
      for(const [map,side] of [[sign,1],[i?plaque('Archive','الأرشيف'):plaque('East lift','المصعد الشرقي'),-1]]){
        mesh(new T.PlaneGeometry(3.31,.789),glaze(map),0,4.02,.24*side,0,side===1?0:pi);
      }
    });
    for(const [a,b,c,e] of poolRails)rail(a,b,c,e,.028);
    box(x,.19,z,w-.16,.3,d-.16,0x375684);
    box(x,.351,z,w-.17,.035,d-.17,0x4096b5,0,0,0,'silk');
    for(let i=0;i<32;i++){
      const a=x+(rng()-.5)*5.96,b=4.44+rng()*4.45;
      ball(a,.391,b,.1+rng()*.26,.014,.083+rng()*.19,i%4?jade:mint);
      if(i%3===0)bloom(a,.438,b,.128,i%2?pink:white);
    }
    // Two leaves of translucent water fall entirely inside the rail.
    for(const side of [-1,1]){
      const sheet=mesh(new T.PlaneGeometry(2.83,3.53),
        new T.MeshBasicMaterial({map:veil,transparent:true,opacity:.83,depthWrite:false,side:T.DoubleSide}),
        x+side*1.395,2.22,9.39,0,side*.07);
      sheet.renderOrder=2;
      for(let j=0;j<14;j++){
        const dx=side*(.08+j*.201);
        beam(x+dx,3.97,9.34,x+dx,.41,9.32-.043*Math.sin(j),.015+j%4*.006,
          j%3?0x98d8eb:0xddfaff,'light');
      }
    }
    for(let j=0;j<19;j++){
      const xx=x+(j-9)*.30;
      ball(xx,4.065,9.33,.52,.32+rng()*.21,.5,j%2?stone:deep);
      if(j%3===0)bloom(xx,3.91,8.87,.17,j%2?pink:mint);
      ball(xx,.465,9.27,.39,.14+rng()*.19,.42,j%3?0xc2ebff:0x7dcadd,0,0,0,'light');
    }
    for(const s of [-1,1]){
      for(let k=0;k<12;k++){
        const h=k*.349;
        ball(17+s*2.94,h+.21,9.31,.29+rng()*.1,.4,.52,k%2?0x574675:0x595c8e);
      }
      for(const k of [0,1,2]){
        const xx=17+s*(2.46-.47*k);
        use('drop',xx,3.67-k*.106,8.84,.12,.31+k*.083,.12,[cyan,lilac,rose][k],0,0,0,'light');
      }
      for(const z of [1.3,4.5,8,10.77,14.66]){
        for(let j=0;j<6;j++){
          const X=s<0?11.04:22.99;
          if(s<0&&z>11.4)continue;
          ball(X,j*.79+.28,z,.27+rng()*.15,.67,.81,j%3?stone:deep);
          if(j===1||j===4){
            use('drop',X-s*.31,j*.79+.32,z,.157,.46,.168,j===1?cyan:lilac,0,0,s*.39,'light');
            bloom(X-s*.39,j*.79+.02,z+.17,.15,pink);
          }
        }
      }
    }
    for(let i=0;i<3;i++){
      const ring=mesh(new T.TorusGeometry(.51,.016,5,38),new T.MeshBasicMaterial({
        color:cyan,transparent:true,depthWrite:false,opacity:.6}),15.29+1.68*i,.39,8.74,pi/2);
      spray.push(ring);
    }
    for(let i=0;i<28;i++){
      const a=11.47+rng()*11.1,b=.9+rng()*13.4;
      const d=.09+rng()*.49;
      post(a,4.38-d/2,b,.014,d,brass);pearl(a,4.34-d,b,.05+rng()*.052,i%2?gold:cyan,'light');
    }
    // A moon over the north face catches the eye as the visitor comes in.
    hoop(17,3.52,8.75,.52,brass);hoop(17,3.52,8.75,.464,gold);
    for(let i=0;i<12;i++){
      const a=i*pi/6;pearl(17+.483*Math.cos(a),3.52+.483*Math.sin(a),8.7,.041,white,'light');
    }
    use('drop',17,3.52,8.72,.21,.343,.21,gold,0,0,0,'light');
  });
  let time=0;
  return (dt,still)=>{
    if(!still)time+=dt;
    veil.offset.y=still?0:(time*.45)%1;
    spray.forEach((r,i)=>{
      const t=still?.48:(time*.57+i*.31)%1;
      r.scale.set(.27+1.38*t,.17+.93*t,1);r.material.opacity=.76*(1-t);
    });
  };
}
export function moonlitGrotto(kit,floor,rise){
  const {box,group,inGroup,mesh,post,pearl,hoop,ball,beam,bloom}=kit;
  let room,board,door;
  inGroup(floor,()=>{room=group(0,-rise,0)});
  room.name='Moonlit Grotto';
  const flow=hall(kit,room),wheels=[],handles=[],hits=[],rays=[];
  inGroup(room,()=>{board=group(17,0,15.36);board.rotation.y=pi});
  function hit(what,x,y,r,depth){
    const m=mesh(new T.CircleGeometry(r,24),new T.MeshBasicMaterial({visible:false}),x,y,depth);
    m.userData.action=what;hits.push(m);return m;
  }
  inGroup(board,()=>{
    box(0,2.14,-.021,8.32,4.27,.162,stone);
    mesh(new T.PlaneGeometry(7.92,3.98),glaze(cosmos()),0,2.14,.074);
    for(const side of [-1,1]){
      box(side*4.05,2.14,.11,.134,4.31,.186,brass);
      box(0,2.14+side*2.054,.1,8,.112,.18,gold);
      for(let i=0;i<14;i++)pearl(side*4.05,.27+i*.282,.229,.052,i%2?lilac:cream);
    }
    const [sx,sy]=source;hoop(sx,sy,.154,.246,brass);
    for(let j=0;j<8;j++){
      const a=j*pi/4;
      beam(sx+.28*Math.cos(a),sy+.28*Math.sin(a),.164,sx+.35*Math.cos(a),sy+.35*Math.sin(a),.164,.018,gold);
    }
    ball(sx,sy,.178,.194,.194,.136,0xffedb3,0,0,0,'light');
    for(const [i,[x,y]] of mirrors.entries()){
      const tone=i?rose:cyan;
      hoop(x,y,.158,.636,brass);
      mesh(new T.CircleGeometry(.617,44),glaze(dialFace(i)),x,y,.17);
      const wheel=group(x,y,.268);wheels.push(wheel);
      inGroup(wheel,()=>{
        box(0,0,0,1.026,.174,.113,brass);
        box(0,0,.066,.944,.108,.056,tone,0,0,0,'light');
        box(0,.027,.098,.87,.028,.012,white,0,0,0,'light');
        for(const s of [-1,1])pearl(s*.5,0,.071,.085,gold);
        pearl(0,0,.099,.068,cream);
      });
      handles.push(hit(i,x,y,.725,.44));
    }
    const [px,py]=paw;
    hoop(px,py,.124,.64,brass);
    const dark=mesh(new T.CircleGeometry(.63,48),lit(0x0e1334),px,py,.136);
    dark.name='Glass star recess';
    door=group(px,py,.292);
    inGroup(door,()=>{
      mesh(new T.CircleGeometry(.64,48),lit(0x544078),0,0,0);
      hoop(0,0,.01,.635,gold);hoop(0,0,.02,.563,brass);
      ball(0,-.128,.059,.263,.204,.045,0xffc595,0,0,0,'light');
      for(const n of [-1.5,-.5,.5,1.5]){
        ball(n*.187,.22-Math.abs(n)*.083,.067,.082,.123,.038,0xffcdab,0,0,-n*.29,'light');
      }
      for(const s of [-1,1])bloom(s*.39,-.27,.062,.075,pink);
    });
    for(const s of [-1,1]){
      box(px+s*.716,2.2,.131,.052,2.76,.063,brass);
      for(const y of [.83,3.58])pearl(px+s*.716,y,.135,.085,mint);
    }
    hit('take',px,py,.61,.485);
    // Each beam carries a narrow luminous core inside a tinted glass halo.
    for(const color of [0xffdc89,cyan,rose]){
      const node=group();rays.push(node);
      inGroup(node,()=>{
        mesh(new T.CylinderGeometry(.065,.065,1,8),new T.MeshBasicMaterial({
          color,transparent:true,opacity:.31,depthWrite:false}),0,0,0);
        mesh(new T.CylinderGeometry(.025,.025,1,8),lit(color),0,0,0);
      });
    }
  });
  const up=new T.Vector3(0,1,0);
  let last='',lift=0,initialized=false;
  function update(s,dt,reduced,active){
    room.visible=active;
    if(!active){initialized=false;return}
    flow(dt,reduced);
    const key=s.turns.join('/');
    if(key!==last){
      const points=beamPath(s.turns);
      for(const [i,w] of wheels.entries())w.rotation.z=tangent(i,s.turns[i]);
      for(const [i,r] of rays.entries()){
        r.visible=i+1<points.length;
        if(!r.visible)continue;
        const a=v3(points[i],.281),b=v3(points[i+1],.281);
        r.position.lerpVectors(a,b,.5);r.scale.y=a.distanceTo(b);
        r.quaternion.setFromUnitVectors(up,b.sub(a).normalize());
      }
      last=key;
    }
    const open=Number(rays[2].visible&&beamPath(s.turns).at(-1)===paw);
    lift=!initialized||reduced?open:T.MathUtils.damp(lift,open,6,dt);
    initialized=true;door.position.y=paw[1]+lift*1.46;
  }
  function focus(camera,card,detail){
    const b=card.getBoundingClientRect(),w=innerWidth,h=innerHeight,below=b.width>w*.52;
    const width=below?w:Math.max(120,b.left),height=below?b.top:h;
    const gap=detail?1.92:4.69,span=detail?2.08:8.54;
    camera.fov=2*Math.atan(span*h/(2*gap*Math.min(width,height*(detail?1.06:1.86))))*180/pi;
    camera.setViewOffset(w,h,(w-width)/2,(h-height)/2,w,h);
    const x=detail?17-paw[0]:17,y=(detail?paw[1]:2.14)-rise;
    camera.position.set(x,y,15.05-gap);camera.lookAt(x,y,15.05);
  }
  function touch(camera,e){
    const ray=new T.Raycaster();
    ray.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-e.clientY/innerHeight*2},camera);
    return ray.intersectObjects(hits,false)[0]?.object.userData.action;
  }
  return {update,focus,touch,room,rays,door,handles,board,flow};
}
