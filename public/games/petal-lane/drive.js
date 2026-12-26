// The same dimensions drive the road mesh, ramp and tyre contact.
const ScenicDrive=(()=>{
  const {clamp,damp}=THREE.MathUtils;
  const spacing=960, wheelbase=2.62, radius=.357, lanes=20, width=4;
  const base=d=>Math.floor((d+340)/spacing)*spacing;
  const center=d=>{
    const t=d-base(d);
    return t<=280 && t>=0?0:54*Math.sin(((t<0?t+spacing:t)-280)*Math.PI/340)**3;
  };
  const heading=d=>Math.atan((center(d+.5)-center(d-.5)));
  const garage={x:110,d:150,r:26,half:7,top:18,end:4*Math.PI,bridge:194,
    left:56,right:164,back:266};
  const pads=[[0,-87,82],[1,-142,82],[2,-93,191],[3,-153,192]];
  const sites={road:[2,0],stunts:[-87,22],garage:[84,72]};
  function paved(x,d){
    const t=d-base(d);
    return Math.abs(x-center(d))<=43 || (t>=10&&t<=270&&x>=-188&&x<=172);
  }
  // Shared by the mesh and suspension. All obstacles taper to level ground
  // on every side so a sideways approach never hits a vertical wall.
  function profile(type,x,d){
    const bell=t=>Math.abs(t)<1?.5+.5*Math.cos(Math.PI*t):0;
    const flat=(t,w,r)=>bell(Math.max(0,Math.abs(t)-w)/r);
    if(type===0)return 4.2*bell(d/17)*flat(x,8,15);
    if(type===1||type===4)return 0; // flat donut pad
    if(type===2)return 2.7*bell((Math.hypot(x,d)-22)/10);
    return 2.8*(bell((x-13)/11)+bell((x+13)/11))*flat(d,7,12);
  }
  function height(x,d){
    const t=d-base(d);
    if(x<-53 && t>40 && t<230){
      for(const [type,u,v] of pads){
        if(Math.abs(x-u)<=33&&Math.abs(t-v)<=33)return profile(type,x-u,t-v);
      }
    }
    return 0;
  }
  // Distance along the two-turn helix, then a level bridge to the deck.
  const g=garage, arc=g.r*g.end, total=arc+g.bridge-g.d;
  function path(s,offset=0){
    const a=Math.min(s,arc)/g.r;
    return {x:g.x-(g.r-offset)*Math.cos(a),d:g.d+(g.r-offset)*Math.sin(a)+Math.max(0,s-arc),
      y:Math.min(1,s/arc)*g.top,a};
  }
  function join(c,level,down){
    const facing=Math.cos(c.yaw)<0?Math.PI:0;
    c.ramp={s:down?total:0,level,facing,offset:clamp(c.x-(g.x-g.r),-4,4)};
    c.speed=clamp(c.speed,-6,10);
    c.air=c.vy=c.slide=c.rate=0;c.drifting=false;c.deck=false;
  }
  function climb(c,dt,input){
    const r=c.ramp,sign=input.reverse?-1:1,old=c.speed;
    c.braking=!!input.brake;
    const accel=input.brake?-9:input.gas?3.7:-1.7;
    c.speed=sign*clamp(Math.abs(old)+accel*dt,0,sign<0?6:10);
    c.throttle=input.brake?0:input.gas;
    const travel=c.speed*dt,ds=travel*Math.cos(r.facing);
    r.s=clamp(r.s+ds,0,total);
    r.offset=clamp(r.offset+input.turn*travel*.34,-g.half+2,g.half-2);
    const p=path(r.s,r.offset);
    c.x=p.x;c.d=p.d+r.level;c.y=p.y;
    c.yaw=c.course=p.a+r.facing;
    c.steer=damp(c.steer,(r.s<arc?Math.cos(r.facing)*.1:0)+input.turn*.15,6,dt);
    c.tilt=damp(c.tilt,r.s<arc?Math.cos(r.facing)*Math.atan(g.top/arc):0,9,dt);
    c.pitch=c.bank=c.roll=c.impact=0;
    c.travel+=Math.abs(travel);c.wheel=(c.wheel-travel/radius)%(2*Math.PI);
    if((r.s===total&&ds>0)||(r.s===0&&ds<0)){
      c.deck=r.s===total;c.ramp=null;
      c.throttle=0;c.d+=Math.sign(ds)*.02;
    }
  }
  const columns=[];
  for(const x of [g.left+1,g.right-1])
    for(let d=g.bridge+1;d<g.back;d+=17)columns.push([x,d]);
  for(const k of [-1,1]){
    columns.push([84+k*7.5,149],[84+k*8,154],[84+k*8,186]);
  }
  for(let i=0;i<12;i++){
    const a=i*Math.PI/6;
    columns.push([g.x-17*Math.cos(a),g.d+17*Math.sin(a)]);
  }
  function contact(c){
    const level=base(c.d),t=c.d-level;
    const inGate=Math.abs(c.x-(g.x-g.r))<g.half-1;
    const north=Math.cos(c.course)*c.speed;
    if(c.deck){
      if(inGate&&t<=g.bridge&&north<0){join(c,level,true);return;}
      const x=clamp(c.x,g.left+1.7,g.right-1.7);
      const d=level+clamp(t,inGate?g.bridge:g.bridge+1.7,g.back-1.7);
      if(x!==c.x||Math.abs(d-c.d)>1e-7)c.speed*=.85;
      c.x=x;c.d=d;return;
    }
    if(inGate&&t>=g.d&&t<g.d+1&&north>0&&!c.air){join(c,level,false);return;}
    if(t>105&&t<274&&c.x>50){
      for(const [u,v] of columns){
        const dx=c.x-u,dd=c.d-level-v;
        const r=Math.hypot(dx,dd);
        if(r<2.15){
          c.x=u+2.15*dx/(r||1);c.d=level+v+2.15*dd/(r||1);
          c.speed*=.65;
        }
      }
    }
    // Keep cars outside the planted verges while allowing wide plaza entrances.
    const plaza=t>=10&&t<=270;
    const x=clamp(c.x,plaza?-189:center(c.d)-45,plaza?173:center(c.d)+45);
    if(Math.abs(c.x-x)>1&&Math.abs(c.x-center(c.d))>46){
      c.d=level+(t<10?10.01:269.99);c.speed*=.8;
    }else if(x!==c.x){c.x=x;c.speed*=.94;}
  }
  function start(site="road"){
    const [x,d]=sites[site];
    return {x,d,deck:false,ramp:null,y:0,vy:0,speed:0,throttle:0,yaw:0,course:0,steer:0,rate:0,wheel:0,
      tilt:0,bank:0,pitch:0,roll:0,travel:0,braking:false,drifting:false,
      air:0,airDistance:0,jumps:0,lastJump:0,slide:0,lastSlide:0,slides:0,impact:0};
  }
  function step(c,dt,input){
    if(c.ramp)return climb(c,dt,input);
    const old=c.speed, speed=Math.abs(old), grounded=!c.air;
    const dir=input.reverse?-1:1;
    const turn=clamp(input.turn,-1,1);
    const drift=grounded&&!!input.drift&&speed>4;
    const brake=!!input.brake||old*dir<-.15;
    c.braking=brake||drift;
    const sx=Math.sin(c.course),sd=Math.cos(c.course);
    if(grounded){
      const grade=c.deck?0:height(c.x+.5*sx,c.d+.5*sd)-height(c.x-.5*sx,c.d-.5*sd);
      c.throttle=damp(c.throttle,brake?0:input.gas,8,dt);
      const push=brake?0:c.throttle*(input.sport?6.2:4.6)/(1+.011*speed);
      const drag=(paved(c.x,c.d)?0:2+.015*speed*speed)+.31+.00218*speed*speed+(brake?10:0)+(drift?1.1+2.05*Math.abs(turn):0);
      c.speed=dir*clamp(speed+(push-drag-(speed>.15||push?dir*9.81*grade:0))*dt,0,dir<0?6:input.sport?42:Math.max(26,speed-4*dt));
    }
    // Heading and tyre travel direction separate during a powerslide.
    const lock=.36/(1+.006*speed*speed);
    c.steer=damp(c.steer,turn*lock,5,dt);
    const grip=drift?19:11;
    const maxRate=Math.min(drift?.88:.48,grip/Math.max(speed,1));
    const target=clamp(c.speed*Math.tan(c.steer)/wheelbase*(drift?1.85:1),-maxRate,maxRate);
    c.rate=damp(c.rate,grounded?target:0,grounded?5:2,dt);
    // Retain steering authority at the edge when the bumper is against a rail.
    if(grounded&&turn&&input.gas&&!brake&&speed<1.25)c.rate+=dir*turn*.32*dt;
    // Match a bend only when already aligned and the steering is released.
    const road=heading(c.d),delta=Math.atan2(Math.sin(road-c.yaw),Math.cos(road-c.yaw));
    if(!turn&&!drift&&!c.deck&&grounded&&Math.abs(c.x-center(c.d))<42&&Math.abs(delta)<.23){
      const bend=heading(c.d+c.speed*dt*Math.cos(c.course))-road;
      c.yaw+=bend+delta*Math.min(1,dt*3)*Math.min(1,speed/4);
    }
    c.yaw+=c.rate*dt;
    if(grounded)c.course=damp(c.course,c.yaw,drift?1.3:9,dt);
    c.course=c.yaw-clamp(c.yaw-c.course,-1.12,1.12);
    const dist=c.speed*dt;
    c.x+=Math.sin(c.course)*dist;c.d+=Math.cos(c.course)*dist;
    c.travel+=Math.abs(dist);c.wheel=(c.wheel-dist/radius)%(2*Math.PI);
    contact(c);
    if(c.ramp)return climb(c,0,input);
    const ground=c.deck?g.top:height(c.x,c.d);
    const predicted=c.y+(c.vy-4.905*dt)*dt;
    c.impact=damp(c.impact,0,10,dt);
    if(predicted>ground+(grounded?.0009:0)){
      c.y=predicted;c.vy-=9.81*dt;c.air+=dt;c.airDistance+=Math.abs(dist);
      c.tilt=damp(c.tilt,Math.atan2(c.vy,Math.max(10,speed))*dir,3,dt);
      c.bank=damp(c.bank,0,3,dt);
    }else{
      if(c.air>.22){
        c.jumps++;c.lastJump=c.airDistance;c.impact=Math.min(.13,Math.abs(c.vy)*.012);
      }
      c.vy=grounded?(ground-c.y)/dt:0;
      c.y=ground;c.air=0;c.airDistance=0;
      const x=Math.sin(c.yaw),d=Math.cos(c.yaw);
      const slope=(u,v)=>Math.atan((height(c.x+u,c.d+v)-height(c.x-u,c.d-v))*.5);
      c.tilt=damp(c.tilt,slope(x,d),22,dt);
      c.bank=damp(c.bank,slope(d,-x),22,dt);
    }
    c.drifting=drift&&Math.abs(c.yaw-c.course)>.14&&!c.air;
    if(c.drifting)c.slide+=Math.abs(dist);
    else if(c.slide){
      if(c.slide>3){c.lastSlide=c.slide;c.slides++;}
      c.slide=0;
    }
    c.roll=damp(c.roll,clamp(c.speed*c.rate*.007,-.105,.105),6,dt);
    c.pitch=damp(c.pitch,clamp((c.speed-old)/dt*.005,-.055,.035),7,dt);
  }
  return {start,step,height,profile,base,center,heading,garage,path,pads,sites,spacing,wheelbase,radius,lanes,width,arc,total};
})();
