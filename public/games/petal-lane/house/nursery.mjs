import {bedside} from './nursery-bells.mjs';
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
  const geo=new T.PlaneGeometry(1,1,32,24),pos=geo.attributes.position;
  const texture=Art.texture(512,384,()=>{});
  texture.flipY=false;
  const cloth=new T.Mesh(geo,new T.MeshPhongMaterial({map:texture,side:T.DoubleSide,specular:0x25151e}));
  group.add(cloth);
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
    for(const y of [2,370]){
      g.fillStyle='#ffdea1';g.fillRect(0,y,512,11);
      g.fillStyle='#fff4dc';g.fillRect(0,y+3,512,5);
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
      const quilting=.031*Math.sin(4*pi*u)**2*Math.sin(3*pi*v)**2;
      const edge=.14*ease((Math.abs(u-.5)-.415)/.085);
      const folded=1.52-.92*v+.046*puff;
      const drape=.636+.44*arc*(.62+puff*.38)+.083*puff-edge;
      const y=folded+(drape-folded)*t+.18*Math.sin(pi*t)*v;
      pos.setXYZ(j,5.63+(u-.5)*1.78,y+.024*Math.cos(8*pi*u)+quilting,
        -15.389+v*(.236+t*.921));
    }
    pos.needsUpdate=true;geo.computeVertexNormals();geo.computeBoundingSphere();
  };
}

export function nursery(k,parent,rise){
  const {box,ball,post,beam,pearl,bow,hoop,shade,group,inGroup,heart,bloom}=k;
  const part=(p,...xyz)=>{let g;inGroup(p,()=>g=group(...xyz));return g};
  const room=part(parent,0,2*rise,0),mobile=part(room,5.72,2.92,-14.9);
  const door=part(room,8.44,0,-13.39),hits=hotSpots();
  const blanket=patchwork(room);
  let chimes;
  inGroup(room,()=>{
    for(const [x,z,w,d] of nurseryWalls){
      box(x,2.25,z,w,4.5,d,0xf5d6dc);
      for(const h of [.19,1.26,4.19])box(x,h,z,w+.06,.11,d+.06,cream);
      box(x,.73,z,w+.025,.92,d+.025,0xc3adc9);
    }
    box(6.62,4.04,-7.8,3.05,.92,.24,cream);
    plaque(k,6.62,3.99,-7.66,2.66,'Coco’s Nursery','غرفة كوكو');
    for(const x of [5.15,8.04]){post(x,1.84,-7.75,.14,3.66,cream);bow(x,2.83,-7.58,.48,berry)}
    chimes=bedside(k,room,hits);
    // Velvet alcove, a scalloped valance and a brass constellation.
    box(6.56,2.21,-16.225,6.8,4.39,.16,dusk);
    for(let i=0;i<13;i++){
      const x=3.56+i*.5;
      ball(x,3.99,-15.997,.32,.45,.24,i%2?pink:blush);
      pearl(x,3.52,-15.997,.047,gold);
      bloom(x,3.87,-15.762,.123,i%2?white:blush);
    }
    for(const side of [-1,1])for(let i=0;i<4;i++)
      ball(6.56+side*(3.28-.16*i),2.28,-16.025,.18,2.46-.18*i,.21,i%2?pink:blush);
    for(const x of [3.78,9.34])bow(x,1.97,-15.787,.53,gold);
    shade(6.28,0,-14.84,4.28,3.06);
    ball(6.51,.021,-11.54,2.61,.029,1.21,0xcf8fa6);
    ball(6.51,.044,-11.54,2.47,.027,1.08,0xffdfca);
    for(const s of [-1,1])for(const d of [-1,1]){
      post(6.08+1.41*s,.55,-14.86+.86*d,.063,1.02,cream);
      ball(6.08+1.41*s,1.12,-14.86+.86*d,.094,.123,.094,brass);
    }
    box(6.08,.303,-14.86,2.85,.22,1.76,oak);
    box(6.08,.31,-14.86,2.91,.06,1.81,brass);
    box(6.08,.39,-14.86,2.91,.16,1.81,cream);
    box(6.08,.455,-14.86,2.8,.115,1.76,blush,0,0,0,'silk');
    for(const x of [5.66,6.885]){
      ball(x,.489,-14.71,.73,.062,.706,cream,0,0,0,'silk');
      ball(x,.82,-15.55,.652,.412,.104,0xed90af,0,0,0,'silk');
      bow(x,.92,-15.42,.26,berry);
    }
    // Bind the folded quilt across a brass hanger just behind the pillows.
    beam(4.731,1.51,-15.44,6.527,1.51,-15.44,.042,brass);
    for(const x of [4.731,6.527]){
      post(x,1.271,-15.44,.026,.497,brass);
      pearl(x,1.51,-15.44,.062,gold);
    }
    for(const x of [4.67,7.49])bow(x,.84,-13.921,.292,berry);
    box(6.08,.23,-13.96,2.79,.046,.046,brass);
    for(let j=0;j<13;j++)post(4.85+j*.207,.77,-15.72,.033,.68,cream);
    beam(4.67,1.05,-15.72,7.49,1.05,-15.72,.062,cream);
    for(let i=0;i<4;i++){
      const x=4.83+i*.48;
      box(x,.47,-13.26,.41,.44,.078,quilts[i][2]);
      box(x,.47,-13.21,.34,.37,.02,quilts[i][3]);
      const c=quilts[i][2];
      if(i===0)heart(x,.47,-13.17,.18,c);
      if(i===1){
        ball(x-.016,.47,-13.171,.118,.125,.015,c);
        ball(x+.036,.487,-13.152,.091,.101,.011,quilts[i][3]);
      }
      if(i===2)bloom(x,.47,-13.17,.101,c);
      if(i===3)for(let n=0;n<5;n++){
        const a=n*2*pi/5;
        beam(x,.47,-13.17,x+.115*Math.sin(a),.47+.115*Math.cos(a),-13.17,.035,c);
      }
      hits.add(room,'quilt'+i,x,.47,-13.17,.22);
    }
    for(const x of [4.44,6.68,7.81,9.08,9.61]){
      post(x,.654,-13.39,.061,1.31,cream);pearl(x,1.34,-13.39,.087,brass);
    }
    for(const [a,b] of [[3.18,7.81],[9.08,10.12]]){
      for(let x=a+.17;x<b;x+=.23)post(x,.37,-13.39,.033,.65,cream);
      for(const h of [.13,.68])beam(a,h,-13.39,b,h,-13.39,.061,cream);
    }
    for(let j=0;j<4;j++){
      const x=7.9-j*.155;box(x,.062+j*.057,-14.74,.3,.123+j*.114,.86,cream);
      box(x,.13+j*.114,-14.74,.29,.023,.84,mint);
    }
    beam(7.79,1.3,-13.39,9.96,1.3,-13.39,.047,brass);
    bloom(3.85,1.09,-13.28,.32,pink);
    bloom(9.61,1.397,-13.27,.18,pink);
    post(5.72,3.65,-14.9,.016,1.47,brass);
    hits.add(room,'tuck',5.67,.9,-14.77,.63);
    hits.add(room,'pet',5.67,1.12,-14.21,.52);
    hits.add(room,'detail',5.66,1.39,-15.37,.46);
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
    box(0,.62,0,1.07,1.19,.1,mint);box(0,.63,.07,.97,.96,.04,cream);
    ball(0,.48,.107,.235,.183,.048,velvet);
    for(let i=-1;i<=1;i++)ball(i*.216,.763-.079*Math.abs(i),.107,.088,.118,.044,velvet,0,0,-i*.34);
    for(const x of [-.4,.4])hoop(x,1.24,0,.095,brass);
    hits.add(door,'flap',0,.62,.11,.51);
  });
  let tuck=0,slide=0,angle=0,remaining=0,elapsed=0,coco,lastView=null,spins=0,lastState;
  function update(s,v,dt,still,visiting){
    if(!parent.visible&&!visiting&&!v)return;
    const snap=still||lastState!==s;
    chimes(s,v,dt,snap);
    lastState=s;
    if(!coco){
      coco=createKitten();room.add(coco.root);
      coco.root.position.set(5.66,.54,-14.6);coco.root.scale.setScalar(1.43);
    }
    elapsed+=still?0:dt;
    if(v?.pet)v.pet=Math.max(0,v.pet-dt);
    coco.pose(elapsed,0,0,v?.pet?'pet':s.tucked?'nap':'',1,{},snap?undefined:dt);
    tuck=moveTo(tuck,+s.tucked,snap?1:dt*1.86);
    blanket(s.quilt,ease(tuck));
    // Let the companion finish retracing the steps before closing the door.
    slide=moveTo(slide,+(s.flap||visiting),snap?1:dt*2);
    door.position.x=8.44+ease(slide)*1.1;
    if(v!==lastView){spins=0;lastView=v;remaining=0}
    if(v?.spin&&v.spin!==spins){remaining=pi*2.34;spins=v.spin}
    if(still){if(remaining)angle+=pi/3;remaining=0}
    const turn=Math.min(remaining,dt*(.34+remaining*1.08));
    angle+=turn;remaining-=turn;mobile.rotation.y=angle;
  }
  function focus(camera,card,v){
    if(v.view==='detail'){
      frameCamera(camera,card,[6.28,2*rise+2.49,-12.41],[6.09,2*rise+.953,-14.76],3.72,2.28);
      return;
    }
    if(v.view==='bells'){
      frameCamera(camera,card,[8.14,2*rise+2.52,-12.14],[8.11,2*rise+2.48,-15.53],3.69,2.93);
      return;
    }
    // Include the full travel of the sliding door, especially on narrow phones.
    frameCamera(camera,card,[7.68,2*rise+4.07,-8.58],[6.88,2*rise+1.48,-14.54],7.92,4.46);
  }
  return {update,focus,hits,door,mobile,get open(){return slide===1}};
}
