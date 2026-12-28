import {carryReach,trayOrigin} from './clearance.mjs';
import {thread} from './pantry.mjs';
import {kitchen} from './kitchen.mjs';
import {ink} from './atelier.mjs';
import {rise} from './layout.mjs';
import {tables,top,vase,pieces,heldItem} from './placement.mjs';

const {white,cream,shell,oak,brass,gold,berry,leaf,moss,blush,pink,lilac,mint}=ink;
const pi=Math.PI;
const grips={tray:{x:.32,y:1.075,z:.374},flower:{x:.062,y:1.04,z:.346}};

export function teaService(kit,floors,plan){
  const {inGroup,group,local,box,post,beam,ball,pearl,hoop,bow,shade,use}=kit;
  const models={tray:group(),flower:group()},marks={};
  const tints={pavilion:blush,tea:lilac,kitchen:mint,flowers:pink};
  for(const [id,[f,x,z]] of Object.entries(tables)){
    const y=f*rise,color=tints[id];
    inGroup(floors[f+1],()=>local(x,y,z,0,()=>{
      shade(0,.02,0,4,2.45);
      for(const side of [-1,1])for(const end of [-1,1]){
        const u=side*1.04,v=end*.46;
        post(u,.48,v,.056,.96,oak);
        ball(u,.64,v,.089,.226,.089,cream);
        for(const h of [.09,.41,.86])post(u,h,v,.088,.053,brass);
      }
      box(0,.805,0,2.25,.205,1.06,color);
      for(const side of [-1,1]){
        box(0,.735,.54*side,2.2,.025,.031,brass);
        local(0,.836,.554*side,side>0?0:pi,()=>bow(0,0,0,.185,berry));
      }
      box(0,.922,0,2.44,.068,1.23,brass);
      box(0,.975,0,2.46,.055,1.26,cream);
      box(0,1.006,0,2.31,.008,1.13,color);
      for(const end of [-1,1])box(0,1.011,.564*end,2.31,.007,.012,brass);
      local(vase.x,top,vase.z,0,()=>{
        shade(0,0,0,.6,.55);
        post(0,.025,0,.125,.049,brass);
        ball(0,.162,0,.154,.157,.154,white,0,0,0,'silk');
        for(let i=0;i<12;i++){
          const a=i*pi/6;
          ball(.127*Math.cos(a),.155,.127*Math.sin(a),.033,.094,.033,color);
        }
        post(0,.295,0,.073,.135,white);
        for(const h of [.259,.35])post(0,h,0,.084,.025,brass);
        post(0,.364,0,.061,.008,0x56415b);
        bow(0,.283,.09,.152,berry);
      });
    }));
    // Two different marks make the usable inlay and the vase visible in 3D.
    const mark=group(x,y+top+.009,z);
    inGroup(mark,()=>{
      for(const side of [-1,1]){
        box(-.325,0,side*.55,1.62,.012,.02,gold,0,0,0,'light');
        box(-.325+side*.805,0,0,.02,.012,1.1,gold,0,0,0,'light');
      }
    });
    const ring=group(x+vase.x,y+top+.38,z+vase.z);
    inGroup(ring,()=>hoop(0,0,0,.119,gold,true));
    marks[id]={tray:mark,flower:ring};
  }
  const napkins={};
  let pancakes;
  inGroup(models.tray,()=>{
    box(0,.018,0,.576,.036,.4,oak);
    box(0,.04,0,.57,.014,.392,cream);
    for(const side of [-1,1]){
      box(0,.053,side*.195,.57,.029,.014,brass);
      box(side*.282,.059,0,.013,.057,.4,brass);
      for(const z of [-.085,.085])beam(.282*side,.056,z,.338*side,.088,z,.011,gold);
      beam(.338*side,.088,-.085,.338*side,.088,.085,.015,gold);
    }
    // A gold-edged porcelain cup, tea, saucer, folded napkin and berry pancakes.
    for(const [name,tint] of Object.entries(thread)){
      const cloth=napkins[name]=group(.143,.051,.026);
      cloth.rotation.y=-.13;
      inGroup(cloth,()=>{
        box(0,0,0,.196,.009,.288,tint);
        box(0,.005,.122,.191,.002,.008,cream);
        for(let j=-4;j<=4;j++)box(j*.021,0,.145,.008,.004,.016,tint);
      });
    }
    const porcelain=(x,y,z,r,h,c)=>use('post',x,y,z,r,h,r,c,0,0,0,c===brass?'gold':'silk');
    porcelain(.128,.068,-.018,.115,.024,white);
    ball(.128,.125,-.018,.086,.065,.086,white,0,0,0,'silk');
    porcelain(.128,.156,-.018,.084,.055,blush);
    porcelain(.128,.186,-.018,.086,.01,brass);
    porcelain(.128,.192,-.018,.077,.005,0xa44828);
    ball(.096,.195,-.044,.022,.0016,.007,0xe9955d,0,-.36);
    for(let i=0;i<3;i++)hoop(.21+i*.001,.136,-.018,.039+.003*i,brass);
    porcelain(-.118,.062,0,.147,.025,white);
    hoop(-.118,.077,0,.132,brass,true);
    pancakes=group();
    inGroup(pancakes,()=>{
      for(let i=0;i<3;i++){
        porcelain(-.118,.091+i*.029,.002,.103,.028,0xf0b563);
        porcelain(-.118,.102+i*.029,.002,.099,.012,0xbb693a);
      }
      for(let i=0;i<4;i++){
        const a=i*1.68;
        ball(-.118+.099*Math.cos(a),.147,.002+.099*Math.sin(a),.009,.024,.012,0xb75c21);
      }
      for(let i=0;i<7;i++)pearl(-.118+.048*Math.cos(i*2),.175+.004*i,.05*Math.sin(i*2),.024,i%2?berry:0x664676);
      ball(-.108,.204,0,.019,.009,.037,leaf,0,0,.45);
    });
  });
  inGroup(models.flower,()=>{
    for(let i=0;i<7;i++){
      const a=i*2.4,d=i?.134:0,x=d*Math.sin(a),z=d*Math.cos(a),y=i?.52+.029*(i%3):.647;
      beam(x*.14,.08,z*.14,0,.37,0,.007,leaf);
      beam(0,.37,0,x,y,z,.008,leaf);
      ball(x*.89,.454,z*.89,.038,.093,.026,i%2?leaf:moss,.87,a,0);
      for(let j=0;j<8;j++){
        const b=j*2.4,r=.048-j*.0038;
        ball(x+r*Math.sin(b),y+j*.004,z+r*Math.cos(b),.04,.045,.022,
          [0xdf537e,blush,0xc18cd8,cream,0xfa819c,white,pink][i],.66-j*.084,b,0,'silk');
      }
      pearl(x,y+.048,z,.019,gold);
    }
    post(0,.22,0,.034,.056,berry);bow(0,.22,.03,.104,pink);
  });
  const island=kitchen(kit,floors[1],models.tray,pancakes);
  const offset=new THREE.Vector3();
  function update(items,p,avatar,camera,step,draft,dish,batch,linen,riding){
    for(const id in napkins)napkins[id].visible=id===linen;
    const held=heldItem(items);
    avatar.carryGrip=grips[held];
    for(const [room,mark] of Object.entries(marks)){
      const [f,x,z]=tables[room];
      const active=!!held&&p.floor===f&&Math.hypot(x-p.x,z-p.z)<7.5;
      for(const id of pieces)mark[id].visible=active&&id===held;
    }
    for(const id of pieces){
      const model=models[id],item=draft?.id===id?draft:items[id];
      model.visible=true;
      model.scale.setScalar(1);
      if(!item.held){
        const [f,x,z]=tables[item.room];
        model.visible=floors[f+1].visible;
        model.position.set(x+item.x,f*rise+item.y,z+item.z);
        model.rotation.set(0,item.turn*pi/4,0);
      }else if(step){
        model.visible=false;
      }else if(avatar.firstPerson){
        // Keep the lower edge of the view usable on a narrow phone.
        const half=Math.tan(camera.fov*pi/360)*.58;
        model.scale.setScalar(Math.min(.68,half*camera.aspect*2.18));
        offset.set(0,-half*(id==='tray'?.68:1.32),-.58).applyQuaternion(camera.quaternion);
        model.position.copy(camera.position).add(offset);
        model.rotation.set(-camera.rotation.x,pi+p.yaw,0,'YXZ');
      }else{
        const a=avatar.facing,g=grips[id];
        model.position.set(p.x+g.z*Math.sin(a),p.y+(id==='tray'?1.02:.854),p.z+g.z*Math.cos(a));
        model.rotation.set(0,a,0);
      }
      if(item.held&&!step){
        const tray=id==='tray',unit=model.scale.x;
        const a=model.rotation.y,c=Math.abs(Math.cos(a)),s=Math.abs(Math.sin(a));
        const halfX=unit*(tray?.354*c+.207*s:.232),halfZ=unit*(tray?.354*s+.207*c:.232);
        const dx=model.position.x-p.x,dz=model.position.z-p.z;
        const low=model.position.y-.06,high=model.position.y+unit*(tray?.34:.73);
        let reach=carryReach(plan,p,dx,dz,halfX,halfZ,low,high,riding);
        let start=p;
        if(!reach&&tray&&!avatar.firstPerson){
          start=trayOrigin(plan,p,halfX,halfZ,low,high,riding);
          if(start!==p){
            avatar.x=start.x;avatar.z=start.z;
            reach=carryReach(plan,start,dx,dz,halfX,halfZ,low,high,riding);
          }
        }
        if(reach<1||start!==p){
          model.position.x=start.x+reach*dx;model.position.z=start.z+reach*dz;
          if(!avatar.firstPerson)avatar.carryGrip={...grips[id],z:grips[id].z*reach};
        }
      }
    }
    island.update(batch,dish);
  }
  return {update,models};
}
