import {printCard} from './card-drawer.mjs';
import {paintMap,mapPin} from './bookmark-map.mjs';
import {entryAt,printWalk} from './walk-pages.mjs';
import {ease,moveTo} from './room-tools.mjs';

// One pair of spreads covers every bookmark. Keep the previous right
// leaf while turning and repaint only the next spread. Allocate on demand.
export function bookmarkAlbum(left,right,turning,leaf,pin){
  const sheets=[];
  let key='',slot=0,t=1,zoom=0,rows=null,rtl=false;
  function paper(){
    return new THREE.MeshBasicMaterial({map:Art.texture(384,504,()=>{})});
  }
  function update(view,lang,dt,still){
    const c=view?.selected,spread=view?.contents?.spread;
    zoom=moveTo(zoom,c?1:0,still?1:dt*2.5);
    if(!c){key='';t=1;pin.visible=false;rows=null;return false}
    const stamp=c.id+'/'+lang;
    if(key!==stamp||rows!==spread){
      // Repaint search results immediately without turning on each keystroke.
      t=key&&!still&&!(rows&&spread)?0:1;
      rows=spread;rtl=lang==='ar';
      key=stamp;slot=1-slot;
      const pair=sheets[slot]??=[paper(),paper()];
      const first=pair[rtl?1:0].map,second=pair[rtl?0:1].map;
      if(spread){
        printWalk(first,spread,0,c,lang);printWalk(second,spread,1,c,lang);
      }else{
        printCard(first,c,lang);paintMap(second,c,lang);
        const [x,y]=mapPin(c).point;
        pin.position.set((rtl?-.316:.316)+(x/384-.5)*.607,(.5-y/504)*.692,.042);
      }
    }
    t=moveTo(t,1,still?1:dt*2.75);
    leaf.visible=t<1;
    pin.visible=!spread&&t===1;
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
  function entry(ray){
    if(!rows||t<1||zoom<1)return -1;
    for(const page of [left,right])page.updateWorldMatrix(true,false);
    const [hit]=ray.intersectObjects([left,right],false);
    if(!hit)return -1;
    return entryAt(Number((hit.object===right)!==rtl),hit.uv.x,hit.uv.y);
  }
  return {update,hit,entry,pin,get zoom(){return ease(zoom)},get count(){return sheets.filter(Boolean).length}};
}
