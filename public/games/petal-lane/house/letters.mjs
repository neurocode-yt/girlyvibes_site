// Local notes from the house. Channel cards remain unpublished.
export const letters=[
  {id:'a',season:['Spring','الربيع'],subject:['Nature','الطبيعة'],object:['Bean','حبّة فاصوليا'],tint:0xec8fae,
    note:['My first shoot opened on the spring equinox. I pressed its twin, a little bean, into the garden journal.','ظهرت نبتتي الأولى يوم الاعتدال الربيعي. احتفظت بأختها، حبّة فاصوليا صغيرة، في دفتر الحديقة.']},
  {id:'b',season:['Winter','الشتاء'],subject:['Friendship','الصداقة'],object:['Letter','رسالة'],tint:0xb8a1eb,
    note:['A letter from my friend reached me on the coldest day of winter. She drew our two houses on the same street.','وصلتني رسالة من صديقتي في أبرد أيام الشتاء. رسمت بيتينا في شارع واحد.']},
  {id:'c',season:['Summer','الصيف'],subject:['Making','الإبداع'],object:['Boat','قارب'],tint:0x7bceb5,
    note:['On the first day of summer I made a tiny sail. Now my leaf boat can cross the fountain.','في أوّل أيام الصيف صنعت شراعًا صغيرًا. الآن يستطيع قارب الورقة عبور النافورة.']},
];
export const orders={season:[2,0,1],subject:[1,2,0],object:[0,1,2]};
export const archiveSpot=[-1,6,-16.29];
export function restoreArchive(raw){
  const filed=Number.isInteger(raw?.filed)&&raw.filed>=0&&raw.filed<=3?raw.filed:0;
  return {filed,by:typeof raw?.by==='string'&&Object.hasOwn(orders,raw.by)?raw.by:'season',opened:filed<3&&raw?.opened===true,mark:raw?.mark===true};
}

// Keep each physical part at a hard stop before releasing the next.
// The drawer, flap and letter return to safe positions on Escape.
export function archiveView(data){
  return {stage:data.filed===3?'filed':'ladder',at:Math.min(data.filed,2),
    rail:0,slide:0,draw:0,lift:0,flap:data.opened?1:0,file:0,by:data.by,hint:false};
}
export function archiveStep(v,data,dt,reduced){
  const move=(key,value,rate)=>{
    const change=value-v[key];
    v[key]+=Math.sign(change)*(reduced?Math.abs(change):Math.min(Math.abs(change),dt*rate));
    return Math.abs(v[key]-value)<1e-7;
  };
  if(v.stage==='rolling'&&move('slide',v.rail,1.16))v.stage='ready';
  else if(v.stage==='opening'&&move('draw',1,1.45))v.stage='drawer';
  else if(v.stage==='lifting'&&move('lift',1,1.48))v.stage='closing';
  else if(v.stage==='closing'&&move('draw',0,1.9))v.stage=data.opened?'read':'seal';
  else if(v.stage==='breaking'&&move('flap',1,1.25))v.stage='read';
  else if(v.stage==='folding'&&move('flap',0,2))v.stage='filing';
  else if(v.stage==='filing'&&move('file',1,1.11))v.stage='filed';
  else return false;
  return true;
}
export function fileLetter(v,data,index){
  if(v.stage!=='read'||!data.opened||v.at!==data.filed||data.filed>=3)return false;
  if(orders[v.by]?.[index]!==data.filed){v.hint=true;return false}
  v.hint=false;v.stage='folding';data.filed++;data.opened=false;
  return true;
}
