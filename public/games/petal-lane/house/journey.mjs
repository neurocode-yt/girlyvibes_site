import {restoreStudy} from './study-state.mjs';
import {restoreItems} from './placement.mjs';
import {roofActivity} from './roof-plan.mjs';
import {restoreRoof} from './roof-state.mjs';
import {rise,clamp,lift,spots} from './layout.mjs';

export const key='petal-lane.maryam-house.v1';
export function readSave(name,store) {
  try { return JSON.parse((store||localStorage).getItem(name))||{}; }
  catch { return {}; }
}
export function memories(store) {
  const saved=readSave(key,store);
  const data={
    study:restoreStudy(saved.study),
    items:restoreItems(saved.items),
    awning:saved.awning!==false,
    roof:restoreRoof(saved.roof),
    charm:['suite','held','roof'].includes(saved.charm)?saved.charm:null,
    bedding:[0,1,2,3].includes(saved.bedding)?saved.bedding:0,
    bow:saved.bow===true, lamp:saved.lamp!==false,water:saved.water!==false,
    lang:saved.lang==='ar'?'ar':'en',
  };
  function save(){
    try{(store||localStorage).setItem(key,JSON.stringify(data));return true}
    catch{return false}
  }
  return {data,save};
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
  if(Math.abs(p.x-lift.x)<2 && p.z>=-6.3 && p.z<=-3.06)return 'lift';
  if(p.floor===3&&roofActivity(p.x,p.z))return roofActivity(p.x,p.z);
  let best='',distance=Infinity;
  for(const [id,[f,x,z]] of Object.entries(spots)){
    if(id==='garden'||id==='bridge'||id==='lanterns'||id==='guest'&&p.withKitten)continue;
    const d=Math.hypot(p.x-x,p.z-z);
    if(f===p.floor&&d<distance&&d<(id==='fountain'?4.42:id==='guest'?2.32:id==='bed'?4.08:3.04)){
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
    ride={from:p.floor,to,t:0,x:p.x,z:p.z,car:home.cab.position.y};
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
    p.pitch=.04;
    p.yaw=Math.PI;
    if(t>=arrival+2.45)ride=null;
  }
  return {go,tick,get active(){return !!ride}};
}

