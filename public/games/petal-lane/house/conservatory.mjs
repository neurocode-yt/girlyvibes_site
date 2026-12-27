import {ink} from './atelier.mjs';
import {plaque} from './room-tools.mjs';

const T=THREE,pi=Math.PI;
const {brass,gold,cream,white,pink,blush,berry,leaf,mint}=ink;
const enamel=0x34655f,patina=0x569988;

// One shared shader across the fixed panes and moving lights. The bead's
// long axis is in pane coordinates, so the runoff follows the actual tilt.
function rainGlass(){
  return new T.ShaderMaterial({
    side:T.DoubleSide,transparent:true,depthWrite:false,
    uniforms:{seconds:{value:0},wet:{value:0},light:{value:1}},
    vertexShader:`
      varying vec2 pane;
      void main(){pane=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
    `,
    fragmentShader:`
      varying vec2 pane;
      uniform float seconds,wet,light;
      float hash(vec2 p){return fract(sin(dot(p,vec2(73.1,411.7)))*3715.13);}
      vec3 water(vec2 coord, float moving) {
        vec2 p=coord;
        float col=hash(vec2(floor(p.x),14.));
        float t=seconds*(.62+col*.7)+col*17.;
        p.y+=(t-.135*sin(5.*t))*moving;
        float n=hash(floor(p));
        vec2 q=fract(p)-vec2(.25+.5*n,.40);
        q.x+=.025*sin(coord.y*3.+n)*moving;
        float r=.037+.096*n*n;
        q/=r;
        float trail=(1.-smoothstep(.04,.28,abs(q.x)))*smoothstep(.1,.55,q.y)*(1.-smoothstep(1.,4.,q.y))*moving;
        q.y*=1.-.30*moving;
        float d=length(q);
        float body=1.-smoothstep(.83,1.,d);
        float gleam=1.-smoothstep(.09,.38,length(q-vec2(-.28,.43)));
        float caustic=smoothstep(.4,.86,d)*smoothstep(.0,.68,-q.y);
        return vec3(body,gleam+caustic*body,trail);
      }
      void main(){
        float band=smoothstep(.86,.99,sin(pane.x*8.+pane.y*3.));
        vec3 tint=mix(vec3(.19,.56,.57),vec3(.86,1.,1.),band);
        float a=.19+.09*band;
        if(wet>.01){
          vec3 b=max(water(pane*vec2(17.,19.),0.),water(pane*vec2(10.,9.),1.))*wet;
          tint=mix(tint,vec3(.053,.21,.25),b.x);
          tint+=vec3(b.y*1.24+b.z*.38);
          a+=b.x*.44+b.y*.46+b.z*.2;
        }
        gl_FragColor=vec4(tint*(.57+.43*light),min(1.,a));
        #include <colorspace_fragment>
      }`
  });
}

export function conservatory(k,root,taps){
  const {box,post,ball,arch,bow,hoop,beam,group,inGroup,local,mesh,bloom,pearl,path,shade,use}=k;
  const glass=rainGlass(),wings=[],random=Art.random(7391);
  const wallGlass=new T.MeshPhongMaterial({color:0x9cddd5,specular:0xffffdf,transparent:true,opacity:.24,shininess:76,side:T.DoubleSide,depthWrite:false});
  const slope=Math.atan2(2.4,5),length=Math.hypot(5,2.4)/2;
  function roofPane(x,a,half){
    const hinge=group(x,half?4.9:6.1,a*half*2.5);
    hinge.rotation.x=a*slope;
    const opens=a===-1&&half===0&&Math.abs(x)<2;
    if(opens){wings.push(hinge);taps.add(hinge,'vent',0,0,-1.35,1.17)}
    inGroup(hinge,()=>{
      const z=a*length/2;
      const pane=mesh(new T.PlaneGeometry(2.46,length-.04),glass,0,0,z,-pi/2);
      // On both slopes the ridge is UV y=1.
      if(a<0)pane.rotation.z=pi;
      for(const s of [-1,1]){
        box(1.217*s,0,z,.063,.09,length,enamel);
        box(1.217*s,.052,z,.03,.028,length,gold);
        box(0,0,z+s*(length/2-.032),2.46,.087,.064,opens?brass:enamel);
      }
      box(0,0,z,.032,.06,length,patina);
      if(opens){
        for(const s of [-1,1])beam(s*.4,-.04,-length+.07,s*.4,-.18,-length+.28,.032,gold);
        beam(-.4,-.18,-length+.28,.4,-.18,-length+.28,.041,brass);
      }
    });
  }
  function wallCell(x,span){
    box(x,.28,0,span,.55,.22,cream);
    box(x,.18,.116,span-.11,.2,.05,patina);
    box(x,.58,0,span,.08,.26,brass);
    mesh(new T.PlaneGeometry(span,3.08),wallGlass,x,2.13,0);
    for(const s of [-1,1])box(x+span*s/2,1.85,0,.087,3.7,.12,enamel);
    box(x,2.85,0,span,.071,.114,patina);
    path([[x-span/2,3.34,.02],[x,2.85,.02],[x+span/2,3.34,.02]],.026,brass);
    hoop(x,3.32,.04,.225,brass);pearl(x,3.32,.04,.093,pink);
  }
  function entrance(x){
    arch(x,0,0,2.52,3.49,cream,.18);arch(x,0,.09,2.36,3.37,brass,.069);
    for(const s of [-1,1]){
      post(x+s*1.28,1.09,0,.135,2.18,enamel);
      for(const y of [.21,.33,2.04,2.17])post(x+s*1.28,y,0,.167,.065,brass);
    }
    box(x,3.41,.18,2.47,.69,.126,brass);
    plaque(k,x,3.41,.25,2.36,'Winter Garden','الحديقة الشتوية','#245851');
    bow(x,3.88,.22,.67,berry);
  }
  function bed(x,z,w,d,n){
    shade(x,0,z,w+1,d+.7);
    box(x,.27,z,w,.49,d,cream);box(x,.49,z,w+.06,.086,d+.06,brass);
    box(x,.54,z,w-.09,.055,d-.1,0x734438);
    for(let i=0;i<n;i++){
      const t=i/(n-1)-.5,xx=x+t*(w-.62),zz=z+t*(d-.62);
      const h=.87+random()*.66;
      for(let j=0;j<6;j++){
        const a=j*2.4+i;
        use('pearl',xx+Math.sin(a)*.21,.58+h*.26,zz+Math.cos(a)*.21,.128,h*.43,.076,
          [0x316e55,0x65a478,0x95b965][j%3],.69,a,.28);
      }
      beam(xx,.51,zz,xx,h,zz,.022,leaf);
      bloom(xx,h,zz,.134+random()*.12,[pink,white,berry,0xe58cb4,0xffbb82][i%5]);
    }
  }
  inGroup(root,()=>{
    // Star-set terrazzo and the brass outline of the two clear aisles.
    for(let i=0;i<10;i++)for(let j=0;j<10;j++){
      box(i-4.5,.014,j-4.5,.992,.021,.992,(i+j)%2?0xe0efe1:0xf7ebd8);
      if(i*j)box(i-5,.027,j-5,.13,.012,.13,patina,0,pi/4);
    }
    for(const r of [1.24,1.34])hoop(0,.046,1.22,r,brass,true);
    for(let j=0;j<8;j++)local(0,0,1.22,j*pi/4,()=>{
      ball(0,.049,.71,.17,.013,.45,j%2?mint:pink);pearl(0,.051,1.008,.046,brass);
    });
    for(const s of [-1,1]){
      for(const x of [-3.75,-1.25,1.25,3.75])for(const half of [0,1])roofPane(x,s,half);
      local(0,0,5*s,s===1?0:pi,()=>{
        for(let j=0;j<8;j++)if(s<0||j!==3&&j!==4)wallCell((j-3.5)*1.25,1.25);
        if(s===1)entrance(0);
      });
      local(s*5,0,0,s*pi/2,()=>{
        for(let j=0;j<8;j++)if(s>0||j!==4&&j!==5)wallCell((j-3.5)*1.25,1.25);
        if(s<0)entrance(1.25);
        const gable=new T.Shape();gable.moveTo(-5,3.7);gable.lineTo(5,3.7);gable.lineTo(0,6.1);
        mesh(new T.ShapeGeometry(gable),wallGlass,0,0,0);
        for(let i=-4;i<=4;i++)beam(0,3.7,0,i,6.1-Math.abs(i)*.48,0,.037,enamel);
        for(const r of [.57,.67])hoop(0,4.58,.08,r,brass);
        bloom(0,4.58,.1,.42,pink);
      });
      for(const y of [3.64,3.78]){
        const c=y>3.7?brass:enamel;
        box(0,y,s*5,10.26,.13,.17,c);box(s*5,y,0,.17,.13,10.23,c);
      }
      for(const x of [-5,-2.5,0,2.5,5])beam(x,6.1,0,x,3.71,5*s,.065,enamel);
      bed(4.15*s,-2.68,1.16,3.8,13);bed(3.24*s,4,3.11,1.24,11);
      // Draping vines and alternating wisteria spires along both returns.
      for(let j=0;j<=40;j++){
        const z=-4.88+j*.244,x=s*4.84,h=3.62-.23*Math.sin(j*.51);
        if(s===-1&&z>-.18&&z<2.68)continue;
        ball(x,h,z,.21,.164,.25,j%2?leaf:patina);
        if(j%3)continue;
        for(let i=0;i<7;i++)ball(x-.08*s,h-.13-i*.093,z,.15-i*.014,.11,.15-i*.014,
          [0xb999db,0xc8abdf,0xdbc8f0,0xffdfed][Math.floor(i*.5)]);
      }
    }
    bed(4.11,1.34,1.36,3.88,13);
    beam(-5.2,6.11,0,5.2,6.11,0,.097,brass);
    for(let i=-6;i<=6;i++){
      post(i*.8,6.31,0,.045,.45,enamel);
      use('drop',i*.8,6.57,0,.109,.198,.109,brass);
    }
    // The roof collects runoff along the north eave. The rain chain
    // also drives a local recirculating shower on clear days.
    box(0,3.65,-4.86,10,.18,.26,enamel);
    beam(2.54,5.23,-1.82,2.54,5.06,-1.82,.036,brass);
    for(let i=0;i<14;i++)hoop(2.54,5.06-i*.15,-1.82,.088,i%2?gold:brass);
    k.heart(2.54,3.01,-1.82,.37,berry);taps.add(root,'shower',2.54,3.01,-1.82,.39);
  });
  return {wings,glass,update(open,wet,time,day){
    for(const hinge of wings)hinge.rotation.x=-slope+open*.93;
    glass.uniforms.wet.value=wet?1:0;
    glass.uniforms.seconds.value=time;glass.uniforms.light.value=day;
  }};
}
