export const pantry=[0,23.12,0];
export const eastWall=24;
export const stops={door:Math.PI*.49,drawer:.53,window:Math.PI*.405};
export const linens=['lilac','rose','mint'];
export function restorePantry(saved){
  return {window:saved?.window===true,linen:linens.includes(saved?.linen)?saved.linen:linens[0]};
}

// All positions are offsets from the inside of the east wall. Account for
// the handle, the full door sweep and the walker radius before moving.
export function hasSpace(p,part){
  if(p.flight||p.floor!==0)return false;
  if(part==='window')return true; // Both leaves swing into the garden.
  const depth=eastWall-p.x,side=Math.abs(p.z);
  if(part==='door')return depth>2.27||side>1.36;
  if(part==='drawer')return depth>2.02||side>1.27;
  return false;
}

export function pantryMotion(){
  const state={door:0,drawer:0,window:0};
  return (dt,editor,window,reduced)=>{
    const targets={door:editor?.door,drawer:editor?.drawer,window};
    const pose={};
    for(const k of Object.keys(state)){
      const end=Number(!!targets[k]),distance=end-state[k];
      // Close the low fronts before giving walking controls back. The glass
      // opens outward and can stay open when the player steps away.
      state[k]=reduced||(!editor&&k!=='window')?end:state[k]+Math.sign(distance)*
        Math.min(Math.abs(distance),dt*(k==='drawer'?2.1:1.48));
      const u=state[k];
      pose[k]=stops[k]*u*u*(3-2*u);
    }
    return pose;
  };
}
