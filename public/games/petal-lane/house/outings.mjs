import {lanternTheatre} from './lantern-theatre.mjs';
import {pookieCafe} from './pookie-cafe.mjs';
import {outings} from './outings-plan.mjs';
import {hotSpots} from './room-tools.mjs';

export function outingsRooms(k,basement,rise){
  const hits=Object.fromEntries(Object.keys(outings).map(id=>[id,hotSpots()]));
  const theatre=lanternTheatre(k,basement,rise,hits),cafe=pookieCafe(k,hits);
  const indoor=id=>id==='theatre'||id==='tickets';
  function focus(camera,panel,id,v){
    return (indoor(id)?theatre:cafe).focus(camera,panel,id,v);
  }
  function update(data,p,v,id,dt,still){
    const changed=theatre.update(data.theatre,indoor(id)?v:null,dt,still,id==='theatre');
    cafe.update(data.cafe,p,indoor(id)?null:v,id,dt,still);
    return changed;
  }
  return {hits,focus,update,carry:cafe.carry,theatre,cafe};
}
