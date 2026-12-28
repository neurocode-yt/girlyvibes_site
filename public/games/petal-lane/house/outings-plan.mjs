import {restoreFlight} from './flight-plan.mjs';

// All positions share the house's local metre grid. The box office and
// terrace stay separate from the existing poster interaction and ramp.
export const tables=[[-19,31.4],[-12.1,31.4],[-15.55,34.49]];
export const outings={
  tickets:[-1,-22.33,8.28],theatre:[-1,-17.35,12.7],cafe:[0,-15.55,25.5],
  ...Object.fromEntries(tables.map(([x,z],i)=>['table'+(i+1),[0,x,z]])),
};
export const labels={
  theatre:['Lantern Theatre','مسرح الفوانيس'],tickets:['Ticket booth','شبّاك التذاكر'],
  cafe:['Pookie Boba Café','مقهى بوكي بوبا'],
  table1:['Terrace table 1','طاولة الشرفة ١'],table2:['Terrace table 2','طاولة الشرفة ٢'],table3:['Terrace table 3','طاولة الشرفة ٣'],
};
export const audience=p=>p.floor===-1&&p.x< -12.14&&p.z>10.57;
export function reach(p,id){
  if(p.floor!==outings[id][0])return false;
  if(id==='tickets')return p.x< -19.91&&p.z>6.68&&p.z<10.48;
  if(id==='theatre')return audience(p)&&p.z<15.54;
  if(id==='cafe')return p.z>26.18&&p.z<28.66&&Math.abs(p.x+15.55)<3.11;
  const [,x,z]=outings[id];
  return Math.hypot(p.x-x,p.z-z)<2.18;
}
export function waypoint(id){
  const [,x,z]=outings[id];
  if(id==='tickets')return [x+1.61,z];
  if(id==='theatre')return [x,11.49];
  return [x,z+(id==='cafe'?1.94:-1.61)];
}
export const theatreWalls=[
  [-21.26,10.56,5.08,.24],[-14.06,10.56,3.84,.24],
  [-12.14,11.21,.24,1.54],[-12.14,16.096,.24,1.388],
];
export function protectOutings(block,rise){
  for(const a of theatreWalls)block(...a,-rise,rise);
  block(-22.33,8.28,1.52,2.99,-rise,3.84);
  block(-17.35,12.7,6.31,1.19,-rise,1.56);
  block(-17.35,16.09,10.86,1.42,-rise,4.78);
  block(-15.55,24.38,8.16,3.8,-.96,4.23);
  for(const [x,z] of tables){
    block(x,z,1.52,1.52,-.96,1.63);
    block(x,z+1.13,1.01,.79,-.96,1.43);
  }
}
const choice=(x,n=3)=>Number.isInteger(x)&&x>=0&&x<n?x:null;
export function theatreSave(raw){
  const torn=raw?.torn===true;
  return {lights:choice(raw?.lights)??0,flight:restoreFlight(raw?.flight),torn,down:torn&&raw.down===true,open:torn&&raw.open===true,focus:torn?choice(raw.focus,5)??0:0};
}
export function theatreAction(s,id){
  if(id==='tear'&&!s.torn)s.torn=true;
  else if(!s.torn)return false;
  else if(id==='lights')s.lights=(s.lights+1)%3;
  else if(id==='seat')s.down=!s.down;
  else if(id==='drape')s.open=!s.open;
  else if(id==='dial')s.focus=(s.focus+1)%5;
  else if(id==='back')s.focus=(s.focus+4)%5;
  else if(id==='return')Object.assign(s,theatreSave({flight:s.flight,lights:s.lights}));
  else return false;
  return true;
}
// Cup motif, tea flavour, pearl colour and delivery stop. A player can
// always inspect a mismatch, then remake the cup without losing the order.
export const orders=[
  {cup:0,tea:1,pearls:0,table:2},{cup:2,tea:0,pearls:1,table:1},{cup:1,tea:2,pearls:0,table:3},
];
export const delivery=s=>'table'+orders[s.order].table;
export const mismatch=s=>['cup','tea','pearls'].find(key=>s[key]!==orders[s.order][key]);
export function cafeSave(raw){
  const order=choice(raw?.order)??0,cup=choice(raw?.cup),tea=cup===null?null:choice(raw?.tea);
  const full=tea!==null&&raw.full===true,pearls=full?choice(raw.pearls,2):null;
  const s={order,cup,tea,full,pearls};
  s.sealed=pearls!==null&&!mismatch(s)&&raw.sealed===true;
  s.served=s.sealed&&raw.served===true;
  s.carry=s.sealed&&!s.served&&raw.carry===true;
  return s;
}
export function mix(s,id,i){
  if(id==='next'&&s.served)Object.assign(s,cafeSave({order:(s.order+1)%orders.length}));
  else if(s.served)return false;
  else if(id==='reset')Object.assign(s,cafeSave({order:s.order}));
  else if(id==='serve'&&s.carry&&orders[s.order].table===i){s.carry=false;s.served=true}
  else if(id==='carry'&&s.sealed)s.carry=!s.carry;
  else if(s.sealed)return false;
  else if(id==='cup'&&!s.full&&choice(i)!==null)s.cup=i;
  else if(id==='tea'&&s.cup!==null&&!s.full&&choice(i)!==null)s.tea=i;
  else if(id==='pour'&&s.tea!==null&&!s.full)s.full=true;
  else if(id==='pearls'&&s.full&&choice(i,2)!==null)s.pearls=i;
  else if(id==='seal'&&!mismatch(s))s.sealed=true;
  else return false;
  return true;
}
