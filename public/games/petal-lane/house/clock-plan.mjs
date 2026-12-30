// The model has its own hands. Nothing here accepts a writable valley clock.
export const clockSpot=[3,-12.56,-9.38];
export const postOffset=2.46;
export const clockPages=['clock','model','hallPreview'];
export function restoreClock(raw){
  const m=raw?.minute;
  return {minute:Number.isInteger(m)&&m>=0&&m<1440&&m%15===0?m:960,open:raw?.open===true};
}
export function setClock(clock,minute){
  if(!Number.isFinite(minute))return;
  clock.minute=((Math.round(minute/15)%96)+96)%96*15;
}
export function tappedHour(x,y,minute){
  if(Math.hypot(x,y)<.12)return minute;
  const hour=(Math.round(Math.atan2(x,y)*6/Math.PI)+12)%12;
  return (hour+(minute>=720?12:0))*60;
}
export function timeForPreview(page,model,sky){
  return page==='hallPreview'?model.minute:sky.minute;
}
export function daylight(minute){
  return Math.min(1,Math.max(0,(Math.sin((minute/720-.5)*Math.PI)+.22)*1.8));
}
export function clockGuards(block,y){
  const [,x,z]=clockSpot;
  // Open shutters stay inside the space reserved around the model table.
  block(x,z+.26,2.45,2.1,y,2.29);
  block(x,z-1.1,4.22,.65,y,4.93);
  for(const s of [-1,1]){
    for(const d of [-3,2.22])block(x+s*postOffset,z+d,.59,.59,y,5.8);
  }
}
export function clockMotion(){
  let minute,opening=0;
  return (clock,dt,reduced)=>{
    minute??=clock.minute;
    const delta=((clock.minute-minute+2160)%1440+1440)%1440-720;
    const blend=reduced?1:1-Math.exp(-8*dt);
    minute+=delta*blend;
    if(Math.abs(delta)<.01)minute+=delta*(1-blend);
    opening+=(Number(clock.open)-opening)*blend;
    const v=(minute%1440+1440)%1440;
    const a=(v-360)*Math.PI/720;
    return {minute,opening,hour:-minute*Math.PI/360,hand:-minute*Math.PI/30,
      sunX:-Math.cos(a),sunY:Math.sin(a),day:daylight(v)};
  };
}
