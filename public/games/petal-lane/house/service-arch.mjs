import {ink} from './atelier.mjs';
import {frameCamera} from './pavilion.mjs';
import {hotSpots,plaque,ease} from './room-tools.mjs';
import {spots} from './layout.mjs';

// The same service hatch opens from either side. A small covered pastry
// pivots clear of the plaque, safely above the actual walking surface.
export function serviceArch(k,hall){
  const {inGroup,group,post,ball,box,bow,hoop,heart,mesh}=k;
  const {cream,brass,gold,berry,pink,velvet,white}=ink;
  const [,x,z]=spots.service,hits=hotSpots(),sides=[];
  for(const sign of [-1,1]){
    let cover;
    inGroup(hall,()=>{
      const frame=group(x,4.095,z);frame.rotation.y=sign<0?Math.PI:0;
      inGroup(frame,()=>{
        box(0,0,.156,2.64,.955,.079,brass);
        box(0,0,.199,2.59,.897,.041,0x3e6966);
        plaque(k,.338,-.03,.229,1.75,'Cooking game','لعبة الطبخ','#345c59');
        bow(1,.315,.248,.29,pink);
        const dish=group(-.86,-.322,.486);
        inGroup(dish,()=>{
          post(0,0,0,.341,.068,brass);
          post(0,.041,0,.317,.036,white);
          for(let i=0;i<3;i++)post(0,.081+i*.048,0,.18,.044,i===1?velvet:cream);
          ball(0,.218,0,.183,.034,.181,white);
          for(let j=0;j<5;j++)ball(.123*Math.sin(j*1.2566),.251,.12*Math.cos(j*1.2566),.039,.041,.039,berry);
          heart(0,.291,0,.122,0xff5474);
          cover=group(0,.061,0);
          inGroup(cover,()=>{
            mesh(new THREE.SphereGeometry(.282,26,14,0,Math.PI*2,0,Math.PI/2),
              new THREE.MeshPhongMaterial({color:0xefbc6e,side:THREE.DoubleSide,shininess:78}),0,0,0);
            hoop(0,.003,0,.288,cream,true);hoop(0,.048,0,.279,gold,true);
            ball(0,.312,0,.068,.059,.068,velvet);
          });
          hits.add(dish,'open'+sign,0,.26,0,.4);
          hits.add(frame,'open'+sign,.338,0,.238,.52);
        });
      });
    });
    sides.push({sign,cover});
  }
  let lift=0;
  function update(step,dt,still){
    const opened=step==='service'||step==='cookbook';
    lift=still?Number(opened):Math.max(0,Math.min(1,lift+(opened?1:-1)*dt*1.78));
    for(const {cover} of sides)cover.position.y=.061+.362*ease(lift);
  }
  function focus(camera,card,p){
    const side=p.z>=z?1:-1;
    return frameCamera(camera,card,[x,4.37,z+side*2.02],[x,4.122,z+side*.222],3.04,1.31);
  }
  function touch(camera,e,p){
    const from=p.z>=z?1:-1;
    // 'camera' is world-space in a linked visit, while the walker is local.
    return hits.touch(camera,e,{['open'+from]:true})==='open'+from;
  }
  return {update,focus,touch,sides,hits};
}
