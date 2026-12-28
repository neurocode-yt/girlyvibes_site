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
  const complete=[false,false,false];
  function observe({floor,flight},moving,nearby,book){
    if(moving||flight)return;
    if(guest!==book.active){guest=book.active;lastFloor=undefined;held=0}
    const now=carried(book.data);
    if(nearby==='guest')complete[0]=true;
    if(floor>lastFloor&&(held&now))complete[1]=true;
    if(nearby==='telescope')complete[2]=true;
    lastFloor=floor;held=now;
  }
  return {observe,complete};
}
