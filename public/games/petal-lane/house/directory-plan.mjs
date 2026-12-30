import {byRoom} from './floorplan.mjs';

// All 30 rooms plus useful secondary stops. Gallery rooms have walking targets.
// The guest keeps the last stamp, never a route or a position.
export const directory=[
  ['archive','grotto','theatre','vaultShelf'],
  ['library','pantry','kitchen','flowers','fountain','desk','gate','winter','cafe','talks','ballroom','storyShelf'],
  ['school','salon','pins','post','mailbox','musicBox','dream','calm'],
  ['suite','bed','tea','nursery','studio','loft','wardrobe','braids','vanity','alcove'],
  ['telescope','clock','sundial','bridge','lanterns','swing','pavilion']
];
// Use the same numbers on the scroll, the accessible list and the floors.
// Secondary stations keep a letter even as the two hidden stops are found.
const extra=directory.flat().filter(id=>!byRoom[id]);
export const stopNumber=id=>byRoom[id]?String(byRoom[id].number).padStart(2,'0'):String.fromCharCode(65+extra.indexOf(id));
export const stopName=(id,lang,title)=>byRoom[id]?.[lang]||title(id);
const shelf=id=>id==='storyShelf'||id==='vaultShelf';
export function directoryRows(f,discovered){
  return directory[f+1].filter(id=>discovered||!shelf(id));
}
export function restoreStamp(raw,discovered){
  return typeof raw==='string'&&directory.some(a=>a.includes(raw))&&(discovered||!shelf(raw))?raw:null;
}
export function directoryView(data){
  const marked=restoreStamp(data.stamp,data.passage?.found);
  const floor=marked?directory.findIndex(a=>a.includes(marked))-1:0;
  return {stage:'roll',roll:0,press:0,selected:marked||'library',floor,petal:-1,actions:{}};
}
export function chooseStop(v,level,id,discovered){
  if(!['browse','stamped'].includes(v.stage)||!directory[level+1])return false;
  const rows=directoryRows(level,discovered);
  if(id!==null&&!rows.includes(id))return false;
  v.floor=level;v.selected=id??rows[0];v.stage='browse';v.petal=-1;v.press=0;
  return true;
}
export function pressStamp(v,data){
  if(v.stage!=='browse'||!directoryRows(v.floor,data.passage.found).includes(v.selected))return false;
  v.stage='press';v.press=0;return true;
}
// Ink touches paper at the bottom of the stroke. Cancelling before that
// instant leaves the earlier destination untouched.
export function advanceMap(v,data,dt,still,save){
  if(!v)return false;
  if(v.stage==='roll'){
    v.roll=still?1:Math.min(1,v.roll+dt*1.25);
    if(v.roll<1)return false;
    v.stage='browse';return true;
  }
  if(v.stage==='press'){
    const before=v.press;
    v.press=still?1:Math.min(1,before+dt*1.32);
    if(before<.5&&v.press>=.5){
      data.stamp=v.selected;save();
    }
    if(v.press<1)return false;
    v.stage='stamped';return true;
  }
  return false;
}
