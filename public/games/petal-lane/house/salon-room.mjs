import {ink} from './atelier.mjs';
import {doors,gateX,opening,returns,salonSpots} from './salon-plan.mjs';
import {sign} from './post-room.mjs';
import {plaque} from './post-art.mjs';
import {height} from './salon-mirror.mjs';

const T=THREE,pi=Math.PI;
const {berry,blush,cream,shell,white,gold,brass,oak,velvet,lilac,mint,pink,leaf}=ink;
const mauve=0x804664,wine=0x69354d,trim=0xd19365,damask=0xbe7087;

function carpet(){
  return Art.texture(768,384,g=>{
    g.translate(384,192);g.scale(2,1);
    for(const [r,c] of [[192,'#963650'],[188,'#edc385'],[182,'#cc6d88'],[164,'#ffdc94'],[161,'#aa4163']]){
      g.beginPath();g.arc(0,0,r,0,pi*2);g.fillStyle=c;g.fill();
    }
    g.strokeStyle='#efb075';g.lineWidth=1.5;
    for(let i=0;i<32;i++){
      g.rotate(pi/16);g.beginPath();g.ellipse(0,118,8,31,0,0,pi*2);g.stroke();
      g.fillStyle='#ffcada';g.beginPath();g.arc(0,174,4,0,pi*2);g.fill();
    }
    for(let i=0;i<12;i++){
      g.rotate(pi/6);g.beginPath();g.ellipse(0,60,22,50,0,0,pi*2);g.stroke();
    }
  });
}
export function salonRoom(kit){
  const {local,box,ball,beam,post,hoop,heart,bloom,pearl,arch,path,mesh,shade,light,bow}=kit;
  const name=plaque('Confidence Salon','صالون الثقة');
  for(const [a,b] of returns){
    box(gateX,2.4,(a+b)/2,.32,4.8,b-a,blush);
    for(const y of [.19,1.11,4.61])box(gateX,y,(a+b)/2,.41,.107,b-a,brass);
  }
  for(const z of doors)local(gateX,0,z,-pi/2,()=>{
    const r=opening/2,top=3.39-r;
    const cap=new T.Shape();cap.moveTo(-r,4.8);cap.lineTo(-r,top);
    cap.absarc(0,top,r,pi,0,true);cap.lineTo(r,4.8);cap.closePath();
    mesh(new T.ExtrudeGeometry(cap,{depth:.32,bevelEnabled:false}),new T.MeshLambertMaterial({color:blush}),0,0,-.16);
    for(const a of [0,pi])local(0,0,0,a,()=>{
      arch(0,0,.202,opening,3.39,cream,.168);arch(0,0,.31,opening+.17,3.48,brass,.039);
      for(let i=0;i<=8;i++)bloom(Math.cos(i*pi/8)*1.175,top+Math.sin(i*pi/8)*1.175,.314,.118,i%2?white:pink);
      sign(kit,name,0,4.094,.233,2.36);
    });
  });
  const rug=mesh(new T.CircleGeometry(1,80),new T.MeshLambertMaterial({map:carpet()}),18.02,.021,13.16,-pi/2);
  rug.scale.set(4.47,2.08,1);
  // Warm panelled wall immediately behind the gold bezel. The post office
  // retains its own counter, pigeonholes and wall on the other side.
  box(18.37,2.38,9.806,10.48,4.76,.061,0xedd1b9);
  for(const i of [-2,-1,0,1,2]){
    const x=18.37+i*2.046;
    box(x,2.404,9.85,1.968,4.21,.034,0xe4a6a3);
    box(x,2.404,9.874,1.864,4.084,.026,0xfbd4c3);
    for(const s of [-1,1]){
      box(x+s*.927,2.4,9.91,.018,4.09,.04,trim);
      box(x,2.4+s*2.039,9.91,1.866,.018,.041,trim);
    }
  }
  for(const y of [.097,.246,4.52,4.71])box(18.37,y,9.94,10.62,.095,.185,y<.13?mauve:cream);
  for(const x of [14.29,18.785,23.346]){
    post(x,2.253,10.028,.119,4.57,cream);
    for(const y of [.26,.42,4.281,4.42])post(x,y,10.028,.183,.072,brass);
    for(let i=0;i<13;i++){
      const x1=x+.167*Math.sin(i*1.69);
      beam(x,1.13+i*.21,10.154,x1,1.23+i*.21,10.18,.019,leaf);
      bloom(x1,1.24+i*.21,10.19,.119,i%3===0?white:pink);
    }
  }
  // Velvet window seat with buttoned upholstery and cabinet by the east bay.
  local(21.91,0,15.76,pi,()=>{
    shade(0,0,0,3.36,1.81);
    box(0,.392,0,2.595,.329,1.096,mauve);
    box(0,.277,0,2.624,.052,1.112,brass);
    ball(0,.666,0,1.353,.239,.649,damask,0,0,0,'silk');
    for(const s of [-1,1]){
      for(const v of [-1,1])post(s*1.081,.131,v*.412,.071,.264,brass);
      ball(s*.715,.906,-.173,.443,.368,.19,s<0?mint:blush,-.18,0,s*.23,'silk');
      pearl(s*.715,.91,.025,.039,brass);
      ball(s*1.213,.762,0,.122,.228,.603,velvet);
    }
  });
  local(23.101,0,13.13,-pi/2,()=>{
    shade(0,0,0,2.02,1.82);post(0,.46,0,.096,.86,brass);
    post(0,.076,0,.45,.113,mauve);post(0,.889,0,.561,.084,brass);
    post(0,.941,0,.568,.05,cream);kit.bouquet(0,.969,0,.762);
  });
  // Curtain tiebacks and chandelier beads appear in the real reflection.
  for(const x of [14.31,21.03,22.47]){
    for(let j=-2;j<=2;j++)ball(x+j*.128,2.51,16.32,.126,1.98,.169,j%2?damask:velvet,0,0,j/28,'silk');
    bow(x,2.083,16.087,.606,brass);
  }
  post(18.67,4.35,13.342,.028,.9,brass);hoop(18.67,3.974,13.342,.678,brass,true);
  for(let i=0;i<12;i++){
    const a=i*pi/6,x=18.67+.678*Math.cos(a),z=13.342+.678*Math.sin(a);
    beam(18.67,4.55,13.342,x,3.974,z,.011,brass);light(x,3.788,z,i%2?.37:.56);
  }
  const [,vx,vz]=salonSpots.salon;
  local(vx,0,vz,0,()=>{
    shade(0,0,.146,4.56,1.566);
    for(const s of [-1,1]){
      for(const d of [-1,1]){
        const x=1.557*s;
        post(x,.424,.154+.285*d,.067,.857,mauve);
        for(const y of [.082,.661,.792])post(x,y,.154+.285*d,.084,.066,brass);
      }
      arch(1.592*s,1.061,-.072,.754,2.282,cream,.065);
      light(1.592*s,2.236,.051,.69);
      for(let i=0;i<3;i++)pearl(s*1.592,1.49+i*.101,.07,.037,gold);
    }
    for(const s of [-1,1]){
      box(s*1.393,.756,.155,.819,.247,.765,mauve);
      box(s*1.393,.753,.541,.722,.183,.018,damask);
      heart(s*1.393,.756,.566,.135,gold);
    }
    box(0,.756,-.197,1.986,.247,.052,wine);
    box(0,.62,.15,2.004,.038,.76,wine);
    box(0,.879,.155,3.741,.055,.814,brass);
    box(0,.942,.155,3.768,.09,.842,cream);
    // Bevelled perfume bottles, stopper bulbs and a fan of brushes.
    for(const s of [-1,1]){
      for(let j=0;j<3;j++){
        const u=s*(.994+j*.241),h=[.232,.322,.198][j],c=[pink,mint,lilac][j];
        ball(u,1.01+h*.421,.233,.12,h*.551,.107,c,0,0,0,'silk');
        post(u,1+h,.233,.061,.069,brass);pearl(u,1.056+h,.233,.067,white);
        ball(u,1.084,.335,.047,.049,.018,cream);
      }
    }
    post(-1.715,1.127,.198,.11,.268,velvet);hoop(-1.715,1.26,.198,.111,brass,true);
    for(let i=-2;i<=2;i++){
      const u=-1.715+.076*i;
      beam(-1.715,1.101,.198,u,1.498,.222,.014,brass);
      ball(u,1.53,.222,.046,.078,.04,i%2?blush:oak,0,0,-i*.204);
    }
    post(1.704,1.071,.171,.151,.163,blush);
    post(1.704,1.161,.171,.165,.042,brass);heart(1.704,1.223,.171,.099,berry);
    bow(0,3.407,.117,.588,velvet);
    for(const s of [-1,1]){
      const points=Array.from({length:17},(_,i)=>[s*(.162+i*.088),3.623-.193*Math.sin(i*pi/16),.145]);
      path(points,.012,brass);
      for(let i=1;i<17;i+=2)pearl(...points[i],.026,gold);
    }
    sign(kit,plaque('Girly Vibes','غيرلي فايبز'),0,3.979,.031,2.026);
  });
}
