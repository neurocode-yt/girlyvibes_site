import {current} from './boat-plan.mjs';
import {frameCamera} from './pavilion.mjs';
import {ink} from './atelier.mjs';

const T=THREE,pi=Math.PI;
const {velvet,berry,blush,cream,white,gold,brass,leaf,mint,roof}=ink;

// A cambered leaf whose edges rise out of the water. Geometry and the
// small radial veins follow the same profile across its width.
function blade(t,s){
  const width=Math.sin(t*pi)**.8;
  return [.692*(t-.5),.013+.089*(2*t-1)**2+.056*s*s*width,.176*s*width];
}
function makeLeaf(kit){
  const {mesh,path,beam,post,bloom,pearl,hoop}=kit;
  const positions=[],faces=[];
  for(let i=0;i<=20;i++)for(let j=0;j<=8;j++){
    positions.push(...blade(i/20,j/4-1));
    const a=i*9+j;
    if(i&&j)faces.push(a-10,a-9,a,a-10,a,a-1);
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geometry.setIndex(faces);geometry.computeVertexNormals();
  mesh(geometry,new T.MeshPhongMaterial({color:0x348b52,side:T.DoubleSide,shininess:22}),0,0,0);
  for(const s of [-1,0,1]){
    path(Array.from({length:21},(_,i)=>blade(i/20,s)),s?.009:.006,s?0x8ab945:mint);
    if(!s)continue;
    for(let i=1;i<7;i++)path(Array.from({length:8},(_,j)=>blade(i*.12+j*.022,j*s/7)),.003,0xa2d674);
  }
  beam(-.344,.101,0,-.406,.173,-.015,.014,leaf);
  post(-.059,.25,0,.011,.467,brass);
  pearl(-.059,.484,0,.025,gold);
  beam(-.059,.134,0,.238,.153,0,.008,brass);
  // Small fan-shaped silk sail sewn around the spar.
  const sail=new T.BufferGeometry(),cloth=[],tri=[];
  for(let j=0;j<=9;j++){
    const u=j/9,bulge=Math.sin(pi*u)*.064;
    cloth.push(-.059,.456,0,-.059+u*.291,.134+.019*u,bulge);
    if(j)tri.push(j*2-2,j*2-1,j*2+1);
  }
  sail.setAttribute('position',new T.Float32BufferAttribute(cloth,3));sail.setIndex(tri);sail.computeVertexNormals();
  mesh(sail,new T.MeshPhongMaterial({color:0xfcb9d4,side:T.DoubleSide}),0,0,0);
  beam(-.059,.456,0,.232,.153,0,.006,cream);
  for(const s of [-1,1])bloom(.026,.244,s*.048,.051,white);
  hoop(-.072,-.022,0,.177,0xb0f4eb,true);
}
function star(){
  const shape=new T.Shape();
  for(let i=0;i<10;i++){
    const r=i%2?.038:.077,a=i*pi/5;
    shape[i?'lineTo':'moveTo'](Math.sin(a)*r,Math.cos(a)*r);
  }
  shape.closePath();
  return new T.ExtrudeGeometry(shape,{depth:.018,bevelSize:.006,bevelThickness:.006,bevelSegments:2});
}

// Shallow water inside the two bowls. Compute small crossing caustics and
// concentric waves in basin coordinates so the impacts follow the wheel.
function waterSurface(radius,uniforms){
  return new T.Mesh(new T.CircleGeometry(radius,96),new T.ShaderMaterial({
    uniforms,
    vertexShader:`
      varying vec2 basin;
      void main(){
        basin=position.xy;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);
      }`,
    fragmentShader:`
      varying vec2 basin;
      uniform float seconds;
      uniform vec2 jet;
      uniform float on;
      void main(){
        float t=seconds;
        vec2 p=basin;
        float r=length(p);
        vec2 q=p+vec2(sin(p.y*6.0+t),cos(p.x*7.0-t))*.045;
        float light=sin(13.0*q.x+9.0*q.y+t*.8)+sin(11.0*q.y-15.0*q.x-t*.7)
          +cos(17.0*q.y+t+sin(8.0*p.x));
        float caustic=1.0-smoothstep(.01,.31,abs(light-.92));
        float depth=smoothstep(.51,1.22,r)*(1.0-smoothstep(2.13,2.435,r));
        vec3 c=mix(vec3(.038,.31,.37),vec3(.13,.61,.64),depth);
        c+=vec3(.13,.19,.14)*caustic*(.23+.21*depth);
        c+=vec3(.015,.047,.041)*light;
        vec2 v=vec2(dot(p,jet),dot(p,vec2(-jet.y,jet.x)));
        v=abs(v);
        float dist=max(max(v.x,v.y),dot(v,vec2(.70710678)));
        float d=sqrt(max(.0,dot(p,p)+2.202256-2.968*dist));
        float waves=sin(d*57.0-5.7*t);
        c+=vec3(.28,.33,.36)*on*(1.0-smoothstep(.06,.47,d))*smoothstep(.34,1.0,waves);
        c+=vec3(.16,.22,.18)*smoothstep(.91,1.0,sin(36.0*q.y+19.0*q.x+t))*
           smoothstep(.65,1.35,light);
        gl_FragColor=vec4(c,1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  }));
}

export function fountainCourt(kit){
  const {group,inGroup,post,mesh,beam,ball,hoop,pearl,path,use,random}=kit;
  const root=group(6.6,-.96,26);
  function part(parent,x=0,y=0,z=0){
    let g;inGroup(parent,()=>{g=group(x,y,z)});return g;
  }
  const ripples={seconds:{value:0},jet:{value:new T.Vector2()},on:{value:1}};
  for(const [radius,y] of [[2.43,.707],[1.01,1.833]]){
    const m=waterSurface(radius,ripples);
    m.rotation.x=-pi/2;m.position.y=y;root.add(m);
  }
  // The thin cast rims have a finer circumference than the structural plinth.
  for(const [r,y,thickness,c] of [[2.444,.692,.029,brass],[2.641,.633,.04,cream],
    [2.637,.552,.024,brass],[1.082,1.794,.031,brass],[1.028,1.822,.016,gold]]){
    const lip=new T.Mesh(new T.TorusGeometry(r,thickness,8,96),new T.MeshPhongMaterial({color:c,shininess:56}));
    lip.rotation.x=-pi/2;lip.position.y=y;root.add(lip);
  }
  const valve=part(root,0,.55,2.74),course=part(root),boat=part(course,0,.733,2.135);
  const streams=part(root),wheel=part(root),stamp=part(root,2.53,.825,0),lid=part(root,2.53,.848,0);
  inGroup(valve,()=>{
    hoop(0,0,0,.27,brass);
    for(let i=0;i<6;i++)beam(0,0,0,.26*Math.sin(i*pi/3),.26*Math.cos(i*pi/3),0,.022,gold);
    ball(0,0,0,.092,.092,.079,velvet);pearl(0,.266,.045,.055,berry);
  });
  inGroup(wheel,()=>{
    hoop(0,2.258,0,.45,brass,true);
    for(let i=0;i<8;i++){
      const x=Math.sin(i*pi/4),z=Math.cos(i*pi/4);
      beam(.143*x,2.258,.143*z,.444*x,2.258,.444*z,.024,brass);
      pearl(.444*x,2.258,.444*z,.05,i===0?velvet:gold);
    }
  });
  inGroup(boat,()=>makeLeaf(kit));
  inGroup(root,()=>{
    post(2.53,.748,0,.352,.174,brass);
    post(2.53,.839,0,.322,.027,roof);
    hoop(2.53,.864,0,.317,gold,true);
    for(let i=0;i<24;i++){
      const a=i*pi/12;
      pearl(2.53+Math.sin(a)*.289,.863,Math.cos(a)*.289,.014,i%2?white:gold);
    }
    for(const s of [-1,1]){
      beam(2.51,.66,s*.281,2.51,.66,s*.461,.036,gold);
      pearl(2.51,.66,s*.47,.055,brass);
    }
    // Gilded contact rings sit on the eight inset petals. The boat runs
    // outside them on a separate path, clear of the raised porcelain.
    for(let i=0;i<8;i++){
      const a=i*pi/4,x=Math.sin(a),z=Math.cos(a);
      hoop(1.484*x,.759,1.484*z,.194,brass,true);
      for(const side of [-1,1]){
        const angle=a+.146*side;
        ball(2.442*Math.sin(angle),.719,2.442*Math.cos(angle),.145,.026,.07,0x548859,0,a+.24*side,0);
      }
    }
  });
  inGroup(lid,()=>{
    post(0,.018,0,.259,.038,berry);
    use('heart',0,.053,0,.362,.362,.292,gold,-pi/2);
    use('heart',0,.086,0,.219,.219,.188,blush,-pi/2);
  });
  inGroup(stamp,()=>{
    const geom=star(),m=new T.MeshBasicMaterial({color:0xffe59b});
    for(const [x,z] of [[-.148,-.081],[0,.092],[.148,-.081]])mesh(geom,m,x,.055,z,-pi/2);
    for(const s of [-1,1])beam(0,.047,.092,.148*s,.047,-.081,.009,white,'light');
  });
  const point=(a,t)=>{
    const r=.211+1.273*t;
    return [r*Math.sin(a),2.377+1.389*t-3.019*t*t,r*Math.cos(a)];
  };
  inGroup(streams,()=>{
    for(let i=0;i<8;i++){
      const a=i*pi/4,x=Math.sin(a),z=Math.cos(a);
      path(Array.from({length:17},(_,j)=>point(a,j/16)),.024,0xb5efff,'light');
      hoop(1.484*x,.781,1.484*z,.143,white,true);
    }
    for(let i=0;i<85;i++){
      const a=(i%8)*pi/4+random()*.187-.094,r=1.4+random()*.193;
      pearl(Math.sin(a)*r,.745+random()*.127,Math.cos(a)*r,.011+random()*.024,white,'light');
    }
  });
  const spray=new T.InstancedMesh(new T.OctahedronGeometry(.035),new T.MeshBasicMaterial({color:0xffffff}),48);
  const drop=new T.Object3D();drop.scale.y=1.37;
  spray.frustumCulled=false;streams.add(spray);
  const wake=part(course);
  inGroup(wake,()=>{
    path(Array.from({length:17},(_,j)=>{
      const a=.341+j*.024;
      return [-2.135*Math.sin(a),.721+.194*Math.sin(pi*j/16),2.135*Math.cos(a)];
    }),.021,0xb5f4ff,'light');
    for(let i=0;i<9;i++)pearl(-.34-.046*i,.747+.063*Math.sin(i*4),2.11-.11*Math.cos(i*5),.031,white,'light');
  });
  const motion=current();
  let elapsed=0;
  function update(data,dt,view,reduced,p,t,light=false){
    const on=data.water;
    if(view&&!reduced)elapsed+=dt;
    const now=reduced?0:t+elapsed;
    const pose=motion(data.court,dt,reduced||!view||!on);
    course.rotation.y=pose.leaf;
    boat.position.y=.733+Math.sin(now*2.37)*.013;
    boat.rotation.z=.08*pose.thrust+.032*Math.sin(now*1.94);
    wake.visible=on&&Math.abs(pose.thrust)>.05;
    wake.scale.x=pose.thrust>=0?1:-1;
    streams.rotation.y=wheel.rotation.y=pose.wheel;
    streams.visible=on;
    ripples.seconds.value=now;ripples.on.value=on?1:0;
    ripples.jet.value.set(Math.sin(pose.wheel),-Math.cos(pose.wheel));
    stamp.visible=(on&&pose.ready)||(data.court.mark&&view?.detail==='mark');
    lid.visible=!stamp.visible;
    valve.rotation.z=dt&&!reduced?T.MathUtils.damp(valve.rotation.z,on?0:2.7,7,dt):on?0:2.7;
    spray.visible=!light&&on&&(!p||p.z>12&&p.y<10);
    if(spray.visible){
      for(let i=0;i<spray.count;i++){
        drop.position.set(...point(i*pi/4,(now*.86+i/48)%1));
        drop.updateMatrix();spray.setMatrixAt(i,drop.matrix);
      }
      spray.instanceMatrix.needsUpdate=true;
    }
    if(view&&view.ready!==pose.ready){view.ready=pose.ready;return true}
    return false;
  }
  function focus(camera,card,view){
    if(view==='mark')frameCamera(camera,card,[8.55,1.39,26.65],[8.92,-.08,26],1.46,1.34);
    else if(view==='pool')frameCamera(camera,card,[6.6,8.38,27.69],[6.6,-.1,26],6.31,6.17);
    else frameCamera(camera,card,[7.43,2.94,32.12],[6.6,.31,26],6.81,5.28);
  }
  return {update,focus,course,streams,stamp,boat,spray};
}
