// The gallery surrounds one shallow basin. All measures are in house metres.
export const grottoSpot=[-1,17,15.3];
export const pool={x:17,z:7.05,w:6.6,d:6.1};
export const poolRails=[[13.7,4,20.3,4],[20.3,4,20.3,10.1],[20.3,10.1,13.7,10.1],[13.7,10.1,13.7,4]];
export const portals=[[17,.4,Math.PI],[10.62,13.55,-Math.PI/2]];
export const partitions=[
  [12.91,.4,4.6,.34],[21.53,.4,5.48,.34],
  [10.62,6.08,.35,11.38],[10.62,16.08,.35,1.48],
  [17.24,15.98,12.96,1.22],[23.54,8,.64,15.2],
];
export function guardGrotto(block,rise){
  for(const [x,z,w,d] of partitions)block(x,z,w,d,-rise,rise);
  block(pool.x,pool.z,pool.w+.21,pool.d+.21,-rise,1.23);
  // The camera arm must stop at the falling water above the lower rail.
  block(17,9.37,6,.62,-rise,rise);
  block(17,15.25,8.36,.54,-rise,rise);
}
export const inGrotto=p=>p.floor===-1&&p.x>10.59&&p.z>.38&&p.z<16;
export const atMirrors=p=>inGrotto(p)&&p.z>=10.57&&p.z<15.1&&Math.abs(p.x-17)<3.85;

// In the frame of the display, the ray arrives from the left. The mirror
// tangent bisects the incoming and outgoing ray angles. Each brass wheel
// has five stops. Clip misses to the inside of the carved surround.
export const source=[-3.45,1.54],mirrors=[[-1.99,1.54],[.11,2.84]],paw=[2.56,1.57];
const bearing=(a,b)=>Math.atan2(b[1]-a[1],b[0]-a[0]);
const angle=bearing(...mirrors),exit=bearing(mirrors[1],paw);
const step=Math.PI/16;
export const stops=[2,1];
export const tangent=(i,k)=>(i===0?angle/2:(angle+exit)/2)+(k-stops[i])*step;
function endpoint(a,theta,b){
  const [x,y]=a,dx=Math.cos(theta),dy=Math.sin(theta);
  const ahead=(b[0]-x)*dx+(b[1]-y)*dy;
  if(ahead>0&&Math.abs((b[0]-x)*dy-(b[1]-y)*dx)<.23)return b;
  const length=Math.min((dx<0?-3.64-x:3.64-x)/dx,
    Math.abs(dy)<1e-8?Infinity:(dy<0?.48-y:3.79-y)/dy);
  return [x+length*dx,y+length*dy];
}
export function beamPath(turns){
  const a=2*tangent(0,turns[0]),next=endpoint(mirrors[0],a,mirrors[1]);
  const path=[source,mirrors[0],next];
  if(next===mirrors[1])path.push(endpoint(next,2*tangent(1,turns[1])-a,paw));
  return path;
}
export const aligned=s=>beamPath(s.turns).at(-1)===paw;
export const kittenStars=[[-1.94,-.32],[-1.72,1.64],[-.69,.96],[.68,.96],[1.75,1.64],[1.95,-.32],[0,-1.66]];
export const complete=s=>s.traced===kittenStars.length;
export function restoreGrotto(raw){
  const turns=[0,3].map((fallback,i)=>{
    const k=raw?.turns?.[i];return Number.isInteger(k)&&k>=0&&k<5?k:fallback;
  });
  const star=['carried','fitted'].includes(raw?.star)?raw.star:'tile';
  const traced=star==='fitted'&&Number.isInteger(raw?.traced)&&raw.traced>=0&&raw.traced<=kittenStars.length?raw.traced:0;
  return {turns,star,traced,dim:traced===kittenStars.length&&raw?.dim===true};
}
export function rotateGlass(s,i,dir){
  if(![0,1].includes(i)||![-1,1].includes(dir))return false;
  s.turns[i]=(s.turns[i]+dir+5)%5;return true;
}
export function takeGlass(s){
  if(s.star!=='tile'||!aligned(s))return false;
  s.star='carried';return true;
}
export function fitGlass(s){
  if(s.star!=='carried')return false;
  s.star='fitted';return true;
}
export function traceStar(s,i){
  if(s.star!=='fitted'||complete(s)||s.traced!==i)return false;
  s.traced++;return true;
}
export const indoorWeather=condition=>['rain','snow','clouds'].includes(condition);
