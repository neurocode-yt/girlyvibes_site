// Local metres. The host uses the two east tower flights and their landings.
// The clock is read-only, including when the valley is paused or time is set.
import {rise} from './layout.mjs';

const desk=[-3.59,0,9.46],kitchen=[17.63,0,7.62],studio=[20.43,2*rise,8.91];
const toKitchen=[desk,[-1.35,0,9.46],[-1.35,0,13.42],[15.6,0,13.42],[15.6,0,9.05],[17.63,0,9.05],kitchen];
const toStudio=[kitchen,[18.37,0,6.2],[18.37,0,-2.68],[20.6,0,-2.68]];
for(const f of [0,1]){
  const y=(f+1)*rise;
  toStudio.push([20.6,f*rise,-4],[20.6,y,-13],[20.6,y,-14.96],[17.86,y,-14.96],[17.86,y,-2.68]);
  if(f===0)toStudio.push([20.6,y,-2.68]);
}
toStudio.push([15.54,rise*2,-2.68],[15.54,rise*2,6.24],[18.35,rise*2,6.24],[18.35,rise*2,8.91],studio);
function route(path){
  let distance=0;
  const segments=path.slice(1).map(([x,y,z],i)=>{
    const [a,b,c]=path[i],dx=x-a,dy=y-b,dz=z-c;
    const d=Math.hypot(dx,dy,dz),offset=distance;
    distance+=d;
    return {a,b,c,dx,dy,dz,offset,end:distance,d};
  });
  return (t,reverse)=>{
    const length=distance*(reverse?1-t:t);
    const s=segments.find(s=>length<=s.end)||segments.at(-1);
    const u=(length-s.offset)/s.d;
    return {x:s.a+u*s.dx,y:s.b+u*s.dy,z:s.c+u*s.dz,
      yaw:Math.atan2(s.dx,s.dz)+(reverse?Math.PI:0),stride:(reverse?distance-length:length)*Math.PI/.66};
  };
}
const hall=route(toKitchen),tower=route(toStudio);
const schedule=[
  [345,'desk',desk],[390,'kitchen',hall],[495,'kitchen',kitchen],
  [615,'studio',tower],[780,'studio',studio],[900,'kitchen',tower,true],[915,'kitchen',kitchen],
  [960,'desk',hall,true],[1080,'desk',desk],[1125,'kitchen',hall],
  [1200,'kitchen',kitchen],[1245,'desk',hall,true],[1440,'desk',desk]
];
export function hostAt(minute){
  let start=0;
  for(const [end,id,path,back=false] of schedule){
    if(minute<end){
      if(typeof path==='function')return {id,moving:true,...path((minute-start)/(end-start),back)};
      const [x,y,z]=path;
      return {id,x,y,z,yaw:id==='studio'?-Math.PI/2:id==='kitchen'?-.46:0,moving:false,stride:0};
    }
    start=end;
  }
  return hostAt(0);
}
export function withinGreeting(p,q){
  if(p.flight||q.moving||Math.abs(p.y-q.y)>.2||Math.hypot(q.x-p.x,q.z-p.z)>3.55)return false;
  return q.id==='studio'?p.z>7.8:q.id==='kitchen'?p.x>13&&p.z<11.75:true;
}
