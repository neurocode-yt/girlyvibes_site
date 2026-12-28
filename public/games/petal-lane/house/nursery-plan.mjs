// The nursery spans the north-east bay of the suite. Leave the two
// cross-gallery doors on the same axis, away from the tower and lift.
export const crib=[2,6.35,-14.66];
export const nurseryWalls=[
  [4.1,-7.8,2.2,.26],[9.13,-7.8,2.26,.26],
  ...[3.05,10.2].flatMap(x=>[[x,-9.13,.24,2.66],[x,-14.95,.24,3.7]]),
];
export function guardNursery(block,h){
  for(const dims of nurseryWalls)block(...dims,2*h,h);
  block(6.625,-15,6.95,3.48,2*h,2.44);
}
export const nearCrib=p=>p.floor===2&&p.x>3.55&&p.x<9.71&&p.z> -13.27&&p.z< -9.62;
export function nurserySave(s){
  const valid=i=>Number.isInteger(i)&&i>=0&&i<4;
  return {quilt:valid(s?.quilt)?s.quilt:0,flap:s?.flap===true,tucked:s?.tucked===true&&valid(s?.square),
    square:valid(s?.square)?s.square:null,moon:s?.moon!==false,
    skies:Number.isInteger(s?.skies)&&s.skies>=0&&s.skies<16?s.skies:0};
}
// Give every fabric a different melody. Keep the next note visible and
// allow any number of extra taps. Only completed skies go into the save.
export const bells=[['Moon','القمر'],['Heart','القلب'],['Star','النجمة']];
export const lullabies=[[1,0,2],[0,2,1],[2,1,0],[0,1,2]];
export function chime(s,v,i){
  if(!Number.isInteger(i)||!bells[i])return;
  const song=lullabies[s.quilt];
  if(v.notes===song.length)v.notes=0;
  v.note=i;v.strike=(v.strike||0)+1;
  v.miss=i!==song[v.notes||0];
  if(v.miss)return;
  v.notes=(v.notes||0)+1;
  if(v.notes===song.length)s.skies|=1<<s.quilt;
}
export const quilts=[
  ['Rose hearts','قلوب وردية',0xe56889,0xffc4c9],
  ['Lilac moons','أقمار بنفسجية',0x986bc1,0xe3c8ff],
  ['Mint daisies','زهر النعناع',0x48998e,0xadf0d8],
  ['Honey stars','نجوم عسلية',0xd7883c,0xffde90],
];
export function tuck(s){
  s.tucked=!s.tucked;
  if(s.tucked&&s.square===null)s.square=s.quilt;
}
// A second path branches from the last walked position. Follow the same
// bend on the way out so that closing early cannot cut through the rail.
export function visitCot(at){
  const y=9.6;
  const path=[[at.x,at.y,at.z],[8.44,y,-12.32],[8.44,y,-14.74],
    [8.06,y+.07,-14.74],[7.67,y+.34,-14.74],[7.35,y+.49,-14.74],[6.89,y+.49,-14.74]];
  let index=0,d=0,phase=0;
  const dist=i=>Math.hypot(...path[i].map((a,k)=>a-path[i+1][k]));
  return function step(dt,back,still){
    let left=still?Infinity:dt*2.75;
    const end=path.length-1;
    while(left>0){
      if(back&&d<=0){if(!index)break;index--;d=dist(index)}
      if(!back&&index===end)break;
      const n=Math.min(left,back?d:dist(index)-d);
      d+=back?-n:n;
      if(!back&&d>=dist(index)-1e-9){index++;d=0}
      left-=n;phase+=n*9;
    }
    const nap=index===end,done=back&&index===0&&d<=0;
    const a=path[index],b=path[index+1]??a,t=nap?0:d/(dist(index)||1);
    const [x,height,z]=a.map((v,i)=>v+(b[i]-v)*t);
    return {at:{x,y:height,z},yaw:nap?.2:Math.atan2(b[0]-a[0],b[2]-a[2])+(back?Math.PI:0),
      pace:nap||done?0:1,phase,nap,done};
  };
}
