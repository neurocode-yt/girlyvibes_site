// The same dimensions drive the road mesh, ramp and tyre contact.
const ScenicDrive=(()=>{
  const {clamp,damp}=THREE.MathUtils;
  const spacing=1440, wheelbase=2.70, radius=.357, lanes=26, coastLanes=12, width=4;
  const beastLanes=32,beastEdge=beastLanes*width/2,beastLimit=2000/3.6;
  const rushLanes=8,rushEdge=rushLanes*width/2,rushLimit=400/3.6;
  const fieldStart=300,fieldSize=240;
  const base=d=>Math.floor((d+340)/spacing)*spacing;
  const center=d=>{
    const t=d-base(d);
    const u=t<0?t+spacing:t;
    return u<=280||u>=spacing-180?0:62*Math.sin((u-280)*2*Math.PI/(spacing-460))**3;
  };
  const heading=d=>Math.atan((center(d+.5)-center(d-.5)));
  const garage={x:110,d:150,r:26,half:7,top:18,end:4*Math.PI,bridge:194,
    left:56,right:164,back:266,launch:132,opening:12};
  const pads=[[0,-87,82],[1,-142,82],[2,-93,191],[3,-153,192]];
  const sites={road:[2,-150],stunts:[-87,22],garage:[84,72],drift:[-142,82],coast:[center(475)+2,475],
    fields:[fieldStart+60,0],sky:[garage.launch,201],beast:[width/2,0],rush:[width/2,0]};
  // Use the same lane counts for the asphalt, markings, gantries and assist.
  function edge(d){
    const t=d-base(d);
    return width*.5*(coastLanes+(lanes-coastLanes)*THREE.MathUtils.smoothstep(Math.min(t+58,338-t),0,68));
  }
  function paved(x,d){
    const t=d-base(d);
    return Math.abs(x-center(d))<=edge(d)+1 || (t>=10&&t<=270&&x>=-188&&x<=172);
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
  // Beyond the city, repeat seamless grass and dirt jumps in both directions.
  // Keep actual coordinates continuous so jump distances and tyre marks persist.
  function fieldHeight(x,d){
    const u=(Math.abs(x)-fieldStart)%fieldSize,v=THREE.MathUtils.euclideanModulo(d,fieldSize);
    function hill(a,b,w,l,h){
      const r=((u-a)/w)**2+((v-b)/l)**2;
      return r<1?h*(1-r)**3:0;
    }
    return hill(60,70,44,21,4.7)+hill(160,52,24,39,3.2)+hill(109,162,86,44,6.2)+hill(204,197,23,23,3);
  }
  function height(x,d){
    if(Math.abs(x)>=fieldStart)return fieldHeight(x,d);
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
  // Ramp coordinates are distance along the centre line and signed offset.
  // Keep the heading relative to the road so the wheels can carve a line
  // across the ramp without confusing the two overlapping floors.
  function join(c,level,down){
    const facing=Math.cos(c.course)<0?Math.PI:0;
    const angle=Math.atan2(Math.sin(c.course-facing),Math.cos(c.course-facing));
    const s=down?total+Math.min(0,c.d-level-g.bridge):Math.max(0,c.d-level-g.d);
    c.ramp={s,level,facing,angle:clamp(angle,-.85,.85),offset:clamp(c.x-(g.x-g.r),-5.4,5.4)};
    c.air=c.vy=c.slip=c.hand=c.spin=0;c.drifting=false;c.deck=false;
    recordSlide(c,0);
  }
  function climb(c,dt,input){
    const r=c.ramp,old=c.speed,v=Math.abs(old),dir=input.reverse?-1:1;
    const facing=Math.cos(r.facing),turn=clamp(input.turn,-1,1);
    const brake=!!input.brake||old*dir<-.15;
    const gas=!!input.gas&&!brake,rolling=gas?dir:Math.sign(old)||dir;
    const curved=r.s<arc,rad=g.r-r.offset;
    const slope=curved?g.top/(g.end*rad):0;
    const grade=slope*facing*Math.cos(r.angle);
    c.throttle=damp(c.throttle,+gas,gas?11:16,dt);
    if(c.boost>.24)c.lockout=false;
    c.boosting=!!(gas&&input.boost&&dir>0&&c.boost>0&&!c.lockout&&!c.cooldown);
    c.boost=clamp(c.boost+(c.boosting?-.28:.055)*dt,0,1);
    if(!c.boost)c.lockout=true;
    const thrust=(dir<0?6:input.sport?11.9:8)/(1+.01*v)+(c.boosting?7:0);
    const drive=gas?thrust*c.throttle*(c.shift>.062?.36:1):0;
    const resistance=.4+.004*v*v+(gas?0:.46);
    let accel=drive-resistance-rolling*9.81*grade-(brake?18:0);
    // Cornering load rises with v²/r. Brake progressively before a bend,
    // then accelerate along the straight bridge. Keep momentum on entry.
    const grip=c.boosting?14:input.sport?11.8:9.4;
    const bendSpeed=Math.sqrt(grip*rad);
    const approach=Math.sqrt(bendSpeed*bendSpeed+30*Math.max(0,r.s-arc));
    const limit=rolling<0?8.5:curved?bendSpeed:rolling*facing<0?Math.min(23,approach):c.boosting?28:22;
    if(gas||v>limit)accel=Math.min(accel,Math.max(-19,(limit-v)*3.5));
    c.braking=brake||accel< -4;
    c.speed=rolling*Math.max(0,v+accel*dt);
    if(!gas&&Math.abs(c.speed)<.09)c.speed=0;
    const speed=Math.abs(c.speed),travel=c.speed*dt;
    // Feed forward the wheel angle of the bend. Wheel input changes yaw,
    // and the resulting velocity, rather than the button, changes offset.
    const centre=input.assist===false?0:clamp(r.offset*.115,-.47,.47);
    const aim=rolling*clamp(turn*(input.steering??1)*.42-facing*centre,-.58,.58);
    const tangent=facing*Math.cos(r.angle);
    const curvature=(curved?tangent/rad:0)+rolling*(aim-r.angle)*4.6/Math.max(4,speed);
    c.steer=damp(c.steer,clamp(Math.atan(wheelbase*curvature),-.56,.56),14,dt);
    const maxRate=18/Math.max(1,speed);
    c.rate=clamp(c.speed*Math.tan(c.steer)/wheelbase,-maxRate,maxRate);
    const a=Math.min(r.s,arc)/g.r;
    const ds=travel*tangent*(curved?g.r/rad:1)/Math.hypot(1,slope);
    r.s=clamp(r.s+ds,0,total);
    const offset=r.offset+travel*facing*Math.sin(r.angle);
    const rail=g.half-1.55;
    r.offset=clamp(offset,-rail,rail);
    const p=path(r.s,r.offset);
    r.angle=clamp(r.angle+c.rate*dt-(p.a-a),-1.12,1.12);
    if(r.offset!==offset){
      // Scrub speed once on contact and shed outward velocity. A held
      // arrow may run along the rail but cannot pin the car in place.
      if(Math.abs(r.angle)>.12&&!c.cooldown)impact(c,.79);
      r.angle=0;c.steer=curved?Math.atan(wheelbase*facing/rad):0;
    }
    c.x=p.x;c.d=p.d+r.level;c.vy=(p.y-c.y)/dt;c.y=p.y;
    c.yaw=c.course=p.a+r.facing+r.angle;
    c.tilt=damp(c.tilt,Math.atan(grade),12,dt);
    c.bank=damp(c.bank,Math.atan(-slope*facing*Math.sin(r.angle)),12,dt);
    c.roll=damp(c.roll,clamp(c.speed*c.rate*.004,-.07,.07),8,dt);
    c.pitch=damp(c.pitch,clamp((c.speed-old)/dt*.004,-.061,.045),8,dt);
    c.impact=damp(c.impact,0,10,dt);
    c.travel+=Math.abs(travel);c.wheel=(c.wheel-travel/radius)%(2*Math.PI);
    if((r.s===total&&ds>0)||(r.s===0&&ds<0)){
      c.deck=r.s===total;c.ramp=null;c.vy=0;
      c.d+=Math.sign(ds)*.02;
    }
  }
  const signX=lanes*width*.5+10;
  const columns=[[-signX,12],[signX,12]];
  for(const d of [-121,-69])for(const k of [-1,1])columns.push([k*(edge(d)+2.8),d]);
  for(const x of [g.left+1,g.right-1])
    for(let d=g.bridge+1;d<g.back;d+=17)columns.push([x,d]);
  for(const k of [-1,1]){
    columns.push([84+k*7.5,149],[84+k*8,154],[84+k*8,186]);
  }
  for(let i=0;i<12;i++){
    const a=i*Math.PI/6;
    columns.push([g.x-17*Math.cos(a),g.d+17*Math.sin(a)]);
  }
  function contact(c,obstacles){
    const level=base(c.d),t=c.d-level;
    const inGate=Math.abs(c.x-(g.x-g.r))<g.half-1;
    const north=Math.cos(c.course)*c.speed;
    if(c.deck){
      if(inGate&&t<=g.bridge&&north<0){join(c,level,true);return;}
      const opening=Math.abs(c.x-g.launch)<g.opening-1.3;
      if(opening&&t>=g.back&&north>0){
        c.deck=false;c.vy=0;
        return;
      }
      const x=clamp(c.x,g.left+1.7,g.right-1.7);
      const d=level+clamp(t,inGate?g.bridge:g.bridge+1.7,opening?g.back:g.back-1.7);
      if(x!==c.x||Math.abs(d-c.d)>1e-7)impact(c,.72);
      c.x=x;c.d=d;return;
    }
    if(inGate&&t>=g.d&&t<g.d+1&&north>0&&!c.air){join(c,level,false);return;}
    if(t>=-125&&t<274&&Math.abs(c.x)>23&&Math.abs(c.x)<175){
      for(const [u,v] of columns){
        if(c.y>(v<0?21.6:v===12||v===149?6.3:18))continue;
        const dx=c.x-u,dd=c.d-level-v;
        const r=Math.hypot(dx,dd);
        if(r<2.15){
          c.x=u+2.15*(r?dx/r:1);c.d=level+v+2.15*dd/(r||1);
          impact(c,.55);
        }
      }
    }
    // Only solid objects stop the car. Road edges and plaza borders are open.
    const bucket=obstacles?.get(Math.floor(t/24));
    if(!bucket||Math.abs(c.x)>fieldStart)return;
    for(const o of bucket){
      if(c.y>o.h)continue;
      const dx=c.x-o.x,dd=c.d-level-o.d;
      const across=o.rx-Math.abs(dx),along=o.rd-Math.abs(dd);
      if(across<=0||along<=0)continue;
      if(across<along)c.x+=Math.sign(dx||1)*across;
      else c.d+=Math.sign(dd||1)*along;
      impact(c,o.rx>3?.4:.72);
    }
  }
  function impact(c,scale){
    if(!c.cooldown&&Math.abs(c.speed)>4&&scale<.98){
      c.hits++;c.cooldown=.45;c.hit=Math.min(1,Math.abs(c.speed)/25);
      c.speed*=scale;
    }else if(scale<.98)c.speed*=.98;
  }
  // Motor, dash and sound all use this gearbox. Values are road speeds in m/s
  // at the shift point. A separate downshift threshold avoids gear hunting.
  const gears=[15.8,25.2,35.1,45,55.6,66.2,87];
  const beastGears=[190,330,505,710,940,1190,1450,1720,2000].map(kmh=>kmh/3.6);
  const rushGears=[65,110,157,205,260,325,400].map(kmh=>kmh/3.6);
  function transmission(c,dt){
    const v=Math.abs(c.speed),old=c.gear;
    const ratios=c.beast?beastGears:c.rush?rushGears:gears;
    c.shift=Math.max(0,c.shift-dt);
    if(c.speed<0||v<1)c.gear=1;
    else if(!c.shift){
      if(c.gear<ratios.length&&v>ratios[c.gear-1])c.gear++;
      else if(c.gear>1&&v<ratios[c.gear-2]*.77)c.gear--;
    }
    if(old!==c.gear){c.shift=old<c.gear?.145:.105;c.shifts++;}
    const clutch=Math.max(950+2050*c.throttle,v*8180/ratios[c.gear-1]);
    const goal=clamp(Math.max(clutch+c.throttle*210,950+6260*c.hand*c.throttle)+c.air*2300,950,8500);
    c.rpm=damp(c.rpm,goal,c.shift?22:12,dt);
  }
  function start(site="road"){
    const [x,d]=sites[site];
    const deck=site==='sky',rush=site==='rush',beast=site==='beast';
    return {x,d,beast,rush,highway:beast||rush,lateral:0,tapSide:0,tapTime:0,tapLane:null,
      driftHold:0,driftSide:0,circling:false,
      gear:1,shift:0,shifts:0,rpm:950,boost:1,boosting:false,lockout:false,
      slip:0,hand:0,spin:0,hit:0,hits:0,cooldown:0,deck,ramp:null,y:deck?g.top:height(x,d),vy:0,speed:0,throttle:0,yaw:heading(d),course:heading(d),steer:0,rate:0,wheel:0,
      tilt:0,bank:0,pitch:0,roll:0,travel:0,braking:false,drifting:false,
      air:0,airDistance:0,jumps:0,lastJump:0,slide:0,lastSlide:0,slides:0,impact:0};
  }
  function recordSlide(c,dist){
    if(c.drifting)c.slide+=Math.abs(dist);
    else if(c.slide){
      if(c.slide>3){c.lastSlide=c.slide;c.slides++;}
      c.slide=0;
    }
  }
  function speedKmh(c){
    const kmh=Math.abs(c.speed)*3.6;
    return c.highway?Math.floor(kmh):Math.round(kmh);
  }
  // Once the tyres have scrubbed enough speed, turn the velocity vector
  // itself. Use its midpoint to integrate a continuous, reversible arc.
  function tightTurn(c,dt,turn,drift,response,bound){
    const prev=c.course;
    if(drift){
      const r=6.4/(1+.72*(response-1));
      c.rate=damp(c.rate,turn*Math.min(2.6,c.speed/r),12,dt);
      c.course+=c.rate*dt;
    }else{
      // Take the shortest route back to the forward tangent. Do not snap
      // the body or camera when the player releases halfway around a donut.
      const error=Math.atan2(Math.sin(prev),Math.cos(prev));
      const step=clamp(-error,-3.4*dt,3.4*dt);
      c.rate=step/dt;c.course+=step;
      if(Math.abs(error)<.002)c.circling=false;
    }
    const mid=(prev+c.course)*.5;
    const x=c.x+c.speed*dt*Math.sin(mid);
    c.x=clamp(x,-bound,bound);
    c.d+=c.speed*dt*Math.cos(mid);
    if(x!==c.x){
      // A switched figure eight can reach the rail. Deflect the velocity
      // inward and let the driver continue the turn from there.
      c.course=-Math.sign(x)*Math.max(.32,Math.abs(Math.atan2(Math.sin(c.course),Math.cos(c.course))));
      impact(c,.82);
    }
    if(!c.circling)c.course=c.rate=0;
    c.lateral=c.speed*Math.sin(c.course);
    c.slip=damp(c.slip,drift?.82*turn:0,drift?8:11,dt);
    c.yaw=c.course+c.slip;
    c.steer=damp(c.steer,drift?turn*.42:0,13,dt);
    c.roll=damp(c.roll,clamp(c.speed*c.rate*.003,-.06,.06),8,dt);
    c.tapLane=null;c.tapSide=0;c.tapTime=0;
  }
  // The two expressways share a flat surface and lateral motion. Traffic
  // Rush has shorter gearing and reserves its last 80 km/h for nitro.
  function highwayStep(c,dt,input){
    const limit=c.rush?rushLimit:beastLimit;
    const old=c.speed,speed=Math.abs(old),fraction=speed/limit;
    c.cooldown=Math.max(0,c.cooldown-dt);
    c.hit=damp(c.hit,0,7,dt);
    const dir=input.reverse?-1:1,brake=!!input.brake||old*dir<-.15;
    const gas=!!input.gas&&!brake;
    const turn=clamp(input.turn,-1,1),response=input.steering??1;
    const sliding=c.beast&&!!input.drift&&!!turn&&dir>0&&!brake;
    if(!sliding||Math.sign(turn)!==c.driftSide)c.driftHold=0;
    if(sliding)c.driftHold+=dt;
    c.driftSide=sliding?Math.sign(turn):0;
    c.braking=brake;
    c.throttle=damp(c.throttle,+gas,gas?14:18,dt);
    if(c.boost>.24)c.lockout=false;
    c.boosting=!!(input.boost&&gas&&dir>0&&!sliding&&!c.circling&&!c.lockout&&c.boost>0&&(speed<limit||c.rush)&&!c.cooldown);
    c.boost=clamp(c.boost+dt*(c.boosting?-.28:.06),0,1);
    if(!c.boost)c.lockout=true;
    const power=c.rush?17-9*fraction:34-12*fraction**1.3;
    const thrust=dir<0?7:power*(c.boosting?1.65:1)*(c.shift>.07?.48:1);
    const drag=c.rush?3+8*fraction:4+24*fraction;
    let accel=brake?-(c.rush?29+18*fraction:38+142*fraction):gas?thrust*c.throttle:-drag;
    if(sliding){
      // A flick gives a high-speed powerslide. Sustained lock trades speed
      // for a tighter radius. Countersteering keeps the fast slide alive.
      const scrub=THREE.MathUtils.smoothstep(c.driftHold,.56,1.16);
      const target=gas?12.8:0;
      const decel=clamp((target-speed)*4,-94-.32*speed,22);
      const mix=c.circling||speed<21?1:scrub;
      accel+=(decel-accel)*mix;
    }else if(c.circling&&!brake)accel=Math.min(0,accel);
    const cap=c.rush&&!c.boosting?Math.max(320/3.6,speed-13*dt):limit;
    c.speed=(brake?Math.sign(old):dir)*clamp(speed+accel*dt,0,brake||dir>0?cap:9);
    if(!c.speed)c.throttle=0;

    // At 2,000 km/h a fixed steering angle would cross the entire road in
    // one turn. Limit sideways speed instead and feather it near the rails.
    const v=Math.abs(c.speed);
    const drift=!!input.drift&&!!turn&&c.speed>5&&!brake;
    c.hand=damp(c.hand,drift?Math.abs(turn):0,drift?10:8,dt);
    const maxSide=Math.min(.58*v,(c.rush?11+5*fraction:14+8*fraction)*response*(1+.32*c.hand));
    const bound=(c.rush?rushEdge:beastEdge)-width/2;
    if(sliding&&v>5&&v<16&&c.driftHold>.22&&bound-c.driftSide*c.x>17){
      if(!c.circling)c.rate=0;
      c.circling=true;
    }
    if(c.circling){
      tightTurn(c,dt,turn,drift,response,bound);
    }else{
      laneMotion(c,dt,input,turn,maxSide,bound,brake,sliding);
    }
    const dist=c.speed*dt;
    c.travel+=Math.abs(dist);
    c.drifting=c.hand>.1&&Math.abs(c.slip)>.16&&c.speed>5&&!brake&&(c.beast||Math.abs(c.lateral)>.5);
    recordSlide(c,dist);
    c.wheel=(c.wheel-dist/radius)%(2*Math.PI);
    c.spin=(c.spin-11*c.hand*c.throttle*dt/radius)%(2*Math.PI);
    c.pitch=damp(c.pitch,clamp((c.speed-old)/dt*.0012,-.05,.04),8,dt);
    transmission(c,dt);
  }
  function laneMotion(c,dt,input,turn,maxSide,bound,brake,sliding){
    const v=Math.abs(c.speed);
    // Capture a short tap before the finger lifts. A held turn, braking
    // or a slide hands control back immediately, even midway through a tap.
    // Keyboard/touch edges can both fall between two animation frames. Count
    // each press once, and measure quick follow-up taps from the requested lane.
    const taps=input.taps??(turn&&turn!==c.tapSide?turn:0);
    if(taps){
      const lane=c.tapLane??(Math.floor(c.x/width)+.5)*width;
      c.tapLane=clamp(lane+taps*width,-bound,bound);
      c.tapTime=0;
    }
    if(turn)c.tapTime+=dt;
    c.tapSide=turn;
    // Keep a tap that arrives with the accelerator. Lateral speed is still
    // limited by forward motion, so there is no sideways jump at launch.
    if(c.tapTime>.19||brake||input.reverse||(!input.gas&&c.speed<4)||c.hand>.1||sliding||input.assist===false)c.tapLane=null;
    let target=turn*maxSide*Math.sign(c.speed);
    if(sliding){
      // Leave room for both rear tyres and a full loop. Ease the car away
      // from the rail before rotating if the slide starts on the shoulder.
      const k=c.driftSide;
      target=k*clamp(1.25*(bound-21-k*c.x),-.72*maxSide,maxSide);
    }else if(!turn&&input.assist!==false&&(!c.beast||c.hand<.08)){
      const lane=c.tapLane??(Math.floor((c.x+c.lateral*.08)/width)+.5)*width;
      target=clamp(6.6*(lane-c.x),-maxSide,maxSide);
    }
    if(target&&turn)target*=clamp((bound-Math.sign(target)*c.x)/3,0,1);
    const grip=c.beast&&c.hand>.08?(sliding?6:4.8):turn?15:18;
    c.lateral=clamp(damp(c.lateral,target,grip,dt),-maxSide,maxSide);
    const dx=clamp(c.x+c.lateral*dt,-bound,bound)-c.x;
    c.x+=dx;
    const dist=c.speed*dt;
    c.d+=Math.sign(dist)*Math.sqrt(Math.max(0,dist*dist-dx*dx));
    const prev=c.course;
    c.course=dist?Math.asin(clamp(dx/dist,-1,1)):0;
    c.rate=(c.course-prev)/dt;
    const angle=(c.beast?.76:.38)*THREE.MathUtils.smoothstep(v,5,c.beast?12:24);
    c.slip=damp(c.slip,turn*c.hand*angle,c.beast?8:11,dt);
    c.yaw=c.course+c.slip;
    c.steer=damp(c.steer,turn*.34/(1+v*.058),14,dt);
    c.roll=damp(c.roll,clamp((target-c.lateral)*.006,-.055,.055),8,dt);
  }
  function step(c,dt,input){
    if(!(dt>0))return;
    if(c.highway)return highwayStep(c,dt,input);
    c.hit=damp(c.hit,0,8,dt);
    c.cooldown=Math.max(0,c.cooldown-dt);
    c.boosting=false;
    if(c.ramp){
      climb(c,dt,input);transmission(c,dt);return;
    }
    const old=c.speed,speed=Math.abs(old),grounded=!c.air;
    const dir=input.reverse?-1:1,turn=clamp(input.turn,-1,1);
    const brake=!!input.brake||old*dir<-.15;
    const magnitude=Math.abs(turn),response=input.steering??1;
    const hand=grounded&&input.drift&&magnitude>.03&&old>1&&dir>0&&!brake&&!c.cooldown;
    c.hand=damp(c.hand,hand?magnitude:0,hand?12:brake?14:7.8,dt);
    if(c.hand<.005)c.hand=0;
    c.braking=brake||!!(hand&&!input.gas);
    const sx=Math.sin(c.course),sd=Math.cos(c.course);
    if(c.boost>.24)c.lockout=false;
    if(grounded){
      const grade=c.deck?0:height(c.x+.5*sx,c.d+.5*sd)-height(c.x-.5*sx,c.d-.5*sd);
      c.throttle=damp(c.throttle,brake?0:input.gas,input.gas?12:16,dt);
      c.boosting=!!(input.boost&&!c.lockout&&c.boost>0&&input.gas&&!brake&&!hand&&dir>0);
      c.boost=clamp(c.boost+dt*(c.boosting?-.28:c.drifting?.19:.042),0,1);
      if(!c.boost)c.lockout=true;
      const limit=dir<0?9:c.boosting?86:input.sport?74:42;
      const torque=dir<0?6:input.sport?11.9:8;
      const push=brake?0:c.throttle*(c.shift>.062?.23:1)*torque/(1+.010*speed)+(c.boosting?10:0);
      const drag=(paved(c.x,c.d)?0:1.6)+.42+.0011*speed*speed+(brake?16:0)+(1-c.throttle)*.58;
      let dv=push-drag;
      // Rear wheelspin sustains a tight arc from rest. At speed, enter a
      // broader slide and tighten it progressively under sustained steering.
      if(hand){
        const driftSpeed=(input.sport?12.8:10.8)+12*(1-magnitude);
        const drive=input.gas?clamp((driftSpeed-speed)*3.6,-18,11.5):-(6+speed*.17);
        dv+=(drive-dv)*c.hand;
      }
      // Slow into the garage using the remaining braking distance. This
      // avoids the instantaneous speed cut when crossing onto the spiral.
      if(!c.deck&&Math.abs(c.x-g.x+g.r)<g.half&&dir*sd>.82){
        const remaining=g.d-(c.d-base(c.d));
        if(remaining>0&&remaining<56){
          const safe=Math.sqrt(13*13+28*remaining);
          if(speed>safe){dv=Math.min(dv,-16);c.braking=true;}
        }
      }
      if(speed>.15||push)dv-=dir*9.81*grade;
      c.speed=(brake?Math.sign(old):dir)*clamp(speed+dv*dt,0,Math.max(limit,speed-6*dt));
      if((brake||!input.gas)&&speed<.18){c.speed=0;c.throttle=0;}
    }
    // Map full lock to a turn rate instead of cutting steering twice at speed.
    // Quick taps change lanes, sustained pressure carves a much tighter arc.
    const maxRate=(1.58/(1+.013*speed))*response;
    const lock=Math.min(.56,Math.atan(wheelbase*maxRate/Math.max(1,speed)));
    const steering=turn*(.7+.3*Math.abs(turn));
    c.steer=damp(c.steer,steering*lock,turn?15:21,dt);
    const grip=clamp(c.speed*Math.tan(c.steer)/wheelbase,-maxRate,maxRate);
    // Curve the tyre path independently of the body's slip angle.
    const turnRadius=6.4/(1+.72*(response-1));
    const slideRate=turn*Math.min(speed/turnRadius,2.55*response/(1+.017*speed));
    const target=grip+(slideRate-grip)*c.hand;
    c.rate=damp(c.rate,grounded?target:0,grounded?(c.hand?11:turn?16:21):3,dt);
    const road=heading(c.d),delta=Math.atan2(Math.sin(road-c.yaw),Math.cos(road-c.yaw));
    const guide=!turn&&!c.hand&&!c.deck&&grounded&&Math.abs(c.x-center(c.d))<edge(c.d)&&
      Math.abs(delta)<.48&&input.assist!==false&&!c.cooldown;
    if(guide){
      const weight=1-THREE.MathUtils.smoothstep(Math.abs(delta),.18,.48);
      const bend=heading(c.d+c.speed*dt*Math.cos(c.course))-road;
      c.yaw+=weight*(bend+delta*Math.min(1,dt*4)*Math.min(1,speed/3));
    }
    if(grounded&&c.hand>0){
      const angle=(.83-.36*THREE.MathUtils.smoothstep(speed,15,75))*c.hand;
      const sideways=angle*clamp(c.rate/.95,-1,1)*THREE.MathUtils.smoothstep(speed,1,8);
      const catching=sideways*c.slip<0;
      const slip=damp(c.slip,sideways,catching?8:hand?6.8:11,dt);
      c.course+=c.rate*dt;
      c.yaw=c.course+slip;
    }else{
      c.yaw+=c.rate*dt;
      if(grounded){
        c.course=damp(c.course,c.yaw-c.rate*speed*.0004,21,dt);
        if(guide&&Math.abs(delta)<.012)c.course=c.yaw;
      }
    }
    c.course=c.yaw-clamp(c.yaw-c.course,-1.08,1.08);
    c.slip=c.yaw-c.course;
    const dist=c.speed*dt,px=c.x,pd=c.d;
    c.x+=Math.sin(c.course)*dist;c.d+=Math.cos(c.course)*dist;
    contact(c,input.obstacles);
    c.travel+=Math.min(Math.abs(dist),Math.hypot(c.x-px,c.d-pd));
    c.wheel=(c.wheel-dist/radius)%(2*Math.PI);
    c.spin=(c.spin-11*c.hand*c.throttle*dt/radius)%(2*Math.PI);
    transmission(c,dt);
    if(c.ramp)return;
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
    c.drifting=!brake&&c.hand>.08&&Math.abs(c.slip)>.16&&!c.air&&c.speed>3.5&&!c.cooldown;
    recordSlide(c,dist);
    c.roll=damp(c.roll,clamp(c.speed*c.rate*.003,-.06,.06),6,dt);
    c.pitch=damp(c.pitch,clamp((c.speed-old)/dt*.005,-.055,.035),7,dt);
  }
  function frontAngle(c){
    const counter=clamp(Math.atan2(wheelbase*c.rate,Math.max(1,c.speed))-c.slip,-.55,.55);
    return c.steer+(counter-c.steer)*c.hand;
  }
  return {start,step,frontAngle,speedKmh,edge,paved,gears,height,profile,base,center,heading,garage,path,pads,sites,spacing,wheelbase,radius,lanes,coastLanes,width,arc,total,fieldStart,fieldSize,signX,columns,beastLanes,beastEdge,beastLimit,rushLanes,rushEdge,rushLimit};
})();
