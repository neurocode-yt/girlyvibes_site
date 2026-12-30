import {ink} from './atelier.mjs';
import {salonSpots,inSalon,stepSalon} from './salon-plan.mjs';
import {height,radius,lookingGlass} from './salon-mirror.mjs';
import {salonRoom} from './salon-room.mjs';
import {slipPaper} from './salon-paper.mjs';
import {plaque} from './post-art.mjs';
import {sign} from './post-room.mjs';

const T=THREE,pi=Math.PI;
const {gold,brass,cream,white,berry,blush,pink,velvet,oak,mint,lilac}=ink;
const [,x,z]=salonSpots.salon,[,bx,bz]=salonSpots.pins;
const ease=t=>T.MathUtils.smoothstep(t,0,1);

export function confidenceSalon(kit,parent,rise){
  const {group,inGroup,local,box,ball,beam,mesh,hoop,pearl,heart,bloom,post,glow}=kit;
  function part(parent,...coords){
    let g;inGroup(parent,()=>g=group(...coords));return g;
  }
  const room=part(parent,0,rise,0),bezel=part(room,x,height,z+.041);
  const twinkle=part(room,x,height,z+.064),board=part(room,bx,0,bz);
  let mirror;
  const targets=[];
  function target(parent,name,w,h,x,y,z){
    const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({visible:false}));
    m.position.set(x,y,z);parent.add(m);m.userData.command=name;targets.push(m);return m;
  }
  inGroup(room,()=>{
    salonRoom(kit);
    mirror=lookingGlass(kit,rise);
  });
  inGroup(bezel,()=>{
    for(const [r,d,c] of [[1.041,.015,brass],[1.084,.012,gold],[1.137,0,berry],[1.217,.021,brass],[1.26,0,gold]]){
      hoop(0,0,d,r,c);
    }
    for(let i=0;i<72;i++){
      const a=i*pi/36,u=Math.cos(a),v=Math.sin(a);
      pearl(u*1.142,v*1.142,.035,.039,i%2?cream:gold);
      if(i%6===0){
        ball(1.208*u,1.208*v,.049,.094,.071,.043,brass,0,0,a);
        ball(1.208*u,1.208*v,.08,.066,.052,.032,[pink,mint,lilac][i/6%3],0,0,a,'silk');
      }
      if(i%9===0)bloom(u*1.283,v*1.283,.042,.091,i%2?blush:cream);
    }
  });
  inGroup(twinkle,()=>{
    for(let i=0;i<18;i++){
      const a=i*pi/9;
      pearl(1.087*Math.cos(a),1.087*Math.sin(a),.043,.03,0xffebbc,'light');
    }
    for(const s of [-1,1])glow(1.592*s,.441,.021,.865);
  });
  const lamp=new T.PointLight(0xffdcaa,3.1,5.8,1.5);
  lamp.position.set(x,2.93,z+1.23);room.add(lamp);
  target(room,'frame',2.729,2.728,x,height,z+.214);
  for(const s of [-1,1])target(room,'light',.495,1.252,x+s*1.596,2.21,z+.271);
  const drawer=part(room,x,0,z),keepsake=part(drawer,0,0,0);
  inGroup(drawer,()=>{
    box(0,.659,.172,1.923,.034,.693,oak);
    box(0,.68,.174,1.87,.019,.642,velvet);
    for(const u of [-.942,-.387,.387,.942]){
      box(u,.747,.17,.031,.169,.655,oak);
      box(u,.829,.17,.033,.012,.655,brass);
    }
    box(0,.744,-.157,1.913,.162,.029,oak);
    box(0,.756,.523,1.947,.218,.051,0x804664);
    box(0,.756,.552,1.881,.169,.017,brass);
    box(0,.756,.563,1.85,.141,.012,velvet);
    for(const u of [-.677,0,.677])heart(u,.751,.574,.108,gold);
    // Rolled ribbon spools, gilded silk cords and a velvet pin cushion.
    for(let j=0;j<3;j++){
      const u=-.784+j*.151;
      for(const a of [.707,.802])post(u,a,.28,.073,.016,cream);
      post(u,.755,.28,.062,.082,[mint,blush,lilac][j]);
      post(u,.815,.28,.027,.021,brass);
    }
    for(let j=0;j<24;j++){
      const a=j*pi/12;
      pearl(.669+.196*Math.cos(a),.722,.264+.166*Math.sin(a),.026,j%4===0?gold:cream);
    }
    ball(0,.729,.248,.351,.049,.222,0x662341);
    box(0,.772,.266,.507,.013,.006,brass);
  });
  inGroup(keepsake,()=>{
    post(-.111,.79,.246,.164,.026,brass);
    post(-.111,.81,.246,.14,.018,0xbbe2f7,'silk');
    beam(-.186,.822,.244,-.107,.822,.165,.011,white);
    beam(-.156,.822,.26,-.081,.822,.185,.006,white);
    beam(.036,.792,.249,.273,.792,.249,.031,brass);
    pearl(.26,.792,.249,.047,brass);pearl(.26,.825,.249,.033,pink);
    for(let i=0;i<18;i++)pearl(-.111+.155*Math.cos(i*pi/9),.815,.246+.155*Math.sin(i*pi/9),.015,i%3?gold:blush);
  });
  target(drawer,'drawer',1.936,.243,0,.756,.588);
  target(drawer,'shut',1.936,.263,0,.753,.588);
  const cork=Art.texture(512,384,(g,w,h)=>{
    const rng=Art.random(1010);
    g.fillStyle='#b67458';g.fillRect(0,0,w,h);
    for(let i=0;i<8500;i++){
      g.fillStyle=i%2?'#f2c18568':'#83432e66';
      g.fillRect(rng()*w,rng()*h,2+rng()*3,rng()*2);
    }
    g.strokeStyle='#f9cfab';g.lineWidth=3;
    g.setLineDash([6,5]);g.strokeRect(9,10,494,363);
  });
  inGroup(board,()=>{
    box(0,2,-.042,3.861,2.598,.134,0x793849);
    mesh(new T.PlaneGeometry(3.582,2.304),new T.MeshLambertMaterial({map:cork}),0,2,.028);
    for(const s of [-1,1]){
      box(0,2+1.191*s,.031,3.752,.079,.11,brass);
      box(1.813*s,2,.031,.079,2.461,.11,brass);
      beam(-1.742,2.003+.436*s,.046,1.742,2.003+.436*s,.046,.018,gold);
      for(const d of [-1,1])bloom(d*1.816,2+1.184*s,.129,.143,pink);
      post(s*1.718,.419,0,.048,.812,brass);
    }
    sign(kit,plaque('Courage board','لوحة الشجاعة'),0,3.632,.091,2.576);
    box(0,.728,.136,3.792,.093,.576,oak);
    box(0,.766,.408,3.81,.053,.033,brass);
    for(let i=0;i<3;i++){
      const u=(i-1)*1.054;
      heart(u,2,.092,.29,[blush,mint,lilac][i]);
      for(const s of [-1,1])pearl(u+.198*s,2,.103,.024,gold);
      for(let j=0;j<4;j++)box(u,.796+.027*j,.199,.673,.026,.345,j%2?[blush,mint,lilac][i]:cream,0,.043*j);
    }
  });
  function note(container,name,i){
    const g=part(container,0,0,0),paper=slipPaper();
    inGroup(g,()=>{
      box(0,0,-.011,.916,1.096,.028,cream);
      mesh(new T.PlaneGeometry(.912,1.083),new T.MeshBasicMaterial({map:paper.map}),0,0,.004);
    });
    const hit=target(g,name,.946,1.147,0,0,.064);
    const pin=part(g,-.284,.501,.044);
    inGroup(pin,()=>{
      hoop(0,0,.023,.062,brass);
      ball(0,0,.012,.061,.061,.021,0xd9e8ff,0,0,0,'silk');
      beam(0,-.051,.015,.031,-.129,.015,.014,brass);
      pearl(.032,-.131,.016,.018,berry);
    });
    g.visible=false;pin.visible=false;
    return {g,pin,hit,paper};
  }
  const slips=[0,1,2].map(i=>note(room,'slip'+i,i));
  const cards=[0,1,2].map(i=>note(board,'read'+i,i));
  const loose=note(board,'pin');
  let last,lastLang;
  function update(dt,data,step,v,reduced,p){
    const s=data.salon,atMirror=step==='salon',atBoard=step==='pins';
    lamp.visible=inSalon(p)&&s.lights;twinkle.visible=s.lights;
    if(!v&&last===s&&lastLang===data.lang)return false;
    lastLang=data.lang;
    last=v?null:s;
    const changed=v&&stepSalon(v,dt,reduced);
    drawer.position.z=z+(atMirror?.541*ease(v.slide):0);
    keepsake.visible=s.courage;
    bezel.rotation.z=atMirror?ease(v.turn)*2*pi/3:0;
    for(let i=0;i<3;i++){
      const {g,paper}=slips[i],swing=atMirror?ease(v.turn*1.96-.447*i):0;
      g.visible=swing>0&&(v.selected===-1||v.selected===i);
      if(g.visible){
        const closer=v.stage==='reply';
        g.position.set(x+(closer?0:(i-1)*1.093*swing),height-.56*(1-swing),z+(closer?.942:.411+i*.053));
        g.rotation.set(0,(1-swing)*1.413,closer?0:(1-i)*.088);
        g.scale.setScalar(closer?1.18:.084+swing*.916);
        paper.print(v.friend,i,data.lang);
      }
      const card=cards[i];
      const depositing=atBoard&&v.stage==='pin'&&v.selected===i;
      card.g.visible=s.pins[i]>=0;
      if(card.g.visible){
        card.paper.print(i,s.pins[i],data.lang);
        const t=depositing?ease(v.fly):1;
        card.g.position.set((i-1)*1.054*t,2-.824*(1-t),.194+.45*(1-t)+.273*Math.sin(t*pi));
        card.g.rotation.z=(i-1)*.053*t;
        card.pin.visible=t>.83;
        card.pin.position.z=.044+Math.max(0,1-t)*1.361;
      }
    }
    loose.g.visible=!!s.draft&&atBoard&&v.selected===-1;
    if(loose.g.visible){
      loose.paper.print(s.draft.friend,s.draft.line,data.lang);
      loose.g.position.set(0,1.174,.644);loose.g.rotation.x=-.14;
    }
    return changed;
  }
  function touch(camera,e,v){
    const ray=new T.Raycaster();
    camera.updateMatrixWorld();room.updateWorldMatrix(true,true);
    ray.setFromCamera({x:e.clientX*2/innerWidth-1,y:1-e.clientY*2/innerHeight},camera);
    for(const hit of ray.intersectObjects(targets,false)){
      const m=hit.object,a=v.actions?.[m.userData.command];
      if(m.parent.visible&&a){a();return}
    }
  }
  return {update,touch,bezel,drawer,keepsake,targets,cards,slips,lamp,...mirror};
}
