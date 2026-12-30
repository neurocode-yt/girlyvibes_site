// Eight evenly spaced petals. Six brass wheel detents between petals.
// A side jet nudges the leaf by one petal, in either direction.
const wrap=(n,cycle)=>(n%cycle+cycle)%cycle;
const valid=(n,total,initial)=>Number.isInteger(n)&&n>=0&&n<total?n:initial;
export const harbour=2;
export function restoreCourt(raw){
  return {leaf:valid(raw?.leaf,8,0),wheel:valid(raw?.wheel,48,46),mark:raw?.mark===true};
}
export const aligned=c=>c.wheel%6===0;
export const docked=c=>c.leaf===harbour;
export function push(c,part,dir,on){
  if(!on||!['leaf','wheel'].includes(part)||![-1,1].includes(dir))return false;
  c[part]=wrap(c[part]+dir,part==='leaf'?8:48);return true;
}
// Exponential arrival lets another pulse change course before the first
// ends. Unwrap the short arc across the seam, then settle at an exact stop.
export function current(){
  const state={leaf:0,wheel:46};
  return (c,dt,snap)=>{
    const pose={};
    for(const [key,n] of [['leaf',8],['wheel',48]]){
      const delta=wrap(c[key]-state[key]+n/2,n)-n/2;
      const step=delta*(1-Math.exp(-(key==='leaf'?5:9)*dt));
      state[key]=(snap||Math.abs(delta-step)<.008)?c[key]:wrap(state[key]+step,n);
      pose[key]=state[key]*2*Math.PI/n;
      if(key==='leaf')pose.thrust=snap?0:Math.max(-1,Math.min(1,delta*2));
    }
    pose.ready=state.leaf===c.leaf&&state.wheel===c.wheel&&docked(c)&&aligned(c);
    return pose;
  };
}
