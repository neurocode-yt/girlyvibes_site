// Three direct choices, no inferred profile. Unfinished cuts and framed
// copies are independent so editing never alters the picture upstairs.
export const goals=['dream','school','calm','free'];
export const windows=['rose','lilac','mint'];
export const guides=['maryam','kitten','ribbon'];
export function welcomeSave(w){
  return goals.includes(w?.goal)&&windows.includes(w.window)&&guides.includes(w.guide)
    ?{goal:w.goal,window:w.window,guide:w.guide}:null;
}
const index=(n,count)=>Number.isInteger(n)&&n>=0&&n<count?n:0;
export const maxLayers=12;
export const shapes=[
  ['Daisy','أقحوانة'],['Tulip','توليب'],['Leaf','ورقة'],['Butterfly','فراشة'],['Sun','شمس']
];
export const colors=[['Coral','مرجاني'],['Lilac','ليلكي'],['Mint','نعناعي']];
export const fishes=[['Peach','خوخة',0xff9365],['Sky','سما',0x62c4ef],['Violet','بنفسجة',0xc197fa]];
function layers(raw){
  if(!Array.isArray(raw))return [];
  return raw.slice(0,maxLayers).filter(p=>p&&Number.isInteger(p.pattern)&&p.pattern>=0&&p.pattern<15)
    .map(p=>({pattern:p.pattern,cell:index(p.cell,9),turn:index(p.turn,8)}));
}
export function dreamSave(raw){
  const draft=layers(raw?.draft),print=layers(raw?.print),hung=layers(raw?.hung);
  return {open:raw?.open===true,draft,print,hung,pattern:index(raw?.pattern,15),
    cut:index(raw?.cut,4),selected:index(raw?.selected,draft.length)};
}
export function calmSave(raw){
  return {open:raw?.open===true,rain:index(raw?.rain,4),lamp:index(raw?.lamp,3),
    fish:index(raw?.fish,3),fed:raw?.fed===true,matched:raw?.matched===true};
}
export function cutDot(s,n){
  if(!s.open||n!==s.cut||s.cut===3||s.draft.length>=maxLayers)return false;
  s.cut++;
  return true;
}
export function place(s,cell){
  if(!s.open||index(cell,9)!==cell)return false;
  if(s.cut===3){
    if(s.draft.length>=maxLayers)return false;
    s.selected=s.draft.length;
    s.draft.push({pattern:s.pattern,cell,turn:0});
    s.cut=0;
  }else if(!s.cut&&s.draft[s.selected])s.draft[s.selected].cell=cell;
  else return false;
  return true;
}
export function editLayer(s,action){
  const a=s.draft,i=s.selected;
  if(!a[i]||s.cut||!s.open)return false;
  if(action==='next')s.selected=(i+1)%a.length;
  else if(action==='turn')a[i].turn=(a[i].turn+1)%8;
  else if(action==='remove'){a.splice(i,1);s.selected=Math.max(0,Math.min(i,a.length-1))}
  else if(action==='front'||action==='back'){
    const [part]=a.splice(i,1);
    if(action==='front')a.push(part);else a.unshift(part);
    s.selected=a.indexOf(part);
  }else return false;
  return true;
}
export function frame(s){
  if(!s.open||!s.draft.length||s.cut)return false;
  s.print=layers(s.draft);return true;
}
export function hang(s){
  if(!s.print.length)return false;
  s.hung=layers(s.print);return true;
}
export function matchFish(s,lamp){
  if(index(lamp,3)!==lamp)return false;
  s.lamp=lamp;
  if(s.lamp===s.fish){s.matched=true;return true}
  return false;
}
export const sandTime=20;
export function advanceCalm(v,dt){
  if(!v)return false;
  v.sand=Math.max(0,(v.sand||0)-dt);
  v.food=Math.max(0,(v.food||0)-dt);
  if(v.leaf)v.phase=((v.phase||0)+dt)%8;
  if(v.running&&!v.sand){v.running=false;return true}
  return false;
}
