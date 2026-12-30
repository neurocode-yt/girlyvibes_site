import {inSalon,salonSpots} from './salon-plan.mjs';
import {frameCamera} from './pavilion.mjs';

const T=THREE,[,x,z]=salonSpots.salon,[,bx,bz]=salonSpots.pins;
export const height=2.086,radius=1.054;
export function lookingGlass(kit,rise){
  const geometry=new T.CircleGeometry(radius,96);
  const uv=geometry.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setX(i,1-uv.getX(i));
  const surface=kit.mesh(geometry,new T.MeshBasicMaterial({color:0xe3ecf6}),x,height,z);
  const eye=new T.PerspectiveCamera(),center=new T.Vector3(x,rise+height,z);
  let target=null,elapsed=0,dirty=true,previous='';
  function reflect({renderer,scene,camera,animate,pose,p,step,v,dt,reduced,light=false}){
    const active=step==='salon';
    if(light&&!active){dirty=true;return}
    const size=light?224:512;
    if(target&&target.width!==size){target.setSize(size,size);dirty=true}
    if(!inSalon(p)||step&&!active||p.z<z+.39){
      dirty=true;return;
    }
    const d=camera.position.z-z;
    if(d<.15||!active&&Math.abs(p.x-x)>4.65){dirty=true;return}
    // Time stops during a conversation. Repaint the mirror on camera,
    // wardrobe, light or pose changes, and cap the cost while walking.
    const key=active?[pose.style.look,pose.style.hat,v.pose,v.stage,v.friend,
      camera.position.x,camera.position.y,d,pose.time,v.lightChange].join('.'):'walk';
    elapsed+=dt;
    if(!dirty&&key===previous&&(active||elapsed<.1))return;
    previous=key;elapsed=0;dirty=false;
    if(!target){
      target=new T.WebGLRenderTarget(size,size,{depthBuffer:true,stencilBuffer:false});
      surface.material.color.set(0xffffff);
      surface.material.map=target.texture;surface.material.needsUpdate=true;
    }
    // A mirrored eye with the physical disk as its off-axis near plane.
    // Use the game's real character and scene, including the valley offset.
    const dx=camera.position.x-x,dy=camera.position.y-center.y;
    eye.position.copy(camera.position);eye.position.z=z-d;
    eye.position.add(scene.position);eye.rotation.y=Math.PI;
    eye.near=d;eye.far=d+15;
    eye.projectionMatrix.makePerspective(dx-radius,dx+radius,radius-dy,-radius-dy,d,eye.far);
    eye.projectionMatrixInverse.copy(eye.projectionMatrix).invert();
    const prior=renderer.getRenderTarget();
    const facing=active?Math.atan2(x-p.x,z-p.z)+[0,.48,-.48][v.pose]:pose.facing;
    const model={...pose,firstPerson:false,facing};
    if(active)Object.assign(model,{gait:0,speed:0,dash:0,time:reduced?0:pose.time});
    surface.visible=false;
    try{
      animate(model);
      renderer.setRenderTarget(target);renderer.clear();
      renderer.render(scene.parent??scene,eye);
    }finally{
      renderer.setRenderTarget(prior);surface.visible=true;
      // main.mjs restores the walking pose immediately after this pass.
    }
  }
  function focus(camera,card,step,v,p){
    if(step==='pins'){
      if(v.selected>=0&&v.stage!=='pin'){
        const cx=bx+(v.selected-1)*1.054;
        frameCamera(camera,card,[cx,rise+2.06,bz+2.4],[cx,rise+2,bz+.11],1.39,1.65);
      }else frameCamera(camera,card,[bx,rise+1.98,bz+4.31],[bx,rise+1.973,bz],4.42,3.35);
    }else if(['pull','drawer','push'].includes(v.stage)){
      frameCamera(camera,card,[x,rise+2.455,z+1.658],[x,rise+.751,z+.76],2.29,1.47);
    }else if(v.stage==='reply'){
      frameCamera(camera,card,[x,rise+2.11,z+3.41],[x,rise+2.08,z+.9],1.63,1.89);
    }else{
      const aside=T.MathUtils.clamp((x-p.x)*2.46/(p.z-z),-.84,.84);
      frameCamera(camera,card,[x+aside,rise+2.13,z+3.91],[x,rise+1.996,z],4.21,3.81);
    }
  }
  return {surface,focus,reflect,invalidate(){dirty=true}};
}
