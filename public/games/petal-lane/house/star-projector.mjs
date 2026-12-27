import {kittenMap,ribbonMap} from './grotto-art.mjs';
import {kittenStars,complete,paw,aligned} from './grotto-plan.mjs';
import {scopeZ} from './roof-plan.mjs';
import {stars} from './roof-state.mjs';

const T=THREE,pi=Math.PI;
const gold=0xffd596,opal=0xb2fbff;
const plain=color=>new T.MeshBasicMaterial({color});
const grip={x:.152,y:1.082,z:.434};

// Five alternating facets catch the light even at the small carrying scale.
function cutStar(){
  const vertices=[],colors=[];
  for(let i=0;i<10;i++){
    const pt=k=>{const a=k*pi/5+pi/2,r=k%2?.47:1;return [r*Math.cos(a),r*Math.sin(a),0]};
    const color=new T.Color([0x6dc4ef,0xe9ffff,0xba9cff,0x77ebec,0xffd7ef][i%5]);
    for(const side of [1,-1]){
      vertices.push(0,0,.33*side,...pt(side>0?i:i+1),...pt(side>0?i+1:i));
      colors.push(1,1,.95,...color.toArray(),...color.toArray());
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geo.computeVertexNormals();return geo;
}
function chart(parent,texture,points,radius,y,z,x){
  const face=new T.Group();parent.add(face);
  face.position.set(x,y,z);face.rotation.x=pi/2;face.scale.setScalar(radius/4);
  const plate=new T.Mesh(new T.CircleGeometry(4,80),new T.MeshBasicMaterial({map:texture}));
  face.add(plate);
  const ring=new T.Mesh(new T.TorusGeometry(4,.04,6,80),plain(gold));face.add(ring);
  const joined=plain(0xffda97),next=plain(opal),idle=plain(0x948cc4);
  const nodes=[],segments=[],targets=[];
  const star=cutStar(),hit=new T.CircleGeometry(.39,12),target=new T.MeshBasicMaterial({visible:false});
  const cylinder=new T.CylinderGeometry(.023,.023,1,8),up=new T.Vector3(0,1,0);
  for(const [i,[x,y]] of points.entries()){
    const mesh=new T.Mesh(star,idle);
    mesh.position.set(x,y,.107);mesh.scale.setScalar(.17);face.add(mesh);nodes.push(mesh);
    const tap=new T.Mesh(hit,target);tap.position.set(x,y,.18);tap.userData.index=i;face.add(tap);targets.push(tap);
    const point=new T.Vector3(...points[(i+1)%points.length],.044);
    const ray=new T.Mesh(cylinder,joined),start=new T.Vector3(x,y,.044);
    ray.scale.y=point.distanceTo(start);ray.position.lerpVectors(start,point,.5);
    ray.quaternion.setFromUnitVectors(up,point.sub(start).normalize());face.add(ray);segments.push(ray);
  }
  function show(n,mask=null){
    for(const [i,mesh] of nodes.entries()){
      const on=mask===null?i<n:!!(mask&(1<<i)),active=mask===null&&i===n;
      mesh.material=on?joined:active||mask!==null?next:idle;
      mesh.scale.setScalar(on?.187:active?.219:.137);
      segments[i].visible=mask===null&&(i+1<n||n===points.length);
    }
  }
  return {face,show,targets,plate};
}
export function starProjector(kit,floors,rise,scope){
  const {group,mesh,hoop,inGroup,pearl}=kit;
  const star=mesh(cutStar(),new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}),0,0,0);
  star.name='Grotto glass star';
  let mount;
  inGroup(scope,()=>{
    mount=group(.244,0,-.39);
    mount.rotation.y=pi/2;
  });
  inGroup(mount,()=>{
    mesh(new T.CylinderGeometry(.229,.216,.083,32),new T.MeshPhongMaterial({color:0xa96f49}),0,0,0,pi/2);
    mesh(new T.CircleGeometry(.212,40),plain(0x342645),0,0,.043);
    hoop(0,0,.048,.225,gold);
    for(let j=0;j<8;j++)pearl(.223*Math.sin(j*pi/4),.223*Math.cos(j*pi/4),.062,.016,opal,'light');
  });
  // The scope and ceiling are separate 3D surfaces using the same engraving.
  // Construct the charts on first use. Every profile reuses those meshes.
  let dome,canopy,indoor,etched,finished;
  const getChart=done=>done?(finished??=kittenMap(false)):(etched??=kittenMap());
  const desk=[-5.75,2*rise+4.46,6.43],offset=new T.Vector3(),matrix=new T.Matrix4();
  const relative=new T.Matrix4(),rotation=new T.Quaternion(),unit=new T.Vector3();
  let panel='';
  function update(data,p,step,projecting){
    const s=data.grotto;
    panel=step;
    if(step==='kittenSky'&&!dome)dome=chart(floors[4],getChart(complete(s)),kittenStars,3.04,3*rise+6.13,scopeZ,0);
    if(dome){
      dome.face.visible=step==='kittenSky';
      if(dome.face.visible){
        dome.plate.material.map=getChart(complete(s));
        dome.show(s.traced);
      }
    }
    const covered=projecting&&['sight','skyview'].includes(step);
    if(covered&&!indoor)indoor=chart(floors[4],ribbonMap(),stars.map(([x,y])=>[x*2.93,y*2.94]),3.04,3*rise+6.13,scopeZ,0);
    if(indoor){
      indoor.face.visible=covered;
      if(covered)indoor.show(0,data.roof.links);
    }
    const glow=complete(s)&&s.dim;
    if(glow&&!canopy)canopy=chart(floors[3],getChart(true),kittenStars,2.36,desk[1],desk[2],desk[0]);
    if(canopy){
      canopy.face.visible=glow;
      if(glow)canopy.show(kittenStars.length);
    }
    star.visible=false;
    if(s.star==='tile'&&aligned(s)&&p.y<0){
      star.visible=true;
      star.position.set(17-paw[0],paw[1]-rise,15.151);
      star.scale.setScalar(.472);star.rotation.set(0,pi,0);
    }
    if(s.star==='fitted'&&p.y>2*rise){
      // Transform into house coordinates, including when the valley places
      // the entire stage at a translated world origin.
      mount.updateWorldMatrix(true,false);
      relative.copy(star.parent.matrixWorld).invert().multiply(mount.matrixWorld);
      matrix.makeTranslation(0,0,.084);relative.multiply(matrix);
      relative.decompose(star.position,rotation,unit);
      star.quaternion.copy(rotation);star.scale.setScalar(.188);star.visible=true;
    }
  }
  function carry(s,p,avatar,camera,step){
    if(s.star!=='carried'||step)return;
    star.visible=true;
    if(avatar.firstPerson){
      const half=Math.tan(camera.fov*pi/360)*.56;
      offset.set(-half*camera.aspect*.56,-half*.64,-.56).applyQuaternion(camera.quaternion);
      star.position.copy(camera.position).add(offset);
      star.quaternion.copy(camera.quaternion);star.scale.setScalar(Math.min(.087,half*.23,half*camera.aspect*.26));
    }else{
      const a=avatar.facing;
      // A tray always keeps both hands. Clip the star to a shoulder instead.
      const full=!!avatar.carryGrip||avatar.riding;
      const x=full?-.264:0,z=full?.132:grip.z+.043;
      star.position.set(p.x+z*Math.sin(a)+x*Math.cos(a),p.y+(full?1.27:grip.y+.112),p.z+z*Math.cos(a)-x*Math.sin(a));
      star.rotation.set(full?-.24:.38,a+pi,0,'YXZ');star.scale.setScalar(full?.116:.224);
      if(!full)avatar.carryGrip=grip;
    }
  }
  function focus(camera,card,step){
    const b=card.getBoundingClientRect(),w=innerWidth,h=innerHeight,below=b.width>w*.52;
    const width=below?w:Math.max(130,b.left),height=below?Math.max(80,b.top):h;
    const ceiling=step==='ceiling',fit=step==='socket';
    const span=fit?1.67:ceiling?5.19:6.75;
    const gap=fit?1.78:ceiling?3.09:3.61;
    camera.fov=2*Math.atan(span*h/(2*gap*Math.min(width,height)))*180/pi;
    camera.setViewOffset(w,h,(w-width)/2,(h-height)/2,w,h);
    if(fit){
      mount.updateWorldMatrix(true,false);
      relative.copy(star.parent.matrixWorld).invert().multiply(mount.matrixWorld);
      camera.position.set(.29,.31,gap).applyMatrix4(relative);
      camera.lookAt(offset.set(0,0,0).applyMatrix4(relative));
    }else{
      if(ceiling)camera.position.set(desk[0],desk[1]-gap,desk[2]);
      else camera.position.set(0,3*rise+6.13-gap,scopeZ);
      camera.rotation.set(pi/2,0,0);
    }
  }
  function touch(camera,e){
    if(panel!=='kittenSky'||!dome)return;
    const ray=new T.Raycaster();
    ray.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-e.clientY/innerHeight*2},camera);
    return ray.intersectObjects(dome.targets,false)[0]?.object.userData.index;
  }
  return {update,carry,focus,touch,star,mount,get dome(){return dome},get canopy(){return canopy},get indoor(){return indoor}};
}
