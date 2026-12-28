// The five stops are printed on the miniature proscenium. Only the chosen
// sequence of small integers is persisted. Time and playback stay local.
export const stops=[
  {x:-2.38,y:2.66,name:['Castle','القلعة']},
  {x:-1.12,y:1.58,name:['Garden','الحديقة']},
  {x:.24,y:3.32,name:['Moon','القمر']},
  {x:1.58,y:2.84,name:['Tower','البرج']},
  {x:2.32,y:1.32,name:['Nest','العشّ']},
];
export const limit=6;
const valid=i=>Number.isInteger(i)&&i>=0&&i<stops.length;
export function restoreFlight(raw){
  const order=[];
  if(Array.isArray(raw))for(const i of raw.slice(0,limit)){
    if(!valid(i)||i===order.at(-1))break;
    order.push(i);
  }
  return order;
}
export function addStop(order,i){
  if(!valid(i)||order.length>=limit||order.at(-1)===i)return false;
  order.push(i);return true;
}
export function direct(v,flight){
  v.page='direct';v.reel=flight;v.t=0;v.paused=false;v.leg=0;v.route=null;
}
export function perform(v){
  if(v.reel.length<2)return false;
  v.page='run';v.t=0;v.paused=false;v.leg=0;return true;
}
function endpoints(v){
  const a=stops[v.reel[v.leg]],b=stops[v.reel[v.leg+1]];
  const length=Math.hypot(a.x-b.x,a.y-b.y);
  return {a,b,duration:.87+length*.51};
}
export function advanceFlight(v,dt,still,step=false){
  if(v?.page!=='run'||v.paused&&!step)return false;
  if(still&&!step)return false;
  const {duration}=endpoints(v);
  v.t=step?duration:v.t+dt;
  if(v.t<duration)return false;
  if(v.leg+2===v.reel.length){
    v.page='finale';v.paused=false;v.t=duration;
  }else{
    v.leg++;v.t-=duration;
  }
  return true;
}
// The guide thread and the performing puppet follow the same curve.
export function arc(a,b,t){
  const height=Math.min(.52,3.54-Math.max(a.y,b.y));
  const dx=b.x-a.x,dy=b.y-a.y;
  return {x:a.x+dx*t,y:a.y+dy*t+height*Math.sin(Math.PI*t),dx,dy:dy+Math.cos(Math.PI*t)*Math.PI*height};
}
export function flightPose(v){
  const {a,b,duration}=endpoints(v);
  const u=Math.min(1,v.t/duration),t=u*u*(3-2*u),{x,y,dx,dy}=arc(a,b,t);
  return {x,y,facing:dx<0?-1:1,bank:.47*Math.atan2(dy,Math.abs(dx))*Math.sin(t*Math.PI),
    rest:v.leg+2===v.reel.length&&v.reel.at(-1)===4?Math.max(0,(t-.8)*5):0,
    beat:Math.sin(t*Math.PI*2*Math.round(duration*2))};
}
