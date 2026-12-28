import {chair} from './ballroom.mjs';
import {chairAngle,moveChair} from './festive-plan.mjs';
import {hotSpots} from './room-tools.mjs';
import {clockSpot,clockMotion,postOffset,tappedHour} from './clock-plan.mjs';
import {ink} from './atelier.mjs';

const T=THREE,pi=Math.PI,tau=pi*2;
const {cream,shell,white,brass,gold,oak,dark,velvet,blush,pink,berry,slate,roof,mint}=ink;

function numerals(g,w){
  g.translate(w/2,w/2);
  for(const [r,c] of [[375,'#8e5b4b'],[366,'#ffdf95'],[356,'#fff4d9'],[291,'#c68353'],[284,'#402747']]){
    g.fillStyle=c;g.beginPath();g.arc(0,0,r,0,tau);g.fill();
  }
  for(let j=0;j<60;j++){
    g.save();g.rotate(j*tau/60);g.fillStyle=j%5?'#b58b63':'#8a3551';
    g.fillRect(-1.6,-355,3.2,j%5?8:16);g.restore();
  }
  g.fillStyle='#58344a';g.font='bold 43px Georgia';g.textAlign='center';g.textBaseline='middle';
  const roman=['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'];
  roman.forEach((n,i)=>{
    const a=tau*i/12;
    g.fillText(n,316*Math.sin(a),-316*Math.cos(a));
  });
  g.fillStyle='#ffe8ba';
  for(let i=0;i<48;i++){
    const a=i*2.4,r=85+(i*37)%186;
    g.beginPath();g.arc(r*Math.cos(a),r*Math.sin(a),i%3?1.45:3.4,0,tau);g.fill();
  }
}

export function clockRoom(kit,y){
  const {group,mesh,inGroup,post,box,hoop,ball,beam,pearl,cone,column,arch,light,bow,heart,shade,bloom}=kit;
  const [,x,z]=clockSpot;
  const room=group(x,y,z),faceHeight=3.41;
  let littleChair,minuteHand,hourHand,sun,moon,glass,doors=[],gearTrain=[],lamplight;
  const motion=clockMotion();
  // Pitch circles share the same tooth spacing. Opposite rotation and tooth
  // phases keep the teeth interleaved, including when winding backwards.
  function gear(n,a,tint){
    const r=n*.0174,d=n===20?0:.348+r;
    const rotor=group(d*Math.cos(a),faceHeight+d*Math.sin(a),-1.044);
    const start=d?a+pi+(20*a-pi)/n:0;
    gearTrain.push({rotor,start,ratio:d?-20/n:1});
    inGroup(rotor,()=>{
      for(const f of [.8,.87,.925])hoop(0,0,0,r*f,tint);
      for(let j=0;j<n;j++){
        const b=tau*j/n;
        box(r*Math.cos(b),r*Math.sin(b),0,r*.19+.033,.041,.08,tint,0,0,b);
      }
      for(let j=0;j<6;j++){
        const b=pi*j/3;
        beam(0,0,0,r*.86*Math.cos(b),r*.86*Math.sin(b),0,.023,tint);
      }
      ball(0,0,.044,.083,.083,.036,brass);pearl(0,0,.082,.042,berry);
    });
  }
  function hand(length,width,d,tint){
    const pivot=group(0,faceHeight,d);
    inGroup(pivot,()=>{
      box(0,length*.39,0,width,length*1.18,.044,tint);
      box(0,length,0,width*1.89,width*1.89,.061,tint,0,0,pi/4);
      hoop(0,-.21,0,.074,gold);
    });
    return pivot;
  }
  inGroup(room,()=>{
    // An open pavilion leaves a walkable lane behind the clock and two
    // side approaches from the towers. The transparent case is solid.
    for(const side of [-1,1]){
      for(const offset of [-3,2.22]){
        column(side*postOffset,0,offset,5.22,.244);
        light(side*postOffset,2.81,offset+.22,.88);
        bow(side*postOffset,4.26,offset+.25,.71,berry);
      }
      box(side*postOffset,5.18,-.39,.38,.32,5.77,cream);
      box(side*postOffset,5.37,-.39,.42,.066,5.79,brass);
      box(side*1.97,2.48,-1.12,.21,4.94,.44,oak);
      for(const h of [.18,1.51,4.71])box(side*1.97,h,-1.12,.28,.099,.48,brass);
    }
    for(const d of [-3,2.22]){
      box(0,5.18,d,5.34,.32,.421,cream);
      box(0,5.37,d,5.41,.066,.439,brass);
    }
    for(let i=-3;i<=3;i++)box(i*.782,5.36,-.39,.075,.106,5.04,roof);
    const pane=new T.MeshPhongMaterial({color:0xafe2ff,transparent:true,opacity:.125,shininess:86,
      side:T.DoubleSide,depthWrite:false,specular:0xffeed3});
    mesh(new T.BoxGeometry(4.76,.04,5.11),pane,0,5.29,-.37);
    // Tall engraved dial and protected gear stack.
    box(0,2.54,-1.29,3.87,5.02,.16,slate);
    box(0,3.43,-1.197,3.67,3.62,.047,roof);
    const map=Art.texture(768,768,numerals);
    mesh(new T.CircleGeometry(1.73,96),new T.MeshBasicMaterial({map,alphaTest:.2}),
      0,faceHeight,-1.16);
    hoop(0,faceHeight,-1.14,1.7,brass);
    gear(20,0,gold);gear(24,-2.61,brass);gear(16,-.65,0xe7887b);
    gear(14,1.36,mint);
    hourHand=hand(.881,.079,-.927,0xff9ca9);
    minuteHand=hand(1.25,.044,-.862,white);
    ball(0,faceHeight,-.833,.12,.12,.065,gold);
    pearl(0,faceHeight,-.763,.071,berry);
    glass=mesh(new T.CircleGeometry(1.65,80),pane,0,faceHeight,-.732);
    for(const s of [-1,1]){
      beam(s*1.22,2.46,-.71,s*1.50,3.21,-.71,.012,white);
      beam(s*1.29,2.61,-.71,s*1.47,3.08,-.71,.009,white);
    }
    // The older clock case is decorated on both sides.
    for(let j=-4;j<=4;j++)box(j*.414,2.52,-1.398,.394,4.88,.095,j%2?dark:oak);
    hoop(0,2.88,-1.47,1.17,brass);heart(0,2.91,-1.53,.66,gold);
    box(0,.491,-.16,2.39,.966,1.47,oak);
    box(0,.956,-.16,2.49,.126,1.61,brass);
    box(0,1.024,-.16,2.44,.047,1.53,cream);
    for(let i=-1;i<=1;i++){
      box(i*.746,.533,.596,.663,.648,.082,brass);
      box(i*.746,.533,.646,.586,.569,.034,berry);
      bow(i*.746,.528,.694,.37,gold);
    }
    shade(0,.018,-.05,3.86,2.5);
    const model=group(0,1.062,0);
    inGroup(model,()=>{
      // Oak dollhouse with two independently hinged facade leaves.
      box(0,.036,0,1.68,.072,.816,dark);
      box(0,.374,-.34,1.487,.632,.059,blush);
      for(const side of [-1,1]){
        box(side*.751,.378,0,.066,.681,.718,oak);
        box(side*.407,.862,0,.922,.083,.931,roof,0,0,-side*.385);
        box(side*.407,.86,.47,.92,.068,.061,brass,0,0,-side*.385);
        for(let i=0;i<5;i++)box(side*.407,.91,.331-i*.17,.925,.027,.036,velvet,0,0,-side*.385);
        post(side*.852,.446,-.07,.127,.796,shell);
        cone(side*.852,1.012,-.07,.162,.395,slate);
        pearl(side*.852,1.242,-.07,.042,gold);
        const door=group(side*.742,.066,.385);doors.push({side,door});
        inGroup(door,()=>{
          const a=-side*.362;
          box(a,.318,0,.726,.63,.044,cream);
          box(a,.319,-.031,.631,.534,.029,brass);
          box(a,.319,-.05,.586,.488,.019,blush);
          hoop(a,.319,-.065,.152,brass);
          const emblem=group(a,.319,-.074);emblem.rotation.y=pi;
          inGroup(emblem,()=>heart(0,0,0,.093,berry));
          box(a,.313,.032,.648,.543,.023,oak);
          box(a,.313,.049,.586,.487,.021,berry);
          arch(a,.108,.058,.338,.392,brass,.023);
          box(a,.248,.076,.191,.22,.025,0xffe296);
          box(a,.248,.096,.019,.218,.022,brass);
          box(a,.248,.096,.19,.019,.022,brass);
          pearl(-side*.649,.298,.083,.042,gold);
        });
        // Paired steps and gallery rail echo the real hall.
        for(let j=0;j<7;j++){
          const top=.092+j*.052;
          box(side*(.595-j*.048),.09+top/2,.195-j*.043,.187,top,.073,shell);
          box(side*(.595-j*.048),.09+top,.195-j*.043,.188,.011,.077,brass);
        }
        post(side*.243,.221,-.09,.031,.314,brass);
        // Flowers, sconces and a carpet match the ground floor in miniature.
        post(side*.358,.126,.246,.039,.087,cream);
        post(side*.358,.176,.246,.046,.018,brass);
        for(let k=-1;k<=1;k++){
          const h=.238-.019*Math.abs(k);
          beam(side*.358,.174,.246,side*.358+k*.041,h,.246,.006,mint);
          bloom(side*.358+k*.041,h,.246,.029,k?pink:berry);
        }
        post(side*.56,.457,-.262,.017,.13,brass);
        pearl(side*.56,.537,-.262,.038,0xffdfa2,'light');
      }
      box(0,.506,-.147,.722,.055,.173,cream);
      for(let j=-4;j<=4;j++)post(j*.082,.57,-.071,.008,.133,brass);
      box(0,.636,-.071,.75,.019,.026,brass);
      hoop(0,.34,-.291,.104,gold);bloom(0,.34,-.275,.086,berry);
      post(0,.081,.052,.208,.013,velvet);
      hoop(0,.091,.052,.178,brass,true);
      for(let i=0;i<8;i++){
        const a=tau*i/8;
        ball(.095*Math.sin(a),.095,.052+.095*Math.cos(a),.029,.009,.057,i%2?pink:gold,0,a);
      }
      littleChair=group(0,.109,.153);littleChair.scale.setScalar(.137);
      inGroup(littleChair,()=>chair(kit));
      const glow=new T.MeshBasicMaterial({color:0xffce7a});
      lamplight=mesh(new T.SphereGeometry(.048,10,7),glow,0,.454,-.075);
      post(0,.517,-.075,.011,.106,brass);
    });
    // A free-standing brass track carries the little sun or moon over the roof.
    const track=[];
    for(let j=0;j<=32;j++){
      const a=pi*j/32;
      track.push([1.28*Math.cos(a),1.464+1.32*Math.sin(a),-.298]);
    }
    kit.path(track,.021,brass);
    sun=group();moon=group();
    inGroup(sun,()=>{
      ball(0,0,0,.134,.134,.082,0xffc14c,0,0,0,'light');
      for(let i=0;i<12;i++){
        const a=i*pi/6;
        beam(.149*Math.cos(a),.149*Math.sin(a),0,.197*Math.cos(a),.197*Math.sin(a),0,.015,gold);
      }
    });
    inGroup(moon,()=>{
      ball(0,0,0,.148,.148,.074,0xe2e4ff,0,0,0,'light');
      ball(.044,.041,.055,.11,.111,.044,slate);
      pearl(-.129,.15,.051,.023,gold);
    });
  });
  function update(clock,dt,reduced,ball){
    if(ball)littleChair.rotation.y=chairAngle(ball);
    const m=motion(clock,dt,reduced);
    for(const {rotor,start,ratio} of gearTrain)rotor.rotation.z=start+ratio*m.hour;
    hourHand.rotation.z=m.hour;minuteHand.rotation.z=m.hand;
    sun.visible=m.sunY>=0;moon.visible=!sun.visible;
    const body=sun.visible?sun:moon;
    body.position.set((sun.visible?1:-1)*1.28*m.sunX,1.464+1.32*Math.abs(m.sunY),-.24);
    for(const {side,door} of doors)door.rotation.y=m.opening*side*1.855;
    lamplight.scale.setScalar(1.36-.71*m.day);
    lamplight.material.color.set(m.day>.4?0xffcc8c:0xfff9b5);
  }
  const chairTap=hotSpots();
  chairTap.add(littleChair,'turn',0,.97,0,.188);
  function touchChair(camera,e,clock,ball){
    return chairTap.touch(camera,e,{turn:true})==='turn'&&moveChair(ball,clock.open);
  }
  const ray=new T.Raycaster(),pointer=new T.Vector2();
  function touch(camera,e,clock){
    pointer.set(2*e.clientX/innerWidth-1,1-2*e.clientY/innerHeight);
    ray.setFromCamera(pointer,camera);
    const hit=ray.intersectObject(glass,false)[0];
    if(!hit)return false;
    const p=glass.worldToLocal(hit.point);
    clock.minute=tappedHour(p.x,p.y,clock.minute);
    return true;
  }
  return {room,littleChair,glass,sun,moon,gearTrain,doors,update,touch,touchChair};
}
