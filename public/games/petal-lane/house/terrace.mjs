// The west landing meets the Grand Hall. The east landing meets the archive.
// Use one height function for stonework, rails, walkers and their shadows.
export const terrace={end:20,edge:24,front:-23,back:-29};
export function terraceHeight(x,rise){
  return -rise*Math.max(0,Math.min(1,(x+terrace.end)/(terrace.end*2)));
}
export function terraceWalls(block,rise){
  const {front,back}=terrace;
  for(const side of [-1,1]){
    // Upper rail opens on the left, lower rail opens on the right.
    const y=side>0?0:-rise;
    block(side*2,front,44,.18,y,1.3);
    block(side*24,(front+back)/2,.2,6,-rise,6.1);
    // A camera below the terrace cannot look up through its underside.
    block(side*12,-20,24,6,-.22,.22);
  }
  block(0,back,48,.22,-rise,6.1);
}
export function walkTerrace(p,x,z,rise){
  const {front,back,end,edge}=terrace;
  if(p.floor>0||p.z>=front&&z>=front)return false;
  const pad=.48;
  if(p.z>=front){
    const west=p.floor===0;
    if(west?x> -end-pad:x<end+pad)return false;
  }
  x=Math.max(-edge+pad,Math.min(edge-pad,x));
  if(p.z>front-pad && p.z<front){
    // Clear the end post before turning along the incline.
    x=p.x<0?Math.min(x,-end-pad):Math.max(x,end+pad);
  }
  if(Math.abs(x)<end+pad)z=Math.min(z,front-pad);
  p.x=x;p.z=Math.max(back+pad,z);
  p.y=terraceHeight(x,rise);
  p.floor=x<0?0:-1;
  return true;
}
