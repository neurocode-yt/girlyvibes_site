// House previews are temporary. The held time, valley forecast and guest
// record are never written by this controller.
export const forecasts=[
  ['auto','Valley sky','طقس الوادي'],['clear','Sunshine','مشمس'],
  ['clouds','Clouds','غائم'],['rain','Rain','ممطر'],['snow','Snow','ثلج']
];
export function forecast(value){
  return forecasts.some(([key])=>key===value)?value:'auto';
}
// A single exposure test drives both renderers and the footprint trail.
// Coordinates use the house frame, including the slope down to the court.
export function sheltered(p,awning){
  if(p.y>=14.35){
    return !!awning&&p.x>.29&&p.x<6.71&&p.z>10.1&&p.z<13.91;
  }
  if(Math.abs(p.z)<=17.2||p.flight)return true;
  if(p.y>8)return false;
  if(p.z>17&&p.z<21.4&&Math.abs(p.x)<9)return true;
  if(p.x>-8.88&&p.x< -4.92&&p.z>=19.2&&p.z<=28.23)return true;
  if(Math.abs(p.x-15.7)<5&&Math.abs(p.z-28.3)<5)return true;
  if(Math.abs(p.x+15.55)<4.6&&p.z>22.1&&p.z<27.5)return true;
  return false;
}
// Follow the kitten's actual steps. Don't interpolate across a closed door,
// a lift transition, or a newly loaded guest. Bound memory on long walks.
export function pawTrail(limit=32){
  let last=null,side=1,sky='',elapsed=0;
  const prints=[];
  function clear(){prints.length=0;last=null}
  function update(p,dt,weather,awning){
    if(weather!==sky){clear();sky=weather}
    if(weather!=='rain'&&weather!=='snow')return prints;
    elapsed+=dt;
    const life=weather==='snow'?23:6;
    while(prints.length&&elapsed-prints[0].when>life)prints.shift();
    if(!p||sheltered(p,awning)){last=null;return prints}
    if(!last){last={...p};return prints}
    const dx=p.x-last.x,dz=p.z-last.z,d=Math.hypot(dx,dz);
    if(d<.31)return prints;
    if(d<.96&&Math.abs(p.y-last.y)<.09){
      const pos={x:p.x+side*.075*dz/d,z:p.z-side*.075*dx/d,y:p.y+.025,
        yaw:Math.atan2(dx,dz),when:elapsed,life};
      if(!sheltered(pos,awning)){
        prints.push(pos);side*=-1;
        if(prints.length>limit)prints.shift();
      }
    }
    last.x=p.x;last.y=p.y;last.z=p.z;
    return prints;
  }
  return {update,prints,clear,get time(){return elapsed}};
}
