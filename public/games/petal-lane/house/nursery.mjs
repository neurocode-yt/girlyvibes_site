import {ink} from './atelier.mjs';
import {frameCamera} from './pavilion.mjs';
import {hotSpots,moveTo,ease,plaque} from './room-tools.mjs';
import {quilts,nurseryWalls} from './nursery-plan.mjs';

const T=THREE,pi=Math.PI;
const {cream,white,blush,gold,brass,velvet,lilac,mint,pink,berry,oak}=ink;
const dusk=0x70517a,peach=0xffd896;
const hex=c=>'#'+c.toString(16).padStart(6,'0');

// The quilt is stitched along the footboard. A curved surface unfurls
// toward Coco and settles over her back as the top seam rises.
function patchwork(group){
  const geo=new T.PlaneGeometry(1,1,20,14),pos=geo.attributes.position;
  const texture=Art.texture(512,384,()=>{});
  const cloth=new T.Mesh(geo,new T.MeshPhongMaterial({map:texture,side:T.DoubleSide,specular:0x25151e}));
  cloth.frustumCulled=false;group.add(cloth);
  let prior=-1,amount=-1;
  function pattern(i){
    const g=texture.image.getContext('2d'),[,,dark,pale]=quilts[i];
    g.fillStyle=hex(dark);g.fillRect(0,0,512,384);
    for(let x=0;x<4;x++)for(let y=0;y<3;y++){
      g.save();g.translate(64+128*x,64+128*y);
      const a=(x+y)%2===0;
      g.fillStyle=a?hex(pale):hex(dark);g.fillRect(-62,-62,124,124);
      g.lineWidth=3;g.strokeStyle='#fff9e1';g.setLineDash([7,5]);g.strokeRect(-54,-54,108,108);
      g.fillStyle=a?hex(dark):'#fff3cb';g.beginPath();
      if(i===0){
        g.moveTo(0,32);g.bezierCurveTo(-69,-10,-23,-49,0,-19);g.bezierCurveTo(23,-49,69,-10,0,32);
      }else if(i===1){
        g.arc(0,0,34,.27*pi,1.73*pi);g.arc(20,-7,32,1.54*pi,.5*pi,true);
      }else if(i===2){
        for(let n=0;n<7;n++){g.rotate(2*pi/7);g.moveTo(0,0);g.ellipse(0,20,10,18,0,0,2*pi)}
        g.fill();g.fillStyle='#ffcc6b';g.beginPath();g.arc(0,0,12,0,2*pi);
      }else for(let n=0;n<10;n++){const r=n%2?17:39;g.lineTo(r*Math.sin(n*pi/5),-r*Math.cos(n*pi/5))}
      g.fill();g.restore();
    }
    texture.needsUpdate=true;
  }
  return (i,t)=>{
    if(i!==prior){pattern(i);prior=i}
    if(t===amount)return;
    amount=t;
    for(let j=0;j<pos.count;j++){
      const u=geo.attributes.uv.getX(j),v=geo.attributes.uv.getY(j);
      const arc=Math.sin(pi*u),puff=Math.sin(pi*v);
      pos.setXYZ(j,5.75+(u-.5)*1.66,.52+.046*puff+.07*arc+.022*Math.cos(8*pi*u)+
        t*(.38*arc*v+.13*puff),-15.55+v*(.32+t*.99));
    }
    pos.needsUpdate=true;geo.computeVertexNormals();
  };
}

export function nursery(k,parent,rise){
  const {box,ball,post,beam,pearl,bow,hoop,shade,group,inGroup,heart,bloom}=k;
  const part=(p,...xyz)=>{let g;inGroup(p,()=>g=group(...xyz));return g};
  const room=part(parent,0,2*rise,0),mobile=part(room,5.72,2.92,-14.9);
  const door=part(room,8.44,0,-13.39),hits=hotSpots();
  const blanket=patchwork(room);
  inGroup(room,()=>{
    for(const [x,z,w,d] of nurseryWalls){
      box(x,2.25,z,w,4.5,d,0xf5d6dc);
      for(const h of [.19,1.26,4.19])box(x,h,z,w+.06,.11,d+.06,cream);
      box(x,.73,z,w+.025,.92,d+.025,0xc3adc9);
    }
    box(6.62,4.04,-7.8,3.05,.92,.24,cream);
    plaque(k,6.62,3.99,-7.66,2.66,'Coco’s Nursery','غرفة كوكو');
    for(const x of [5.15,8.04]){post(x,1.84,-7.75,.14,3.66,cream);bow(x,2.83,-7.58,.48,berry)}
    // Velvet alcove, a scalloped valance and a brass constellation.
    box(6.56,2.21,-16.54,6.8,4.39,.16,dusk);
    for(let i=0;i<13;i++){
      const x=3.56+i*.5;
      ball(x,3.99,-16.28,.32,.45,.24,i%2?pink:blush);
      pearl(x,3.52,-16.28,.047,gold);
      if(i%2)heart(x,2.52+.44*Math.sin(2*i),-16.39,.18,gold);
    }
    for(const side of [-1,1])for(let i=0;i<4;i++)
      ball(6.56+side*(3.28-.16*i),2.28,-16.3,.18,2.46-.18*i,.21,i%2?pink:blush);
    shade(6.28,0,-14.84,4.28,3.06);
    ball(6.51,.021,-11.54,2.61,.029,1.21,0xcf8fa6);
    ball(6.51,.044,-11.54,2.47,.027,1.08,0xffdfca);
    for(const s of [-1,1])for(const d of [-1,1]){
      post(6.08+1.41*s,.55,-14.86+.86*d,.063,1.02,cream);
      ball(6.08+1.41*s,1.12,-14.86+.86*d,.094,.123,.094,brass);
    }
    box(6.08,.32,-14.86,2.85,.31,1.76,oak);
    box(6.08,.39,-14.86,2.91,.16,1.81,cream);
    ball(6.08,.412,-14.83,1.47,.128,.93,blush);
    box(6.08,.23,-13.96,2.79,.046,.046,brass);
    for(let j=0;j<13;j++)post(4.85+j*.207,.77,-15.72,.033,.68,cream);
    beam(4.67,1.05,-15.72,7.49,1.05,-15.72,.062,cream);
    for(let i=0;i<4;i++){
      const x=4.83+i*.48;
      box(x,1.02,-13.43,.41,.44,.078,quilts[i][2]);
      box(x,1.02,-13.38,.34,.37,.02,quilts[i][3]);
      heart(x,1.02,-13.34,.18,quilts[i][2]);
      hits.add(room,'quilt'+i,x,1.02,-13.34,.22);
    }
    for(const x of [4.44,6.68,7.81,9.08,9.61]){
      post(x,.654,-13.39,.061,1.31,cream);pearl(x,1.34,-13.39,.087,brass);
    }
    for(const [a,b] of [[3.18,7.81],[9.08,10.12]]){
      for(let x=a+.17;x<b;x+=.23)post(x,.51,-13.39,.033,.92,cream);
      for(const h of [.17,.92])beam(a,h,-13.39,b,h,-13.39,.061,cream);
    }
    for(let j=0;j<4;j++){
      const x=7.9-j*.155;box(x,.062+j*.057,-14.74,.3,.123+j*.114,.86,cream);
      box(x,.13+j*.114,-14.74,.29,.023,.84,mint);
    }
    beam(7.79,1.3,-13.39,9.96,1.3,-13.39,.047,brass);
    for(const x of [3.85,9.6])bloom(x,1.09,-13.28,.32,pink);
    post(5.72,3.65,-14.9,.016,1.47,brass);
    hits.add(room,'tuck',5.67,.9,-14.77,.63);
    hits.add(room,'spin',5.72,2.52,-14.9,.72);
    hits.add(room,'invite',8.45,.53,-13.33,.48);
  });
  inGroup(mobile,()=>{
    hoop(0,0,0,.81,brass,true);bow(0,.15,0,.51,blush);
    for(let j=0;j<6;j++){
      const a=pi*j/3,x=.81*Math.sin(a),z=.81*Math.cos(a),h=.45+.18*(j%3);
      beam(0,.17,0,x,0,z,.016,brass);post(x,-h/2,z,.011,h,gold);
      pearl(x,-h*.54,z,.046,cream);
      if(j%2)heart(x,-h,z,.28,[pink,mint,lilac][(j-1)/2]);
      else{ball(x,-h,z,.115,.15,.115,peach,0,0,0,'light');hoop(x,-h,z,.173,gold)}
    }
  });
  inGroup(door,()=>{
    box(0,.62,0,1.15,1.19,.1,mint);box(0,.63,.07,.97,.96,.04,cream);
    ball(0,.48,.107,.235,.183,.048,velvet);
    for(let i=-1;i<=1;i++)ball(i*.216,.763-.079*Math.abs(i),.107,.088,.118,.044,velvet,0,0,-i*.34);
    for(const x of [-.4,.4])hoop(x,1.24,0,.095,brass);
    hits.add(door,'flap',0,.62,.11,.51);
  });
  let tuck=0,slide=0,angle=0,remaining=0,elapsed=0,coco,lastView=null,spins=0,lastState;
  function update(s,v,dt,still,visiting){
    if(!parent.visible&&!visiting&&!v)return;
    const snap=still||lastState!==s;
    lastState=s;
    if(!coco){
      coco=createKitten();room.add(coco.root);
      coco.root.position.set(5.66,.54,-14.6);coco.root.scale.setScalar(1.43);
    }
    elapsed+=still?0:dt;
    coco.pose(elapsed,0,0,s.tucked?'nap':'',1,{},snap?undefined:dt);
    tuck=moveTo(tuck,+s.tucked,snap?1:dt*1.86);
    blanket(s.quilt,ease(tuck));
    // Let the companion finish retracing the steps before closing the door.
    slide=moveTo(slide,+(s.flap||visiting),snap?1:dt*2);
    door.position.x=8.44+ease(slide)*1.24;
    if(v!==lastView){spins=0;lastView=v}
    if(v?.spin&&v.spin!==spins){remaining=pi*2.34;spins=v.spin}
    if(still){if(remaining)angle+=pi/3;remaining=0}
    const turn=Math.min(remaining,dt*(.34+remaining*1.08));
    angle+=turn;remaining-=turn;mobile.rotation.y=angle;
  }
  function focus(camera,card){
    frameCamera(camera,card,[7.48,2*rise+2.73,-9.22],[6.63,2*rise+1.57,-14.5],6.18,3.96);
  }
  return {update,focus,hits,door,mobile,get open(){return slide===1}};
}
