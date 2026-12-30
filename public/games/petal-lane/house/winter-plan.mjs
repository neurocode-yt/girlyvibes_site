// The glasshouse sits on the same court paving as the fountain. North is −Z.
export const gardenOrigin=[15.7,-.96,28.3];
export const winterSpots={winter:[0,15.7,25.18],sill:[2,-6.5,16.16]};
export const inWinter=p=>p.floor===0&&Math.abs(p.x-15.7)<5&&Math.abs(p.z-28.3)<5;
export function guardWinter(block,rise){
  const [X,Y,Z]=gardenOrigin;
  function part(x,z,w,d,h=4.2){block(X+x,Z+z,w,d,Y,h)}
  part(0,-5,10,.19);part(5,0,.19,10);
  part(-5,-2.5,.19,5);part(-5,3.75,.19,2.5);
  for(const sign of [-1,1]){
    part(sign*3.125,5,3.75,.19);
    part(sign*4.15,-2.68,1.25,3.92,1.74);
    part(sign*3.24,4,3.2,1.34,1.58);
  }
  part(4.11,1.34,1.42,3.95,1.66);
  part(0,-3.52,6.98,2.47,1.5);
  block(-6.5,16.35,3.62,.83,rise*2,1.15);
}

const variety=n=>[0,1,2].includes(n)?n:null;
export function winterSave(raw){
  const seed=variety(raw?.seed),wet=seed!==null&&raw?.wet===true;
  const sun=wet&&raw?.sun===true;
  return {seed,wet,sun,vent:raw?.vent===true,gutter:raw?.gutter===true,
    can:['empty','full'].includes(raw?.can)?raw.can:'hook',
    cutting:sun?seed:variety(raw?.cutting),turn:variety(raw?.turn)??0};
}
// Only the glasshouse pump simulates rain. Never advance or write the valley clock.
export function tend(s,action,i){
  switch(action){
    case 'vent':s.vent=!s.vent;break;
    case 'unhook':if(s.can!=='hook')return false;s.can='empty';break;
    case 'gutter':
      s.gutter=!s.gutter;
      if(s.gutter&&s.can==='empty')s.can='full';
      break;
    case 'fill':if(s.can!=='empty')return false;s.can='full';break;
    case 'plant':if(s.wet||variety(i)===null)return false;s.seed=i;break;
    case 'pour':
      if(s.seed===null||s.wet||s.can!=='full')return false;
      s.wet=true;s.can='empty';break;
    case 'sun':
      if(!s.wet||s.sun||!s.vent)return false;
      s.sun=true;s.cutting=s.seed;s.turn=0;break;
    case 'restart':
      if(!s.sun)return false;
      s.wet=s.sun=false;s.can='hook';s.gutter=false;s.seed=null;break;
    case 'turn':
      if(s.cutting===null)return false;
      s.turn=(s.turn+1)%3;break;
    default:return false;
  }
  return true;
}
