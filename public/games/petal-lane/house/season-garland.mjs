import {letters} from './season-letters.mjs';
import {frameCamera} from './pavilion.mjs';
import {ink} from './atelier.mjs';
const T=THREE,pi=Math.PI;
// A single brass swag is fixed to the gallery over the walkable hall.
// Keep moving decorations out of the collision plan and above head height.
export function seasonalGarland(kit,hall){
  const {group,inGroup,beam,hoop,pearl,post}=kit;
  let cord;
  inGroup(hall,()=>{cord=group(0,0,-1.36)});
  const line=x=>4.54-.71*Math.sin(Math.abs(x)*pi/4.5);
  const seats=[];
  inGroup(cord,()=>{
    for(let i=0;i<52;i++){
      const x=i*9/52-4.5,n=(i+1)*9/52-4.5;
      beam(x,line(x),0,n,line(n),0,.025,ink.brass);
      pearl(x,line(x),0,.044,ink.cream);
    }
    for(let i=0;i<12;i++){
      const x=(i-5.5)*.747,y=line(x),h=.25+.22*(i%2);
      post(x,y-h/2,0,.013,h,ink.brass);
      hoop(x,y-h-.228,0,.237,ink.gold);
      pearl(x,y-h,0,.055,ink.brass);
      seats.push([x,y-h-.228]);
    }
  });
  const random=Art.random(4513),count=96;
  const seeds=Array.from({length:count},()=>[random()*8.8-4.4,random(),random(),random()]);
  const poses=new T.Object3D(),tint=new T.Color();
  // Two batches share the current motif. The stationary
  // ornaments stay after the guest closes the letter. The shower does not.
  const maps=new Map();
  function motif(index){
    if(!maps.has(index))maps.set(index,Art.texture(128,128,g=>{
      g.translate(64,64);g.fillStyle=g.strokeStyle='white';g.lineCap='round';g.lineWidth=6;
      const n=[5,12,1,6][index];
      function circle(r){g.beginPath();g.arc(0,0,r,0,2*pi);g.fill()}
      if(index===1)circle(31);
      for(let i=0;i<n;i++){
        g.rotate(2*pi/n);
        if(index===0){g.beginPath();g.ellipse(0,-30,17,27,0,0,pi*2);g.fill()}
        if(index===1){g.beginPath();g.moveTo(0,-41);g.lineTo(0,-55);g.stroke()}
        if(index===2){
          g.beginPath();g.moveTo(-32,36);g.quadraticCurveTo(-61,-22,35,-52);
          g.quadraticCurveTo(56,36,-32,36);g.fill();
          g.beginPath();g.moveTo(-44,51);g.lineTo(-7,0);g.stroke();
          g.globalCompositeOperation='destination-out';g.lineWidth=3;
          g.beginPath();g.moveTo(-26,28);g.lineTo(24,-38);g.stroke();
        }
        if(index===3){
          g.beginPath();g.moveTo(0,0);g.lineTo(0,-56);
          g.moveTo(-14,-44);g.lineTo(0,-31);g.lineTo(14,-44);g.stroke();
        }
      }
      if(!index){g.globalCompositeOperation='destination-out';circle(9)}
    }));
    return maps.get(index);
  }
  const face=new T.MeshBasicMaterial({side:T.DoubleSide,alphaTest:.27});
  const shape=new T.PlaneGeometry(),row=new T.InstancedMesh(shape,face,12);
  const parade=new T.InstancedMesh(shape,face,count);
  row.frustumCulled=parade.frustumCulled=false;
  cord.add(row);hall.add(parade);parade.visible=cord.visible=false;
  let previous=-1;
  function set(batch,i,x,y,z,size,turn,angle,c){
    poses.position.set(x,y,z);poses.scale.set(size,size,1);
    poses.rotation.set(0,turn,angle);poses.updateMatrix();
    batch.setMatrixAt(i,poses.matrix);batch.setColorAt(i,tint.set(c));
  }
  function update(data,v,dt,reduced,light){
    const ix=letters.findIndex(l=>l.id===data.theme);
    cord.visible=ix>=0;
    parade.visible=!!v&&v.time>=0&&ix>=0;
    if(ix<0)return false;
    const palette=letters[ix].colors;
    if(ix!==previous){
      previous=ix;face.map=motif(ix);face.needsUpdate=true;
      seats.forEach(([x,y],i)=>set(row,i,x,y,.012,.438,0,0,palette[i%3]));
      row.instanceMatrix.needsUpdate=row.instanceColor.needsUpdate=true;
    }
    if(!parade.visible)return false;
    if(!reduced)v.time+=dt;
    if(v.time>=8){v.time=-1;parade.visible=false;return true}
    parade.count=light?36:count;
    const t=reduced?3.5:v.time;
    for(let i=0;i<parade.count;i++){
      const [x,phase,freq,depth]=seeds[i];
      const p=(t*(.18+freq*.09)+phase)%1,a=t*(1.1+freq)+phase*6.28;
      const fade=Math.min(1,p*9,(1-p)*9,t*3,(8-t)*1.6);
      // Paper rises in summer. Autumn leaves spiral sideways as they fall.
      const y=.62+(ix===1?p:1-p)*5.95;
      set(parade,i,x+Math.sin(a)*(ix===2?.94:.37),y,-.9+depth*3,
        (.11+freq*.19)*fade,Math.sin(a)*.94,(ix===3?.23:.81)*a,palette[i%3]);
    }
    parade.instanceMatrix.needsUpdate=parade.instanceColor.needsUpdate=true;
    return false;
  }
  function focus(camera,card){frameCamera(camera,card,[0,3.61,7.73],[0,3.62,-1.28],10,5.82)}
  return {cord,row,parade,focus,update};
}
