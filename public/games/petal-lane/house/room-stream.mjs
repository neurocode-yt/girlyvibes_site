// The shell is always ready. Stage interior instance buffers separately,
// keeping the same groups, live hinge transforms and guest state on return.
// Level -1 is the vault, 0 is the hall and 3 is the roof.
export function roomStream(interiors){
  const work=interiors.map(()=>[]),pending=new Set(),levels=new Map();
  let built=0,total=0;
  interiors.forEach((group,i)=>levels.set(group,i));
  function stage(parent,build){
    let node=parent;
    while(node&&!levels.has(node))node=node.parent;
    if(!node){build();return}
    work[levels.get(node)].push(build);total++;
  }
  function preload(f){
    if(work[f+1]?.length)pending.add(f+1);
  }
  function prepare(i,count){
    const queue=work[i];
    const n=Math.min(count,queue.length);
    for(let j=0;j<n;j++)queue[j]();
    queue.splice(0,n);built+=n;
    if(!queue.length)pending.delete(i);
    return n;
  }
  function update(p,floors,open){
    // Beyond the closed front wall, keep the real suite window and roof
    // furnished. The hall and gallery wake before the camera-aware doors
    // start opening at 25.1, even on a sprint from the garden.
    // The rear terrace has a ballroom opening and both walk-out levels.
    const court=p.z>26.4&&p.y<=0&&open<.001;
    for(let i=0;i<interiors.length;i++){
      const visible=floors[i].visible&&(!court||i===3||i===4)&&!(i===0&&p.z>17.2);
      if(visible&&work[i].length)prepare(i,Infinity);
      interiors[i].visible=visible;
    }
    // Arriving from the valley can cross the arch at running speed.
    // Spread the next floor over multiple frames, with synchronous fallback
    // for an instant preview, fast lift or restored page at the threshold.
    if(p.z>=26.4&&p.z<35){preload(0);preload(1)}
    if(Math.abs(p.x)>15&&p.z<1&&p.z> -17){
      preload(p.floor+1);preload(p.floor-1);
    }
    if(p.x< -10&&p.z< -8)preload(-1);
    if(p.z< -11&&p.floor<=0)preload(p.floor===0?-1:0);
    // At low frame rates a fixed batch count leaves hundreds of jobs on
    // the last frame. Budget for a full-speed approach at 20 fps.
    let budget=8;
    if(court&&p.z<35){
      const frames=Math.max(1,Math.floor((p.z-26.4)/.31));
      budget=Math.max(budget,Math.ceil((work[1].length+work[2].length)/frames));
    }
    for(const i of pending){
      budget-=prepare(i,budget);
      if(!budget)break;
    }
  }
  return {stage,preload,update,interiors,
    get built(){return built},get total(){return total},
    ready:f=>!work[f+1]?.length};
}
