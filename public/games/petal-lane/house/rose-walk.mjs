import {atelier,ink} from './atelier.mjs';
import {gardenBarriers} from './approach.mjs';

export function roseWalk(scene,site) {
  const {x,gate,fork,halfGate}=site;
  const {white,cream,berry,brass,gold,leaf,moss,pink,blush,oak}=ink;
  const kit=atelier(scene);
  const {ball,post,bow,box,beam,heart,local,mesh,arch,light,bloom,shade,finish}=kit;
  gardenBarriers(site,Town.barrier);
  // White enamel lettering and Arabic on the same sign face, readable from
  // both directions even when the valley and journal languages differ.
  function plaque(en,ar,arrow=''){
    const tex=Art.texture(768,224,(g,w,h)=>{
      g.fillStyle='#812c55';g.fillRect(0,0,w,h);
      g.strokeStyle='#ffd297';g.lineWidth=7;g.strokeRect(9,9,w-18,h-18);
      g.fillStyle='#fff5d7';g.textAlign='center';
      const cx=arrow?320:w/2;
      g.font='bold 77px Georgia';g.fillText(en,cx,92,570);
      g.font='bold 74px sans-serif';g.direction='rtl';g.fillText(ar,cx,179,580);
      if(arrow){
        g.translate(672,112);
        if(arrow==='↗')g.rotate(Math.PI/4);
        g.lineWidth=13;g.strokeStyle='#fff3b7';g.lineCap=g.lineJoin='round';
        g.beginPath();g.moveTo(0,48);g.lineTo(0,-48);g.moveTo(-37,-9);
        g.lineTo(0,-48);g.lineTo(37,-9);g.stroke();
      }
    });
    return new THREE.MeshBasicMaterial({map:tex});
  }
  const arrow=plaque('Maryam’s House','بيت مريم','↗');
  const back=plaque('Rose Garden','حديقة الورد','↑');
  const gateName=plaque('Maryam’s House','بيت مريم');
  const front=plaque('Maryam’s House','بيت مريم','↑');
  function sign(px,pz,yaw,face) {
    local(px,0,pz,yaw,()=>{
      post(0,1.44,0,.09,2.88,oak);
      for(const h of [.19,.44,1.54,2.63])post(0,h,0,.16,.09,brass);
      box(0,2.1,0,3.19,1,.14,brass);
      mesh(new THREE.PlaneGeometry(3.11,.92),face,0,2.1,.077);
      mesh(new THREE.PlaneGeometry(3.11,.92),back,0,2.1,-.077,0,Math.PI);
      bow(0,2.87,.03,.64);
      heart(0,1.25,.08,.3,berry);
    });
    Town.barrier(px,pz,0,0,.18,2.96);
  }
  // Face each board toward walkers approaching from the last landmark.
  sign(-5.5,-123.9,1.25,front);
  sign(-57.1,-131.2,1.0,front);
  sign(-79.6,-153.7,.2,front);
  sign(-87.5,-191,0,front);
  sign(x-3.9,fork-6,.1,arrow);
  sign(x-3.9,gate+8.5,.12,front);
  const run=fork-gate, span=run/30;
  for(let j=0;j<30;j++){
    const z=gate+(j+.5)*span;
    for(const i of [-1,0,1])box(x+1.77*i,-.055,z,1.755,.14,span-.017,
      [0xffe2c6,0xffe9ce,0xfcdabc][(j+i+3)%3]);
    for(const side of [-1,1]){
      const px=x+side*2.72;
      box(px,.025,z,.16,.09,span,cream);
      box(px-side*.165,.021,z,.048,.012,span,brass);
      if(side===1&&z<gate+5.5)continue;
      if(j<26){
        ball(px+.35*side,.18,z,.45,.35,.76,j%2?leaf:moss);
        for(const d of [-.36,.09,.41])bloom(px+.26*side,.45,z+d,.17,
          j%3===0?white:d<0?pink:blush);
      }
      if(j%7===2&&j<25){
        const a=px+.53*side;
        post(a,.68,z,.088,1.34,brass);
        post(a,.19,z,.22,.38,cream);
        light(a,1.42,z,.89);
        Town.barrier(a,z,0,0,.19,1.9);
      }
    }
    if(j%4===2)local(x,.028,z,0,()=>{
      for(const s of [-1,1])beam(s*.32,0,.18,0,0,-.14,.035,berry);
      ball(0,0,-.14,.075,.024,.075,brass);
    });
  }
  for(const s of [-1,1]){
    post(x+s*halfGate,2.15,gate,.25,4.3,cream);
    for(const h of [.16,.41,3.49,3.75,4.12])post(x+s*halfGate,h,gate,.36,.15,brass);
    ball(x+s*halfGate,4.5,gate,.24,.37,.24,0xffedac,0,0,0,'light');
  }
  arch(x,0,gate,halfGate*2,7.12,cream,.36);
  arch(x,0,gate+.15,halfGate*2-.3,6.92,brass,.083);
  for(let j=0;j<=40;j++){
    const a=Math.PI*j/40,px=x+Math.cos(a)*halfGate,y=3.65+Math.sin(a)*halfGate;
    ball(px,y,gate,.28,.31,.31,leaf);
    bloom(px,y,gate+.23,.21,j%3?pink:white);
  }
  for(const s of [-1,1])beam(x+s*1.81,6.59,gate,x+s*1.81,5.93,gate,.043,brass);
  box(x,5.42,gate,4.56,1.4,.22,gold);
  mesh(new THREE.PlaneGeometry(4.42,1.28),gateName,x,5.42,gate+.12);
  mesh(new THREE.PlaneGeometry(4.42,1.28),back,x,5.42,gate-.12,0,Math.PI);
  bow(x,7.33,gate+.32,1.32);
  // The bike bay is beside the path, never across it.
  const bx=x+5.1,bz=gate+3.3;
  box(bx,-.05,bz,4.89,.14,4.3,cream);
  shade(bx,.03,bz,3.34,1.1);
  for(const side of [-1,1]){
    const px=bx+side*1.29;
    post(px,.59,bz,.066,1.18,brass);
    ball(px,1.24,bz,.14,.14,.14,gold);
  }
  box(bx,.66,bz-.34,2.68,.095,.12,brass);
  const bike=new THREE.Group();
  bike.position.set(bx,.03,bz);bike.rotation.y=Math.PI/2;
  createBicycle(bike).update({riding:true,bike:Cycling.create()});
  bike.visible=false;scene.add(bike);
  finish();
  return bike;
}
