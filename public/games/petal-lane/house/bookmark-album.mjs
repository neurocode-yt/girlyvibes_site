import {printCard} from './card-drawer.mjs';
import {paintMap,mapPin} from './bookmark-map.mjs';
import {ease,moveTo} from './room-tools.mjs';

// One pair of spreads covers every bookmark. Keep the previous right
// leaf while turning and repaint only the next spread. Allocate on demand.
export function bookmarkAlbum(left,right,turning,leaf,pin){
  const sheets=[];
  let key='',slot=0,t=1,zoom=0;
  function paper(){
    return new THREE.MeshBasicMaterial({map:Art.texture(384,504,()=>{})});
  }
  function update(c,lang,dt,still){
    zoom=moveTo(zoom,c?1:0,still?1:dt*2.5);
    if(!c){key='';t=1;pin.visible=false;return false}
    const stamp=c.id+'/'+lang;
    if(key!==stamp){
      t=key&&!still?0:1;
      key=stamp;slot=1-slot;
      const pair=sheets[slot]??=[paper(),paper()];
      printCard(pair[0].map,c,lang);paintMap(pair[1].map,c,lang);
      const ar=lang==='ar';
      if(ar)pair.reverse();
      const [x,y]=mapPin(c).point;
      pin.position.set((ar?-.316:.316)+(x/384-.5)*.607,(.5-y/504)*.692,.042);
    }
    t=moveTo(t,1,still?1:dt*2.75);
    leaf.visible=t<1;
    pin.visible=t===1;
    left.material=sheets[t<1?1-slot:slot][0];
    right.material=sheets[slot][1];
    if(t<1){
      turning.material=sheets[1-slot][1];
      leaf.rotation.y=-Math.PI*ease(t);
    }
    return true;
  }
  function hit(camera,e){
    if(!pin.visible||zoom<1)return false;
    const a=pin.localToWorld(new THREE.Vector3(0,0,.033)).project(camera);
    const x=innerWidth*(1+a.x)/2,y=innerHeight*(1-a.y)/2;
    return a.z>=-1&&a.z<=1&&Math.hypot(e.clientX-x,e.clientY-y)<=Math.max(23,innerWidth*.015);
  }
  return {update,hit,pin,get zoom(){return ease(zoom)},get count(){return sheets.filter(Boolean).length}};
}
