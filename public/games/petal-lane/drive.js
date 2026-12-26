// Metres and seconds. The road uses a longitudinal coordinate so only
// short local offsets ever reach the GPU, even after hours of travel.
const ScenicDrive = (() => {
  const {clamp,damp} = THREE.MathUtils;
  const length = 48, wheelbase = 2.62, radius = .357;
  const lanes=5, laneWidth=4, edgeLine=lanes*laneWidth/2;
  const asphalt=edgeLine+.4, limit=asphalt+1.32;
  const center = d => 27*Math.sin(d/135)+13*Math.sin(d/82)+46*Math.sin(d/360);
  const level = d => 4.6*Math.sin(d/96)+1.7*Math.sin(d/51)+10*Math.sin(d/311);
  const heading = d => Math.atan((center(d+1)-center(d-1))/2);
  const slope = d => (level(d+1)-level(d-1))*.5*Math.cos(heading(d));
  function start() {
    return { d:0, x:center(0), yaw:heading(0), speed:0, wheel:0,
      steer:0, roll:0, pitch:0, travel:0, off:false, braking:false };
  }
  function step(car, dt, input) {
    const offset=car.x-center(car.d), v=car.speed;
    const grass=Math.abs(offset)>asphalt;
    // A progressive throttle, rolling resistance, drag and gravity.
    const direction=input.reverse?-1:1;
    const brake=(input.reverse&&car.d<=0)||input.brake || v*direction<-.15;
    const drive=brake?0:direction*input.gas*(input.reverse?3.3:6.2)/(1+.011*Math.abs(v));
    const resistance=.31+.00218*v*v+(grass?2.85+.013*v*v:0)+(brake?9.6:0);
    const free=v+(drive-(Math.abs(v)>.25||drive?9.81*slope(car.d):0))*dt;
    car.speed=direction*clamp(direction*free-resistance*dt,0,input.reverse?7:42);
    car.braking=!!brake;
    car.off=grass;
    const speed=Math.abs(car.speed), sign=car.speed<0?-1:1;
    const roadYaw=heading(car.d);
    const curve=(heading(car.d+4)-heading(car.d-4))*Math.cos(roadYaw)/8;
    // Assisted steering follows the bends with hands off. Player input
    // changes lanes, with less steering lock and finite grip at speed.
    const aim=clamp(input.turn,-1,1)*Math.min(.38,7/(speed+2));
    const edge=clamp((Math.abs(offset)-(edgeLine-.9))*.16,0,.6)*Math.sign(offset);
    const wanted=roadYaw+sign*(aim-edge);
    const lock=clamp(.57/(1+.006*speed*speed),.054,.57);
    const target=Math.atan(wheelbase*(curve+sign*(wanted-car.yaw)*3.35/Math.max(4,speed)));
    car.steer=damp(car.steer,clamp(target,-lock,lock),10,dt);
    const grip=grass?5.4:10.3;
    const yawRate=clamp(car.speed*Math.tan(car.steer)/wheelbase,-grip/Math.max(1,speed),grip/Math.max(1,speed));
    const mid=car.yaw+yawRate*dt*.5;
    car.yaw+=yawRate*dt;
    const dz=Math.max(-car.d,Math.cos(mid)*car.speed*dt);
    car.d+=dz;
    car.x+=Math.sin(mid)*car.speed*dt;
    const side=car.x-center(car.d);
    if(Math.abs(side)>limit){
      car.x=center(car.d)+Math.sign(side)*limit;
      car.yaw=heading(car.d)-sign*Math.sign(side)*.045;
      car.speed*=.82;
      car.steer=0;
    }
    if(car.d===0&&car.speed<0)car.speed=0;
    car.roll=damp(car.roll,clamp(car.speed*yawRate*.009,-.095,.095),6,dt);
    car.pitch=damp(car.pitch,clamp((car.speed-v)/Math.max(.001,dt)*.005,-.055,.035),7,dt);
    car.wheel=(car.wheel-car.speed*dt/radius)%(Math.PI*2);
    car.travel+=Math.abs(car.speed)*dt;
  }
  return {start,step,center,level,slope,heading,length,wheelbase,radius,lanes,laneWidth,edgeLine,asphalt,limit};
})();
