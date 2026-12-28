// A guest's ribbon is always in exactly one place. The small lock opens the
// side panel only. Walking and riding through the arch never require a key.
export const gateSpot=[0,0,34.4];
export const atGate=p=>p.floor===0&&Math.abs(p.x)<4.18&&p.z>=32.12;
export function gateSave(raw){
  const stand=raw?.stand===true;
  return {stand,pouch:stand&&raw?.pouch===true,latch:raw?.latch===true,
    bow:raw?.bow===true,ribbon:['hand','west','east'].includes(raw?.ribbon)?raw.ribbon:'pouch'};
}
export function gateAction(s,v,id){
  switch(id){
    case 'latch':s.latch=!s.latch;break;
    case 'key':v.view=s.latch?'peek':'gate';v.locked=!s.latch;return true;
    case 'bow':s.bow=!s.bow;break;
    case 'bell':v.ring=(v.ring||0)+1;break;
    case 'stand':s.stand=!s.stand;if(!s.stand)s.pouch=false;break;
    case 'pouch':if(!s.stand)return false;s.pouch=!s.pouch;break;
    case 'take':if(!s.pouch||s.ribbon!=='pouch')return false;s.ribbon='hand';break;
    case 'west':case 'east':
      if(s.ribbon!=='hand')return false;
      s.ribbon=id;v.view='window';v.wave=true;break;
    case 'untie':
      if(!['east','west'].includes(s.ribbon))return false;
      s.ribbon='hand';break;
    case 'put':
      if(s.ribbon!=='hand'||!s.pouch)return false;
      s.ribbon='pouch';break;
    default:return false;
  }
  v.locked=false;return true;
}
