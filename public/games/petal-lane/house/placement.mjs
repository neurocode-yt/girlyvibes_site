// Coordinates are table-local metres. Moving a room in the floor plan carries
// its saved objects with it. A held item remembers its last resting place.
export const tables={
  kitchen:[0,15.6,6.5], flowers:[0,3.69,10.7],
  tea:[2,5.8,9.3], pavilion:[3,4.85,12],
};
export const top=1.01, vase={x:.73,z:-.12};
const origins={tray:'kitchen',flower:'flowers'};
export const pieces=Object.keys(origins);
export const heldItem=items=>pieces.find(id=>items[id].held);
const initial=(id,room=origins[id])=>({
  id,room,held:false,x:id==='tray'?-.27:vase.x,y:top,z:id==='tray'?0:vase.z,turn:0,
});
// Keep the serving board, including both handles, on the inlay and out of
// the vase. The bouquet fits the neck of any vase, even on a full table.
export function valid(item){
  if(!item||!pieces.includes(item.id)||!Object.hasOwn(tables,item.room)||
    !Number.isInteger(item.turn)||item.turn<0||item.turn>7||item.y!==top||
    !Number.isFinite(item.x)||!Number.isFinite(item.z))return false;
  if(item.id==='flower')return item.x===vase.x&&item.z===vase.z;
  const a=item.turn*Math.PI/4,c=Math.abs(Math.cos(a)),s=Math.abs(Math.sin(a));
  const w=.36*c+.21*s,d=.21*c+.36*s;
  return item.x-w>=-1.13&&item.x+w<=.48&&Math.abs(item.z)+d<=.55;
}
export function restoreItems(saved){
  const items={};
  let occupied=false;
  for(const id of pieces){
    const record=saved?.[id],item=initial(id);
    if(record?.id===id&&valid(record)){
      for(const k of ['room','x','z','turn'])item[k]=record[k];
      item.held=!occupied&&record.held===true;
      occupied ||= item.held;
    }
    items[id]=item;
  }
  return items;
}
export function pickUp(items,room,id){
  if(!pieces.includes(id)||heldItem(items)||items[id].room!==room)return false;
  items[id].held=true;
  return true;
}
export function preview(item,room){
  return {...(item.room===room?item:initial(item.id,room)),turn:item.turn,held:false};
}
export function putDown(items,room,draft){
  if(!valid(draft)||draft.room!==room||draft.held||heldItem(items)!==draft.id)return false;
  items[draft.id]={...draft};
  return true;
}
export function resetItem(items,id){
  if(pieces.includes(id))items[id]=initial(id);
}
