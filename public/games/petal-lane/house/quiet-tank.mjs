import {ink} from './atelier.mjs';
import {hotSpots,moveTo,ease} from './room-tools.mjs';
import {frameCamera} from './pavilion.mjs';
import {fishes,advanceCalm,sandTime} from './gallery-plan.mjs';
const T=THREE,pi=Math.PI;
const {cream,brass,oak,pink,mint,blush,gold,white}=ink;

export function quietTank(k,root,rise){
  const {inGroup,group,mesh,box,beam,post,pearl,ball,hoop,bloom}=k;
  const hits=hotSpots(),fish=[],slats=[],crumbs=[],bubbles=[];
  let lamp,orb,sand,upper,lower,thread,leaf,secret,halo,blinds;
  const water=Art.texture(640,320,g=>{
    const shade=g.createLinearGradient(0,0,0,320);
    shade.addColorStop(0,'#61dace');shade.addColorStop(.45,'#208b9c');shade.addColorStop(1,'#184761');
    g.fillStyle=shade;g.fillRect(0,0,640,320);
    for(let i=0;i<12;i++){
      g.fillStyle=i%3?'#aceedf19':'#fff8dc2e';
      const u=i*67;g.beginPath();g.moveTo(u,0);g.lineTo(u+30,0);g.lineTo(u-94,320);g.lineTo(u-139,320);g.fill();
    }
    for(let j=0;j<23;j++){
      g.strokeStyle=j%2?'#4ea5a7':'#5cbab1';g.lineWidth=6;
      const x=8+j*30;g.beginPath();g.moveTo(x,320);g.quadraticCurveTo(x-38,280,x+11,294-(j*31)%89);g.stroke();
    }
  });
  const translucent=new T.MeshPhongMaterial({color:0xb2f8ff,transparent:true,opacity:.13,shininess:75,depthWrite:false});
  inGroup(root,()=>{
    blinds=group(0,3.88,-.98);
    inGroup(blinds,()=>{
      box(0,0,0,3.36,.092,.11,brass);
      for(let i=0;i<9;i++){
        const bar=group(0,-.15-i*.132,0);slats.push(bar);
        inGroup(bar,()=>box(0,0,0,3.27,.137,.049,i%2?0x94cfbc:0xc2e5d5));
      }
    });
    hits.add(blinds,'blinds',0,-.2,.1,.43);
    const tank=group(0,1.83,-.095);
    inGroup(tank,()=>{
      mesh(new T.PlaneGeometry(2.14,1.35),new T.MeshBasicMaterial({map:water}),0,0,-.37);
      mesh(new T.BoxGeometry(2.14,1.35,.79),translucent,0,0,.023);
      for(const s of [-1,1]){
        box(0,s*.7,0,2.29,.094,.91,brass);
        box(0,s*.742,0,2.26,.03,.88,0x285767);
        box(1.087*s,0,.36,.051,1.38,.092,gold);
        box(1.062*s,0,0,.034,1.34,.77,0x337888);
        for(let i=0;i<4;i++){
          const x=s*(.93-i*.066),y=-.418+(i%3)*.088;
          ball(x,y,-.161,.062,.32,.051,i%2?0x91cea7:0x38b0a5,0,0,(i-2)*.22);
        }
      }
      for(let i=0;i<25;i++)ball(-1+i*.084,-.629,.13*Math.sin(i),.093,.078,.14,i%3?0xefd0a6:0xffe9cb);
      for(let i=0;i<7;i++)ball((i-3)*.038,-.52,.24,.046,.107,.037,blush,0,0,(3-i)*.26);
      secret=group(0,-.467,.294);inGroup(secret,()=>pearl(0,0,0,.071,white,'light'));
      for(let i=0;i<3;i++){
        const body=group(),color=fishes[i][2];
        let tail,fin;
        inGroup(body,()=>{
          ball(0,0,0,.193,.107,.075,color);
          ball(0,.081,0,.105,.048,.027,gold);
          for(const side of [-1,1]){
            pearl(.103,.023,.061*side,.026,0x1f2444);
            pearl(.111,.03,.084*side,.008,white,'light');
          }
          tail=group(-.157,0,0);
          inGroup(tail,()=>{
            for(const side of [-1,1])ball(-.073,.035*side,0,.103,.051,.023,color,0,0,-.57*side);
          });
          fin=group(-.033,-.034,0);
          inGroup(fin,()=>{for(const s of [-1,1])ball(-.01,0,s*.072,.078,.043,.019,0xffe6bc,0,0,.45)});
        });
        fish.push({body,tail,fin});hits.add(body,'fish'+i,0,0,0,.143);
      }
      halo=group();inGroup(halo,()=>hoop(0,0,0,.242,0xffdf63));
      for(let i=0;i<14;i++){
        const b=group();bubbles.push(b);
        inGroup(b,()=>pearl(0,0,0,.011+.004*(i%4),0xb8f8ff,'light'));
      }
      for(let i=0;i<9;i++){
        const b=group();crumbs.push(b);
        inGroup(b,()=>pearl(0,0,0,.022,0xffbf40));
      }
    });
    lamp=group(1.49,1.05,.08);
    inGroup(lamp,()=>{
      post(0,0,0,.239,.076,brass);post(0,.44,0,.036,.9,brass);
      orb=mesh(new T.SphereGeometry(.222,20,12),new T.MeshBasicMaterial(),0,.914,0);
      hoop(0,.914,0,.242,gold);bloom(0,1.19,0,.11,blush);
    });
    hits.add(lamp,'lamp',0,.914,.1,.21);
    const jar=group(1.45,1.14,.485);
    inGroup(jar,()=>{post(0,0,0,.115,.227,0xe27052);post(0,.114,0,.123,.04,gold);bloom(0,0,.106,.09,white)});
    hits.add(jar,'food',0,.05,.11,.146);
    sand=group(-1.476,1.56,.166);
    inGroup(sand,()=>{
      for(const s of [-1,1]){
        post(0,s*.46,0,.252,.075,oak);post(0,s*.414,0,.23,.024,gold);
        beam(.217*s,-.42,0,.217*s,.42,0,.02,brass);
        const glass=mesh(new T.CylinderGeometry(.2,.017,.385,20),translucent,0,s*.203,0);
        if(s<0)glass.rotation.z=pi;
      }
      const material=new T.MeshBasicMaterial({color:0xffca71});
      upper=mesh(new T.CylinderGeometry(.177,.012,1,20),material,0,.2,0);
      lower=mesh(new T.CylinderGeometry(.03,.18,1,20),material,0,-.2,0);
      thread=mesh(new T.CylinderGeometry(.009,.009,.376,6),material,0,-.18,0);
    });
    hits.add(sand,'sand',0,0,.19,.27);
    leaf=group(0,2.84,.17);
    inGroup(leaf,()=>{
      ball(0,0,0,.24,.116,.031,0x78c670,0,0,.3);
      beam(-.27,-.087,.036,.17,.054,.036,.011,cream);
      pearl(.051,.064,.042,.027,white,'light');
    });
    hits.add(leaf,'leaf',0,0,.03,.19);
  });
  let t=0,openness=0;
  function update(a,v,dt,still){
    const refresh=advanceCalm(v,dt);
    if(!still)t+=dt;
    openness=moveTo(openness,+a.open,still?1:dt*1.36);
    const u=ease(openness);
    slats.forEach((b,i)=>{b.rotation.x=u*1.37;b.position.y=-.14-i*(.132-.112*u)});
    orb.material.color.set(fishes[a.lamp][2]);secret.visible=a.matched;
    const sandLeft=(v?.sand||0)/sandTime;
    sand.rotation.z=still?0:-pi*(1-ease((1-sandLeft)*24));
    upper.visible=sandLeft>0;
    const h=.378*Math.cbrt(sandLeft);
    upper.scale.set(h/.378,h,h/.378);upper.position.y=.01+h/2;
    lower.scale.y=.37*(1-sandLeft);lower.position.y=-.39+lower.scale.y/2;
    lower.visible=sandLeft<1;thread.visible=sandLeft>0&&!still;
    const fed=v?.food||0;
    crumbs.forEach((m,i)=>{
      const p=(4-fed)*.3-i*.035;
      m.visible=fed>0&&p>=0&&p<1;
      m.position.set((i%3-1)*.43+Math.sin(i)*.08,.62-p*.87,.17);
    });
    const feed=still?0:Math.min(1,fed,4-fed);
    fish.forEach(({body,tail,fin},i)=>{
      const angle=t*(.55+i*.067)+i*2.13;
      body.position.set((1-feed)*.65*Math.sin(angle)+feed*(i-1)*.48,
        (1-feed)*(.359-i*.31+.052*Math.sin(2*angle)) +feed*(.13*fed-.107),.03+i*.051);
      body.rotation.y=pi*(.5-.5*Math.tanh(5*Math.cos(angle)));
      tail.rotation.y=.48*Math.sin(t*5+i);fin.rotation.z=.4*Math.sin(t*4+i);
    });
    halo.position.copy(fish[a.fish].body.position);halo.position.z=.32;halo.scale.y=.74;
    bubbles.forEach((b,i)=>{b.position.set((i%2?1:-1)*(.75+.08*Math.sin(t+i)),(i*.31+t*.129)%1.19-.574,.23)});
    const wave=v?.leaf&&!still?Math.sin((v.phase||0)*pi/4):0;
    leaf.position.y=v?.leaf?2.25+wave*.68:2.84;
    leaf.position.z=v?.leaf ? .56 : .17;leaf.rotation.z=wave*.47;leaf.scale.setScalar(v?.leaf?1.33:1);
    return refresh;
  }
  function focus(camera,card){
    frameCamera(camera,card,[6.5,rise+2.53,-11.7],[6.5,rise+2.32,-15.62],4.02,3.43);
  }
  return {hits,focus,update,fish,slats,secret,leaf,orb,upper,crumbs};
}
