// The dial sits opposite the Sunset Pavilion on the west side of the roof.
export const dialSpot=[3,-4.35,8.65];
export const dialAngle=hour=>(hour-12)*Math.PI/12;
export const validHour=n=>Number.isInteger(n)&&n>=6&&n<=18;
export function restoreDial(saved){
  return {marker:validHour(saved?.marker)?saved.marker:9,seal:saved?.seal===true};
}
export function sunHour(minute,weather){
  if(weather!=='clear'||!Number.isFinite(minute)||minute<360||minute>1080)return null;
  return minute/60;
}
export function dialTarget(hour,model){
  return model?15:hour;
}
// The raised rail has thirteen hour stops. A shadow between two engravings
// counts at its nearest stop. It does not require exact timing.
export function aligned(marker,target){
  return validHour(marker)&&Number.isFinite(target)&&marker===Math.round(target);
}
export function dialHit(x,z){
  const radius=Math.hypot(x,z);
  if(radius<.46||radius>1.29||z>.14)return null;
  return Math.min(18,Math.max(6,Math.round(12+Math.atan2(x,-z)*12/Math.PI)));
}
export function openDrawer(dial,target,view){
  if(!aligned(dial.marker,target))return false;
  view.open=true;
  return true;
}
export function takeSeal(dial,view){
  if(!view.open||dial.seal)return false;
  dial.seal=true;
  return true;
}
