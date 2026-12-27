import {ink} from './atelier.mjs';
import {rise} from './layout.mjs';
import {letters,orders,archiveSpot,archiveStep} from './letters.mjs';
import {frameCamera} from './pavilion.mjs';

const T=THREE,pi=Math.PI;
const {oak,dark,cream,white,brass,gold,velvet,blush,mint,roof}=ink;
const ease=x=>T.MathUtils.smoothstep(x,0,1);
const mix=(a,b,t)=>a+(b-a)*t;
function stampShape(){
  const shape=new T.Shape();
  for(let i=0;i<10;i++){
    const a=i*pi/5,r=i%2?.007:.014;
    shape[i?'lineTo':'moveTo'](r*Math.sin(a),r*Math.cos(a));
  }
  shape.closePath();
  return new T.ExtrudeGeometry(shape,{depth:.002,bevelEnabled:false});
}
// Back of the envelope. Open the pointed flap around its stitched top seam.
function flapShape(){
  const shape=new T.Shape();
  shape.moveTo(-.232,0);shape.lineTo(.232,0);shape.lineTo(.02,-.166);
  shape.quadraticCurveTo(0,-.18,-.02,-.166);shape.closePath();
  return new T.ExtrudeGeometry(shape,{depth:.002,bevelEnabled:false});
}
function stationery(g,s,ar){
  g.fillStyle='#fff8df';g.fillRect(0,0,720,420);
  g.lineWidth=5;g.strokeStyle='#bb8a4c';g.strokeRect(12,12,696,396);
  g.lineWidth=2;g.strokeRect(20,20,680,380);
  g.fillStyle='#'+s.tint.toString(16);g.fillRect(300,31,120,7);
  g.direction=ar?'rtl':'ltr';g.fillStyle='#873a52';g.textAlign='center';g.font='bold 32px Georgia';
  g.fillText(ar?'رسالة من مريم':'A letter from Maryam',360,84);
  g.font='bold 31px Georgia';g.fillStyle='#5b3342';
  const lines=[];let text='';
  for(const word of s.note[+ar].split(' ')){
    const next=text?text+' '+word:word;
    if(g.measureText(next).width>600){lines.push(text);text=word}
    else text=next;
  }
  lines.push(text);
  lines.forEach((line,i)=>g.fillText(line,360,218+(i-(lines.length-1)/2)*47));
  for(let k=-1;k<=1;k++){
    const x=360+k*58,y=352-Math.abs(k)*5;
    for(let i=0;i<5;i++){
      const a=i*pi*.4;g.fillStyle='#'+s.tint.toString(16);
      g.beginPath();g.ellipse(x+Math.cos(a)*12,y+Math.sin(a)*12,11,7,a,0,pi*2);g.fill();
    }
    g.fillStyle='#b98e40';g.beginPath();g.arc(x,y,7,0,2*pi);g.fill();
  }
}

export function lostLetters(kit,floor){
  const {group,inGroup,box,beam,ball,pearl,hoop,mesh,bow,bloom,use}=kit;
  const [,x,z]=archiveSpot,y=-rise;
  function part(parent,...coords){
    let g;inGroup(parent,()=>{g=group(...coords)});return g;
  }
  const root=part(floor,x,y,z),rail=part(root),drawer=part(root,0,1.044,.341);
  inGroup(root,()=>{
    beam(-2.02,3.52,.541,2.02,3.52,.541,.036,brass);
    for(const sign of [-1,1]){
      beam(1.95*sign,3.52,.331,1.95*sign,3.52,.541,.041,brass);
      pearl(2.019*sign,3.52,.541,.079,gold);
      box(.968*sign,1.03,.028,.088,1.26,.634,oak);
      box(.973*sign,1.03,.354,.029,1.23,.013,brass);
      for(let i=0;i<4;i++)bloom(.968*sign,.55+i*.31,.374,.05,blush);
    }
    box(0,1.28,-.195,1.873,.524,.052,dark);
    box(0,.64,-.195,1.873,.514,.052,dark);
    for(const s of [-1,1]){
      box(s*.306,.654,.08,.024,.517,.53,brass);
      box(s*.784,1.289,.07,.056,.505,.564,oak);
    }
  });
  const wheels=[];
  inGroup(rail,()=>{
    for(const s of [-1,1]){
      const u=.337*s;
      beam(u,.114,1.243,u,3.59,.622,.045,dark);
      beam(u,.114,1.273,u,3.59,.652,.017,brass);
      hoop(u,3.52,.566,.095,brass);
      pearl(u,3.59,.621,.078,brass);
      const wheel=group(u,.112,1.247);wheels.push(wheel);
      inGroup(wheel,()=>{
        use('post',0,0,0,.112,.074,.112,roof,0,0,pi/2);
        for(const d of [-1,1]){
          beam(d*.041,-.093,0,d*.041,.093,0,.014,brass);
          pearl(d*.041,0,0,.032,gold);
        }
      });
    }
    for(let i=0;i<11;i++){
      const v=.274+i*.29,u=1.243-.621*(v-.114)/3.476;
      box(0,v,u,.672,.055,.137,oak);
      box(0,v,u+.069,.616,.026,.014,brass);
    }
  });
  inGroup(drawer,()=>{
    box(0,.021,-.228,1.471,.042,.462,dark);
    box(0,.056,-.231,1.399,.022,.403,0x65354c);
    for(const s of [-1,1]){
      box(s*.717,.14,-.225,.036,.268,.449,oak);
      for(let j=0;j<3;j++){
        const u=(.328+.126*j)*s;
        box(u,.089,-.232,.102,.049,.258,letters[j].tint);
        box(u,.117,-.232,.106,.013,.035,gold);
      }
    }
    box(0,.151,-.451,1.465,.287,.032,oak);
    box(0,.218,.007,1.471,.423,.054,0x5b837b);
    box(0,.218,.038,1.382,.336,.022,mint);
    for(const sign of [-1,1]){
      box(0,.218+.145*sign,.052,1.35,.012,.016,brass);
      box(.671*sign,.218,.052,.019,.286,.016,brass);
      beam(.17*sign,.223,.059,.17*sign,.223,.138,.024,brass);
    }
    beam(-.17,.223,.138,.17,.223,.138,.025,brass);bow(0,.229,.154,.313,gold);
  });
  const folders=letters.map((s,i)=>{
    const tray=part(root,(i-1)*.61,.416,0);
    inGroup(tray,()=>{
      box(0,.022,.098,.58,.044,.488,brass);
      box(0,.045,.098,.536,.016,.442,s.tint);
      for(const a of [-1,1])box(a*.276,.069,.098,.027,.119,.465,brass);
      box(0,.056,.347,.578,.074,.024,brass);
      box(0,.056,.362,.425,.041,.014,s.tint);
    });
    const filed=part(tray,0,.069,.136);
    inGroup(filed,()=>{
      box(0,0,0,.473,.023,.31,cream);
      for(const a of [-1,1])beam(a*.228,.015,-.145,0,.015,.028,.009,s.tint);
      box(0,.004,.149,.19,.031,.024,s.tint);pearl(0,.019,.025,.025,velvet);
    });
    return {tray,filed};
  });
  const letter=part(root),flap=part(letter,0,.155,.018);
  const wax=part(flap,0,-.152,.024);
  const paper=Art.texture(720,420,()=>{});
  const face=new T.Mesh(new T.PlaneGeometry(.451,.269),new T.MeshBasicMaterial({map:paper}));
  face.position.set(0,0,.015);
  letter.add(face);
  inGroup(letter,()=>{
    box(0,0,0,.473,.31,.021,cream);
    for(const s of [-1,1])beam(.233*s,-.154,.013,0,.026,.013,.003,brass);
  });
  const fold=new T.MeshPhongMaterial({color:blush,side:T.DoubleSide});
  inGroup(flap,()=>{
    mesh(flapShape(),fold,0,0,0);
    for(const s of [-1,1])beam(.232*s,0,.002,0,-.176,.002,.004,brass);
  });
  inGroup(wax,()=>{
    ball(0,0,-.008,.064,.061,.018,0x902149);
    hoop(0,0,.001,.054,0xff6d73);
    const star=stampShape(),m=new T.MeshBasicMaterial({color:0xffed91});
    for(const s of [-1,1])beam(s*.028,.014,.013,0,-.018,.013,.0018,white);
    for(const [x,y] of [[-.028,.014],[0,-.018],[.028,.014]])mesh(star,m,x,y,.014);
  });
  let key='',idle=null;
  function update(dt,v,state,reduced){
    const data=state.archive;
    if(!v&&idle===data)return false;
    idle=v?null:data;
    let changed=false;
    if(v){
      // Traversing two adjacent stops can happen within one reduced-motion tick.
      for(let i=0;i<(reduced?3:1);i++){
        if(!archiveStep(v,data,dt,reduced))break;
        changed=true;
      }
    }
    const slide=v?.stage==='filed'&&!v.slide?-1:v?.slide||(data.filed===3&&!v?-1:0);
    rail.position.x=1.41*Math.sign(slide)*ease(Math.abs(slide));
    for(const wheel of wheels)wheel.rotation.x=rail.position.x/.112;
    drawer.position.z=.341+.568*ease(v?.draw||0);
    const order=orders[v?.by||'season'];
    for(const [i,f] of folders.entries()){
      f.tray.position.x=(order.indexOf(i)-1)*.61;
      f.filed.visible=i<data.filed&&(!v||v.stage==='filed'||i!==v.at);
    }
    letter.visible=!!v&&v.stage!=='filed';
    if(!letter.visible)return changed;
    const s=letters[v.at];
    if(key!==s.id+state.lang){
      key=s.id+state.lang;fold.color.set(s.tint);
      stationery(paper.image.getContext('2d'),s,state.lang==='ar');paper.needsUpdate=true;
    }
    const f=ease(v.flap)*ease((v.lift-.76)/.24);
    flap.rotation.x=-pi*f;wax.visible=f<.44&&(!data.opened||v.stage==='breaking')&&v.stage!=='folding'&&v.stage!=='filing';
    face.visible=f>.44;
    const u=ease(v.lift/.42),drop=ease(v.file/.61),slot=ease((v.file-.61)/.39);
    const h=1.14+u*.406;
    const depth=mix(drawer.position.z-.227,1.286,ease((v.lift-.42)/.33));
    letter.position.set(folders[v.at].tray.position.x*drop,mix(h,.505,drop),mix(depth,.136,slot));
    letter.rotation.x=mix(-pi/2,-.275,ease((v.lift-.75)/.25)*(1-drop));
    return changed;
  }
  function focus(camera,card,v){
    function aim(h,d,at,atZ,width,height){
      frameCamera(camera,card,[x,y+h,z+d],[x,y+at,z+atZ],width,height);
    }
    if(['ladder','rolling','ready'].includes(v.stage))aim(2.18,5.87,1.948,.51,4.91,4.46);
    else if(['opening','drawer'].includes(v.stage))aim(2.79,2.41,1.19,.612,1.99,1.36);
    else if(['seal','breaking','read','folding'].includes(v.stage))aim(1.858,2.37,1.592,1.267,.628,.573);
    else if(v.stage==='filed')aim(1.164,2.81,.576,.253,2.3,1.13);
    else aim(2.03,3.41,1.136,.832,2.37,1.94);
  }
  return {update,focus,rail,drawer,letter,flap,folders};
}
