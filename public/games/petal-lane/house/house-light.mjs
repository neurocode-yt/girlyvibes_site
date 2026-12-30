import {ink} from './atelier.mjs';
import {lightAt} from './day-plan.mjs';
import {themes} from './petals.mjs';

const T=THREE,pi=Math.PI;
const {cream,brass,pink,mint,gold}=ink;
// Two sunrise windows, behind the café urns. The shutter pivots and all
// slats are inside the service counter even when the shutters are open.
function windows(k){
  const {group,inGroup,local,post,box,ball,heart,mesh}=k;
  const panels=[],glass=new T.MeshBasicMaterial({color:0xffe69c});
  for(const side of [-1,1])inGroup(group(-15.55+side*1.94,1.29,23.04),()=>{
    mesh(new T.PlaneGeometry(2.22,1.79),glass,0,0,.01);
    for(const s of [-1,1]){
      box(0,.911*s,.04,2.52,.127,.18,cream);
      box(1.153*s,0,.04,.12,1.96,.18,cream);
      box(.561*s,0,.049,.042,1.77,.051,brass);
      const hinge=group(1.095*s,0,.159);panels.push({s,hinge});
      inGroup(hinge,()=>local(-s*.55,0,0,0,()=>{
        box(0,0,0,1.067,1.768,.063,0x4d867e);
        for(const v of [-1,1]){
          box(.489*v,0,.051,.078,1.76,.098,mint);
          box(0,.82*v,.051,1.039,.098,.098,mint);
          post(s*.551,.591*v,0,.043,.204,brass);
        }
        for(let j=-5;j<=5;j++)box(0,.133*j,.069,.888,.121,.063,0x93cdb3,-.38);
        ball(-s*.349,0,.137,.064,.064,.054,gold);heart(0,.323,.13,.18,cream);
      }));
    }
    box(0,0,.052,.07,1.77,.07,cream);box(0,.164,.053,2.25,.066,.07,cream);
    box(0,-.981,.126,2.63,.107,.364,brass);
    for(const s of [-1,1])ball(s*1.22,-.948,.126,.082,.142,.082,pink);
  });
  return {panels,glass};
}
// Use a single draw per set of lamps. Each pools light onto the floor below
// its own fixture, without adding dozens of point lights on a phone.
function glows(k,points,ground,texture){
  const mat=new T.MeshBasicMaterial({map:texture,color:ground?0xffad55:0xffd58a,
    transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide});
  const batch=new T.InstancedMesh(new T.PlaneGeometry(),mat,points.length),pose=new T.Object3D();
  const root=k.group();root.add(batch);
  for(const [i,[x,y,z,angle,r]] of points.entries()){
    pose.position.set(x,y,z);pose.rotation.set(ground?-pi/2:0,ground?0:angle,0);
    pose.scale.set(r,r,1);pose.updateMatrix();batch.setMatrixAt(i,pose.matrix);
  }
  return batch;
}
export function houseLight(k,rise,medallion,sun,ambient,chandelier){
  const {panels,glass}=windows(k);
  const spot=Art.texture(128,128,(g,w,h)=>{
    const fill=g.createRadialGradient(64,64,0,64,64,64);
    for(const [t,a] of [[0,1],[.12,.8],[.28,.41],[.56,.125],[1,0]])fill.addColorStop(t,'rgba(255,245,205,'+a+')');
    g.fillStyle=fill;g.fillRect(0,0,w,h);
  });
  const halls=[],runner=[],posts=[],steps=[];
  for(const s of [-1,1]){
    for(const z of [-14.34,-8,-1.74,4.56,10.71,16.49]){
      const x=s*9.78;
      halls.push([x,2.67,z,-s*pi/2,2.37]);
      runner.push([s*9.08,.043,z,0,4.27]);
    }
    for(const j of [-1,1])for(const z of [18.25,20.85]){
      const x=12.5*s+j*1.91;
      for(const angle of [0,pi/2])posts.push([x,rise*3+2.35,z,angle,2.22]);
      steps.push([x-j*.7,rise*3+.043,z,0,3.41]);
    }
    for(const z of [0,-4.35]){
      const x=z===0?4.35*s:0;
      if(!x&&s<0)continue;
      posts.push([x,rise*3+2.11,z+.27,0,2.18]);
      steps.push([x,rise*3+.041,z+1.03,0,3.48]);
    }
  }
  const amber=glows(k,halls,false,spot),carpet=glows(k,runner,true,spot);
  const crowns=glows(k,posts,false,spot),path=glows(k,steps,true,spot);
  const haze=Art.texture(128,128,(g,w,h)=>{
    for(let x=0;x<w;x++){
      const v=Math.sin(pi*(x+.5)/w)**2;
      const c=g.createLinearGradient(0,0,0,h);
      for(const [t,a] of [[0,0],[.19,v],[.65,.53*v],[1,0]])c.addColorStop(t,'rgba(255,255,255,'+a+')');
      g.fillStyle=c;g.fillRect(x,0,1,h);
    }
  });
  const sky=new T.Color(0xfff4f3),sunrise=new T.Color(0xffbd80);
  const pane=new T.PlaneGeometry(1,1),rays=[];
  for(let i=0;i<8;i++){
    const mat=new T.MeshBasicMaterial({map:haze,side:T.DoubleSide,blending:T.AdditiveBlending,transparent:true,depthWrite:false});
    const m=k.mesh(pane,mat,0,0,0);
    const a=i*pi/4;
    rays.push({m,start:new T.Vector3(Math.sin(a)*1.07,7.15+Math.cos(a)*1.07,-6.24),x:Math.sin(a),z:-Math.cos(a)});
  }
  const end=new T.Vector3(),delta=new T.Vector3(),up=new T.Vector3(0,1,0);
  function update(viewer,minute,weather,mask,light,preview){
    const v=lightAt(minute,weather),night=v.lamps;
    for(const {s,hinge} of panels)hinge.rotation.y=s*v.shutters*1.82;
    glass.color.set(0x624570).lerp(sunrise,v.sun).lerp(sky,v.direct*.71);
    amber.visible=carpet.visible=viewer.y<rise*1.36&&viewer.z<21&&night>.001;
    path.visible=crowns.visible=(viewer.y>2*rise||viewer.z>17)&&night>.001;
    amber.material.opacity=.69*night;carpet.material.opacity=.46*night;
    crowns.material.opacity=.91*night;path.material.opacity=.54*night;
    medallion.position.set(v.x,.039,v.z);
    medallion.scale.set(v.radius,v.radius*v.stretch,1);
    medallion.material.opacity=.18+.68*v.direct;
    chandelier.intensity=preview?9+28*night:20+17*night;
    ambient.color.set(0xb3b6ff).lerp(sky,v.sun);
    ambient.intensity=(preview?.68:1.18)+(preview?1.09:.59)*v.sun;
    sun.position.set(-21*Math.sin(v.arc),6+19*v.sun,-12);
    sun.color.set(0xffebcb).lerp(sunrise,v.dusk*.58);
    sun.intensity=.48+.91*v.direct;
    for(const [i,{m,start,x,z}] of rays.entries()){
      m.visible=!light&&viewer.y<=rise&&viewer.y>=0&&viewer.z<17.5&&v.direct>.005;
      if(!m.visible)continue;
      const earned=mask&(1<<i);
      m.material.color.set(earned?themes[i][2]:i%2?0xffc585:0xffa0a3);
      m.material.opacity=(earned?.115:.055)*v.direct*(1+v.dusk*.6);
      end.set(v.x+x*2.08*v.radius,.05,v.z+z*2.08*v.radius*v.stretch);
      m.position.copy(start).lerp(end,.5);delta.subVectors(start,end);
      m.scale.set(1.09,delta.length(),1);
      m.quaternion.setFromUnitVectors(up,delta.normalize());
    }
  }
  return {update,medallion,panels,amber,path,rays};
}
