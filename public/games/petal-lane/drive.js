// Metres, seconds. X runs east and d runs north. The car stays at the
// rendering origin while the plaza and its tyre marks move around it.
const ScenicDrive=(()=>{
  const {clamp,damp}=THREE.MathUtils;
  const spacing=180, first=66, wheelbase=2.62, radius=.357;
  // Each mesh covers its whole square. Off-centre features leave a clear
  // route north of the start and break up lines of consecutive ramps.
  const layouts=[[0,36,0],[1,-38,12],[2,40,16],[3,-40,-10],[1,36,-12],
    [0,-38,18],[2,-40,0],[3,40,14],[4,0,0],[4,0,0]];
  function zone(i,j){
    if(!i&&!j)return 0;
    let h=Math.imul(i,73856093)^Math.imul(j,19349663);
    h=Math.imul(h^(h>>>16),0x45d9f3b);
    return ((h^(h>>>16))>>>0)%layouts.length;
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
    const i=Math.round(x/spacing),j=Math.round((d-first)/spacing);
    const [type,u,v]=layouts[zone(i,j)];
    return profile(type,x-i*spacing-u,d-first-j*spacing-v);
  }
  function start(){
    return {x:0,d:0,y:0,vy:0,speed:0,throttle:0,yaw:0,course:0,steer:0,rate:0,wheel:0,
      tilt:0,bank:0,pitch:0,roll:0,travel:0,braking:false,drifting:false,
      air:0,airDistance:0,jumps:0,lastJump:0,slide:0,lastSlide:0,slides:0,impact:0};
  }
  function step(c,dt,input){
    const old=c.speed, speed=Math.abs(old), grounded=!c.air;
    const dir=input.reverse?-1:1;
    const turn=clamp(input.turn,-1,1);
    const drift=grounded&&!!input.drift&&speed>4;
    const brake=!!input.brake||old*dir<-.15;
    c.braking=brake||drift;
    const sx=Math.sin(c.course),sd=Math.cos(c.course);
    if(grounded){
      const grade=height(c.x+.5*sx,c.d+.5*sd)-height(c.x-.5*sx,c.d-.5*sd);
      c.throttle=damp(c.throttle,brake?0:input.gas,8,dt);
      const push=brake?0:c.throttle*(input.sport?6.2:4.6)/(1+.011*speed);
      const drag=.31+.00218*speed*speed+(brake?10:0)+(drift?1.1+2.05*Math.abs(turn):0);
      c.speed=dir*clamp(speed+(push-drag-(speed>.15||push?dir*9.81*grade:0))*dt,0,dir<0?6:input.sport?42:Math.max(26,speed-4*dt));
    }
    // Heading and tyre travel direction separate during a powerslide.
    const lock=.36/(1+.006*speed*speed);
    c.steer=damp(c.steer,turn*lock,5,dt);
    const grip=drift?19:11;
    const maxRate=Math.min(drift?.88:.48,grip/Math.max(speed,1));
    const target=clamp(c.speed*Math.tan(c.steer)/wheelbase*(drift?1.85:1),-maxRate,maxRate);
    c.rate=damp(c.rate,grounded?target:0,grounded?5:2,dt);
    c.yaw+=c.rate*dt;
    if(grounded)c.course=damp(c.course,c.yaw,drift?1.3:9,dt);
    c.course=c.yaw-clamp(c.yaw-c.course,-1.12,1.12);
    const dist=c.speed*dt;
    c.x+=Math.sin(c.course)*dist;c.d+=Math.cos(c.course)*dist;
    c.travel+=Math.abs(dist);c.wheel=(c.wheel-dist/radius)%(2*Math.PI);
    const ground=height(c.x,c.d);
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
  return {start,step,height,profile,zone,layouts,first,spacing,wheelbase,radius};
})();
