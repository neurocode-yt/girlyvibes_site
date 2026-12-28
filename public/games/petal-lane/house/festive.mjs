import {fashion} from './runway.mjs';
import {hotSpots} from './room-tools.mjs';
import {festiveSpots} from './festive-plan.mjs';
import {keepsakes} from './keepsakes.mjs';
import {ballroom} from './ballroom.mjs';
export function festiveRooms(k,levels,rise,plan){
  const hits=Object.fromEntries([...Object.keys(festiveSpots),'recipe'].map(id=>[id,hotSpots()]));
  const ball=ballroom(k,levels[1],plan.ball,hits),cards=keepsakes(k,levels,rise,hits);
  const style=fashion(k,levels[3],rise,hits);
  function focus(camera,panel,id,v){
    const target=id==='ballroom'||id==='waltz'?ball:id==='wardrobe'||id==='braids'?style:cards;
    return target.focus(camera,panel,id,v);
  }
  function update(data,body,pet,v,dt,still,avatar){
    plan.ball.update(data.ball.open,body,pet,dt,still);
    ball.update(data.ball,v,dt,still);cards.update(data,v?.id==='recipe'?v:null,dt,still);
    style.update(data.fitting,v,dt,still,avatar);
  }
  return {ball,cards,style,hits,focus,update};
}
