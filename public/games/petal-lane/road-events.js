// Events advance only on physics steps. All distances and gate positions
// use the same world coordinates as the road, including the elevated deck.
const RoadEvents=(()=>{
  const gates=[[-68,2],[12,-7],[116,8],[209,-6],[310,3],[465,-3],[620,3],[786,-2],[930,1]]
    .map(([d,x])=>({x:ScenicDrive.center(d)+x,d,r:7.5,y:0}));
  const events={
    road:{site:'road',name:['Free drive','قيادة حرة']},
    beast:{site:'beast',name:['Beast Mode','وضع الوحش'],unit:'s',timed:true},
    rush:{site:'rush',name:['Traffic Rush','تحدي المرور'],unit:'pts'},
    gates:{site:'beast',name:['Gate Run','سباق البوابات'],unit:'pts'},
    sprint:{site:'road',name:['Coast sprint','سباق الساحل'],unit:'s',timed:true},
    drift:{site:'drift',name:['Drift attack','تحدي الانزلاق'],unit:'pts'},
    jump:{site:'stunts',name:['Long jump','القفزة الطويلة'],unit:'m'},
    speed:{site:'road',name:['Speed trap','اختبار السرعة'],unit:'km/h'},
    parking:{site:'garage',name:['Sky parking','موقف السطح'],unit:'s',timed:true}
  };
  const trap={x:0,d:250,r:12,y:0};
  const parking={x:84,d:239,r:2.85,y:18};
  // Give even the smooth steering preset time to cross four lanes at
  // 2,000 km/h. The distance between gates grows during the acceleration.
  const route=[-2,1,4,0,-4,-7,-10,-6,-9,-5,-2,2,6,10,7,11,8,4,1,-2,-5,-1,3,1];
  function nextGate(index,from){
    const gap=index?Math.min(940,205+index*93):190;
    return {x:(route[index%route.length]+.5)*ScenicDrive.width,d:from+gap,y:0,r:5.5};
  }
  function gateStep(r,c,dt){
    r.flash=Math.max(0,r.flash-dt);
    const t=r.next;
    if(r.previousD<t.d&&c.d>=t.d){
      // Interpolate to the crossing: a step can travel over four metres.
      const f=(t.d-r.previousD)/(c.d-r.previousD);
      const error=Math.abs(r.previousX+f*(c.x-r.previousX)-t.x);
      if(error<=t.r){
        const centre=error<1.6;
        r.chain++;r.cleared++;
        r.multiplier=Math.min(5,1+Math.floor(r.chain/4));
        r.award=(100+25*Math.floor(ScenicDrive.speedKmh(c)/250)+(centre?100:0))*r.multiplier;
        r.points+=r.award;
        c.boost=Math.min(1,c.boost+(centre?.23:.12));
        r.message=centre?'centre':'gate';
      }else{
        r.lives--;r.chain=0;r.multiplier=1;r.message='miss';
        if(!r.lives)r.result=r.points;
      }
      r.flash=.72;
      r.next=nextGate(++r.index,t.d);
    }
    r.previousX=c.x;r.previousD=c.d;
  }
  function start(id){
    return {id,time:0,penalty:0,index:0,combo:0,multiplier:1,chain:0,grace:0,points:0,
      previousD:ScenicDrive.sites[events[id].site][1],hits:0,parked:0,result:null,message:'',
      donuts:0,arc:0,lastCourse:null,startX:0,startD:0,flash:0,maxAt:0,splits:[],
      traffic:id==='rush'?TrafficRush.start():null,
      next:id==='gates'?nextGate(0,0):null,previousX:ScenicDrive.sites[events[id].site][0],
      cleared:0,lives:3,award:0};
  }
  function target(r){
    if(r.result!==null)return null;
    if(r.next)return r.next;
    if(r.id==='sprint')return gates[r.index];
    if(r.id==='speed')return trap;
    if(r.id==='parking')return parking;
    return null;
  }
  function bank(r){
    r.points+=Math.round(r.combo);
    if(r.combo>=1)r.message='+'+Math.round(r.combo)+' pts';
    r.combo=r.grace=r.chain=0;r.multiplier=1;
  }
  // Count an actual closed path. Chassis yaw alone can turn through a full
  // revolution during a spinout without the tyres tracing a circle.
  function circle(r,c){
    const delta=r.lastCourse===null?0:c.course-r.lastCourse;
    r.lastCourse=c.course;
    if(r.arc*delta<0)r.arc=0;
    if(!r.arc){r.startX=c.x;r.startD=c.d;}
    r.arc+=delta;
    if(Math.abs(r.arc)<2*Math.PI)return;
    if(Math.hypot(c.x-r.startX,c.d-r.startD)<3.5){
      r.donuts++;r.combo+=500*r.multiplier;r.flash=.95;
    }
    r.arc=0;
  }
  function step(r,c,dt){
    if(r.result!==null||(!r.time&&c.travel===0))return;
    r.time+=dt;
    if(r.traffic)return TrafficRush.step(r,c,dt);
    if(r.next)return gateStep(r,c,dt);
    // Start the clock on movement and only score each speed once per run.
    if(c.beast&&!r.maxAt){
      while(r.splits.length<4&&c.speed>=(r.splits.length+1)*500/3.6)r.splits.push(r.time);
      if(r.splits.length===4)r.maxAt=r.time;
    }
    r.flash=Math.max(0,r.flash-dt);
    const hit=c.hits!==r.hits;
    if(hit){
      r.hits=c.hits;
      if(r.combo)r.message='lost';
      r.combo=r.grace=r.chain=r.flash=0;r.multiplier=1;
    }
    if(!hit&&c.drifting&&!c.air&&!c.cooldown&&c.speed>3.5){
      r.chain+=dt;
      r.multiplier=Math.min(5,1+Math.floor(r.chain/1.6));
      r.combo+=Math.abs(c.speed)*Math.abs(c.slip)*r.multiplier*dt*9;
      if(c.beast&&!c.circling){
        // Do not start a donut hundreds of metres back in the approach slide.
        r.lastCourse=null;r.arc=0;
      }else circle(r,c);
      r.grace=1.15;
    }else{
      r.lastCourse=null;r.arc=0;
      if(r.combo&&(r.grace-=dt)<=0)bank(r);
    }
    const t=target(r);
    if(r.id==='drift'&&r.time>=45){
      bank(r);r.result=r.points;
    }else if(r.id==='jump'&&c.jumps){
      r.result=c.lastJump;
    }else if(r.id==='parking'){
      const inside=c.deck&&Math.abs(c.x-t.x)<1.62&&Math.abs(c.d-t.d)<3.2;
      r.parked=inside&&Math.abs(c.speed)<.4?r.parked+dt:0;
      if(r.parked>=1)r.result=r.time;
    }else if(t&&r.previousD<t.d&&c.d>=t.d){
      const hit=Math.abs(c.x-t.x)<=t.r&&c.y<3;
      if(r.id==='sprint'){
        if(!hit){r.penalty+=3;r.message='miss';}
        else r.message='gate';
        if(++r.index===gates.length)r.result=r.time+r.penalty;
      }else if(hit)r.result=Math.abs(c.speed)*3.6;
      else r.message='retry';
    }
    r.previousD=c.d;
  }
  function format(id,value){
    return value.toFixed(events[id].unit==='pts'?0:events[id].timed?2:1)+' '+events[id].unit;
  }
  function record(id,value,previous){
    return value>0&&(!previous||(events[id].timed?value<previous:value>previous));
  }
  return {events,start,step,target,format,record,gates};
})();

function roadMarkers(scene){
  const T=THREE;
  const gate=new T.Group(),bay=new T.Group(),traffic=new T.Group();
  scene.add(gate,bay,traffic);
  let drawCars;
  const teal=new T.MeshBasicMaterial({color:0x58ffdc});
  const white=new T.MeshBasicMaterial({color:0xfff6d6});
  const black=new T.MeshBasicMaterial({color:0x16243b});
  const box=new T.BoxGeometry();
  function bar(parent,mat,x,y,z,w,h,l){
    const mesh=new T.Mesh(box,mat);
    mesh.position.set(x,y,z);mesh.scale.set(w,h,l);parent.add(mesh);return mesh;
  }
  for(const k of [-1,1]){
    bar(gate,teal,k,2.85,0,.034,5.7,.29);
    for(let j=0;j<4;j++)bar(gate,j%2?white:black,k,.19+j*.36,0,.065,.36,.44);
    bar(bay,teal,k*2.8,.05,0,.16,.05,10);
    bar(bay,teal,0,.05,5*k,5.7,.05,.16);
    bar(bay,white,k*.58,2.92,-4.5,.23,1.55,.17).rotation.z=-k*.96;
  }
  bar(gate,teal,0,5.56,0,2,.25,.25);
  bar(gate,white,0,.05,0,2,.03,.29);
  for(const k of [-1,1])bar(gate,white,k*.07,4.74,0,.023,1.3,.12).rotation.z=-k*.9;
  // Paint a short row of chevrons in the recommended lane. No auto-steer.
  const guide=new T.Group();
  scene.add(guide);
  const paint=new T.MeshBasicMaterial({color:0x5dffde,transparent:true,opacity:.82,depthWrite:false});
  for(let i=0;i<3;i++)for(const k of [-1,1]){
    bar(guide,paint,k*.56,.062,-4.5-i*3,.29,.012,1.66).rotation.y=k*.82;
  }
  // Keep the next opening visible on the ground even beyond the fog.
  const runway=new T.Group();scene.add(runway);
  const tint=new T.MeshBasicMaterial({color:0x21ffca,transparent:true,opacity:.13,depthWrite:false});
  bar(runway,tint,0,.047,-.5,11,.006,1);
  for(const k of [-1,1])bar(runway,paint,k*5.5,.052,-.5,.18,.01,1);
  return (r,c,camera)=>{
    const next=r.result===null?r.next:null;
    runway.visible=!!next;
    if(next){runway.position.x=next.x-c.x;runway.scale.z=Math.min(225,Math.max(.01,next.d-c.d));}
    guide.visible=!!next||r.traffic?.gapX!=null;
    if(guide.visible)guide.position.x=(next?.x??r.traffic.gapX)-c.x;
    traffic.visible=!!r.traffic;
    if(r.traffic){
      drawCars??=buildTraffic(traffic);
      drawCars(r.traffic,c,camera);
    }
    const t=RoadEvents.target(r);
    gate.visible=!!t&&!t.y;bay.visible=!!t&&!!t.y;
    if(!t)return;
    const item=t.y?bay:gate;
    item.position.set(t.x-c.x,t.y,c.d-t.d);
    gate.scale.x=t.r;
  };
}

// Camera-relative map, sampled at 12 Hz. Distances use the real road centre.
function roadRadar(canvas){
  const ctx=canvas.getContext('2d'),D=ScenicDrive;
  let last,delay=0;
  return (c,a,t,dt,traffic)=>{
    delay-=dt;
    if(last===c&&delay>0)return;
    last=c;delay=1/12;
    const scale=c.ramp?2.25:c.rush?1:c.beast?1.4-.53*Math.abs(c.speed)/D.beastLimit:.82-Math.abs(c.speed)*.003;
    ctx.clearRect(0,0,240,240);
    ctx.save();ctx.translate(120,120);ctx.rotate(-a);ctx.scale(scale,scale);
    if(traffic){
      // Stretch the lane spacing to keep adjacent traffic legible on phones.
      ctx.translate(-c.x*4,52);
      ctx.fillStyle='#22304b';ctx.fillRect(-D.rushEdge*4,-200,D.rushEdge*8,400);
      if(traffic.gapX!=null){
        ctx.fillStyle='#3ddcb7';ctx.fillRect(traffic.gapX*4-5,-47,10,50);
      }
      for(let x=-D.rushEdge;x<=D.rushEdge;x+=D.width){
        ctx.fillStyle=Math.abs(x)===D.rushEdge?'#69ffed':'#526080';
        ctx.fillRect(x*4-1,-200,2,400);
      }
      for(const o of traffic.cars){
        const d=o.d-c.d;
        if(d< -80||d>185)continue;
        ctx.fillStyle=d>0&&Math.abs(o.x-c.x)<2?'#ff654c':'#ffd56d';
        ctx.fillRect(o.x*4-4,-d-6,8,12);
      }
    }else if(c.beast){
      ctx.translate(-c.x,0);
      ctx.fillStyle='#263654';ctx.fillRect(-D.beastEdge,-190,2*D.beastEdge,380);
      for(let x=-D.beastEdge;x<=D.beastEdge;x+=D.width*4){
        ctx.fillStyle=x===0?'#ffc854':Math.abs(x)===D.beastEdge?'#61f9ed':'#677e9d';
        ctx.fillRect(x-1,-190,2,380);
      }
      ctx.fillStyle='#70f7ef';
      if(t){
        const d=Math.min(93,Math.max(1,t.d-c.d));
        ctx.fillStyle='#65ffd252';ctx.fillRect(t.x-t.r,-d,t.r*2,d);
        ctx.fillStyle='#8bffdf';ctx.fillRect(t.x-t.r,-d-2,t.r*2,5);
      }
      for(let d=c.d%100-200;d<190;d+=100){
        for(const side of [-1,1])ctx.fillRect(side*D.beastEdge-3,d,6,8);
      }
    }else if(c.ramp){
      // Show the current floor and the actual turn ahead instead of a dot.
      const ramp=c.ramp,up=Math.cos(ramp.facing)*(c.speed<0?-1:1)>0;
      function path(start,end,width,colour){
        ctx.beginPath();
        const n=Math.ceil(Math.abs(end-start)/2)||1;
        for(let i=0;i<=n;i++){
          const q=D.path(start+(end-start)*i/n);
          ctx.lineTo(q.x-c.x,c.d-ramp.level-q.d);
        }
        ctx.lineWidth=width;ctx.strokeStyle=colour;ctx.stroke();
      }
      const from=Math.max(0,ramp.s-75),to=Math.min(D.total,ramp.s+75);
      path(from,to,D.garage.half*2+1,'#b0c4d3');
      path(from,to,D.garage.half*2-1,'#273753');
      path(ramp.s,up?to:from,2.1,'#73ffcf');
    }else drawValley(c,t,scale);
    ctx.restore();ctx.save();ctx.translate(120,120);ctx.rotate(-a);
    if(traffic){ctx.translate(0,52);ctx.scale(.55,.55);}
    ctx.rotate(c.yaw);
    ctx.beginPath();ctx.moveTo(0,-20);ctx.lineTo(13,13);ctx.lineTo(0,8);ctx.lineTo(-13,13);ctx.closePath();
    ctx.lineWidth=5;ctx.strokeStyle='#191f37';ctx.stroke();ctx.fillStyle='white';ctx.fill();ctx.restore();
  };
  function drawValley(c,t,scale){
    ctx.translate(-c.x,c.d);
    const level=D.base(c.d);
    ctx.fillStyle='#53657b';ctx.fillRect(-188,-level-270,360,260);
    ctx.fillStyle='#182338';
    ctx.beginPath();
    for(let d=-310;d<=310;d+=5)ctx.lineTo(D.center(c.d+d)-D.edge(c.d+d),-c.d-d);
    for(let d=310;d>=-310;d-=5)ctx.lineTo(D.center(c.d+d)+D.edge(c.d+d),-c.d-d);
    ctx.fill();ctx.lineWidth=2.8;ctx.strokeStyle='#8aabc4';ctx.stroke();
    ctx.beginPath();
    for(let d=-310;d<=310;d+=6)ctx.lineTo(D.center(c.d+d),-c.d-d);
    ctx.strokeStyle='#ffe198';ctx.lineWidth=1.7;ctx.stroke();
    function dot(x,d,r,colour){
      ctx.beginPath();ctx.arc(x,-d,r,0,Math.PI*2);ctx.fillStyle=colour;ctx.fill();
    }
    for(const [,x,d] of D.pads)dot(x,level+d,17,'#fb7493');
    dot(110,level+150,26,'#57b9d1');ctx.fillStyle='#57b9d1';ctx.fillRect(56,-level-266,108,72);
    if(t){
      const f=Math.min(1,98/scale/Math.max(1,Math.hypot(t.x-c.x,t.d-c.d)));
      dot(c.x+(t.x-c.x)*f,c.d+(t.d-c.d)*f,9/scale,'#64ffcc');
    }else if(!D.paved(c.x,c.d)){
      // Even kilometres from the road, the gold marker points back to it.
      const toward=D.center(c.d)-c.x;
      dot(c.x+Math.sign(toward)*Math.min(Math.abs(toward),98/scale),c.d,8/scale,'#ffe198');
    }
  }
}
