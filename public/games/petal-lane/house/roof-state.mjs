// Only explicit choices are saved. Older house saves have no roof object.
export const jewels=[
  [0xb388f5,'Lilac','ليلكي'],[0xfd6584,'Rose','وردي'],[0xffa564,'Apricot','مشمشي'],
  [0xffda62,'Honey','عسلي'],[0x66d1ab,'Mint','نعناعي'],[0x64cfee,'Sky','سماوي'],
  [0x879afa,'Iris','سوسني'],[0xf48acb,'Peony','فوشيا'],
];
export const stars=[[-.74,.38],[0,-.42],[.74,.38]];
const limit=(n,min,max,fallback)=>Number.isFinite(n)?Math.max(min,Math.min(n,max)):fallback;
const integer=(v,max,fallback=-1)=>Number.isInteger(v)&&v>=0&&v<=max?v:fallback;
export function restoreRoof(raw){
  const old=raw||{};
  return {
    // Bit 0 is School. Other themes stay unearned until their own activities exist.
    tile:integer(old.tile,7),open:old.open===true,links:integer(old.links,7,0),
    az:limit(old.az,-1,1,0),alt:limit(old.alt,-1,1,0),focus:limit(old.focus,0,1,.55),
    beds:Array.from({length:5},(_,i)=>({
      color:integer(old.beds?.[i]?.color,7),turn:integer(old.beds?.[i]?.turn,7,0)
    })),
  };
}
export function earnedColors(data){
  return data.charm?[0]:[];
}
export function setLantern(r,i,color){
  if(!r.beds[i]||!Number.isInteger(color)||color< -1||color>7)return;
  r.beds[i].color=color;
}
export function turnLantern(r,i,direction){
  const lamp=r.beds[i];
  if(lamp?.color>=0)lamp.turn=(lamp.turn+(direction<0?7:1))%8;
}
export function aim(r,x,y){
  r.az=limit(x,-1,1,0);r.alt=limit(y,-1,1,0);
}
export function aimedStar(r){
  if(!r.open||Math.abs(r.focus-.55)>.18)return -1;
  return stars.findIndex(([x,y])=>Math.hypot(r.az-x,r.alt-y)<.18);
}
export function linkStar(data){
  const i=aimedStar(data.roof);
  if(i<0)return false;
  data.roof.links|=1<<i;
  if(data.roof.links===7)data.bow=true;
  return true;
}
export function angles(az,alt){
  return [-az*.46,.66+alt*.265];
}
