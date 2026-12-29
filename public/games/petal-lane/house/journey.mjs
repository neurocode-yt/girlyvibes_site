import {atCart} from './subject-plan.mjs';
import {gallerySpots} from './floorplan.mjs';
import {atGate} from './gate-plan.mjs';
import {nearCrib} from './nursery-plan.mjs';
import {festiveSpots,byFestive} from './festive-plan.mjs';
import {outings,reach} from './outings-plan.mjs';
import {creativeSpots,within} from './creative-plan.mjs';
import {atMirrors} from './grotto-plan.mjs';
import {secretSpots,nearSecret} from './secret-plan.mjs';
import {salonSpots,bySalon} from './salon-plan.mjs';
import {inOffice,stations} from './post-plan.mjs';
import {guestBook} from './guests.mjs';
import {roofActivity} from './roof-plan.mjs';
import {rise,clamp,lift,spots} from './layout.mjs';

export const key='petal-lane.maryam-house.v1';
export function readSave(name,store) {
  try { return JSON.parse((store||localStorage).getItem(name))||{}; }
  catch { return {}; }
}
export function memories(store) {
  return guestBook(key,store);
}
export const supplies=['sketchbook','pencil','eraser','ruler','book'];
export function schoolRound(data) {
  const packed=[];
  function toggle(id){
    if(!supplies.includes(id)||id==='book')return false;
    const idx=packed.indexOf(id);
    if(idx<0)packed.push(id);else packed.splice(idx,1);
    return true;
  }
  const ready=()=>supplies.slice(0,3).every(id=>packed.includes(id));
  function zip(guided=false){
    if(guided)for(const id of supplies.slice(0,3))if(!packed.includes(id))toggle(id);
    if(!ready())return false;
    if(!data.charm)data.charm='suite';
    return true;
  }
  return {packed,toggle,ready,zip};
}
export function near(p) {
  if(p.flight)return '';
  if(atCart(p))return 'subjects';
  if(atGate(p))return 'gate';
  if(nearCrib(p))return 'nursery';
  if(atMirrors(p))return 'grotto';
  if(Math.abs(p.x-lift.x)<2 && p.z>=-6.3 && p.z<=-3.06)return 'lift';
  if(p.floor===3&&roofActivity(p.x,p.z))return roofActivity(p.x,p.z);
  let best='',distance=Infinity;
  for(const [id,[f,x,z]] of Object.entries(spots)){
    if(id==='subjects')continue;
    if(Object.hasOwn(gallerySpots,id)){
      if(p.floor===1&&Math.abs(p.x-x)<2.25&&p.z<=-11.1&&p.z>=-14.86)return id;
      continue;
    }
    if(id==='service'&&(Math.abs(p.x-x)>1.24||Math.abs(p.z-z)>1.92))continue;
    if(id==='vanity'&&(p.z<.1||Math.abs(p.x-x)>1.89))continue;
    if(id==='alcove'&&p.z>16.6)continue;
    if(Object.hasOwn(festiveSpots,id)){if(byFestive(p,id))return id;continue}
    if(Object.hasOwn(outings,id)){if(reach(p,id))return id;continue}
    if(id==='gate'||id==='nursery'||id==='grotto'||id==='garden'||id==='bridge'||id==='lanterns'||id==='guest'&&p.withKitten)continue;
    if(Object.hasOwn(secretSpots,id)&&!nearSecret(p,id))continue;
    if(Object.hasOwn(salonSpots,id)&&!bySalon(p,id))continue;
    if(Object.hasOwn(stations,id)&&!inOffice(p))continue;
    if(Object.hasOwn(creativeSpots,id)&&!within(p,id))continue;
    if(id==='winter'&&(p.z<26.48||Math.abs(p.x-x)>3.4)||id==='sill'&&p.z>15.96)continue;
    const d=Math.hypot(p.x-x,p.z-z);
    if(f===p.floor&&d<distance&&d<(id==='winter'?3.94:id==='fountain'?4.42:id==='guest'?2.32:id==='bed'?4.08:3.04)){
      best=id;distance=d;
    }
  }
  return best;
}
// The car travels empty to answer a call. Keep both sets of doors shut until
// it arrives. The route enters and leaves along the centre of the threshold.
export function elevator(p,home) {
  let ride=null;
  function go(to){
    if(ride||near(p)!=='lift'||to===p.floor||!Number.isInteger(to)||to< -1||to>3)return false;
    home.stream?.preload(to);
    ride={from:p.floor,to,t:0,x:p.x,z:p.z,car:home.cab.position.y,
      yaw:p.yaw,pitch:p.pitch,boarding:0};
    return true;
  }
  function tick(dt) {
    if(!ride)return;
    const {from,to,x,z,car}=ride;
    const call=Math.abs(car/rise-from)*.54,run=Math.abs(to-from)*.86+.52;
    const t=ride.t+=dt;
    const ease=(start,duration)=>{
      const v=clamp((t-start)/duration,0,1);
      return v*v*(3-2*v);
    };
    const arrival=call+2.54+run;
    const opening=ease(call,.55)-ease(call+1.92,.55);
    const exit=ease(arrival,.55)-ease(arrival+1.87,.55);
    for(const {gate,side,f} of home.gates){
      const u=f===from?opening:f===to?exit:0;
      gate.position.x=lift.x+side*(.72+u*1.39);
    }
    const align=ease(0,.66),board=ease(call+.66,1.23),leave=ease(arrival+.56,1.21);
    p.x=x+(lift.x-x)*align;
    p.z=z+(lift.stop-z)*align+(lift.z-lift.stop)*(board-leave);
    const y=rise*(from+(to-from)*ease(call+2.54,run));
    home.cab.position.y=call&&t<call?car+(from*rise-car)*ease(0,call):y;
    p.y=y;
    p.floor=Math.round(y/rise);
    // Draw in the trailing camera before the threshold. Turn in place
    // inside the car instead of flipping the view as the button is pressed.
    ride.boarding=ease(call,.82);
    const turn=ease(call+1.89,1.64);
    const angle=Math.PI-ride.yaw;
    p.pitch=ride.pitch+(.04-ride.pitch)*turn;
    p.yaw=ride.yaw+Math.atan2(Math.sin(angle),Math.cos(angle))*turn;
    if(t>=arrival+2.45)ride=null;
  }
  return {go,tick,get active(){return !!ride},get boarding(){return ride?.boarding??0}};
}

