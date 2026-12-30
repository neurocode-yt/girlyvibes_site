import {byRoom,destinations} from './floorplan.mjs';
import {levels,spots,lift} from './layout.mjs';
import {tint} from './petals.mjs';

// One local metre has the same scale in both directions. The marker points
// at the actual interaction, which can be outside the named room's outline
// (for example the theatre ticket booth in the aisle).
const scale=5.67;
export const project=(x,z)=>[192+x*scale,210+z*scale];
export function mapPin(c){
  const [floor,x,z]=spots[c.target];
  return {floor,point:project(x,z),room:byRoom[c.room]};
}
export function paintMap(map,c,lang){
  const ctx=map.image.getContext('2d'),{floor,point,room}=mapPin(c),ar=lang==='ar';
  const berry='#952b53',ink='#553150',oak='#9d6644',gold='#c18547',paper='#fff6de';
  const label=(text,x,y,f,w=314)=>{
    ctx.textAlign='center';ctx.font='bold '+f+'px '+(ar?'sans-serif':'Georgia,serif');
    ctx.fillStyle=ink;ctx.fillText(text,x,y,w);
  };
  const area=([l,r,n,s],fill,edge)=>{
    const [x,y]=project(l,n),w=(r-l)*scale,h=(s-n)*scale;
    ctx.fillStyle=fill;ctx.fillRect(x,y,w,h);
    ctx.strokeStyle=edge;ctx.strokeRect(x,y,w,h);
  };
  const circle=(x,y,r,tone)=>{
    ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=tone;ctx.fill();
  };
  ctx.save();ctx.direction=ar?'rtl':'ltr';
  ctx.fillStyle=paper;ctx.fillRect(0,0,384,504);
  for(const [t,color] of [[12,oak],[19,gold]]){
    ctx.strokeStyle=color;ctx.lineWidth=t===12?4:2;
    ctx.strokeRect(t,t,384-t*2,504-t*2);
    for(const x of [19,365])for(const y of [19,485])circle(x,y,6,gold);
  }
  const level=levels[floor+1];
  label(level[0]+' · '+level[ar?2:1],192,68,30);
  ctx.lineWidth=2;
  area([-24,24,-17,17],'#f3dfc4','#986033');
  if(floor===0)area([-22,21,17,36.5],'#d9ead3','#94ad87');
  else if(floor===3)area([-11,11,17,25.5],'#e7eff3','#b4abbf');
  for(const r of destinations)if(r.f===floor)area(r.bounds,'#fffcf4','#ba9485');
  area(room.bounds,tint(c.theme),ink);
  const [u,v]=project(lift.x,lift.z);
  ctx.fillStyle=ink;ctx.fillRect(u-10,v-12,20,24);
  ctx.fillStyle=paper;ctx.fillRect(u-1,v-9,2,18);
  ctx.lineWidth=2;
  if(floor!==0){
    // A legend fits below the upper storeys. Keep the garden and court
    // at their full extent on the ground floor.
    const row=floor===3?397:368;
    ctx.fillStyle=ink;ctx.fillRect(89,row-11,18,22);
    ctx.fillStyle=paper;ctx.fillRect(97,row-8,2,16);
    circle(232,row,11,berry);circle(232,row,5,paper);
    label(ar?'مصعد':'Lift',148,row+8,22,67);
    label(ar?'الهدف':'Stop',287,row+8,22,72);
  }
  const [x,y]=point;
  circle(x,y,16,berry);circle(x,y,12,'#ffd883');circle(x,y,8,berry);
  for(let i=0;i<4;i++){
    ctx.save();ctx.translate(x,y);ctx.rotate(i*Math.PI/2);
    ctx.fillStyle=berry;ctx.fillRect(-2,-24,4,7);ctx.restore();
  }
  label(String(room.number).padStart(2,'0')+' · '+room[lang],192,465,28);
  ctx.restore();map.needsUpdate=true;
}
