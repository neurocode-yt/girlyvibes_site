import {ink} from './atelier.mjs';
import {pawTrail,sheltered} from './weather-plan.mjs';
import {rampRails} from './floorplan.mjs';
const T=THREE,pi=Math.PI;
// Make droplets travel with the hinged glass. The pane's UVs keep a bead
// attached to one sash while the guest opens the window.
function rainGlass(){
  return new T.ShaderMaterial({
    transparent:true,side:T.DoubleSide,depthWrite:false,visible:false,
    uniforms:{clock:{value:0},detail:{value:1}},
    vertexShader:`
      varying vec2 v;
      void main(){
        v=uv;
        vec4 p=vec4(position,1.);
        #ifdef USE_INSTANCING
          p=instanceMatrix*p;
        #endif
        gl_Position=projectionMatrix*modelViewMatrix*p;
      }`,
    fragmentShader:`
      varying vec2 v;
      uniform float clock,detail;
      float hash(vec2 p){return fract(sin(dot(p,vec2(17.33,45.27)))*3219.545);}
      vec2 bead(vec2 uv,float t) {
        float col=floor(uv.x);
        float speed=.32+hash(vec2(col,3.))*.51;
        uv.y+=t*speed+.17*sin(t*1.85+col)+hash(vec2(col,8.))*7.;
        vec2 id=floor(uv),p=fract(uv)-.5;
        float r=hash(id);
        p.x+=.51*(r-.5);
        p.y*=.94-.48*r;
        float s=.043+.115*hash(id+5.);
        float d=length(p)/s;
        float a=1.-smoothstep(.7,1.07,d);
        float gleam=1.-smoothstep(.14,.58,length(p/s-vec2(-.26,.32)));
        float streak=(1.-smoothstep(.012,.047,abs(p.x)))*smoothstep(.01,.18,p.y)*(1.-smoothstep(.18,.33,p.y));
        return vec2(a*.56+streak*.17,gleam+smoothstep(.6,.98,d)*a*.48);
      }
      void main(){
        vec2 q=bead(v*vec2(12.,18.),clock);
        if(detail>.5)q+=bead(v*vec2(26.,38.)+3.,clock*.1)*.48;
        gl_FragColor=vec4(mix(vec3(.14,.32,.47),vec3(.96,.99,1.),min(1.,q.y*1.5)),min(.86,q.x+.45*q.y));
        #include <colorspace_fragment>
      }`
  });
}
// One batch of camera-facing drops for the standalone house. The linked
// house already has a rain volume and only needs the same shelter mask.
function shower(k){
  const random=Art.random(31872),count=1136;
  const geometry=new T.InstancedBufferGeometry().copy(new T.PlaneGeometry(1,1));
  geometry.setAttribute('seed',new T.InstancedBufferAttribute(Float32Array.from({length:count*4},random),4));
  geometry.instanceCount=count;
  const material=new T.ShaderMaterial({
    transparent:true,depthWrite:false,uniforms:{t:{value:0},snow:{value:0},ground:{value:0}},
    vertexShader:`
      attribute vec4 seed;
      varying vec2 q;
      varying float fade;
      uniform float t,snow,ground;
      void main(){
        vec3 span=vec3(18.,11.,18.);
        vec3 p=seed.xyz*span;
        float phase=seed.w*6.28;
        p.y-=t*mix(8.6,1.11,snow)*(.74+seed.w*.45);
        p.x-=t*mix(1.05,.21,snow)+snow*.47*sin(t*1.25+phase);
        vec3 delta=mod(p-cameraPosition+span*.5,span)-span*.5;
        vec3 world=cameraPosition+delta;
        vec4 e=viewMatrix*vec4(world,1.);
        q=position.xy*2.;
        fade=(1.-smoothstep(6.,9.,length(delta)))*smoothstep(.56,1.8,length(delta));
        fade*=smoothstep(ground,ground+.25,world.y);
        vec2 size=mix(vec2(.019,.247),vec2(.077),snow);
        e.xy+=position.xy*size*(.63+.7*seed.w);
        e.x+=position.y*.026*(1.-snow);
        gl_Position=projectionMatrix*e;
      }`,
    fragmentShader:`
      varying float fade;
      varying vec2 q;
      uniform float snow;
      void main(){
        float alpha=(1.-smoothstep(.3,1.,length(q)))*fade;
        gl_FragColor=vec4(mix(vec3(.46,.71,.93),vec3(.99,1.,1.),snow),alpha*(.64+.33*snow));
        #include <colorspace_fragment>
      }`
  });
  const m=k.mesh(geometry,material,0,0,0);
  m.frustumCulled=false;
  return m;
}
function footfalls(k){
  const trail=pawTrail(),map=Art.texture(96,96,g=>{
    for(const [x,y,r,h,a] of [[48,60,22,16,0],[18,42,8,11,-.46],[36,24,8,11,-.2],[59,24,8,11,.2],[77,42,8,11,.46]]){
      g.beginPath();g.ellipse(x,y,r+2,h+2,a,0,pi*2);g.fillStyle='#fffdf1';g.fill();
      g.beginPath();g.ellipse(x,y-2,r,h,a,0,pi*2);g.fillStyle='#674e73';g.fill();
    }
  });
  const mat=new T.MeshBasicMaterial({map,transparent:true,depthWrite:false});
  const mesh=new T.InstancedMesh(new T.PlaneGeometry(1,1),mat,32);
  k.group().add(mesh);mesh.frustumCulled=false;mesh.count=0;
  const stamp=new T.Object3D();
  function update(pet,dt,weather,awning){
    const marks=trail.update(pet,dt,weather,awning);
    mat.opacity=weather==='snow'?.89:.45;
    mesh.visible=marks.length>0;mesh.count=marks.length;
    if(!mesh.visible)return;
    marks.forEach((m,i)=>{
      const size=.242*Math.min(1,(m.life-trail.time+m.when)*2);
      stamp.position.set(m.x,m.y,m.z);stamp.rotation.set(-pi/2,m.yaw+pi,0,'YXZ');
      stamp.scale.set(size,size,1);stamp.updateMatrix();mesh.setMatrixAt(i,stamp.matrix);
    });
    mesh.instanceMatrix.needsUpdate=true;
  }
  return {update,mesh,trail};
}
export function houseWeather(k,connected){
  const {box,beam,ball,group,inGroup,post}=k;
  const {cream,brass,mint}=ink;
  const awning=group(),snow=group(),wet=rainGlass(),paws=footfalls(k);
  const air=connected?null:shower(k);
  // Posts share the existing collision rails so the full ramp stays clear.
  inGroup(awning,()=>{
    const slope=Math.atan2(.96,8.8);
    for(let i=0;i<15;i++){
      const x=-6.9+(i-7)*.277,curve=.22*Math.cos((i-7)*pi/16);
      const y=2.93+curve;
      box(x,y,23.63,.281,.071,9.19,i%2?mint:cream,slope,0,0,'silk');
      ball(x,y-.49,28.18,.144,.161,.047,i%2?mint:cream);
      ball(x,y+.49,19.08,.144,.161,.047,i%2?mint:cream);
    }
    for(const x of rampRails){
      beam(x,3.43,19.12,x,2.47,28.11,.063,brass);
      for(const z of [19.3,23.58,27.95]){
        const y=3.4-(z-19.2)*.96/8.8;
        post(x,y-1.69,z,.057,3.37,brass);
        post(x,y-.19,z,.092,.28,cream);
      }
    }
  });
  // The outer parapet is exposed. There is no coating on stairs, inside
  // the gallery or on the paths below the canopy.
  inGroup(snow,()=>{
    const rand=Art.random(8626);
    for(const side of [-1,1]){
      box(side*23.68,.215,27,.256,.108,20,0xf1f6ff);
      box(side*24,15.59,0,.283,.143,34,0xf1f6ff);
      box(side*9,10.81,19.2,.26,.116,4.4,0xf1f6ff);
      for(let i=0;i<39;i++)ball(side*23.68,.234,17.35+i*.50,.144,.067+rand()*.082,.48,0xf5faff);
    }
    box(0,15.59,-17,48,.126,.269,0xf1f6ff);
    box(0,10.81,21.4,18,.123,.28,0xf1f6ff);
    box(0,-.953,34.88,6.61,.013,4.03,0xe0e9f4);
  });
  let motion=0,cover=true;
  function update({p,at,weather,dt,reduced,light,open,seated}){
    if(!reduced)motion+=dt;
    const falling=weather==='rain'||weather==='snow';
    cover=sheltered(p,open)||seated&&open;
    wet.visible=weather==='rain';
    wet.uniforms.clock.value=motion;wet.uniforms.detail.value=+!light;
    snow.visible=weather==='snow';
    awning.visible=p.z>9||p.y>7;
    paws.update(at,dt,weather,open);
    if(air){
      air.visible=falling&&!cover;
      air.geometry.instanceCount=light?284:1136;
      air.material.uniforms.t.value=motion;
      air.material.uniforms.snow.value=+(weather==='snow');
      air.material.uniforms.ground.value=p.y;
    }
  }
  return {wet,air,paws,snow,awning,update,get covered(){return cover}};
}
