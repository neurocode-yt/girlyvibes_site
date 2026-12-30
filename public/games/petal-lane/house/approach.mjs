// One metre in the house = one metre in the valley. The gate is the only
// transition between collision systems. Walking never calls Town.travel.
export function gateState(site,s) {
  const dx=Math.abs(s.x-site.x),dz=s.z-site.gate;
  if(dx>site.halfGate-.36 || dz>5 || dz< -1 || s.y>.04 || s.vy>0)return '';
  // Leave the stand available for the return ride. Only dismount a bike
  // moving into the gate, or one already across the threshold.
  if(s.riding)return dz>0&&s.vz>=0?'':'park';
  return dz<=0?'enter':'';
}
export function parkBike(s) {
  s.riding=false;
  s.radius=.39;
  s.vx=s.vz=s.speed=s.turn=0;
}
export function enterCourt(site,s,p) {
  Object.assign(p,{x:s.x-site.x,y:-.96,z:s.z-site.z,yaw:s.yaw,
    pitch:-s.pitch,floor:0,flight:null,moveYaw:s.moveYaw??null,
    walkRate:s.walkRate??0,walkRemaining:s.walkRemaining??0,tapTurn:s.tapTurn??0});
}
export function leaveCourt(site,p,s) {
  Object.assign(s,{x:p.x+site.x,z:p.z+site.z,y:0,ground:0,vy:0,vx:0,vz:0,
    moveYaw:p.moveYaw??null,walkRate:p.walkRate??0,walkRemaining:p.walkRemaining??0,tapTurn:p.tapTurn??0,
    looking:false,pitch:-p.pitch,yaw:p.yaw,lastLook:s.time});
}
export function gardenBarriers(site,barrier) {
  const {x,gate,halfGate}=site;
  // The valley sees the perimeter while the interior handles both faces.
  for(const side of [-1,1]){
    barrier(x+side*(24+halfGate)/2,gate,24-halfGate,.3,0,1.4);
    barrier(x+side*23.7,gate-10, .3,20,0,1.4);
    barrier(x+side*halfGate,gate,0,0,.39,4.2);
  }
  barrier(x,gate-12,48,21.5,0,10,0,null);
  barrier(x+5.1,gate+3.3,2.7,1.14,.08,1.6);
}
