import {ink} from './atelier.mjs';
import {dialSpot,dialAngle,dialTarget,dialHit} from './sundial-plan.mjs';

const {cream,white,shell,brass,gold,blush,berry,oak,dark,slate,mint}=ink;
const T=THREE,pi=Math.PI,tau=pi*2;
const R=1.26,track=.91;

// Painted enamel on the stone dial. The ruby, needle, shadow and model
// are separate objects. The arc follows the same radii as the touch test.
function enamel(g,size){
  g.translate(size/2,size/2);g.scale(size/(2*R),size/(2*R));
  function ring(r,c,w){
    g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.arc(0,0,r,0,tau);g.stroke();
  }
  const c=g.createRadialGradient(-.08,-.13,.17,0,0,R);
  c.addColorStop(0,'#fffbde');c.addColorStop(.7,'#ffecd6');c.addColorStop(1,'#ffcdca');
  g.fillStyle=c;g.fillRect(-R,-R,2*R,2*R);
  for(const r of [.3,.36,.77,.8,.99,1.19,1.23])ring(r,'#b67b44',.009);
  for(let i=0;i<16;i++){
    g.save();g.rotate(pi*i/8);g.fillStyle=i%2?'#e1b4da':'#ec8ba0';
    g.beginPath();g.moveTo(0,-.18);g.quadraticCurveTo(-.17,-.39,0,i%2?-.55:-.72);
    g.quadraticCurveTo(.17,-.39,0,-.18);g.fill();g.stroke();g.restore();
  }
  for(let i=0;i<=48;i++){
    const a=dialAngle(6+i/4);
    g.save();g.rotate(a);g.fillStyle='#814460';
    g.fillRect(-.008,-.85,.016,i%4?.039:.097);g.restore();
    if(i%4===0){
      const x=Math.sin(a),z=-Math.cos(a);
      g.fillStyle='#663552';g.save();g.scale(.001,.001);g.font='bold 128px Georgia';g.textAlign='center';g.textBaseline='middle';
      g.fillText(String(i/4+6),x*1092,z*1092+6);g.restore();
    }
  }
  for(let i=1;i<32;i++){
    const a=i*pi/32;g.fillStyle=i%4?'#ab6c43':'#c24764';g.beginPath();
    g.arc(1.088*Math.cos(a),1.088*Math.sin(a),i%4?.013:.033,0,tau);g.fill();
  }
  ring(track,'#aa7543',.023);ring(track,'#ffe6aa',.01);
}

export function sundial(kit,y){
  const {group,inGroup,mesh,box,ball,post,beam,pearl,hoop,shade,bloom,bow,cone}=kit;
  const [,x,z]=dialSpot,base=group(x,y,z);
  let face,hand,shadeArm,sun,drawer,wax;
  inGroup(base,()=>{
    shade(0,.03,0,4.1,4.1);
    const trim=new T.MeshPhongMaterial({color:brass,shininess:40});
    for(const r of [2.48,2.58])mesh(new T.TorusGeometry(r,.017,5,96),trim,0,.017,0,pi/2);
    for(let i=0;i<24;i++){
      const a=i*tau/24;
      ball(2.22*Math.cos(a),.023,2.22*Math.sin(a),.093,.022,.212,i%2?blush:mint,0,-a);
    }
    post(0,.095,0,1.08,.19,shell);post(0,.195,0,.963,.054,brass);
    post(0,.36,0,.79,.33,cream);post(0,.49,0,.862,.05,gold);
    // The center bay is open all the way to the front of the drawer.
    box(0,.663,-.28,1.46,.347,.9,oak);
    for(const s of [-1,1]){
      box(s*.616,.663,.525,.258,.347,.76,shell);
      post(s*.62,.677,.896,.128,.38,cream);
      for(const h of [.541,.808])post(s*.62,h,.896,.153,.046,brass);
      box(s*.615,.67,.068,.034,.034,1.58,brass);
    }
    post(0,.874,0,1.18,.118,brass);
    post(0,.97,0,1.295,.113,cream);
    post(0,1.044,0,1.309,.062,brass);
    const enamelMap=Art.texture(768,768,enamel);
    face=mesh(new T.CircleGeometry(R,96),new T.MeshPhongMaterial({
      map:enamelMap,emissiveMap:enamelMap,emissive:0x523e47,shininess:15
    }),0,1.082,0,-pi/2);
    for(let i=0;i<64;i++){
      const a=i*tau/64;
      pearl(1.285*Math.cos(a),1.089,1.285*Math.sin(a),.022,i%4?gold:berry);
    }
    for(let hour=6;hour<=18;hour++){
      const a=dialAngle(hour);
      post(Math.sin(a)*track,1.089,-Math.cos(a)*track,.032,.012,hour===12?berry:brass);
    }
    // A brass style on a little scalloped foot.
    for(const [r,h] of [[.203,1.115],[.158,1.157],[.106,1.192]])post(0,h,0,r,.059,brass);
    cone(0,1.435,0,.071,.584,gold);pearl(0,1.705,0,.052,berry);
    shadeArm=group(0,1.099,0);
    inGroup(shadeArm,()=>{
      const geo=new T.BufferGeometry();
      geo.setAttribute('position',new T.Float32BufferAttribute([-.093,0,0,.093,0,0,0,0,-track],3));
      mesh(geo,new T.MeshBasicMaterial({side:T.DoubleSide,transparent:true,opacity:.79,
        color:0x402444,depthWrite:false}),0,0,0);
      ball(0,0,-track,.052,.008,.052,slate);
    });
    hand=group(0,1.109,0);
    inGroup(hand,()=>{
      post(0,.013,-track,.107,.041,brass);
      ball(0,.062,-track,.076,.073,.076,0xb80f49,0,0,0,'silk');
      pearl(.021,.115,-track+.021,.018,white,'light');
    });
    sun=group(0,1.11,0);
    inGroup(sun,()=>{
      post(0,.035,1.11,.108,.064,brass);
      post(0,.227,1.11,.024,.396,brass);
      ball(0,.426,1.11,.124,.124,.124,0xffc537,0,0,0,'light');
      const rays=group(0,.426,1.11);rays.rotation.x=-1.28;
      inGroup(rays,()=>{
        hoop(0,0,0,.145,gold);
        for(let i=0;i<12;i++){
          const a=tau*i/12,dx=Math.sin(a),dy=Math.cos(a),r=i%2?.192:.238;
          beam(.137*dx,.137*dy,0,r*dx,r*dy,0,.018,brass);
          pearl(r*dx,r*dy,0,.019,gold,'light');
        }
      });
    });
    drawer=group(0,.548,.491);
    inGroup(drawer,()=>{
      box(0,.016,0,.89,.052,.82,dark);
      box(0,.048,0,.83,.039,.76,slate);
      for(const s of [-1,1])box(s*.425,.108,0,.046,.17,.82,brass);
      box(0,.122,.411,.959,.296,.07,berry);
      for(const d of [-1,1]){
        box(0,.122+d*.127,.456,.953,.023,.027,brass);
        bloom(d*.344,.118,.473,.08,blush);
      }
      bow(0,.135,.47,.304,brass);
      wax=group(0,.08,.039);
      inGroup(wax,()=>{
        box(0,0,0,.63,.028,.445,cream,0,-.09);
        for(const s of [-1,1])beam(.29*s,.024,-.2,0,.024,.064,.009,brass);
        post(0,.038,.04,.136,.044,0x9e1d42);
        for(let i=0;i<12;i++){
          const a=tau*i/12;
          ball(Math.sin(a)*.119,.051,.04+Math.cos(a)*.119,.037,.017,.037,0xc22849);
        }
        post(0,.067,.04,.114,.022,0x941539);
        hoop(0,.08,.04,.106,gold,true);
        // A stamped rose, petals spiralling around a gilded heart.
        for(let i=0;i<8;i++){
          const a=i*tau/8;
          ball(Math.sin(a)*.056,.083,.04+Math.cos(a)*.056,.032,.008,.015,gold,0,a+.5);
        }
        const seal=group(0,.086,.04);seal.rotation.x=-pi/2;
        inGroup(seal,()=>kit.heart(0,0,0,.033,gold));
      });
    });
  });
  const ray=new T.Raycaster(),point=new T.Vector2();
  function hit(camera,e){
    point.set(2*e.clientX/innerWidth-1,1-2*e.clientY/innerHeight);
    ray.setFromCamera(point,camera);
    const touch=ray.intersectObject(face,false)[0];
    if(!touch)return null;
    const local=face.worldToLocal(touch.point);
    return dialHit(local.x,-local.y);
  }
  function update(dial,hour,view,dt,reduced){
    const target=dialTarget(hour,view?.model);
    const spin=(object,angle)=>object.rotation.y=reduced?angle:T.MathUtils.damp(object.rotation.y,angle,16,dt);
    hand.rotation.y=-dialAngle(dial.marker);
    sun.visible=!!view?.model;
    shadeArm.visible=target!==null;
    if(shadeArm.visible){
      shadeArm.rotation.y=-dialAngle(target);
      spin(sun,shadeArm.rotation.y);
    }
    const stop=.491+(view?.open ? .93 : 0);
    drawer.position.z=reduced?stop:T.MathUtils.damp(drawer.position.z,stop,9,dt);
    wax.visible=!dial.seal;
  }
  return {base,face,drawer,wax,hand,shadeArm,sun,hit,update};
}
