// The same moving cars drive contact, scoring, the mini-map and the renderer.
// A fixed seed gives each retry the same openings. Cars in one lane share a
// speed and spacing, so one never overtakes another through its body.
const TrafficRush=(()=>{
  const duration=60,spacing=154,perLane=8,period=spacing*perLane;
  function start(){
    const random=Art.random(2741),lanes=[],cars=[];
    const speeds=[26,34,29,24,30,36,31,26];
    const first=[70,128,35,19,107,49,92,27];
    for(let i=0;i<ScenicDrive.rushLanes;i++){
      const x=(i+.5)*ScenicDrive.width-ScenicDrive.rushEdge;
      const lane={x,speed:speeds[i],cars:[]};
      for(let j=-4;j<4;j++){
        const d=first[i]+j*spacing+(j?(random()-.5)*60:0);
        const type=Math.floor(random()*6);
        const car={x,d,type,done:false,touched:false,length:type===5?5.35:4.8};
        lane.cars.push(car);cars.push(car);
      }
      lanes.push(lane);
    }
    return {lanes,cars,passes:0,tight:0,side:0,award:0,warning:false,draft:false,bestChain:0,
      gapX:null,doubles:0,lastPass:-1};
  }

  // Forecast the whole merge, including cars arriving from the rear.
  // Keep the same suggestion until another opening is substantially better.
  function opening(t,c,blockedX){
    let best=-Infinity,choice=null;
    for(const lane of t.lanes){
      if(Math.abs(lane.x-blockedX)!==ScenicDrive.width)continue;
      const closing=c.speed-lane.speed;
      let score=2.5;
      for(const o of lane.cars){
        const gap=o.d-c.d;
        const space=Math.abs(gap)-o.length-1.6;
        const approach=Math.sign(gap)*closing;
        if(space<0||space<Math.max(0,approach)*.82+3.5){score=-Infinity;break;}
        if(approach>0)score=Math.min(score,space/approach);
      }
      if(t.gapX===lane.x)score+=.32;
      if((lane.x-blockedX)*c.lateral>0)score+=.18;
      if(score>best){best=score;choice=lane.x;}
    }
    return choice;
  }

  function step(run,c,dt){
    const t=run.traffic;
    t.draft=t.warning=false;
    run.flash=Math.max(0,run.flash-dt);
    run.grace=Math.max(0,run.grace-dt);
    if(!run.grace)run.chain=0;
    let hit=false,blockedX=null,nearest=Infinity;
    for(const lane of t.lanes){
      const dx=lane.x-c.x,across=Math.abs(dx);
      let advance=lane.speed*dt;
      // Traffic approaching from behind yields to a slower player.
      if(across<1.98){
        for(const o of lane.cars){
          if(o.d<=run.previousD-o.length)advance=Math.min(advance,Math.max(0,c.d-o.length-.5-o.d));
        }
      }
      for(const o of lane.cars){
        const prev=o.d-run.previousD;
        o.d+=advance;
        const gap=o.d-c.d;
        if(gap< -period/2||gap>period/2){
          o.d-=Math.sign(gap)*period;o.touched=o.done=false;
          continue;
        }
        if(across>4.75)continue;
        const closing=c.speed-lane.speed;
        if(across<1.98&&Math.abs(gap)<o.length){
          if(!o.touched&&!c.cooldown){
            c.hits++;c.hit=1;c.cooldown=.8;
            c.speed*=gap>0?.52:.8;
            c.boosting=false;c.tapLane=null;
            hit=true;
          }
          o.touched=true;
          // A rear impact leaves room to pull out and pass. A sideswipe
          // keeps both cars in their own space until they clear each other.
          if(prev>=o.length-1e-6){
            c.travel=Math.max(0,c.travel-(o.length-gap));
            c.d=o.d-o.length;
            c.speed=Math.min(c.speed,lane.speed*(hit?.72:1));
          }else{
            c.x=lane.x-Math.sign(dx||1)*1.99;
            c.lateral=0;c.tapLane=null;
          }
        }
        if(gap>0&&gap<nearest&&across<1.99&&c.speed>12&&gap<9+1.24*Math.max(0,closing)){
          blockedX=lane.x;nearest=gap;
        }
        if(gap>o.length&&gap<35&&across<1.55&&c.speed>22&&!c.cooldown)t.draft=true;
        // Wait for the rear bumper to clear. Once a car is behind, braking
        // and overtaking that same car again cannot farm another bonus.
        if(prev> -o.length&&gap<=-o.length&&!o.done){
          o.done=true;
          if(closing<3||o.touched||c.cooldown||across<1.98)continue;
          const tight=across<3.2;
          t.passes++;if(tight)t.tight++;
          // A pair of clean passes on opposite sides in a quarter second
          // counts once. Do not reuse the same car for a second pair.
          const pair=t.side===-Math.sign(dx)&&run.time-t.lastPass<=.25;
          t.side=Math.sign(dx);t.lastPass=pair?-1:run.time;
          if(pair)t.doubles++;
          run.chain++;run.grace=3.6;run.flash=.91;
          t.bestChain=Math.max(t.bestChain,run.chain);
          run.multiplier=Math.min(5,1+Math.floor(run.chain/2));
          t.award=((tight?200:100)+(pair?300:0))*run.multiplier;
          run.points+=t.award;
          run.message=pair?'double':tight?'tight':'pass';
          c.boost=Math.min(1,c.boost+(pair?.4:tight?.2:.1));
        }
      }
    }
    t.warning=blockedX!==null;
    t.gapX=t.warning?opening(t,c,blockedX):null;
    if(t.draft)c.boost=Math.min(1,c.boost+.34*dt);
    if(hit){
      run.message='contact';run.chain=run.flash=run.grace=0;run.multiplier=1;
    }
    run.previousD=c.d;
    if(run.time>=duration){run.time=duration;run.result=run.points;}
  }
  return {start,step,duration};
})();

// Six silhouettes and paint finishes share a handful of draw calls. Shapes
// use longitudinal cross sections so the cars read from any camera angle.
function buildTraffic(parent){
  const T=THREE,paint=[0x24aee5,0xffbf29,0xe02345,0x6d62bc,0x45ccac,0xf1ede4];
  const ink=0x131929,glass=0x20344c,silver=0xbac7da;
  const finish=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,shininess:58,specular:0x4d5261});
  const lamps=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
  const matrix=new T.Matrix4(),tint=new T.Color();
  parent.name='Rush traffic';
  const models=paint.map((body,id)=>{
    const van=id===5,suv=id===3||id===4,coupe=id===2;
    const l=van?2.74:coupe?2.21:2.32,w=van?.98:.89,roof=van?2.32:suv?1.73:coupe?1.25:1.44;
    const belt=van?1.04:suv?.98:coupe?.77:.87;
    const shell={pos:[],rgb:[]},light={pos:[],rgb:[]};
    let part=shell;
    function tri(a,b,c,colour){
      tint.set(colour);
      for(const v of [a,b,c]){part.pos.push(...v);part.rgb.push(tint.r,tint.g,tint.b);}
    }
    function quad(a,b,c,d,colour){tri(a,b,c,colour);tri(a,c,d,colour);}
    function face(x,y,z,width,height,colour){
      quad([x,y,z],[x+width,y,z],[x+width,y+height,z],[x,y+height,z],colour);
    }
    function join(a,b,colour){
      for(let i=0;i<a.length;i++){
        const next=(i+1)%a.length;
        quad(a[i],b[i],b[next],a[next],typeof colour==='function'?colour(i):colour);
      }
    }
    function section(z,scale,top){
      const b=w*scale;
      return [[-b*.95,.22,z],[-b*1.05,.48,z],[-b,top-.06,z],[-b*.89,top,z],
        [b*.89,top,z],[b,top-.06,z],[b*1.05,.48,z],[b*.95,.22,z]];
    }
    const front=section(-l,.91,belt-.11),back=section(l,.96,belt-.04);
    const nose=section(-l+.54,1,belt),tail=section(l-.46,1,belt);
    join(front,nose,body);join(nose,tail,body);join(tail,back,body);
    for(let i=1;i<front.length-1;i++){
      tri(front[0],front[i],front[i+1],body);
      tri(back[0],back[i+1],back[i],body);
    }
    face(-.78,.24,-l-.01,1.56,.24,ink);
    face(-.79,.24,l+.01,1.58,.18,ink);
    face(-.31,.47,l+.016,.62,.18,ink);
    face(-.22,.495,l+.021,.44,.12,0xf8edd0);
    const windshield=van?-2.29:coupe?-1.39:-1.48;
    const rear=van?l-.1:suv?l-.31:coupe?1.66:1.54;
    function cabin(z,a,top){
      return [[-w*.94,belt-.08,z],[-a,top,z],[a,top,z],[w*.94,belt-.08,z]];
    }
    const bottom=cabin(windshield,w*.89,belt),end=cabin(rear,w*.86,belt);
    const a=cabin(windshield+(van?.52:.86),w*.78,roof),b=cabin(rear-(van?.18:suv?.39:.81),w*.78,roof);
    join(bottom,a,i=>i===1?glass:body);
    join(a,b,i=>i===1||i===3?body:glass);
    join(b,end,i=>i===1?glass:body);
    for(const k of [-1,1]){
      const x=k*(w+.035),pillar=van?-.67:.29;
      quad([k*w*.958,belt-.05,pillar],[k*w*.79,roof,pillar],
        [k*w*.79,roof,pillar+.117],[k*w*.958,belt-.05,pillar+.117],ink);
      face(k*.59-.21,.29,l+.016,.42,.06,silver);
      for(const z of [-l+.78,l-.76]){
        const ring=(u,r)=>Array.from({length:12},(_,i)=>[u,.354+r*Math.sin(i*Math.PI/6),z+r*Math.cos(i*Math.PI/6)]);
        const tyre=ring(x,.35),rim=ring(x+k*.006,.222);
        join(ring(k*.68,.35),tyre,0x0c101b);join(tyre,rim,0x111420);
        for(let i=0;i<12;i++)tri([x+k*.014,.354,z],rim[i],rim[(i+1)%12],i%2?silver:0x35455e);
      }
    }
    if(coupe){
      face(-.83,belt+.13,l-.17,1.66,.08,ink);
      for(const k of [-1,1])face(k*.52,belt-.06,l-.19,.06,.22,ink);
    }
    quad([-w-.1,.036,-l],[-w-.1,.036,l],[w+.1,.036,l],[w+.1,.036,-l],0x171929);
    part=light;
    for(const k of [-1,1]){
      const x=k*.57;
      face(x-.2,belt-.23,-l-.02,.4,.098,0xe5ffff);
      face(x-.24,belt-.21,l+.022,.48,.119,0xff1c39);
      face(x-.16,belt-.18,l+.024,.32,.035,0xff9e72);
      if(van)face(k*.8-.06,belt-.22,l+.021,.12,.69,0xff2747);
    }
    if(suv||van)face(-.32,roof-.11,b[1][2]+.024,.64,.061,0xff1433);
    function instances(buff,mat){
      const g=new T.BufferGeometry();
      g.setAttribute('position',new T.Float32BufferAttribute(buff.pos,3));
      g.setAttribute('color',new T.Float32BufferAttribute(buff.rgb,3));g.computeVertexNormals();
      const mesh=new T.InstancedMesh(g,mat,64);
      mesh.frustumCulled=false;mesh.count=0;
      parent.add(mesh);return mesh;
    }
    return [instances(shell,finish),instances(light,lamps)];
  });
  return (flow,car,camera)=>{
    for(const pair of models)for(const mesh of pair)mesh.count=0;
    for(const o of flow.cars){
      const dx=o.x-car.x,z=car.d-o.d;
      if(Math.abs(z)>470)continue;
      // Keep a following vehicle out of the chase camera's sight line.
      if(z>0&&z<(camera?.position.z||0)+3&&Math.abs(dx)<2.2)continue;
      matrix.makeTranslation(dx,0,z);
      for(const mesh of models[o.type])mesh.setMatrixAt(mesh.count++,matrix);
    }
    for(const pair of models)for(const mesh of pair)mesh.instanceMatrix.needsUpdate=true;
  };
}
