// Opt-in test runs keep no permanent saves, routes, player names or guest data.
export function temporaryStore(){
  const values=new Map();
  return {
    getItem:key=>values.get(key)??null,
    setItem:(key,value)=>values.set(key,String(value)),
    removeItem:key=>values.delete(key),
  };
}

// One flag per item. A delivery only counts if the same item made the trip.
function carried(d){
  return (d.items.tray.held?1:0)|(d.items.flower.held?2:0)|(d.charm==='held'?4:0)|
    (d.study.sticker==='pocket'?8:0)|(d.grotto.star==='carried'?16:0)|(d.cafe.carry?32:0);
}

export function tasks(){
  let guest,lastFloor,held=0;
  const results=['kitten','carry','telescope'].map(goal=>({
    goal,reached:false,guideOpened:false,stuck:null,wrongTurn:null,outcome:null,
  }));
  let index=0;
  function observe({floor,flight},moving,nearby,book,step){
    const task=results[index];
    if(!task||task.reached||moving||flight)return;
    if(step==='guide')task.guideOpened=true;
    if(guest!==book.active){guest=book.active;lastFloor=undefined;held=0}
    const now=carried(book.data);
    task.reached=index===0?nearby==='guest':index===1?floor>lastFloor&&!!(held&now):nearby==='telescope';
    lastFloor=floor;held=now;
  }
  function finish(outcome){
    const task=results[index];
    if(!task||!(task.reached?['alone','helped']:['unfinished']).includes(outcome))return false;
    task.outcome=outcome;index++;
    // Start the next task from a fresh observation, even if the player
    // happened to carry an item or visit the roof on an earlier task.
    lastFloor=undefined;held=0;
    return true;
  }
  return {observe,finish,results,get index(){return index},get current(){return results[index]}};
}
