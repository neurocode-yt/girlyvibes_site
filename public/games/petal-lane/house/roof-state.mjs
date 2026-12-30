import {restoreClock} from './clock-plan.mjs';
import {currentPattern,restorePattern} from './lantern-show.mjs';
import {restoreDial} from './sundial-plan.mjs';
import {themes,litIndices,petalMask} from './petals.mjs';
// Only explicit choices are saved. Older house saves have no roof object.
const names=[
  ['Lilac','ليلكي'],['Rose','وردي'],['Apricot','مشمشي'],['Honey','عسلي'],
  ['Mint','نعناعي'],['Sky','سماوي'],['Iris','سوسني'],['Peony','فوشيا'],
];
export const jewels=themes.map((t,i)=>[t[2],...names[i]]);
export const stars=[[-.74,.38],[0,-.42],[.74,.38]];
const limit=(n,min,max,fallback)=>Number.isFinite(n)?Math.max(min,Math.min(n,max)):fallback;
const integer=(v,max,fallback=-1)=>Number.isInteger(v)&&v>=0&&v<=max?v:fallback;
export function restoreRoof(raw){
  const old=raw||{};
  const beds=themes.map((_,i)=>({
    color:integer(old.beds?.[i]?.color,7),turn:integer(old.beds?.[i]?.turn,7,0)
  }));
  return {
    clock:restoreClock(old.clock),
    dial:restoreDial(old.dial),
    tile:integer(old.tile,7),open:old.open===true,links:integer(old.links,7,0),
    az:limit(old.az,-1,1,0),alt:limit(old.alt,-1,1,0),focus:limit(old.focus,0,1,.55),
    beds,pattern:old.pattern===true||beds.every(b=>b.color>=0),
    lastShow:restorePattern(beds,old.lastShow),
  };
}
export function earnedColors(data){
  return litIndices(petalMask(data));
}
export function setLantern(r,i,color){
  if(!r.beds[i]||!Number.isInteger(color)||color< -1||color>7)return;
  r.beds[i].color=color;
  // Replanting a pot never takes away the guest's Calm petal.
  const pattern=currentPattern(r.beds);
  if(pattern){r.pattern=true;r.lastShow=pattern}
}
export function turnLantern(r,i,direction){
  const lamp=r.beds[i];
  if(lamp?.color>=0){
    lamp.turn=(lamp.turn+(direction<0?7:1))%8;
    r.lastShow=currentPattern(r.beds)??r.lastShow;
  }
}
export function aim(r,x,y){
  r.az=limit(x,-1,1,0);r.alt=limit(y,-1,1,0);
}
export function aimedStar(r,indoor=false){
  if((!indoor&&!r.open)||Math.abs(r.focus-.55)>.18)return -1;
  return stars.findIndex(([x,y])=>Math.hypot(r.az-x,r.alt-y)<.18);
}
export function linkStar(data,indoor=false){
  const i=aimedStar(data.roof,indoor);
  if(i<0)return false;
  data.roof.links|=1<<i;
  if(data.roof.links===7)data.bow=true;
  return true;
}
export function angles(az,alt){
  return [-az*.46,.66+alt*.265];
}
