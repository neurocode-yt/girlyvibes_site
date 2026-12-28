import {ink} from './atelier.mjs';
import {lullabies} from './nursery-plan.mjs';

const T=THREE,pi=Math.PI,tau=pi*2;
const {cream,white,brass,gold,berry,pink,blush}=ink;
const night=0x40264e;
function rays(n,outer,inner){
  return Array.from({length:n*2},(_,i)=>{
    const a=pi*i/n,r=i%2?inner:outer;
    return [Math.sin(a)*r,-Math.cos(a)*r];
  });
}
const motifs=[
  [[0,88],[-48,44],[-84,0],[-83,-44],[-57,-71],[-22,-68],[0,-43],[22,-68],[57,-71],[83,-44],[84,0],[48,44]],
  [[36,-85],[-18,-84],[-63,-55],[-81,-6],[-69,46],[-28,82],[21,87],[52,70],[9,64],[-22,35],[-33,-6],[-21,-46]],
  Array.from({length:7},(_,j)=>[[0,35],[.27,82],[.5,93],[.73,82]].map(([t,r])=>{
    const a=(j+t)*tau/7;
    return [r*Math.sin(a),-r*Math.cos(a)];
  })).flat(),rays(5,95,42)
];
// Paint only on a change of quilt or a correct note. One dial texture is
// reused even after every picture has been discovered.
function paintDial(g,quilt,notes,lit){
  const points=motifs[quilt],end=Math.ceil(points.length*notes/3);
  const sky=g.createLinearGradient(0,0,0,256);
  sky.addColorStop(0,'#2e225c');sky.addColorStop(.63,'#673c83');sky.addColorStop(1,'#d68099');
  g.fillStyle=sky;g.fillRect(0,0,256,256);
  g.save();g.translate(128,128);
  for(let i=0;i<93;i++){
    const a=2.4*i,r=Math.sqrt(i/93)*126;
    g.fillStyle=i%3?'#ffedaf99':'#fff5efcc';
    g.fillRect(r*Math.cos(a),r*Math.sin(a),i%3?1.5:2.8,i%3?1.5:2.8);
  }
  g.strokeStyle='#ebb06e';g.lineWidth=2;
  g.beginPath();g.arc(0,0,119,0,tau);g.stroke();
  g.setLineDash([3,6]);g.beginPath();g.arc(0,0,113,0,tau);g.stroke();g.setLineDash([]);
  g.beginPath();points.forEach(([x,y])=>g.lineTo(x,y));g.closePath();
  g.fillStyle=['#ff84ab44','#e3c4ff44','#adffed44','#ffd16c44'][quilt];
  if(lit)g.fill();
  g.strokeStyle='#ffe0ba44';g.lineWidth=2;g.stroke();
  g.beginPath();
  for(let i=0;i<end;i++)g.lineTo(...points[i]);
  if(notes===3)g.closePath();
  g.strokeStyle='#ffe8a0';g.lineWidth=3;g.shadowColor='#ffc555';g.shadowBlur=9;g.stroke();
  points.forEach(([x,y],i)=>{
    g.fillStyle=i<end?'#fff8c3':'#d7aabb';
    g.save();g.translate(x,y);g.beginPath();
    const r=quilt===2&&i%2?5:12;
    for(const p of rays(4,i<end?r:5,i<end?4:2))g.lineTo(...p);
    g.fill();g.restore();
  });
  if(quilt===2&&notes===3){
    g.fillStyle='#ffd668';g.beginPath();g.arc(0,0,18,0,tau);g.fill();
  }
  g.restore();
}
function charm(i){
  const s=new T.Shape();
  if(i===0){
    s.absarc(0,0,1,pi*.32,pi*1.68);
    s.bezierCurveTo(-.56,-.71,-.56,.71,.536,.844);
  }else if(i===1){
    s.moveTo(0,-.95);s.bezierCurveTo(-1.98,.41,-.57,1.54,0,.54);
    s.bezierCurveTo(.57,1.54,1.98,.41,0,-.95);
  }else{
    for(const [i,[x,y]] of rays(5,1,.45).entries())s[i?'lineTo':'moveTo'](x,-y);
    s.closePath();
  }
  return new T.ExtrudeGeometry(s,{depth:.09,bevelSize:.024,bevelThickness:.025,bevelSegments:1,curveSegments:14});
}
export function bedside(k,room,hits){
  const {group,inGroup,ball,pearl,bow,beam,post,mesh,hoop,glow,bloom}=k;
  const cx=8.11,cy=2.81,z=-15.95;
  const dial=Art.texture(256,256,()=>{});
  const symbols=[0,1,2].map(charm);
  const moon=mesh(symbols[0],new T.MeshBasicMaterial(),4.17,2.52,-15.24);
  moon.scale.setScalar(.395);
  const halo=glow(4.17,2.53,-15.3,2.21);
  hits.add(room,'moon',4.17,2.52,-15.19,.55);
  post(4.17,3.34,-15.27,.012,1.02,brass);
  for(let i=0;i<5;i++)pearl(4.17,3+i*.142,-15.27,i%2?.037:.025,cream);
  // The rabbit shares the lamp switch and sits entirely behind the rail.
  const bunny=group(4.114,.47,-14.72);
  post(4.114,.25,-14.72,.381,.42,berry,'silk');
  post(4.114,.39,-14.72,.397,.059,brass);
  ball(4.114,.476,-14.72,.436,.117,.436,pink,0,0,0,'silk');
  hits.add(bunny,'moon',0,.74,.22,.43);
  const awake=group(),asleep=group();
  bunny.add(awake,asleep);
  inGroup(bunny,()=>{
    ball(0,.397,0,.276,.348,.244,cream);
    ball(0,.713,.04,.35,.31,.31,cream);
    for(const s of [-1,1]){
      ball(s*.155,1.04,0,.098,.319,.077,cream,0,0,-s*.214);
      ball(s*.158,1.049,.061,.054,.234,.032,pink,0,0,-s*.214);
      ball(s*.2,.219,.165,.115,.099,.144,cream);
      ball(s*.183,.694,.3,.052,.03,.027,pink);
      inGroup(awake,()=>ball(s*.114,.789,.336,.028,.042,.019,night));
      inGroup(asleep,()=>{
        for(let i=-1;i<=1;i++)ball(s*(.114+.036*i),.765+i*i*.013,.341-.014*i,.023,.009,.01,night,0,0,s*i*.4);
      });
    }
    ball(0,.693,.347,.035,.02,.02,berry);
    bow(.198,.937,.237,.215,berry);bow(0,.431,.253,.291,berry);
  });
  const sky=group();
  inGroup(sky,()=>{
    for(let i=0;i<57;i++){
      const x=4.05+(i*1.553%5.16),y=1.14+((i*i*.061+i*.827)%2.4);
      pearl(x,y,-16.129,.013+(i%3)*.009,i%2?0xffecae:white,'light');
    }
  });
  mesh(new T.CircleGeometry(.79,64),new T.MeshBasicMaterial({map:dial}),cx,cy,z);
  hits.add(room,'sky',cx,cy,z,.81);
  for(const r of [.796,.86])hoop(cx,cy,z,r,brass);
  for(let i=0;i<32;i++){
    const a=i*tau/32;
    pearl(cx+Math.sin(a)*.856,cy+Math.cos(a)*.856,z+.022,i%4?.027:.049,i%4?cream:pink);
  }
  bow(cx,3.655,z+.11,.44,berry);
  for(const side of [-1,1]){
    const x=cx+1.18*side;
    beam(cx+.64*side,cy-.44,z,x,2.22,z+.38,.029,brass);
    bloom(x,2.22,z+.41,.139,blush);
    beam(x,2.2,z+.38,x,2.2,z+.78,.03,brass);
  }
  beam(cx-1.22,2.2,z+.78,cx+1.22,2.2,z+.78,.034,brass);
  const parts=symbols.map((shape,i)=>{
    const arm=group(cx+(i-1)*.91,2.2,z+.78);
    const enamel=new T.MeshBasicMaterial();
    let light;
    inGroup(arm,()=>{
      post(0,-.151,0,.012,.3,brass);
      pearl(0,-.135,0,.046,cream);
      // Each bell pivots from the brass bar. Its hit target moves with it.
      ball(0,-.51,0,.261,.268,.165,[0x655291,0x9c345c,0x287776][i],0,0,0,'silk');
      post(0,-.68,0,.285,.073,brass);post(0,-.728,0,.317,.045,gold);
      pearl(0,-.789,0,.075,brass);
      hoop(0,-.51,.134,.21,brass);
      mesh(shape,enamel,0,-.51,.179).scale.setScalar(.152);
      light=glow(0,-.51,-.08,1.33);
      hits.add(arm,'bell'+i,0,-.52,.172,.36);
    });
    return {arm,enamel,light,time:0};
  });
  let last='',previous,strike;
  return (s,v,dt,still)=>{
    if(v!==previous){
      for(const p of parts)p.time=0;
      previous=v;strike=0;
    }
    if(v?.strike&&v.strike!==strike){
      parts[v.note].time=.85;strike=v.strike;
    }
    const playing=v?.view==='bells',n=playing?v.notes||0:0;
    const lit=!!(s.skies&(1<<s.quilt)),steps=lit&&!n?3:n;
    const key=s.quilt+':'+steps;
    if(key!==last){
      paintDial(dial.image.getContext('2d'),s.quilt,steps,steps===3);
      dial.needsUpdate=true;last=key;
    }
    awake.visible=s.moon;asleep.visible=!s.moon;
    sky.visible=halo.visible=s.moon;
    moon.material.color.setHex(s.moon?0xffed9b:0x957596);
    for(let i=0;i<parts.length;i++){
      const p=parts[i],next=playing&&lullabies[s.quilt][n]===i;
      p.time=still?0:Math.max(0,p.time-dt);
      p.arm.rotation.z=.38*Math.sin((.85-p.time)*13)*p.time*p.time;
      p.light.visible=next||n===3||p.time>.58;
      p.enamel.color.setHex(p.light.visible?0xffec7b:0xfff5e0);
    }
  };
}
