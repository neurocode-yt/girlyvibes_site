import {ink} from './atelier.mjs';
import {spots} from './layout.mjs';
import {directory,directoryRows,advanceMap} from './directory-plan.mjs';
import {floorPaper,paperW,paperH,pinXY,petalXY,tabXY} from './directory-paper.mjs';
import {petalMask} from './petals.mjs';
import {frameCamera} from './pavilion.mjs';

const T=THREE,pi=Math.PI,scale=1.84/paperW,w=paperW*scale,h=paperH*scale;
const {brass,gold,berry,cream,white,velvet,oak,pink}=ink;
const ease=t=>T.MathUtils.smoothstep(t,0,1);
const local=([u,v])=>[(u-paperW/2)*scale,(v-paperH/2)*scale];
export function hallDirectory(kit,parent,letter){
  const {group,inGroup,post,hoop,box,ball,beam,mesh,pearl}=kit;
  const part=(parent,...xyz)=>{let g;inGroup(parent,()=>g=group(...xyz));return g};
  const [,cx,cz]=spots.desk,x=cx+.058,y=1.071,z=cz;
  const root=part(parent,x,y,z),scroll=part(root,0,0,0),roller=part(scroll,-w/2,0,0);
  const stamp=part(root,1.213,0,.137),lens=part(root,0,0,0);
  const art=floorPaper(),geo=new T.PlaneGeometry(w,h),uv=geo.attributes.uv;
  const targets=[];
  function target(name,r){
    const m=new T.Mesh(new T.CircleGeometry(r*scale,20),new T.MeshBasicMaterial({visible:false}));
    m.rotation.x=-pi/2;m.userData.action=name;root.add(m);targets.push(m);
    return m;
  }
  const levels=Array.from({length:5},(_,i)=>target('level'+i,53));
  const choices=Array.from({length:Math.max(...directory.map(rows=>rows.length))},(_,i)=>target('stop'+i,41));
  const gems=Array.from({length:8},(_,i)=>target('petal'+i,68));
  function at(m,xy){const [x,z]=local(xy);m.position.set(x,.006,z)}
  levels.forEach((m,i)=>at(m,tabXY(i)));gems.forEach((m,i)=>at(m,petalXY(i)));
  let surface;
  inGroup(scroll,()=>{
    surface=mesh(geo,new T.MeshBasicMaterial({map:art.map}),0,0,0,-pi/2);
    beam(-w/2,.034,-h/2,-w/2,.034,h/2,.042,brass);
    for(const s of [-1,1])pearl(-w/2,.034,s*.581,.048,gold);
  });
  inGroup(roller,()=>{
    beam(0,.061,-.581,0,.061,.581,.058,cream);
    for(const s of [-1,1]){
      beam(0,.061,s*.51,0,.061,s*.578,.066,berry);
      beam(0,.061,s*.538,0,.061,s*.559,.068,gold);
      pearl(0,.061,s*.604,.052,brass);
    }
  });
  inGroup(root,()=>{
    post(1.213,-.008,.137,.198,.028,oak);
    post(1.213,.009,.137,.172,.019,velvet);hoop(1.213,.019,.137,.177,brass,true);
  });
  inGroup(stamp,()=>{
    post(0,.033,0,.133,.054,brass);
    post(0,.013,0,.105,.023,berry);post(0,.092,0,.083,.076,gold);
    post(0,.164,0,.052,.133,oak);
    ball(0,.258,0,.116,.132,.116,0x7a2949,0,0,0,'silk');
    hoop(0,.237,0,.113,brass,true);post(0,.379,0,.062,.027,brass);
    pearl(0,.402,0,.037,pink);
  });
  const handle=target('press',121);handle.position.set(1.213,.334,.137);
  inGroup(lens,()=>{
    hoop(0,.016,0,.098,brass,true);hoop(0,.019,0,.107,gold,true);
    for(let i=0;i<24;i++)pearl(.102*Math.cos(i*pi/12),.021,.102*Math.sin(i*pi/12),.007,i%3?brass:white);
    beam(-.077,.016,.066,-.179,.016,.157,.016,brass);
    beam(-.137,.016,.12,-.241,.016,.212,.022,berry);
    pearl(-.241,.016,.212,.025,gold);
  });
  // The map follows the rolling edge by cropping UVs instead of stretching.
  function update(dt,data,v,still,ui){
    scroll.visible=!!v;letter.visible=!v;lens.visible=false;
    stamp.position.set(1.213,.016,.137);
    if(!v)return false;
    const changed=advanceMap(v,data,dt,still,ui.save);
    const progress=ease(v.roll),edge=-w/2+progress*w;
    roller.position.x=edge;
    surface.scale.x=Math.max(.0001,progress);
    surface.position.x=(edge-w/2)/2;
    if(uv.getX(1)!==Math.fround(progress)){
      uv.setX(1,progress);uv.setX(3,progress);uv.needsUpdate=true;
    }
    const rows=directoryRows(v.floor,data.passage.found);
    choices.forEach((m,i)=>{m.visible=i<rows.length;if(m.visible)at(m,pinXY(rows[i]))});
    art.print(v.floor,v.selected,data.stamp,petalMask(data),data.lang,data.passage.found,ui.title);
    if(v.stage==='press'){
      const [a,b]=local(pinXY(v.selected)),t=Math.min(v.press,1-v.press)*2;
      const u=still?1:ease(t*1.51);
      stamp.position.set(1.213+(a-1.213)*u,.014*(1-t)+.466*Math.sin(pi*t),.137+(b-.137)*u);
    }
    if(v.petal>=0){
      const [a,b]=local(petalXY(v.petal));
      lens.position.set(a,0,b);lens.visible=true;
    }
    return changed;
  }
  function focus(camera,card,v){
    if(v.petal<0){
      frameCamera(camera,card,[x+.194,y+2.154,z+.623],[x+.194,y,z],2.83,1.53);
    }else{
      const [a,b]=local(petalXY(v.petal));
      frameCamera(camera,card,[x+a,y+.623,z+b+.153],[x+a,y,z+b],.488,.427);
    }
  }
  function touch(camera,e,v){
    const ray=new T.Raycaster();camera.updateMatrixWorld();root.updateWorldMatrix(true,true);
    ray.setFromCamera({x:e.clientX*2/innerWidth-1,y:1-e.clientY*2/innerHeight},camera);
    for(const hit of ray.intersectObjects(targets,false)){
      const m=hit.object,action=v.actions[m.userData.action];
      if(m.visible&&action){action();return}
    }
  }
  return {focus,touch,update,targets,surface,roller,stamp,lens,scroll};
}
