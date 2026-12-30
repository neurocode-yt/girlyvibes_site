import {ink} from './atelier.mjs';
import {rise} from './layout.mjs';
import {posts,swing,swingMotion} from './pavilion-plan.mjs';

const y=rise*3,pi=Math.PI;
const {berry,pink,white,cream,brass,gold,blush,leaf,moss,lilac,oak,velvet}=ink;
export const pavilionPages=['swing','sit','postcard','print'];
export function pavilion(kit,roof){
  const {inGroup,group,box,bloom,post,column,ball,pearl,hoop,beam,shade,bow}=kit;
  const motion=swingMotion(),[,x,z]=swing;
  let canopy,chair,pivot;
  inGroup(roof,()=>{
    canopy=group(3.5,y+3.73,10.11);
    pivot=group(x,y+3.29,z);
    for(const [u,v] of posts){
      shade(u,y,v,1.58,1.58);
      column(u,y,v,3.48,.153);
      post(u,y+3.59,v,.152,.23,brass);
      ball(u,y+3.815,v,.127,.202,.127,gold);
      for(let i=0;i<16;i++){
        const a=i*.83,h=y+.31+i*.19,dx=.188*Math.cos(a),dz=.188*Math.sin(a);
        ball(u+dx,h,v+dz,.083,.17,.074,i%2?leaf:moss,0,a,i%2?.6:-.64);
        if(i%3===0)bloom(u+dx,h+.05,v+dz+.047,.103,i%2?pink:blush);
      }
    }
    for(const side of [-1,1]){
      const v=12+side*1.85;
      box(3.5,y+3.45,v,6.58,.19,.18,cream);
      box(3.5,y+3.51,v,6.6,.036,.21,brass);
      box(3.5+side*3.05,y+3.45,12,.18,.19,3.72,cream);
      box(3.5+side*3.05,y+3.51,12,.21,.036,3.72,brass);
      for(let i=0;i<=36;i++){
        const a=i/36,dx=.44+a*6.12,h=y+3.36-.25*Math.abs(Math.sin(2*pi*a));
        ball(dx,h,v,.153,.11,.134,i%2?leaf:moss);
        if(i%2===0){
          const tint=[berry,pink,white][i%3];
          bloom(dx,h-.056,v+.12,.137,tint);
          if(side===1)bloom(dx,h-.056,v-.12,.137,tint);
        }else{
          ball(dx,h-.094,v+.063,.064,.155,.052,leaf,.3,0,.86);
          ball(dx+.066,h-.046,v+.127,.063,.133,.048,moss,.15,0,-.84);
        }
        if(i%6===0){
          post(dx,h-.24,v,.015,.4,brass);
          pearl(dx,h-.44,v,.095,0xffdf9c,'light');
        }
      }
    }
    beam(.45,y+3.4,12,6.55,y+3.4,12,.081,brass);
    post(x,y+3.31,z,.13,.16,brass);
    shade(x,y,z,2.67,2.22);
  });
  inGroup(canopy,()=>{
    for(let i=0;i<14;i++){
      const u=(i-6.5)*.46,tint=i%2?0xffd9cf:0xdd6b88;
      for(let k=0;k<6;k++){
        const h=t=>.24*Math.sin(t*pi/6),a=h(k),b=h(k+1);
        box(u,(a+b)/2,(k+.5)*.63,.465,.048,Math.hypot(.63,b-a)+.012,tint,-Math.atan2(b-a,.63),0,0,'silk');
      }
      ball(u,-.026,3.78,.233,.18,.046,tint);
      pearl(u,-.18,3.78,.035,brass);
    }
    beam(-3.25,-.196,3.78,3.25,-.196,3.78,.037,brass);
  });
  inGroup(pivot,()=>{chair=group(0,-2.63,0)});
  inGroup(chair,()=>{
    for(const side of [-1,1]){
      beam(0,2.64,0,side*.624,1.56,0,.025,brass);
      hoop(.625*side,1.55,0,.056,brass);
      for(const end of [-1,1])beam(.625*side,1.51,0,.616*side,-.115,.31*end,.019,brass);
      box(side*.6,.213,0,.105,.084,.79,oak);
      for(const v of [-.282,.282])post(.6*side,.034,v,.032,.34,brass);
    }
    box(0,-.138,0,1.36,.13,.82,oak);
    box(0,-.102,.416,1.33,.023,.021,brass);
    ball(0,-.031,0,.681,.125,.474,pink,0,0,0,'silk');
    ball(0,.336,-.369,.678,.434,.13,velvet,-.114,0,0,'silk');
    for(const side of [-1,1]){
      ball(.445*side,.31,-.193,.159,.206,.111,side>0?lilac:blush,-.2,0,.28*side,'silk');
      pearl(.445*side,.32,-.083,.037,gold);
    }
    bow(0,.735,-.36,.31,blush);
  });
  let drift,brushed=false,powder=0;
  inGroup(chair,()=>{
    drift=group(0,.073,.05);
    inGroup(drift,()=>{
      ball(0,0,0,.58,.092,.33,0xeaf1ff);
      for(let i=-3;i<=3;i++)ball(i*.14,.026,.20-.014*i*i,.155,.071,.149,0xf8faff);
    });
  });
  return {push:motion.push,brush(){brushed=true},get brushed(){return brushed},
    update(dt,open,turn,seated,reduced,avatar,snowing=false){
    if(!snowing||open)brushed=false;
    else if(seated)brushed=true;
    const target=+(snowing&&!open&&!brushed);
    powder=reduced||seated?target:powder+Math.sign(target-powder)*Math.min(Math.abs(target-powder),dt*3.1);
    drift.visible=powder>.001;drift.scale.set(powder,powder,1);
    drift.position.x=(1-powder)*.49;
    const {angle,yaw,cloth}=motion.move(dt,open,turn,seated,reduced);
    canopy.scale.z=.09+.91*cloth;
    pivot.rotation.set(-angle,yaw,0,'YXZ');
    if(seated){
      // Seat centre follows the same local arc as the suspension lines.
      const d=2.63*Math.sin(angle);
      Object.assign(avatar,{x:x+d*Math.sin(yaw),z:z+d*Math.cos(yaw),
        y:y+3.29-2.63*Math.cos(angle),facing:yaw,gait:0,dash:0,speed:0,seated:true});
      avatar.ground=avatar.y;
    }
  }};
}

export function frameCamera(camera,card,at,target,width,height){
  const b=card.getBoundingClientRect(),w=innerWidth,h=innerHeight,below=b.width>w*.52;
  const freeW=below?w:Math.max(110,b.left),freeH=below?Math.max(90,b.top):h;
  camera.position.set(...at);camera.lookAt(...target);
  const distance=camera.position.distanceTo(new THREE.Vector3(...target));
  camera.fov=2*Math.atan(Math.max(width/freeW,height/freeH)*h/(2*distance))*180/pi;
  camera.setViewOffset(w,h,(w-freeW)/2,(h-freeH)/2,w,h);
  return [freeW,freeH];
}
export function swingCamera(camera,card,step,editor){
  if(step==='postcard'||step==='print'){
    const span=[10.5,8.25,5.65][editor.zoom];
    return frameCamera(camera,card,[6.6+editor.angle*2.15,13.42,21.07],[6.6,.64,25.65],span,span*.78);
  }
  return frameCamera(camera,card,[3.26,y+1.86,15.48],[2.26,y+1.58,12],3.94,4.12);
}
