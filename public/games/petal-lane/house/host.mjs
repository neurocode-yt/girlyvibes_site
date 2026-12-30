import {rise as riseHeight} from './layout.mjs';
import {ink} from './atelier.mjs';
import {hostAt,withinGreeting} from './host-plan.mjs';
import {frameCamera} from './pavilion.mjs';
import {hotSpots} from './room-tools.mjs';

// A separate rig keeps the host's costume independent of both the valley
// wardrobe and the in-house fitting mirror.
export function makeHost(k,hall){
  const {ball,post,hoop,heart,pearl,bow,group,shade,mesh,inGroup,beam}=k;
  const {white,cream,brass,gold,pink,slate,velvet}=ink;
  const skin=0xffbf95,hair=0x653126,honey=0x8b4931,fringe=0x743827,rose=0xe55281;
  const pi=Math.PI,root=group(),hits=hotSpots(),arms=[],legs=[];
  let torso,head,eyes,bell,clapper,shadow;
  const orb=new THREE.SphereGeometry(1,30,22);
  const materials=new Map();
  function oval(x,y,z,w,h,d,c,angle=0){
    if(!materials.has(c))materials.set(c,new THREE.MeshPhongMaterial({color:c,shininess:16,specular:0x251816}));
    const m=mesh(orb,materials.get(c),x,y,z,0,0,angle);
    m.scale.set(w,h,d);return m;
  }
  inGroup(root,()=>{
    shadow=shade(0,.016,0,1.38,.81);
    torso=group(0,.74,0);
    for(const s of [-1,1]){
      const hip=group(.123*s,.71,0);legs.push(hip);
      inGroup(hip,()=>{
        post(0,-.224,0,.088,.45,skin);post(0,-.454,0,.092,.31,white);
        for(const y of [-.31,-.345])post(0,y,0,.098,.019,pink);
        ball(0,-.598,.038,.119,.099,.176,velvet);
        ball(0,-.649,.038,.122,.046,.18,0x743533);
        bow(0,-.525,.127,.124,rose);
      });
    }
  });
  inGroup(torso,()=>{
    head=group(0,.916,.015);
    mesh(new THREE.CylinderGeometry(.201,.377,.331,32),new THREE.MeshPhongMaterial({color:slate}),0,-.031,0);
    for(let i=0;i<18;i++){
      const a=i*pi/9;
      beam(.21*Math.sin(a),.13,.21*Math.cos(a),.374*Math.sin(a),-.185,.374*Math.cos(a),.011,0x855a80);
      pearl(.368*Math.sin(a),-.165,.368*Math.cos(a),.02,gold);
    }
    hoop(0,-.195,0,.378,cream,true);
    oval(0,.323,0,.281,.339,.215,rose);
    post(0,.128,0,.275,.103,0xc33f6b);hoop(0,.161,0,.273,pink,true);
    post(0,.579,0,.137,.21,skin);
    for(let j=0;j<3;j++)pearl(0,.246+j*.093,.222-j*.004,.024,gold);
    for(const s of [-1,1]){
      oval(.101*s,.532,.117,.118,.09,.082,white,.31*s);
      const arm=group(.24*s,.472,0);arms.push(arm);
      inGroup(arm,()=>{
        ball(0,-.135,0,.114,.233,.119,rose,0,0,0,'silk');
        ball(0,-.318,.02,.099,.188,.105,rose);
        post(0,-.46,.022,.108,.091,pink);
        for(const y of [-.431,-.48])hoop(0,y,.022,.108,cream,true);
        ball(0,-.553,.036,.082,.099,.081,skin);
        ball(-s*.055,-.533,.091,.044,.055,.042,skin);
      });
    }
    heart(0,.474,.213,.088,brass);
    heart(0,.479,.236,.057,0xbf2959);
  });
  inGroup(head,()=>{
    oval(0,.046,-.109,.455,.471,.421,hair);
    oval(0,-.21,-.224,.479,.464,.298,hair);
    oval(0,-.026,.043,.414,.422,.383,skin);
    eyes=group(0,-.059,.39);
    for(const s of [-1,1]){
      oval(.392*s,-.075,.011,.069,.099,.068,skin);
      pearl(s*.411,-.139,.081,.038,gold);
      oval(.166*s,-.174,.364,.074,.034,.019,0xfa8e80,s*.11);
      oval(.367*s,.098,.144,.104,.263,.135,hair,s*.175);
      for(let i=0;i<4;i++){
        const x=(.369+.048*Math.sin(i*2.3))*s;
        oval(x,-.151-i*.13,-.064-i*.012,.113,.163,.16,i%2?hair:fringe,s*.35);
        ball(x+s*.061,-.175-i*.13,.064,.038,.096,.031,honey,0,0,s*.34);
      }
      inGroup(eyes,()=>{
        oval(.151*s,0,0,.066,.091,.035,0x3e1c27);
        oval(.151*s,-.019,.023,.047,.058,.015,0x80422c);
        oval(.151*s,.001,.031,.039,.058,.013,0x291726);
        pearl(.151*s-.016,.035,.044,.021,white,'light');
        pearl(.151*s+.012,-.032,.044,.009,cream,'light');
        beam(.202*s,.032,.008,.239*s,.064,.008,.013,0x3e1c27);
      });
      ball(.157*s,.082,.39,.069,.014,.018,fringe,0,0,-.12*s);
    }
    for(let j=-3;j<3;j++){
      const x=j*.016;
      beam(x,-.225+x*x*7,.38,x+.016,-.225+(x+.016)**2*7,.38,.009,0x962e4f);
    }
    oval(-.126,.266,.282,.271,.114,.128,fringe,.35);
    oval(.182,.236,.279,.24,.119,.126,hair,-.6);
    oval(-.084,.309,.39,.139,.019,.012,honey,.31);
    const knot=group(.188,.419,.134);knot.rotation.z=-.23;
    inGroup(knot,()=>{bow(0,0,0,.68,rose);bow(0,.006,.042,.551,pink);heart(0,.03,.171,.121,velvet)});
  });
  // The call bell sits next to the invitation even while Maryam is upstairs.
  inGroup(hall,()=>{
    bell=group(-2.794,1.085,10.986);
    inGroup(bell,()=>{
      post(0,.027,0,.218,.054,velvet);post(0,.073,0,.198,.059,brass);
      ball(0,.131,0,.18,.146,.18,gold,0,0,0,'gold');
      hoop(0,.111,0,.185,cream,true);
      clapper=group(0,.28,0);
      inGroup(clapper,()=>{post(0,0,0,.027,.093,brass);ball(0,.05,0,.072,.031,.072,velvet)});
      hits.add(bell,'ring',0,.2,0,.21);
    });
  });
  let q=hostAt(0),wave=0,tap=0,close=false,heading;
  function update(p,minute,time,dt,still,step,editor){
    q=hostAt(minute);
    const note=step==='maryam'&&editor.host?.note,talk=step==='maryam'&&!note;
    const near=withinGreeting(p,q);
    if(near&&!close)wave=1.65;
    close=near;wave=Math.max(0,wave-dt);tap=Math.max(0,tap-dt);
    clapper.position.y=.28-(still?0:.066*Math.sin(tap*pi/.35));
    root.visible=talk||(!step||step==='desk'||step==='guide')&&Math.abs(p.y-q.y)<5.6&&Math.hypot(p.x-q.x,p.z-q.z)<27;
    if(!root.visible)return;
    const stand=talk||!q.moving;
    // Step aside on an occupied mark, without moving the visitor or
    // introducing a permanent obstacle on the stair.
    let x=q.x,z=q.z;
    if(!talk&&Math.abs(p.y-q.y)<1.4&&Math.hypot(p.x-x,p.z-z)<.87){
      const gap=.88-Math.hypot(p.x-x,p.z-z);
      const side=x<p.x?-1:1;
      if(Math.abs(Math.cos(q.yaw))>.7)x+=side*gap;else z+=(z<p.z?-1:1)*gap;
    }
    root.position.set(x,q.y+.021,z);
    const aim=near&&!talk&&Math.hypot(x-p.x,z-p.z)>.55?Math.atan2(p.x-x,p.z-z):q.yaw;
    const turn=aim-(heading??aim);
    heading=talk||still||heading==null?aim:heading+Math.atan2(Math.sin(turn),Math.cos(turn))*(1-Math.exp(-13*dt));
    root.rotation.y=heading;
    const t=still?0:time,walk=stand?0:Math.sin(q.stride);
    shadow.visible=Number.isInteger(q.y/riseHeight);
    torso.position.y=.74+(stand?.008*Math.sin(2.6*t):.046*walk*walk);
    head.rotation.z=stand?.042*Math.sin(1.65*t):0;
    eyes.scale.y=!still&&t%4.14>4?.1:1;
    for(let i=0;i<2;i++){
      const sign=2*i-1,salute=i===1&&(talk||near&&wave>0);
      legs[i].rotation.x=walk*.48*sign;
      legs[i].position.y=.71+Math.max(0,sign*Math.cos(q.stride))*(stand?0:.095);
      arms[i].rotation.x=salute?-.35:-.13-walk*.44*sign;
      arms[i].rotation.z=sign*(salute?2.06+.22*Math.sin(t*8):.22+.04*Math.cos(t*2));
    }
  }
  function focus(camera,card,note){
    if(note)return frameCamera(camera,card,[-3.24,2.51,12.69],[-3.26,1.17,10.77],2.46,1.61);
    const dx=Math.sin(q.yaw),dz=Math.cos(q.yaw);
    return frameCamera(camera,card,[q.x+dx*2.38,q.y+1.59,q.z+dz*2.38],[q.x,q.y+1.47,q.z],2.06,2.21);
  }
  return {root,update,focus,hits,clapper,get near(){return close},get place(){return q},ring(){tap=.35}};
}
