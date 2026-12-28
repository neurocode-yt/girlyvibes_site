// Store the paper display and the child's own moves, never a score or a timer.
export const subjects=[
  {title:['Fractions','الكسور'],task:['Divide a circle','قسّمي دائرة'],aim:['How much is three quarters?','كم تساوي ثلاثة أرباع؟']},
  {title:['Plants','النباتات'],task:['Visit two flowers','زوري زهرتين'],aim:['How does pollen travel?','كيف تنتقل حبوب اللقاح؟']},
  {title:['Geography','الجغرافيا'],task:['Trace a river','تتبّعي نهرًا'],aim:['Where does the stream go?','أين ينتهي الجدول؟']},
];
export const taskOrder=[2,0,1];
export const librarySpot=[0,-15.9,-15.96];
export const cart={rest:2.487,dock:1.97,depth:.948,width:1.424,length:.998,wheel:.102};
export const cartSpot=[0,librarySpot[1]+(cart.rest+cart.dock)/2,librarySpot[2]+cart.depth];
export const atCart=p=>p.floor===0&&Math.abs(p.x-cartSpot[1])<1.01&&p.z>=cartSpot[2]+.48&&p.z<cartSpot[2]+2.08;
const valid=(x,max)=>Number.isInteger(x)&&x>=0&&x<=max;
export function restorePaper(raw){
  return {subject:valid(raw?.subject,2)?raw.subject:0,open:raw?.open===true,
    quarters:valid(raw?.quarters,15)?raw.quarters:0,bee:valid(raw?.bee,2)?raw.bee:0,
    river:valid(raw?.river,3)?raw.river:0};
}
export const pieces=s=>[1,2,4,8].filter(bit=>s.quarters&bit).length;
export const finished=(s,i)=>[pieces(s)===3,s.bee===2,s.river===3][i];
export function turnSubject(s,i){
  if(!valid(i,2))return false;
  s.subject=i;s.open=false;
  return true;
}
export function matchTask(s,i){
  if(i!==s.subject||s.open)return false;
  s.open=true;return true;
}
export function movePaper(s,i){
  if(!s.open||!valid(i,3))return false;
  if(s.subject===0)s.quarters^=1<<i;
  else if(s.subject===1&&i===s.bee&&i<2)s.bee++;
  else if(s.subject===2&&i===s.river&&i<3)s.river++;
  else return false;
  return true;
}
export function repeatPaper(s){
  if(s.subject===0)s.quarters=0;
  if(s.subject===1)s.bee=0;
  if(s.subject===2)s.river=0;
}
// Position of the cart is also used for camera framing and true wheel roll.
export const cartX=t=>cart.rest+(cart.dock-cart.rest)*t;
