// The last complete planting is kept even while a guest changes one pot.
// Each value records a shade turn and a jewel index, both in the range 0–7.
export function currentPattern(beds){
  if(beds?.length!==8||!beds.every(b=>b.color>=0))return null;
  return beds.map(b=>8*b.turn+b.color);
}
export function restorePattern(beds,old){
  return currentPattern(beds)??(Array.isArray(old)&&old.length===8&&
    Array.from(old).every(n=>Number.isInteger(n)&&n>=0&&n<64)?old.slice():null);
}
export function lanternShow(roof,mask){
  const complete=(mask&255)===255;
  const pattern=currentPattern(roof.beds)??roof.lastShow;
  if(!complete&&!pattern)return null;
  // An earned celebration always works, including older guest saves.
  const colors=pattern??Array.from({length:8},(_,i)=>i);
  return {complete,elapsed:0,paused:false,
    lamps:colors.map(n=>({color:n%8,turn:Math.floor(n/8)}))};
}
// One gentle sweep, then a still flower. No repeated flashing.
export function petalLight(time,i,turn,still){
  if(still)return 1;
  const t=Math.max(0,Math.min(1,(time-.32*i-.045*turn)/1.24));
  return Math.min(1,.085+.915*t*t*(3-2*t));
}
export const lanternX=i=>-11.7+(i-3.5)*.69;
export const nearestPot=x=>Math.max(0,Math.min(7,Math.round((x+11.7)/.69+3.5)));
export const showPages=['bloom','glow','lightPath'];
export const nightView=page=>page==='lawn'||showPages.includes(page);
