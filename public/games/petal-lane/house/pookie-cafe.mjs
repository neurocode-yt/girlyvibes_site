import {terraceGuest} from './terrace-guest.mjs';
import {ink} from './atelier.mjs';
import {tables,orders} from './outings-plan.mjs';
import {frameCamera} from './pavilion.mjs';
import {plaque,ease,moveTo} from './room-tools.mjs';
const T=THREE,pi=Math.PI;
const {brass,cream,white,blush,pink,berry,gold,lilac,mint}=ink;
const tones=[0xf59ca2,0xb599e2,0x83c997],syrup=[0xe9547b,0x8359bf,0x519860];
const bands=[pink,0xffcb70,mint],boba=[0x482738,0xffb638],jade=0x427c78;
const centre=-15.55,z=25.5,y=-.96;
// Leave a sight line between the numbered sign and the striped straw.
const saucerX=-.308,tableScale=.81;
function emblem(k,i,x,h,d,r){
  if(i===0)k.heart(x,h,d,r,berry);
  if(i===1)for(let j=0;j<4;j++)k.ball(x,h,d,.058*r,.583*r,.062*r,jade,0,0,j*pi/4);
  if(i===2)k.bloom(x,h,d,r*.478,cream);
}

// A single physical cup travels from the dispenser to the player's hands and
// then to the correct table. The bubbles stay attached when the cup moves.
function makeCup(k){
  const {mesh,group,ball,inGroup,hoop,beam,post}=k;
  const root=group(),marks=[],pearls=[];
  let tea,lid,seal;
  const shell=new T.MeshPhongMaterial({color:0xfff2ec,shininess:97,opacity:.235,transparent:true,depthWrite:false});
  inGroup(root,()=>{
    mesh(new T.CylinderGeometry(.255,.186,.637,36,1,true),shell,0,.326,0);
    hoop(0,.64,0,.252,white,true);hoop(0,.023,0,.19,cream,true);
    tea=mesh(new T.CylinderGeometry(.239,.181,1,28),new T.MeshLambertMaterial(),0,.06,0);
    for(let i=0;i<3;i++){
      const mark=group();marks.push(mark);
      inGroup(mark,()=>{
        post(0,.375,0,.237,.184,bands[i]);ball(0,.37,.229,.114,.118,.023,cream);
        emblem(k,i,0,.371,.245,.151);
        for(const s of [-1,1])hoop(0,.375+.096*s,0,.237,brass,true);
      });
    }
    for(let n=0;n<2;n++){
      const g=group();pearls.push(g);
      inGroup(g,()=>{
        for(let i=0;i<24;i++){
          const a=(i%12)*pi/6+.19*(i%2);
          ball(.179*Math.sin(a),.07+Math.floor(i/12)*.096,.179*Math.cos(a),.043,.043,.043,boba[n],0,0,0,'silk');
        }
      });
    }
    lid=group(0,.657,0);
    inGroup(lid,()=>{
      post(0,0,0,.269,.044,cream);hoop(0,.018,0,.262,brass,true);
      beam(.044,.009,0,.186,.432,0,.032,berry);
      for(let i=0;i<5;i++)beam(.052+i*.026,.033+i*.077,0,.061+i*.026,.06+i*.077,0,.033,cream);
      k.bow(.136,.288,.019,.136,blush);
    });
  });
  function fill(s,level,drop,press){
    marks.forEach((o,i)=>o.visible=i===s.cup);
    tea.visible=level>.015;
    tea.material.color.set(tones[s.tea??0]);
    tea.scale.y=.571*level;
    tea.position.y=.032+tea.scale.y/2;
    pearls.forEach((g,i)=>{
      g.visible=i===s.pearls;
      g.position.y=(1-ease(drop))*.819;
      g.rotation.y=(1-drop)*3.2;
    });
    lid.visible=s.sealed&&press>.39;
    lid.position.y=.656+(1-ease(press))*.143;
  }
  return {root,fill,tea,lid,pearls};
}

function orderCard(s){
  const o=orders[s];
  return Art.texture(384,434,(c,w,h)=>{
    c.fillStyle='#fff2d6';c.fillRect(0,0,w,h);
    c.strokeStyle='#c98256';c.lineWidth=6;c.strokeRect(11,11,w-22,h-22);
    const dot=(x,y,r,color)=>{c.beginPath();c.arc(x,y,r,0,pi*2);c.fillStyle=color;c.fill()};
    c.strokeStyle='#ab3751';c.lineWidth=15;c.beginPath();c.moveTo(210,120);c.lineTo(236,42);c.stroke();
    c.fillStyle=['#f690a2','#b49ae5','#8fcc9e'][o.tea];c.beginPath();
    c.moveTo(113,101);c.lineTo(271,101);c.lineTo(250,292);c.lineTo(134,292);c.fill();
    c.fillStyle=['#efb1ac','#ffc45c','#7cceb3'][o.cup];c.fillRect(117,151,150,78);
    dot(192,190,38,'#fff7e9');c.fillStyle='#9b315e';c.textAlign='center';c.font='bold 52px serif';
    c.fillText(['♥','✦','✿'][o.cup],192,209);
    for(let i=0;i<10;i++)dot(151+20*(i%5),247+23*(i%2),9,o.pearls?'#eb9c27':'#472539');
    c.fillStyle='#833153';c.fillRect(101,88,182,17);
    c.font='bold 35px Georgia';c.fillText('Table '+o.table,192,349);
    c.font='bold 32px sans-serif';c.direction='rtl';c.fillText(['طاولة ١','طاولة ٢','طاولة ٣'][o.table-1],192,395);
  });
}

export function pookieCafe(k,hits){
  const {box,ball,beam,post,group,mesh,hoop,pearl,shade,local,inGroup,bow,bloom,bouquet,glow}=k;
  const root=group(centre,y,z),cup=makeCup(k),deck=group(),axis=new T.Vector3();
  const guests=[],cards=orders.map((_,i)=>orderCard(i)),lights=[],select=[];
  const glass=new T.MeshPhongMaterial({color:0xfde3e8,opacity:.22,transparent:true,depthWrite:false});
  let card,lever,stream,press,head,ring;
  inGroup(root,()=>{
    shade(0,.016,-1.12,9.06,5.22);
    box(0,1.865,-2.72,8.01,3.73,.18,jade);
    for(let i=-14;i<=14;i++)box(i*.268,1.82,-2.613,.21,3.63,.076,i%2?0x639589:0x71a497);
    for(const s of [-1,1]){
      for(const d of [-2.69,.42]){
        post(3.879*s,1.88,d,.116,3.76,cream);
        for(const v of [.15,.36,2.84,3.38])post(3.879*s,v,d,.17,.109,brass);
      }
      box(s*3.82,.61,-1.13,.21,1.22,3.04,pink);
      beam(3.87*s,3.35,.345,3.87*s,2.72,-.586,.064,brass);
      bouquet(3.53*s,1.173,-.53,.776);
      for(let j=0;j<3;j++){
        const x=s*(2.71+j*.38);
        post(x,3.119,-.11,.021,.74,brass);
        pearl(x,2.754-.064*(j%2),-.11,.12,0xffe9ac,'light');
        glow(x,2.76,-.08,.86);
      }
    }
    for(let i=-9;i<=9;i++){
      const x=i*.45,c=i%2?0xff9fae:cream;
      box(x,3.876,-1.08,.454,.103,3.688,c,.165);
      ball(x,3.454,.742,.227,.285,.084,c);
      pearl(x,3.179,.753,.034,brass);
    }
    box(0,3.743,.808,4.57,1.29,.145,brass);
    plaque(k,0,3.743,.89,4.47,'Pookie Boba Café','مقهى بوكي بوبا','#994464');
    bow(0,4.412,.96,.671,gold);
    for(let i=-11;i<=11;i++)box(i*.325,.527,-.071,.335,1.045,1.194,i%2?blush:pink);
    for(const h of [.145,.952])box(0,h,.498,7.61,.07,.139,brass);
    box(0,1.055,-.078,7.77,.174,1.316,cream);
    for(let i=-3;i<=3;i++)bloom(i*1.082,.552,.578,.177,i%2?white:berry);
    // Three flavour urns, brass taps and a selector with a sliding handle.
    box(-1.956,1.354,-.127,2.337,.365,.882,berry);
    for(let i=0;i<3;i++){
      const x=-2.733+i*.775;
      post(x,1.973,-.15,.301,.908,tones[i]);
      mesh(new T.CylinderGeometry(.336,.336,1.024,24),glass,x,2.029,-.15);
      for(const h of [1.54,2.546])post(x,h,-.15,.354,.092,brass);
      pearl(x,2.661,-.15,.09,syrup[i]);
      for(let j=0;j<4;j++)pearl(x+.221*Math.sin(j*2),1.768+.134*j,.056,.057,syrup[i]);
      beam(x,1.63,.074,x,1.63,.301,.053,brass);
      post(x,1.594,.3,.066,.17,brass);
      const selected=glow(x,2.43,.25,.944);select.push(selected);
      hits.cafe.add(root,'tea'+i,x,2,-.15,.35);
    }
    // Sleeve samples are tangible, separate from the order illustration.
    for(let i=0;i<3;i++){
      const x=-2.72+.73*i;
      post(x,1.315,.406,.18,.316,bands[i]);hoop(x,1.483,.406,.187,cream,true);
      emblem(k,i,x,1.312,.587,.153);
      hits.cafe.add(root,'cup'+i,x,1.304,.48,.263);
    }
    box(0,1.857,-.531,1.157,1.474,.217,jade);
    box(0,2.566,-.184,1.267,.25,.874,cream);
    post(0,2.39,.123,.122,.206,brass);
    post(0,1.187,.12,.398,.087,jade);hoop(0,1.235,.12,.292,brass,true);
    lever=group(.618,2.462,.065);
    inGroup(lever,()=>{
      beam(0,0,0,.272,.415,0,.044,brass);pearl(.272,.415,0,.137,berry);
    });
    hits.cafe.add(lever,'pour',.242,.357,0,.276);
    stream=mesh(new T.CylinderGeometry(.042,.039,1,14),new T.MeshPhongMaterial(),0,1.79,.123);
    ring=glow(0,1.828,-.162,1.88);
    for(let i=0;i<2;i++){
      const x=1.05+i*.749;
      post(x,1.387,.145,.297,.435,blush);
      hoop(x,1.612,.145,.298,brass,true);
      for(let n=0;n<29;n++){
        const a=2.4*n,r=.25*Math.sqrt(n/29);
        pearl(x+r*Math.sin(a),1.669-r*.277,.145+r*Math.cos(a),.057,boba[i]);
      }
      hits.cafe.add(root,'pearls'+i,x,1.658,.152,.36);
    }
    // A hinged sealer swings down over the filled cup from the rear.
    press=group(0,2.056,-.35);
    inGroup(press,()=>{
      box(0,.054,.233,.162,.108,.493,brass);
      post(0,0,.473,.297,.155,pink);post(0,-.081,.473,.277,.044,brass);
    });
    head=group(1.46,1.256,-.55);
    inGroup(head,()=>{
      post(0,.448,0,.066,.893,brass);beam(0,.9,0,0,.9,.642,.073,brass);
      ball(0,.9,.625,.311,.11,.239,berry);bow(0,.917,.839,.22,cream);
    });
    hits.cafe.add(head,'seal',0,.9,.617,.345);
    hits.cafe.add(root,'carry',0,1.54,.13,.391);
    box(2.747,1.968,-.211,1.385,1.516,.13,brass);
    card=mesh(new T.PlaneGeometry(1.274,1.416),new T.MeshBasicMaterial({map:cards[0]}),2.747,1.968,-.132);
    bow(2.747,2.71,-.067,.377,berry);
  });
  inGroup(deck,()=>{
    for(const [i,[x,d]] of tables.entries()){
      const g=group(x,y,d);
      inGroup(g,()=>{
        shade(0,0,.27,2.85,3.02);
        post(0,.085,0,.454,.106,brass);post(0,.51,0,.082,.892,cream);
        post(0,.946,0,.745,.143,brass);post(0,1.026,0,.748,.061,cream);
        post(saucerX,1.07,-.147,.316,.027,bands[i]);hoop(saucerX,1.096,-.147,.301,brass,true);
        post(.498,1.234,-.092,.027,.385,brass);
        local(.498,1.531,-.092,pi-.15,()=>{
          box(0,0,0,.573,.533,.085,brass);
          const map=Art.texture(192,192,c=>{
            c.fillStyle='#994464';c.fillRect(0,0,192,192);
            c.fillStyle='#fff1d9';c.textAlign='center';c.font='bold 158px Georgia';c.fillText(String(i+1),96,149);
          });
          for(const s of [-1,1])mesh(new T.PlaneGeometry(.49,.464),new T.MeshBasicMaterial({map}),0,0,.051*s,0,s>0?0:pi);
          bow(0,.32,0,.255,gold);
        });
        for(const s of [-1,1])for(const n of [-1,1])post(.319*s,.3,1.13+.242*n,.045,.555,brass);
        ball(0,.589,1.13,.51,.129,.389,[pink,lilac,mint][i],0,0,0,'silk');
        ball(0,.967,1.41,.501,.54,.123,[pink,lilac,mint][i],0,0,0,'silk');
        local(0,1.127,1.257,pi,()=>bow(0,0,0,.364,cream));
        const mark=glow(saucerX,1.12,-.147,1.53);mark.rotation.x=-pi/2;lights.push(mark);
        const hit=hits['table'+(i+1)];
        hit.add(g,'serve',saucerX,1.139,-.15,.5);
        guests.push(terraceGuest(k,i+1,hit));
      });
    }
  });
  let dip=0,drop=1,lock=1,placed=1,prev;
  function update(s,p,v,id,dt,still){
    const show=p.z>10||p.y>=9.59||!!v;
    root.visible=deck.visible=show;
    if(show)guests.forEach((guest,i)=>guest.pose(id==='table'+(i+1)?v:null,
      s.served&&orders[s.order].table===i+1,dt,still));
    if(v?.pouring){
      v.fill=Math.min(1,(v.fill||0)+(still?1:dt/.93));
      v.progress?.(v.fill);
      if(v.fill>=1){v.pouring=false;v.complete?.()}
    }
    const snap=still||!v||prev!==s;
    placed=s.served?moveTo(placed,1,snap?1:dt*2.25):0;
    prev=s;
    dip=moveTo(dip,v?.pouring?1:0,snap?1:dt*6);
    drop=moveTo(drop,s.pearls===null?0:1,snap?1:dt*1.48);
    lock=moveTo(lock,s.sealed?1:0,snap?1:dt*1.41);
    lever.rotation.z=-1.31*ease(dip);
    head.rotation.x=.19*Math.sin(lock*pi);
    press.rotation.x=(1-Math.sin(pi*lock))*-1.327;
    press.visible=lock>0&&lock<1;
    const level=s.full?1:v?.fill||0;
    stream.visible=!!v?.pouring;stream.material.color.set(tones[s.tea??0]);
    stream.scale.y=1.033-.56*level;stream.position.y=2.293-stream.scale.y/2;
    ring.visible=s.cup!==null&&!s.carry&&!s.served;
    select.forEach((o,i)=>o.visible=s.tea===i);
    lights.forEach((g,i)=>g.visible=s.carry&&orders[s.order].table===i+1);
    card.material.map=cards[s.order];
    cup.fill(s,level,drop,lock);
    cup.root.visible=s.cup!==null&&show&&!s.carry;
    if(s.served){
      const [x,z]=tables[orders[s.order].table-1];
      const t=ease(placed);
      cup.root.position.set(x+saucerX-(.556+saucerX)*(1-t),y+1.09+.126*(1-t)+.112*Math.sin(t*pi),z-.147-.51*(1-t));
      cup.root.rotation.set(0,pi,0);
    }else{
      cup.root.position.set(centre,y+1.232,z+.122);cup.root.rotation.set(0,0,0);
    }
    cup.root.scale.setScalar(s.served?tableScale:1);
  }
  function carry(data,p,avatar,camera,step){
    if(!data.cafe.carry)return;
    const model=cup.root;
    model.visible=!step||step.startsWith('table');
    if(!model.visible)return;
    if(step){
      const [x,z]=tables[Number(step.at(-1))-1];
      model.scale.setScalar(tableScale);
      model.position.set(x-.556,y+1.216,z-.657);model.rotation.y=pi;return;
    }
    // A table activity can later put the tray in hand. Keep the sealed cup
    // stowed until that grip is free instead of replacing a carried keepsake.
    if(avatar.carryGrip){model.visible=false;return}
    avatar.carryGrip={x:.144,y:1.057,z:.394};
    if(avatar.firstPerson){
      const half=Math.tan(camera.fov*pi/360)*.58;
      model.scale.setScalar(Math.min(.267,half*camera.aspect*.826));
      axis.set(half*camera.aspect*.36,-half*.905,-.58).applyQuaternion(camera.quaternion);
      model.position.copy(camera.position).add(axis);model.rotation.set(-camera.rotation.x,pi+p.yaw,0,'YXZ');
    }else{
      const a=avatar.facing;
      model.scale.setScalar(.632);model.rotation.set(0,a,0);
      model.position.set(p.x+.394*Math.sin(a),p.y+.829,p.z+.394*Math.cos(a));
    }
  }
  function focus(camera,panel,id){
    if(id==='cafe')frameCamera(camera,panel,[centre,2.07,z+4.48],[centre,.886,z],7.64,4.59);
    else{
      const [x,z]=tables[Number(id.at(-1))-1];
      frameCamera(camera,panel,[x+.656,y+2.57,z-2.6],[x-.02,y+1.318,z+.328],2.56,2.34);
    }
    return true;
  }
  return {focus,carry,update,cup,guests,lever,stream,press,lights};
}
