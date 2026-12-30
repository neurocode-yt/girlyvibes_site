import {ink} from './atelier.mjs';
import {moveTo} from './room-tools.mjs';

const {slate,brass,gold,berry,cream}=ink;
// Materials in the house are shared. Isolate just the auditorium when a
// guest first uses the switch, once the streamed meshes are in the room.
export function stageLights(k,room,stage,hits,keep){
  let lever,board,value=0,angle=0;
  const finishes=new Map();
  const warm=new THREE.Color(.66,.43,.32),low=new THREE.Color(.21,.15,.29),bright=new THREE.Color(1,1,1);
  const color=new THREE.Color();
  k.inGroup(stage,()=>{
    board=k.group(-3.36,1.054,.75);
    k.inGroup(board,()=>{
      k.box(0,0,0,.86,.945,.486,slate);
      k.box(0,0,.251,.772,.858,.03,brass);
      k.box(0,0,.275,.701,.799,.024,0x43233e);
      k.box(-.074,0,.3,.091,.602,.038,0x241d39);
      for(let i=0;i<3;i++){
        const y=(1-i)*.264;
        k.ball(.199,y,.304,.069,.069,.037,[cream,0xff932b,0x887bec][i],0,0,0,'light');
        k.box(.039,y,.294,.064,.014,.012,gold);
      }
      lever=k.group(-.074,.264,.345);
      k.inGroup(lever,()=>{
        k.beam(0,0,0,0,0,.12,.032,brass);
        k.box(0,0,.13,.314,.12,.097,berry);
        for(const x of [-.139,.139])k.box(x,0,.13,.025,.134,.111,gold);
        k.pearl(0,0,.19,.033,cream);
      });
      hits.add(lever,'lights',0,0,.167,.376);
    });
  });
  function isolate(node){
    if(node===board||keep.includes(node))return;
    const m=node.material;
    if(node.isInstancedMesh&&m?.color&&!m.transparent){
      if(!finishes.has(m))finishes.set(m,m.clone());
      node.material=finishes.get(m);
    }
    for(const child of node.children)isolate(child);
  }
  function update(level,active,dt,still){
    const target=active?level:0;
    angle=moveTo(angle,level,still||!active?2:dt*5.75);
    lever.position.y=(1-angle)*.264;
    if(target===value)return;
    if(!finishes.size)isolate(room);
    value=moveTo(value,target,still||!active?2:dt*3.23);
    if(value<=1)color.copy(bright).lerp(warm,value);
    else color.copy(warm).lerp(low,value-1);
    for(const [source,local] of finishes)local.color.copy(source.color).multiply(color);
  }
  return {update,lever,finishes,get value(){return value}};
}
