import {constellationProgress} from './constellation.mjs';
import {rise} from './layout.mjs';

// Small brass table ornament: three individually earned, double-sided stars.
// It sits wholly on the existing suite desk and introduces no new obstacle.
export function makeConstellationLamp(T,parent){
  const root=new T.Group();
  root.name='Constellation lamp';
  root.position.set(-4.66,2*rise+1.052,8.84);
  parent.add(root);
  const brass=new T.MeshPhongMaterial({color:0xc18c46,shininess:65,specular:0xffe6aa});
  const enamel=new T.MeshPhongMaterial({color:0x70567f,shininess:32});
  const put=(geo,mat,x,y,z)=>{
    const m=new T.Mesh(geo,mat);m.position.set(x,y,z);root.add(m);return m;
  };
  put(new T.CylinderGeometry(.14,.15,.065,24),brass,0,.033,0);
  put(new T.CylinderGeometry(.119,.125,.035,24),enamel,0,.075,0);
  put(new T.CylinderGeometry(.026,.036,.28,12),brass,0,.23,0);
  const ring=put(new T.TorusGeometry(.25,.018,8,40),brass,0,.49,0);
  ring.name='Brass constellation hoop';
  const shape=new T.Shape();
  for(let i=0;i<10;i++){
    const a=Math.PI/2+i*Math.PI/5,r=i%2?.043:.088;
    const x=Math.cos(a)*r,y=Math.sin(a)*r;
    if(i===0)shape.moveTo(x,y);else shape.lineTo(x,y);
  }
  shape.closePath();
  const geometry=new T.ExtrudeGeometry(shape,{depth:.022,bevelEnabled:true,bevelSize:.005,bevelThickness:.005,bevelSegments:1,steps:1});
  geometry.translate(0,0,-.011);
  const points=[[-.143,.44],[0,.61],[.143,.44]];
  const stars=points.map(([x,y],i)=>{
    const m=put(geometry,new T.MeshPhongMaterial({color:0x76607b,emissive:0x000000,shininess:48}),x,y,0);
    m.name='Constellation star '+(i+1);return m;
  });
  const join=new T.BufferGeometry().setFromPoints(points.map(([x,y])=>new T.Vector3(x,y,-.013)));
  const thread=new T.Line(join,new T.LineBasicMaterial({color:0x9a7651}));
  root.add(thread);
  // A restrained local halo uses one small mesh rather than a shadow-casting
  // light. It is not animated and respects reduced-motion automatically.
  const halo=put(new T.SphereGeometry(.115,12,8),new T.MeshBasicMaterial({color:0xffd38a,transparent:true,opacity:.12,depthWrite:false}),0,.61,0);
  halo.visible=false;
  let last='';
  function update(data){
    const {marks,lit}=constellationProgress(data);
    const key=marks.map(Number).join('')+Number(lit);
    if(last===key)return;last=key;
    stars.forEach((s,i)=>{
      s.material.color.set(marks[i]?0xffd98b:0x76607b);
      s.material.emissive.set(lit?0xffa844:0x000000);
      s.material.emissiveIntensity=lit?.9:0;
    });
    thread.material.color.set(lit?0xffe4aa:0x9a7651);
    halo.visible=lit;
  }
  return {root,stars,halo,update};
}

// Keep the lamp centred in the unobscured portion of the split view.
export function constellationCamera(camera,card){
  const b=card.getBoundingClientRect(),w=innerWidth,h=innerHeight;
  const below=b.width>w*.52;
  const width=below?w:Math.max(130,b.left),height=below?Math.max(100,b.top):h;
  camera.fov=2*Math.atan(Math.tan(39*Math.PI/360)*h/Math.min(width,height*1.21))*180/Math.PI;
  camera.setViewOffset(w,h,(w-width)/2,(h-height)/2,w,h);
  camera.position.set(-4.28,2*rise+1.83,10.41);
  camera.lookAt(-4.66,2*rise+1.40,8.84);
}
