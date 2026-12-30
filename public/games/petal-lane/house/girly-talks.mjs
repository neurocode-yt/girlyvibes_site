import {ink} from './atelier.mjs';
import {moveTo} from './room-tools.mjs';
import {frameCamera} from './pavilion.mjs';

const T=THREE,pi=Math.PI;
const {cream,white,brass,gold,dark,oak,berry,pink,blush,velvet,lilac,mint,slate}=ink;
const seat=[-20.25,.633,8.12],facing=1.99;
export function talksPose(avatar){
  const [x,y,z]=seat;
  return {...avatar,x,y,z,facing,ground:y,gait:0,dash:0,speed:0,seated:true,firstPerson:false};
}
export function girlyTalks(k,parent,taps){
  const {box,group,inGroup,mesh,arch,ball,post,hoop,beam,pearl,path,heart,bow,shade,bouquet,glow}=k;
  let chair,cushion,fire,radio,dial,indicator,flare,selector,glitter;
  const flames=[];
  inGroup(parent,()=>{
    chair=group(...seat);chair.rotation.y=facing;
    fire=group(-18.72,0,4.77);
    radio=group(-16.04,0,7.3);radio.rotation.y=-.31;
    shade(-18.15,.01,7.89,7.31,5.92);
    const rug=Art.texture(1024,768,(g,w,h)=>{
      g.translate(w/2,h/2);g.scale(1,h/w);
      const oval=(x,y,a,b,c,angle=0)=>{
        g.beginPath();g.ellipse(x,y,a,b,angle,0,2*pi);g.fillStyle=c;g.fill();
      };
      for(const [r,c] of [[510,'#852047'],[501,'#f6bc81'],[492,'#f6c7bb'],[436,'#f6bc81'],[430,'#9d3758']])oval(0,0,r,r,c);
      for(let i=0;i<60;i++){
        g.rotate(pi/30);
        oval(464,0,19,10,'#a93459',.8);oval(419,0,3,11,'#faab90');
        if(i%5)continue;
        oval(336,0,63,17,'#c75b70');oval(336,0,35,6,'#e78c85');
        oval(189,0,107,37,'#e9988c');oval(193,0,89,27,'#b74261');
        oval(208,0,44,10,'#ffd19d');oval(111,0,45,17,'#f4b28e');
      }
      oval(0,0,74,74,'#ffcf86');oval(0,0,62,62,'#a62f58');
      for(let i=0;i<6;i++){g.rotate(pi/3);oval(32,0,24,11,'#ffc6b6')}
      oval(0,0,14,14,'#ffd98e');
    });
    mesh(new T.PlaneGeometry(6.86,4.98),new T.MeshStandardMaterial({map:rug,alphaTest:.5}),-18.14,.04,7.9,-pi/2);
  });
  inGroup(fire,()=>{
    box(0,2.27,-.41,3.84,4.52,.44,0x845264);
    for(const s of [-1,1]){
      for(let j=0;j<4;j++)post(s*(1.29+j*.128),1.03,.256,.091,1.82,j===1?brass:cream);
      for(const y of [.19,.41,1.74,1.9])box(s*1.48,y,.289,.72,.104,.78,cream);
      bouquet(s*1.49,2.181,.14,.55);
    }
    box(0,.129,.26,4.32,.23,1.22,cream);
    box(0,.23,.292,4.35,.062,1.22,brass);
    box(0,1.067,-.033,2.67,1.63,.195,0x4f2a3f);
    arch(0,.242,.117,2.43,1.72,brass,.087);
    box(0,1.962,.164,4.13,.138,1.04,brass);box(0,2.086,.159,4.26,.21,1.1,cream);
    for(const r of [.74,.824,.96])hoop(0,3.249,-.122,r,r===.824?cream:gold);
    for(let i=0;i<14;i++){
      const a=2*pi*i/14;
      ball(.591*Math.sin(a),3.249+.591*Math.cos(a),-.076,.076,.188,.046,i%2?blush:lilac,0,0,-a);
    }
    heart(0,3.25,0,.65,pink);bow(0,3.45,.061,.41,brass);
    for(const s of [-1,1])beam(s*.92,.32,.48,-s*.95,.51,.3,.117,dark);
    for(let i=0;i<11;i++)beam((i-5)*.197,.268,.733,(i-5)*.197,.55,.733,.018,brass);
    beam(-1.1,.553,.733,1.1,.553,.733,.037,brass);
    glitter=group();
    inGroup(glitter,()=>{
      for(let i=0;i<9;i++){
        const f=group((i-4)*.207,.436,.35);
        flames.push(f);
        inGroup(f,()=>{
          ball(0,.276,0,.145,.31,.068,0xff8634,0,0,.16,'light');
          ball(-.04,.167,.077,.107,.229,.066,0xffed96,.06,0,-.3,'light');
        });
      }
      flare=glow(0,.76,.64,3.82);
      const pool=glow(0,.112,1.41,4.18);pool.rotation.x=-pi/2;
    });
    taps.add(fire,'fire',0,1,.32,1);
  });
  inGroup(chair,()=>{
    // Tufted velvet, brass skirt and a small roll along the near arm.
    shade(0,-.542,0,2.58,2.42);
    for(const s of [-1,1])for(const z of [-.41,.39])post(s*.5,-.33,z,.078,.4,brass);
    ball(0,-.146,0,.794,.234,.673,velvet,0,0,0,'silk');
    ball(0,-.038,.056,.7,.126,.597,pink,0,0,0,'silk');
    ball(0,.48,-.482,.756,.848,.218,berry,-.151,0,0,'silk');
    for(let j=0;j<3;j++)for(let i=-1;i<=1;i++)pearl(.282*i,.437+.259*j,-.264-.046*j-.024*i*i,.039,brass);
    for(const s of [-1,1]){
      ball(.665*s,.206,.028,.154,.304,.573,velvet,0,0,0,'silk');
      pearl(.665*s,.32,.556,.063,brass);
    }
    cushion=group();
    inGroup(cushion,()=>{
      ball(0,0,0,.174,.235,.224,mint,.22,0,.25,'silk');
      pearl(0,.014,.213,.041,gold);bow(0,.043,.225,.162,berry);
    });
    taps.add(chair,'sit',0,.49,0,.79);
    taps.add(cushion,'cushion',0,0,0,.23);
  });
  inGroup(radio,()=>{
    shade(0,.066,0,3.16,1.98);
    box(0,.768,0,2.23,.136,1.04,dark);box(0,.854,0,2.28,.048,1.07,brass);
    for(const s of [-1,1])for(const t of [-1,1]){
      post(.963*s,.408,.38*t,.063,.728,oak);pearl(.963*s,.191,.38*t,.097,brass);
    }
    box(-.302,1.345,0,1.486,.917,.674,0x713849);
    box(-.302,1.36,.066,1.44,.845,.659,brass);
    box(-.302,1.36,.127,1.373,.774,.588,0x803556);
    path([[-.67,1.756,0],[-.67,1.94,0],[.07,1.94,0],[.07,1.756,0]],.046,brass);
    for(let i=-5;i<=5;i++){
      const x=-.622+.048*i;
      box(x,1.343,.438,.026,Math.sqrt(.088-(x+.622)**2)*2,.051,i%2?cream:gold);
    }
    hoop(-.622,1.343,.477,.316,brass);
    for(let i=0;i<3;i++){
      const x=-.168+.189*i;
      box(x,1.594,.442,.168,.104,.052,[blush,mint,lilac][i]);
      taps.add(radio,'station'+i,x,1.594,.474,.105);
    }
    selector=group(0,1.59,.49);
    inGroup(selector,()=>{box(0,0,0,.024,.172,.02,white);pearl(0,.08,0,.032,gold)});
    dial=group(.022,1.245,.441);
    inGroup(dial,()=>{
      ball(0,0,0,.187,.187,.112,brass);hoop(0,0,.034,.193,cream);
      box(0,.086,.101,.028,.105,.035,slate);
    });
    taps.add(dial,'tune',0,0,.07,.22);
    // A purely mechanical microphone prop. The lamp is part of the mesh.
    post(.821,.918,0,.219,.082,brass);post(.821,1.188,0,.042,.54,dark);
    ball(.821,1.632,0,.176,.302,.168,slate);
    for(let i=-3;i<=3;i++)post(.821,1.637+i*.061,0,.191-i*i*.005,.028,brass);
    indicator=mesh(new T.SphereGeometry(.071,16,10),new T.MeshBasicMaterial(),.821,1.998,0);
    taps.add(radio,'mic',.82,1.685,0,.257);
  });
  let time=0,station=0,pillow=0;
  function update(s,v,dt,still){
    const n=still||!v?5:dt*4;
    if(!still)time+=dt;
    station=moveTo(station,s.station??-1,n);
    pillow=moveTo(pillow,s.cushion,n);
    dial.rotation.z=(1-station)*.86;
    selector.position.x=-.168+.189*station;
    selector.visible=s.station!==null;
    indicator.material.color.set(v?.mic?0xffd95a:0x633446);
    cushion.position.set(-.581,.553+.054*Math.sin(pi*pillow/2),.37-.327*pillow);
    cushion.rotation.y=-.78+.28*pillow;
    glitter.visible=s.fire;
    if(s.fire){
      flare.material.opacity=still?.59:.54+.08*Math.sin(time*7);
      flames.forEach((f,i)=>f.scale.y=.88+.39*Math.cos(i*4.1)+(still?0:.205*Math.sin(time*5+i*8)));
    }
  }
  function focus(camera,card,v){
    if(v.detail)return frameCamera(camera,card,[-16.91,1.92,9.82],[-16.04,1.4,7.3],2.87,1.77);
    return frameCamera(camera,card,[-17.95,2.285,12.04],[-18.34,1.53,6.85],8.72,4.45);
  }
  return {focus,update,chair,indicator,dial,cushion,glitter};
}
