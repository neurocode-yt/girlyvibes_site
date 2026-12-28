import {partyTables,tableView} from './party-tables.mjs';
import {tableX,vaseX} from './party-plan.mjs';
import {ink} from './atelier.mjs';
import {frameCamera} from './pavilion.mjs';
import {plaque,ease,moveTo} from './room-tools.mjs';
import {ballWalls,chairAngle,tileX,steps} from './festive-plan.mjs';
const T=THREE,pi=Math.PI,tau=2*pi;
const {cream,brass,white,blush,pink,berry,gold,velvet,oak,leaf,mint,lilac}=ink;
const plum=0x582948,rose=0xc9607f,cove=0x266869;
export function chair(k){
  const {box,ball,post,pearl,hoop,bow,beam}=k;
  for(const s of [-1,1]){
    for(const z of [-.32,.32]){
      beam(s*.408,.046,z*1.2,s*.344,.544,z,.049,brass);
      pearl(s*.408,.061,z*1.2,.066,gold);
    }
    post(s*.435,.713,.05,.034,.35,brass);
    box(s*.435,.899,0,.104,.092,.74,gold);
    pearl(s*.435,.899,.362,.074,brass);
    for(let j=-1;j<=1;j++)pearl(.19*j,.55+s*.015,.42,.024,gold);
  }
  box(0,.497,0,.92,.108,.81,brass);
  ball(0,.58,0,.519,.11,.485,velvet,0,0,0,'silk');
  ball(0,1.078,-.34,.538,.742,.099,brass);
  ball(0,1.078,-.29,.495,.696,.11,rose,0,0,0,'silk');
  for(let i=0;i<11;i++){
    const a=i*pi/10;pearl(.477*Math.cos(a),1.079+.668*Math.sin(a),-.218,.034,gold);
  }
  for(let x=-1;x<=1;x++)for(let y=-1;y<=1;y++)pearl(x*.212,1.16+y*.209,-.189,.028,blush);
  bow(0,1.788,-.229,.39,gold);
}
function medallion(g){
  const ring=(r,c,w)=>{g.beginPath();g.arc(0,0,r,0,tau);g.strokeStyle=c;g.lineWidth=w;g.stroke()};
  g.translate(512,512);
  const wash=g.createRadialGradient(0,0,32,0,0,512);
  wash.addColorStop(0,'#ffe4bb');wash.addColorStop(.76,'#ce7f6f');wash.addColorStop(1,'#823451');
  g.fillStyle=wash;g.fillRect(-512,-512,1024,1024);
  for(let i=0;i<32;i++){
    g.rotate(pi/16);g.fillStyle=i%2?'#fdf1c423':'#96354527';
    g.beginPath();g.moveTo(0,0);g.lineTo(-54,535);g.lineTo(54,535);g.fill();
    g.beginPath();g.moveTo(0,400);g.quadraticCurveTo(62,452,0,486);g.quadraticCurveTo(-62,452,0,400);
    g.strokeStyle='#ffdb96';g.lineWidth=4;g.stroke();
    g.fillStyle='#ffefc5';g.beginPath();g.arc(0,445,i%2?6:12,0,tau);g.fill();
  }
  for(let i=0;i<12;i++){
    g.rotate(pi/6);g.beginPath();g.moveTo(0,30);g.bezierCurveTo(54,148,146,279,0,392);
    g.bezierCurveTo(-146,279,-54,148,0,30);g.fillStyle=i%2?'#ed9e93':'#f4b79e';g.fill();
    g.strokeStyle='#ffde9b';g.lineWidth=6;g.stroke();
    g.beginPath();g.ellipse(0,271,26,91,0,0,tau);g.stroke();
  }
  for(const r of [506,490,397,388,138,101])ring(r,'#ffe1a4',r===506?12:4);
}
function foot(i){
  return Art.texture(256,256,(g,w)=>{
    g.translate(w/2,w/2);g.textAlign='center';
    g.fillStyle='#783456';g.font='bold 77px Georgia';g.fillText(['I','II','III'][i],0,82);
    for(const s of [-1,1]){
      g.save();g.translate(27*s,-44+s*9);g.rotate(.3*s);
      g.beginPath();g.ellipse(0,0,16,31,0,0,tau);g.fill();
      g.beginPath();g.arc(0,42,11,0,tau);g.fill();g.restore();
    }
  });
}
export function trim(k,rows,color,base=0){
  for(const [x,z,w,d] of rows){
    k.box(x,base+2.34,z,w,4.68,d,color);
    for(const [h,t,c] of [[.15,.28,cream],[.36,.058,brass],[1.04,.111,cream],[1.15,.038,brass],[4.25,.066,gold],[4.43,.21,cream],[4.59,.076,brass]])
      k.box(x,base+h,z,w+.074,t,d+.074,c);
  }
}
export function ballroom(k,parent,gate,hits){
  const {group,inGroup,box,ball,bow,column,light,arch,glow,mesh,pearl,post,hoop,beam,shade,bloom}=k;
  let room,seat,party,prize,cord,tables,echo;
  const doors=[],curtains=[],flowers=[],tiles=[],orbs=[];
  inGroup(parent,()=>room=group());
  room.name='Rose Ballroom';
  inGroup(room,()=>{
    trim(k,ballWalls,0xf0b8b7);
    box(6.7,.023,-11.42,6.65,.032,10.25,0x965744);
    for(let j=-5;j<=5;j++){
      const x=6.7+j*.592;
      box(x,.043,-11.42,.577,.012,10.22,j%2?0xe1ab82:0xeaba90);
    }
    for(const x of [3.6,3.72,9.68,9.8])box(x,.052,-11.42,.039,.013,10.17,brass);
    mesh(new T.CircleGeometry(2.91,96),new T.MeshLambertMaterial({map:Art.texture(1024,1024,medallion)}),6.7,.059,-11.41,-pi/2);
    for(const s of [-1,1]){
      const x=6.7+s*1.56;
      column(x,0,-5.878,4.38,.142);
      light(x+s*.93,1.88,-5.825,.89);glow(x+s*.93,2.29,-5.692,1.26);
      const panel=group();doors.push({panel,s});
      inGroup(panel,()=>{
        box(0,1.86,0,1.451,3.71,.14,plum);
        for(const f of [-1,1]){
          box(0,1.85,f*.076,1.366,3.55,.031,brass);
          box(0,1.85,f*.101,1.291,3.47,.022,berry);
          box(0,2.13,f*.126,1.08,2.398,.025,plum);
          for(let j=-2;j<=2;j++){
            const h=2.118+j*.438;
            for(const a of [-1,1])box(0,h,f*.15,.027,.9,.024,gold,0,0,a*.68);
            pearl(0,h,f*.167,.052,blush);
          }
          hoop(0,.555,f*.139,.256,brass);
          bow(0,.582,f*.166,.336,pink);
          post(-s*.566,1.352,f*.216,.036,.641,gold);
          for(const h of [1.04,1.67])pearl(-s*.566,h,f*.21,.072,brass);
        }
      });
      hits.ballroom.add(panel,'door',0,1.82,.18,1.01);
      // A pair of velvet curtains draw back from a real opening over the garden.
      const drape=group(6.5,0,-16.06);curtains.push({drape,s});
      inGroup(drape,()=>{
        for(let j=0;j<10;j++){
          const x=s*(.103+j*.211);
          box(x,2.269,0,.232,4.111,.138,velvet);
          ball(x,2.27,.063,.164,2.078,.118,j%2?rose:berry,0,0,0,'silk');
          pearl(x,.23,.079,.073,gold);
        }
        box(s*1.047,.389,.175,2.081,.052,.027,brass);
      });
      for(const z of [-7,-11.56,-14.51]){
        const a=6.7+s*3;
        column(a,0,z,4.43,.14);light(a-s*.19,2.499,z,.72);glow(a-s*.24,2.86,z+.15,1.18);
      }
    }
    box(6.7,4.19,-6.3,3.11,1.017,.26,plum);
    box(6.7,3.707,-6.3,3.16,.111,.5,brass);
    plaque(k,6.7,4.113,-6.124,2.41,'Rose Ballroom','قاعة الورد','#702342');
    for(let j=-5;j<=5;j++){
      const x=6.5+j*.45;
      ball(x,4.265,-15.85,.489,.316,.227,velvet);
      bloom(x,4.099,-15.635,.128,j%2?gold:blush);
    }
    cord=group(8.79,0,-15.69);
    inGroup(cord,()=>{post(0,3.184,0,.022,2.38,brass);ball(0,1.975,0,.108,.187,.108,gold);bow(0,2.215,0,.33,pink)});
    hits.waltz.add(cord,'curtain',0,2.105,0,.32);
    // A double crown of crystal drops above the floor.
    post(6.7,4.36,-11.38,.046,.78,brass);
    for(const r of [.53,1.04]){
      const h=3.31+r*.56;
      hoop(6.7,h,-11.38,r,brass,true);
      for(let j=0;j<16;j++){
        const a=tau*j/16,x=6.7+r*Math.sin(a),z=-11.38+r*Math.cos(a);
        if(!(j%2))beam(6.7,4.363,-11.38,x,h,z,.014,brass);
        post(x,h-.083,z,.013,.166,gold);
        k.use('drop',x,h-.2,z,.06,j%2?.124:.192,.067,j%2?0xffefbb:0xffddf0,0,0,0,'light');
        if(!(j%2))pearl(x,h+.083,z,.074,0xffdfad,'light');
      }
    }
    tables=partyTables(k,hits.waltz,chair);
    for(const i of [0,1]){
      const z=-13.61,x=tableX(i),vx=vaseX(i);
      shade(x,.058,z,1.59,1.51);post(x,.482,z,.176,.84,brass);
      post(x,.124,z,.447,.105,plum);post(x,.942,z,.622,.08,gold);post(x,1.01,z,.606,.073,cream);
      ball(vx,1.23,z,.203,.233,.203,cove,0,0,0,'silk');
      hoop(vx,1.394,z,.167,brass,true);
      const bunch=[];
      for(const [n,c] of [0xfc507a,0xffde82,0xba91eb].entries()){
        const spray=group(vx,1.37,z);bunch.push(spray);
        inGroup(spray,()=>{
          for(let j=0;j<8;j++){
            const a=j*2.4+n,r=.29*Math.sqrt(j/7),y=.565-j*.043;
            beam(0,0,0,r*Math.sin(a),y,r*Math.cos(a),.011,leaf);
            ball(.66*r*Math.sin(a),.56*y,.64*r*Math.cos(a),.065,.163,.052,leaf,0,a,.61);
            bloom(r*Math.sin(a),y,r*Math.cos(a),.139,j%4?c:white);
          }
        });
      }
      flowers.push(bunch);hits.waltz.add(room,'vase'+i,vx,1.404,z,.367);
    }
    seat=group(6.7,.058,-14);
    inGroup(seat,()=>chair(k));
    hits.waltz.add(seat,'seated',0,1.03,0,.63);
    for(let i=0;i<3;i++){
      const x=tileX(i),z=-10.69;
      post(x,.087,z,.734,.054,brass);hoop(x,.133,z,.696,cream,true);
      const tile=mesh(new T.CircleGeometry(.668,48),new T.MeshBasicMaterial(),x,.122,z,-pi/2);
      mesh(new T.PlaneGeometry(1.08,1.08),new T.MeshBasicMaterial({map:foot(i),transparent:true,depthWrite:false}),x,.126,z,-pi/2);
      hits.waltz.add(room,'tile'+i,x,.125,z,.719);
      const orb=mesh(new T.OctahedronGeometry(.087),new T.MeshBasicMaterial({color:gold}),x,1,z);
      orbs.push(orb);tiles.push(tile);
    }
    // One expanding ring follows the last correct step for either dance.
    // Keep the colour change as a static cue when motion is reduced.
    echo=group(6.7,.153,-10.69);
    inGroup(echo,()=>{
      for(let j=0;j<12;j++){
        const a=j*pi/6,x=.81*Math.sin(a),z=.81*Math.cos(a);
        k.use('drop',x,.08,z,.041,.092,.041,j%2?0xffe9a0:0xfffcde,0,a,.2,'light');
      }
      hoop(0,0,0,.809,gold,true);
    });
    prize=group(6.7,2.866,-14.68);
    inGroup(prize,()=>{
      bow(0,0,0,1.126,gold);k.heart(0,0,.226,.204,berry);
      for(const s of [-1,1])for(let i=0;i<3;i++){
        k.use('drop',s*(.864+.172*i),.112-.144*(i%2),0,.048,.115,.048,0xfff0bc,0,0,0,'light');
      }
    });
    party=group();
    inGroup(party,()=>{
      for(let j=-7;j<=7;j++){
        const x=6.7+j*.395,h=3.34+j*j*.013;
        beam(x-.21,h+.02,-14.84,x+.21,h+.02,-14.84,.018,brass);
        k.use('drop',x,h-.166,-14.84,.186,.254,.046,[mint,pink,gold][(j+9)%3]);
      }
      for(const s of [-1,1])for(let j=0;j<3;j++){
        const x=6.7+s*(2.69-.2*j),y=2.27+.37*j;
        beam(6.7+s*2.68,1.36,-14.29,x,y,-14.29,.012,gold);
        ball(x,y,-14.29,.249,.311,.249,[pink,mint,gold][j],0,0,0,'silk');
      }
    });
  });
  let drape=0,phase=0;
  function update(s,v,dt,still){
    for(const {panel,s:sign} of doors)panel.position.set(6.7+sign*(.723+ease(gate.amount)*1.48),0,-6.3);
    drape=moveTo(drape,Number(s.curtain),still?1:dt*1.36);
    const u=ease(drape);
    for(const {drape:node,s:sign} of curtains){
      node.scale.x=1-u*.699;node.position.x=6.5+sign*1.68*u;
    }
    cord.position.y=-.333*u;
    seat.rotation.y=chairAngle(s);
    flowers.forEach((set,i)=>set.forEach((g,j)=>g.visible=s.flowers[i]===j));
    party.visible=s.party;prize.visible=s.ribbon;
    if(!still)phase+=dt;
    const active=v&&['dance','seated'].includes(v.view);
    if(active)v.swing=still?0:Math.max(0,(v.swing||0)-dt*1.7);
    tables.update(s,v,dt,still,phase);
    echo.visible=!!active&&v.swing>0;
    if(echo.visible){
      echo.position.x=tileX(v.beat);
      const r=.89+.33*(1-v.swing);
      echo.scale.set(r,Math.sin(pi*v.swing)*1.8,r);
      echo.rotation.y=(1-v.swing)*.42;
    }
    for(let i=0;i<3;i++){
      const next=active&&steps[v.count]===i;
      const done=active&&steps.indexOf(i)<v.count;
      tiles[i].material.color.set(next?0xffed86:done?0x7be4cf:[0xffb9d4,0xcabffe,0xffd0b1][i]);
      orbs[i].visible=next;
      orbs[i].position.y=.514+(still?0:.087*Math.sin(phase*3.8));
      orbs[i].rotation.y=still?0:phase*1.72;
    }
    if(!active)return;
    const goal=v.view==='dance'&&v.count?tileX(v.beat):6.7;
    v.x=moveTo(v.x??6.7,goal,still?4:dt*5.19);
  }
  function focus(camera,card,id,v){
    if(id==='ballroom'){
      frameCamera(camera,card,[6.7,2.27,-1.76],[6.7,2.2,-6.3],5.7,5.04);return true;
    }
    if(v.view==='teaParty'){tableView(camera,card,v.table);return true}
    const play=['dance','seated'].includes(v.view);
    if(play&&v.count===3){
      frameCamera(camera,card,[9.32,2.51,-8.698],[6.7,1.6,-13.179],6.09,4.36);return false;
    }
    const back=v.view==='flowers';
    frameCamera(camera,card,back?[6.7,2.58,-9.92]:play?[6.7,3.38,-7.34]:[6.7,2.65,-6.95],
      back?[6.7,1.718,-13.8]:play?[6.7,1.09,-11.71]:[6.7,1.817,-12.8],back?6.77:play?7.13:7.69,back?4.17:play?4.73:5.86);
    return !play;
  }
  function pose(avatar,v){
    if(v?.view!=='dance'&&v?.view!=='seated')return;
    const sit=v.view==='seated',wave=Math.sin(pi*v.swing)||0;
    // Dip onto the lit tile, then step back to leave its symbol exposed.
    const y=sit?.678:.077+.08*wave;
    return {...avatar,x:sit?6.7:v.x,z:sit?-13.934:-11.68+.934*wave,y,ground:y,
      facing:sit?seat.rotation.y:wave*(v.beat===0?-.52:.52),turn:wave*.7,
      speed:0,gait:sit?0:wave*.78,stride:pi*(1-v.swing),dash:0,firstPerson:false,seated:sit,
      carryGrip:sit?{x:.214-wave*.152,y:.564+wave*.317,z:.31}:null};
  }
  return {room,doors,seat,tiles,flowers,prize,party,tables,echo,focus,pose,update};
}
