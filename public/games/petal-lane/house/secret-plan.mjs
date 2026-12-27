// The two landings belong to one continuous nine-metre flight. The pivot
// books open IN toward the landing. Both approaches stay clear as they move.
export const stairX=-15.26;
export const secretFlight={center:()=>stairX,level:-1,side:-1,width:2.48,start:0,end:-9,secret:true};
export const secretSpots={
  musicBox:[1,0,-7.26],vaultShelf:[-1,stairX,2.04],storyShelf:[0,stairX,-11.04],
};
export function nearSecret(p,id){
  const [f,x,z]=secretSpots[id];
  if(p.floor!==f||Math.abs(p.x-x)>(id==='musicBox'?1.8:1.34))return false;
  const approach=(p.z-z)*(id==='vaultShelf'?1:-1);
  return approach>0&&approach<=(id==='musicBox'?2.75:1.98);
}
export function restorePassage(raw,filed=0){
  const number=(n,max)=>Number.isInteger(n)&&n>=0&&n<=max?n:0;
  const turns=number(raw?.turns,3),page=number(raw?.page,2);
  const found=turns===3||filed>0||raw?.found===true;
  return {turns,page,found,open:found&&raw?.open===true};
}
export function guardPassage(block,rise){
  for(const side of [-1,1])block(stairX+side*1.445,-4.5,.256,13.48,-rise,2*rise);
  // Solid walls behind the blind ends, across both storeys only on the sides.
  block(stairX,-11.04,2.92,.334,-rise,rise);
  block(stairX,2.04,2.92,.334,0,rise);
  block(0,-7.26,3.51,1.24,rise,1.45);
  const gates=[block(stairX,2.04,2.81,.36,-rise,rise),block(stairX,-11.04,2.81,.36,0,rise)];
  // Space occupied by the open leaves. The centre stays clear for the tray.
  for(const side of [-1,1])for(const level of [-1,0]){
    block(stairX+side*1.232,level<0?1.415:-10.415,.322,1.392,rise*level,rise);
  }
  const adjacent=q=>q&&q.y<=.2&&q.y>=-rise-.2&&Math.abs(q.x-stairX)<1.83&&q.z>=-11.63&&q.z<=2.63;
  const state={angle:0,passable:false,update(s,p,cat,dt,reduced){
    // Keep an occupied route clear even when switching to a new guest mid-flight.
    const hold=state.passable&&(adjacent(p)||adjacent(cat));
    const target=s.open||hold?1:0;
    const delta=Math.min(dt*1.085,Math.abs(target-state.angle));
    state.angle=reduced?target:state.angle+Math.sign(target-state.angle)*delta;
    state.passable=state.angle===1;
    for(const gate of gates){
      gate.h=state.passable?0:rise;gate.camera=!state.passable;
    }
    return state.angle;
  }};
  return state;
}
export const albums=[
  {room:'library',name:['The reading bell','جرس القراءة'],hint:['In the library, turn your back to the reading desk. Look for three brass stars.','في المكتبة، قفي وظهرك إلى مكتب القراءة. ابحثي عن ثلاث نجمات نحاسية.']},
  {room:'archive',name:['The wax seal','الختم الشمعي'],hint:['File a letter in the garden vaults. Its tray also releases the hidden latch.','رتّبي رسالة في الأرشيف السفلي. ستفتح صينيّتها المزلاج المخفي أيضًا.']},
  {room:'fountain',name:['A leaf on water','ورقة على الماء'],hint:['Follow the little boat around the fountain and look under the spray.','اتبعي القارب الصغير حول النافورة وانظري تحت الرذاذ.']},
];
export function passageView(){
  return {action:'',t:0,prior:0,commands:{}};
}
export function playPart(s,v,action){
  if(v.action)return false;
  if(action==='page'){
    v.prior=s.page;s.page=(s.page+1)%albums.length;
  }else if(action==='wind'){
    v.prior=s.turns;s.turns=s.turns===3?1:s.turns+1;
    if(s.turns===3)s.found=true;
  }else if(action==='unlock'){
    if(!s.found||s.open)return false;
    s.open=true;
  }else return false;
  v.action=action;v.t=0;return true;
}
export function advancePart(v,dt,still,angle){
  if(!v?.action)return false;
  v.t=v.action==='unlock'?angle:still?1:Math.min(1,v.t+dt*(v.action==='page'?1.31:1.06));
  if(v.t<1)return false;
  v.action='';return true;
}
