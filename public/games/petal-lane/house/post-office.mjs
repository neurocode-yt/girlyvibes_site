import {ink} from './atelier.mjs';
import {inOffice,stations} from './post-plan.mjs';
import {furnishPost,sign} from './post-room.mjs';
import {stationery,drawCard,drawStamp,plaque} from './post-art.mjs';

const T=THREE,pi=Math.PI;
const {cream,white,blush,brass,gold,pink,velvet,berry,slate}=ink;
const red=0xba304e,coral=0xf95b6b,burgundy=0x7e2246;
const ease=t=>T.MathUtils.smoothstep(t,0,1);

// Keep the mail in the room. Only the lens moves to see the two worktops.
export function postOffice(kit,parent,rise){
  const {box,post,ball,beam,mesh,hoop,group,inGroup,pearl,bloom,bow,heart}=kit;
  let room,desk,boxStage,paper,flap,door,flag,outgoing,reply,letter;
  const targets=[],writing=stationery(drawCard),envelope=stationery(drawCard),answer=stationery(drawCard);
  function target(m,action,i){
    m.userData.mail=[action,i];targets.push(m);
    return m;
  }
  function sheet(map,w,h,x,y,z,rx=0){
    return mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}),x,y,z,rx);
  }
  function hitArea(name,w,h,x,y,z){
    target(mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({visible:false,side:T.DoubleSide}),x,y,z),name);
  }
  inGroup(parent,()=>{room=group(0,rise,0)});
  inGroup(room,()=>{
    furnishPost(kit);
    desk=group(stations.post[1],0,stations.post[2]);desk.rotation.y=pi;
    boxStage=group(stations.mailbox[1],0,stations.mailbox[2]);boxStage.rotation.y=pi;
  });
  inGroup(desk,()=>{
    const w=.995,h=.597;
    paper=group(0,1.139,0);paper.rotation.x=-pi/2;
    inGroup(paper,()=>{
      target(sheet(writing.map,w,h,0,-h/2,0),'paper');
      flap=group(0,0,.003);
      inGroup(flap,()=>{
        const lining=stationery(drawCard);
        lining.update({note:0},'en','lining');
        target(sheet(lining.map,w,h,0,h/2,0),'paper');
        target(sheet(envelope.map,w,h,0,h/2,-.002,pi),'paper');
      });
    });
    box(1.086,1.136,0,.402,.055,1.22,brass);
    box(1.086,1.168,0,.373,.022,1.19,velvet);
    for(let i=0;i<3;i++){
      const z=(i-1)*.386;
      const map=Art.texture(128,144,g=>drawStamp(g,i,64,72,1.3));
      const stamp=sheet(map,.321,.36,1.086,1.187,z,-pi/2);
      stamp.material.transparent=true;
      target(stamp,'stamp',i);
    }
  });
  inGroup(boxStage,()=>{
    for(const [y,h,w,d,c] of [[.086,.17,2.19,1.38,burgundy],[.203,.064,2.12,1.34,brass],
      [.335,.21,1.991,1.29,red],[.46,.043,2.02,1.32,gold],
      [1.52,.06,2.05,1.32,brass],[1.64,.186,1.96,1.23,red],[1.99,.19,1.96,1.23,red],
      [2.13,.1,2.09,1.35,brass],[2.226,.105,2.16,1.39,red]]){
      box(0,y,-.134,w,h,d,c);
    }
    box(0,1,-.69,1.86,1.01,.12,burgundy);
    box(0,1,-.343,1.52,.92,.056,slate);
    for(const side of [-1,1])box(side*.825,1,-.123,.21,1.01,1.2,burgundy);
    // Recessed slot with a clear travel path behind the brass lips.
    box(0,1.815,-.751,1.91,.23,.03,slate);
    for(const s of [-1,1]){
      box(s*.835,1.81,-.135,.29,.227,1.228,red);
      box(s*.74,1.816,.506,.08,.28,.115,brass);
      box(s*.82,1,.509,.177,1.018,.158,red);
      for(const h of [.64,1.322,2.005])pearl(s*.813,h,.596,.044,gold);
      bloom(s*.867,1.818,.529,.084,pink);
    }
    for(const y of [1.7,1.932])box(0,y,.525,1.52,.067,.124,brass);
    sign(kit,plaque('Friend Post','بريد الأصدقاء'),0,2.201,.598,.972);
    ball(0,2.259,-.119,1.016,.423,.626,red);
    hoop(0,2.473,.46,.238,gold);
    heart(0,2.476,.51,.276,blush);
    post(0,2.69,-.12,.102,.23,brass);pearl(0,2.83,-.12,.11,gold);
    door=group(0,.51,.577);
    inGroup(door,()=>{
      box(0,.474,0,1.437,.941,.114,red);
      box(0,.472,.062,1.326,.835,.031,brass);
      box(0,.472,.079,1.267,.773,.029,coral);
      box(0,.47,.115,.78,.452,.061,cream);
      for(const s of [-1,1]){
        beam(s*.389,.69,.153,0,.397,.153,.021,brass);
        beam(s*.389,.25,.153,s*.141,.502,.153,.016,brass);
        box(s*.471,.017,.084,.246,.083,.099,brass);
      }
      heart(0,.41,.16,.19,berry);
      ball(0,.802,.147,.078,.078,.07,gold);hitArea('door',1.53,1.06,0,.47,.192);
    });
    flag=group(1.019,1.911,.61);
    inGroup(flag,()=>{
      post(0,.409,0,.041,.888,brass);pearl(0,.9,0,.071,gold);
      pearl(0,0,0,.11,brass);
      box(-.213,.687,0,.44,.342,.063,red);
      box(-.214,.687,.031,.398,.296,.013,coral);
      heart(-.219,.703,.062,.193,white);
      hitArea('flag',.75,1.1,-.15,.45,.088);
    });
    outgoing=target(sheet(envelope.map,1.016,.61,0,0,0),'outgoing');
    reply=target(sheet(answer.map,1.205,.723,0,0,0),'reply');
    letter=group(0,0,0);
    inGroup(letter,()=>{
      box(0,1.19,.405,1.021,.629,.095,cream);
      bow(0,1.236,.478,.381,berry);
    });
  });

  // A stamped card can come along in the visitor's hands inside the office.
  // Outside, or if a tray or vase is already held, it travels in her pocket.
  const note=group(),grip={x:.218,y:1.053,z:.349},offset=new T.Vector3();
  note.visible=false;
  inGroup(note,()=>{
    box(0,0,0,.472,.285,.012,cream);
    sheet(envelope.map,.47,.283,0,0,.007);
  });
  function carry(p,avatar,camera,step,box){
    note.visible=!step&&inOffice(p)&&box.phase==='folded'&&box.card.stamp>=0&&!avatar.carryGrip;
    if(!note.visible)return;
    if(avatar.firstPerson){
      const half=Math.tan(camera.fov*pi/360)*.55;
      note.scale.setScalar(Math.min(.58,half*camera.aspect*1.44));
      offset.set(0,-half*.79,-.55).applyQuaternion(camera.quaternion);
      note.position.copy(camera.position).add(offset);
      note.quaternion.copy(camera.quaternion);
    }else{
      avatar.carryGrip=grip;
      const a=avatar.facing;
      note.scale.setScalar(1);
      note.position.set(p.x+grip.z*Math.sin(a),p.y+grip.y,p.z+grip.z*Math.cos(a));
      note.rotation.set(-.74,a+pi,0,'YXZ');
    }
  }
  let crease=0,slide=0,lift=0,open=0,reading=0,previous=null;
  function update(dt,data,step,v,reduced){
    const box=data.post,{card,phase}=box,atDesk=step==='post',atBox=step==='mailbox';
    const active=atDesk||atBox,viewing=atBox&&v.reading>=0;
    const changed=previous!==v;
    previous=v;
    const move=(n,to,rate)=>{
      if(!active||changed||reduced)return +to;
      return n+T.MathUtils.clamp(+to-n,-dt*rate,dt*rate);
    };
    crease=move(crease,phase!=='writing',1.82);
    flap.rotation.x=pi*ease(crease);
    writing.update(card,data.lang,'note');
    envelope.update(card,data.lang,'envelope');
    const mailed=phase==='posted'||phase==='waiting';
    slide=move(slide,mailed,1.34);
    lift=move(lift,phase==='waiting',1.49);
    flag.rotation.z=-pi*(1-ease(lift));
    const ready=phase==='folded'&&card.stamp>=0;
    paper.visible=!mailed&&(!ready||atDesk);
    outgoing.visible=atBox&&!viewing&&!v.shelf&&(ready||(mailed&&slide<1));
    const insert=ease((slide-.26)/.74);
    outgoing.rotation.x=-.65-(pi/2-.65)*ease(slide/.34);
    outgoing.position.set(0,1.365+.45*ease(slide/.34),1.104-1.43*insert);
    open=move(open,viewing,2.15);
    door.rotation.x=1.56*ease(open);
    reading=move(reading,viewing&&open>.78,1.98);
    letter.visible=(phase==='waiting'&&lift>.73)||(viewing&&reading<.41);
    letter.position.y=-.125*ease(lift);
    reply.visible=viewing;
    if(viewing){
      answer.update(box.replies[v.reading],data.lang,v.original?'note':'reply');
      const out=ease(reading/.53);
      reply.position.set(0,1.012+.431*ease((reading-.4)/.6),.388+.713*out);
      reply.rotation.x=-.241*ease(reading);
    }
  }
  function focus(camera,card,step,v){
    const b=card.getBoundingClientRect(),w=innerWidth,h=innerHeight,below=b.width>w*.52;
    const width=below?w:Math.max(120,b.left),height=below?Math.max(90,b.top):h;
    const [,x,z]=stations[step],desk=step==='post',read=v.reading>=0;
    // Local +Z faces the visitor. Both furnishings face north in the gallery.
    const [dx,dy,dz,tx,ty,tz,span]=desk&&v.inspect?
      [0,2.476,.63,0,1.144,.303,1.27]:desk?
      [.14,3.14,1.204,.108,1.14,.056,2.75]:read?
      [.032,1.983,3.15,0,1.41,1.085,1.61]:
      [.292,2.18,4.32,.149,1.511,.342,3.35];
    const dist=Math.hypot(dx-tx,dy-ty,dz-tz);
    camera.fov=2*Math.atan(span*h/(2*dist*Math.min(width,height*(desk?1.55:read?1.44:1.04))))*180/pi;
    camera.setViewOffset(w,h,(w-width)/2,(h-height)/2,w,h);
    camera.position.set(x-dx,rise+dy,z-dz);
    camera.lookAt(x-tx,rise+ty,z-tz);
  }
  function touch(camera,e,v){
    if(!v?.tap)return;
    const ray=new T.Raycaster();
    ray.setFromCamera({x:2*e.clientX/innerWidth-1,y:1-2*e.clientY/innerHeight},camera);
    const hit=ray.intersectObjects(targets.filter(m=>m.visible&&
      (paper.visible||m.userData.mail[0]!=='paper')),false)[0];
    if(hit)v.tap(...hit.object.userData.mail);
  }
  return {update,focus,touch,carry,targets,flap,door,flag,outgoing,reply,note};
}
