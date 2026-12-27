// node scripts/verify_petal_road.mjs
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const dir = new URL('../public/games/petal-lane/',import.meta.url);
const gradient=()=>({addColorStop(){}});
const context=vm.createContext({AbortController,document:{createElement:()=>({
  getContext:()=>({fillRect(){},fillText(){},translate(){},scale(){},rotate(){},beginPath(){},moveTo(){},lineTo(){},arc(){},stroke(){},createRadialGradient:gradient,createLinearGradient:gradient}),
})}});
for(const name of ['vendor/three.min','art','drive','roadster','scenic-road','beast-road','traffic','road-camera','road-events','motor','drive-lite']){
  vm.runInContext(readFileSync(new URL(name+'.js',dir),'utf8'),context,{filename:name});
}
const {THREE,ScenicDrive:D,buildScenicRoad,buildRoadster}=vm.runInContext(
  '({THREE,ScenicDrive,buildScenicRoad,buildRoadster})',context);
const go={gas:1,turn:0},stop={gas:0,brake:true,turn:0};
const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera();
const scenery=buildScenicRoad(scene),model=buildRoadster(scene);
go.obstacles=stop.obstacles=scenery.obstacles;
const count=scene.children.length;
function render(c){
  model.update(c);scenery(c,camera);scene.updateMatrixWorld();
  assert.equal(scene.children.length,count);
  scene.traverse(o=>{
    assert(o.matrixWorld.elements.every(Number.isFinite));
    if(o.isInstancedMesh)assert(o.count<=o.instanceMatrix.count);
  });
}
function drive(c,seconds,input=go){
  for(let i=0;i<seconds*120;i++){
    D.step(c,1/120,input);
    assert(Number.isFinite(c.y+c.x+c.d+c.yaw));
    assert(Math.abs(c.speed)<=86);
    assert(c.y>=D.height(c.x,c.d)-1e-5);
  }
}
assert.equal(D.lanes,26);
assert.equal(D.coastLanes,12);
for(const offset of [-D.spacing,0,3*D.spacing]){
  for(const d of [-150,500,925])assert.equal(2*D.edge(offset+d)/D.width,D.coastLanes);
  assert.equal(2*D.edge(offset+72)/D.width,D.lanes);
}
for(const sport of [false,true]){
  const c=D.start();
  for(let j=0;j<180;j++){
    drive(c,1,{...go,sport});
    assert(Math.abs(c.x-D.center(c.d))<6);
    if(j%10===0)render(c);
  }
  assert(c.travel>4000&&!c.jumps&&!c.deck);
}
for(const offset of [-D.spacing,0,2*D.spacing]){
  const car=D.start('garage');car.d+=offset;
  drive(car,14);assert(car.ramp);render(car);
  drive(car,2,stop);
  const y=car.y;drive(car,1,stop);assert.equal(y,car.y);
  drive(car,31);
  assert(car.deck&&!car.ramp&&car.y===18);render(car);
  drive(car,4,stop);
  drive(car,18,{...go,reverse:true});
  assert(car.ramp&&car.y<18);render(car);
  drive(car,62,{...go,reverse:true});
  assert(!car.ramp&&!car.deck&&car.y===0&&car.d<offset+150);
}
const down=D.start('garage');
drive(down,45);drive(down,3,stop);
assert(down.deck);
// Approach the exit facing south instead of backing out.
down.yaw=down.course=Math.PI;
drive(down,48);
assert(!down.ramp&&!down.deck&&down.y===0&&down.d<150);
// The spiral is a sloping road. Keep entry momentum, let the driver
// steer across it, stop at 29 percent, and pull away in either direction.
for(const turn of [-1,1]){
  const c=D.start('garage');
  const throttle={...go,sport:true};
  for(let i=0;i<120*10&&!c.ramp;i++){
    const v=c.speed;
    D.step(c,1/120,throttle);
    assert(Math.abs(v-c.speed)<.2,'instant speed change at the garage entrance');
  }
  assert(c.ramp&&c.speed>11);
  drive(c,4,throttle);
  assert(c.rate>.4&&c.tilt>.04&&c.roll>.02&&c.vy>.6);
  const before=c.ramp.offset;
  drive(c,.52,{...throttle,turn});
  assert((c.ramp.offset-before)*turn>.3&&c.ramp.angle*turn>.08);
  drive(c,2,stop);
  assert.equal(c.speed,0);
  const p=D.path(.29*D.arc);
  Object.assign(c,{x:p.x,y:p.y,d:p.d,yaw:p.a,course:p.a,steer:0});
  Object.assign(c.ramp,{s:.29*D.arc,offset:0,angle:0});
  drive(c,1,stop);assert.equal(c.y,p.y);
  drive(c,1,{...throttle,reverse:turn<0});
  assert((c.y-p.y)*turn>.08&&turn*c.speed>3);
  assert(Math.abs(c.y-D.path(c.ramp.s,c.ramp.offset).y)<1e-7);
  if(turn>0){
    const beforeBoost=c.boost;
    drive(c,.6,{...throttle,boost:true});assert(c.boosting&&c.boost<beforeBoost);
    const cruise=c.speed;
    drive(c,1,{gas:0,turn:0});assert(c.speed>0&&c.speed<cruise);
    for(let j=0;j<45*120&&!c.deck;j++){
      D.step(c,1/120,throttle);
      if(c.ramp)assert(Math.abs(c.ramp.offset)<D.garage.half-1);
    }
    assert(c.deck&&c.y===D.garage.top);
  }
}
const stunt=D.start('stunts');drive(stunt,10);assert(stunt.jumps>0);render(stunt);
for(const turn of [-1,1]){
  const car=D.start('stunts');car.x=-142;car.d=62;
  drive(car,2);drive(car,10,{...go,turn,drift:true});
  assert(car.slide>35&&car.yaw*turn>Math.PI);render(car);
}
console.log('12–26 lanes, assisted bends, stunts, drifts and three garage round trips passed');

// Saving, changing locations and rebuilding the scene must retain both tyres.
const store=new Map();
context.localStorage={getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)};
const trails=vm.runInContext('buildTyreTrails',context);
const testScene=new THREE.Scene(),draw=trails(testScene);
const samples=s=>s.getObjectByName('Rear tyre marks').children
  .reduce((sum,b)=>sum+b.geometry.drawRange.count/12,0);
const drift=D.start('stunts');
drift.drifting=true;
for(let j=0;j<2000;j++){
  const a=j*.05;
  drift.x=-142+14*Math.sin(a);drift.d=82+14*Math.cos(a);drift.yaw=a+Math.PI/2;
  draw(drift,1/30);
}
assert.equal(samples(testScene),1999);
assert(testScene.children.some(s=>s.isSprite&&s.visible));
draw(D.start(),1/30);
assert.equal(samples(testScene),1999);
const reloaded=new THREE.Scene(),restore=trails(reloaded);
assert.equal(samples(reloaded),1999);
const roof=Object.assign(D.start(),{deck:true,drifting:true,x:96,d:220,y:18});
restore(roof,1/30);roof.d++;restore(roof,1/30);
const last=reloaded.getObjectByName('Rear tyre marks').children.at(-1).geometry;
assert(last.attributes.position.getY(last.drawRange.count-1)>17.99);
console.log('Smoke, 1999 paired marks, location changes, reload and rooftop passed');

// Keep acceleration, boost, the dashboard and the audio in the same gear.
const E=vm.runInContext('RoadEvents',context);
const chase=vm.runInContext('roadCamera',context)(camera);
const step=1/120;
const sport={...go,sport:true};
// A short input should change one lane while a held input should turn
// decisively in either direction, even in seventh with boost.
function atSpeed(speed){
  return Object.assign(D.start(),{speed,throttle:1,gear:7});
}
for(const turn of [-1,1]){
  for(const speed of [74,86]){
    const c=atSpeed(speed),steer={...sport,turn,boost:speed>74};
    drive(c,.5,steer);
    assert(c.yaw*turn>.26 && c.yaw*turn<.42);
    assert((c.x-2)*turn>2.8);
    drive(c,.3,{...steer,turn:-turn});
    assert(c.rate*turn<-.57);
  }
  const c=atSpeed(74);
  drive(c,.275,{...sport,turn});drive(c,1,sport);
  assert(Math.abs((c.x-2)*turn-D.width)<.7&&Math.abs(c.yaw)<.02);
  const rates=[.72,1,1.28].map(steering=>{
    const test=atSpeed(74);drive(test,.5,{...sport,steering,turn});
    return test.yaw*turn;
  });
  assert(rates[0]<rates[1]&&rates[1]<rates[2]);
}
// Jump across each road edge at speed, land off the pavement, then traverse
// many field tiles without snapping back onto the highway.
for(const turn of [-1,1]){
  const c=atSpeed(74);
  c.d=746;c.x=D.center(c.d)+turn*(D.edge(c.d)-5);
  c.yaw=c.course=turn*Math.PI/2;c.y=10;c.air=.2;
  drive(c,2,sport);
  assert(!c.air&&!D.paved(c.x,c.d)&&c.jumps===1&&c.lastJump>100);
  drive(c,90,sport);render(c);
  assert(turn*c.x>4000&&c.hits===0&&Number.isFinite(c.y));
}
const jump=D.start('sky');
let sideShot=0;
for(let n=0;n<840;n++){
  D.step(jump,step,sport);
  const a=chase(jump,step,1.78,0,0,0,1,false,false);
  if(jump.air>.55&&jump.air<1.45)sideShot=Math.max(sideShot,Math.abs(a));
  if(n%120===0)render(jump);
}
assert(sideShot>1.35&&jump.jumps===1&&jump.lastJump>55);
assert(!jump.deck&&!jump.air&&jump.d>320&&jump.y===0&&!jump.hits);
assert(Math.abs(chase(jump,step,1.78,0,0,0,1,false,false))<.01);
const hills=D.start('fields');drive(hills,36,sport);
assert(hills.jumps>=5&&hills.d>1400&&!hills.hits);
const flight=D.start('stunts');let left=false,right=false;
for(let n=0;n<1200;n++){
  D.step(flight,step,sport);
  const a=chase(flight,step,1.78,0,0,0,1,false,false);
  if(flight.air>.6&&a>1.25)left=true;
  if(flight.air>.6&&a< -1.25)right=true;
}
assert(left&&right&&flight.d>270&&!flight.hits);
const flying=Object.assign(D.start(),{air:1,y:12,vy:0});
for(const mode of [0,1,2,3,4]){
  assert.equal(chase(flying,.5,1.78,mode,0,0,1,false,true),0);
  assert.equal(chase(flying,.5,1.78,mode,0,0,1,false,false,false),0);
  if(mode>=2)assert.equal(chase(flying,.5,1.78,mode,0,0,1,false,false),0);
}
const cabinScene=new THREE.Scene(),interior=vm.runInContext('buildRoadCockpit',context)(cabinScene);
for(const aspect of [.46,1,1.78,2.26]){
  chase(flying,.1,aspect,4,0,0,1,false,false);
  assert(Math.abs(camera.position.x+.33)<1e-6&&camera.position.y>flying.y+.9);
  interior.update(flying,camera,0xe24168);cabinScene.updateMatrixWorld();
  assert(interior.cabin.position.distanceTo(camera.position)<.0001);
  assert(interior.cabin.children[1].children.some(o=>o.isGroup));
  cabinScene.traverse(o=>assert(o.matrixWorld.elements.every(Number.isFinite)));
}
console.log('High-speed turn, lane change, rooftop launch, alternating jump cameras, cockpit and unlimited terrain passed');
// A collision cancels assistance briefly, then the next bend is still assisted.
const recovering=Object.assign(D.start(),{hit:1,cooldown:.45,speed:25,course:.097,yaw:.097});
drive(recovering,.25,sport);assert(recovering.yaw>.09);
drive(recovering,1.75,sport);assert(Math.abs(recovering.yaw)<.001);
for(const aspect of [.46,1,1.78,2.26]){
  const car=D.start();
  chase(car,step,aspect,0,0,0,1,false,false);camera.updateMatrixWorld();
  const bumper=new THREE.Vector3(.96,.075,2.465).project(camera);
  assert(bumper.y>-.75&&Math.abs(bumper.x)<.7);
  car.yaw=car.course=1.86;
  for(let j=0;j<120;j++)chase(car,step,aspect,3,0,0,1,false,false);
  assert(Math.abs(chase(car,step,aspect,0,0,0,1,false,false)-car.yaw)<.01);
}
const testCar=D.start();
const gears=new Set();
for(let j=0;j<2400;j++){
  D.step(testCar,step,sport);
  gears.add(testCar.gear);
  assert(testCar.rpm>=949&&testCar.rpm<=8501);
  assert(testCar.speed<=74);
  if(j===360)assert(testCar.speed>26&&testCar.speed<32);
}
assert.equal(gears.size,7);
drive(testCar,2,{...sport,boost:true});
assert(testCar.speed>74&&testCar.speed<=86&&testCar.boost<.5);
drive(testCar,2,{...sport,boost:true});
assert(!testCar.boosting&&testCar.lockout);
drive(testCar,7,stop);
assert.equal(testCar.speed,0);
drive(testCar,2,{...go,reverse:true});
assert(testCar.speed<0&&testCar.speed>=-9&&testCar.gear===1);
for(const aspect of [.46,1,1.78,2.26]){
  for(let mode=0;mode<5;mode++){
    for(const back of [true,false]){
      const theta=chase(testCar,step,aspect,mode,0,0,1,back,false);
      camera.updateMatrixWorld();
      assert(Number.isFinite(theta)&&camera.matrixWorld.elements.every(Number.isFinite));
      assert(camera.position.y>testCar.y);
      if((mode!==2&&mode!==4)||back){
        const point=new THREE.Vector3(0,.65,0).project(camera);
        assert(Math.abs(point.x)<1&&Math.abs(point.y)<1);
      }
    }
  }
}
// A held slide should close around the same centre lap after lap. Check
// both steering directions and every preset from a standing start.
for(const turn of [-1,1]){
  const radii=[];
  for(const steering of [.72,1,1.28]){
    const c=D.start('drift'),run=E.start('road');
    const control={...sport,drift:true,turn,steering};
    let centre,angle;
    for(let i=0;i<20*120;i++){
      D.step(c,step,control);E.step(run,c,step);
      const bearing=chase(c,step,.46,0,0,0,1,false,false);
      if(i<4*120)continue;
      const r=c.speed/c.rate;
      const x=c.x+Math.cos(c.course)*r,d=c.d-Math.sin(c.course)*r;
      centre??={x,d};angle??=bearing;
      assert(Math.hypot(x-centre.x,d-centre.d)<.15);
      assert(c.drifting&&!c.air&&!c.hits&&turn*c.slip>.5);
      assert(D.frontAngle(c)*turn<0&&Math.abs(bearing-angle)<.01);
    }
    assert(run.donuts>=3&&run.combo>=500*run.donuts);
    radii.push(Math.abs(c.speed/c.rate));
  }
  assert(radii[0]>radii[1]&&radii[1]>radii[2]&&Math.abs(radii[1]-6.4)<.1);
}
// Link opposite arcs, then release to regain grip and bank the combo.
const linked=E.start('road'),eight=D.start('drift');
function slideFor(seconds,control){
  for(let i=0;i<seconds*120;i++){
    D.step(eight,step,control);E.step(linked,eight,step);
  }
}
slideFor(4,{...sport,drift:true,turn:-1});
const firstCombo=linked.combo;
assert(linked.donuts===1&&eight.rate<0);
slideFor(4,{...sport,drift:true,turn:1});
assert(linked.donuts===2&&eight.rate>0&&linked.combo>firstCombo&&linked.points===0);
slideFor(1.6,sport);
assert(!eight.drifting&&!eight.hand&&Math.abs(eight.slip)<.01&&eight.speed>18);
assert(linked.points>firstCombo&&!linked.combo&&!linked.arc);
for(const control of [stop,{...go,reverse:true,turn:1,drift:true},{...go,drift:true}]){
  const c=D.start('drift');
  drive(c,2,control);
  assert(!c.hand&&!c.drifting&&!c.slide);
}
console.log('Closed circles, countersteering, steady camera, linked turns and release passed');

const driftRun=E.start('drift'),dcar=D.start('drift');
for(let j=0;j<46*120;j++){
  const hand=j>=180;
  D.step(dcar,step,{...sport,turn:hand?1:0,drift:hand});
  E.step(driftRun,dcar,step);
}
assert(driftRun.result>500&&driftRun.points===driftRun.result);
assert(E.record('drift',500,300)&&!E.record('drift',200,300));
assert(E.record('sprint',12,13)&&!E.record('sprint',14,13));

// The expressway uses the same speed for travel, gauges and the 0–2,000
// split. It stays open at the cap, including with nitro held down.
assert.equal(D.beastLanes,32);
assert.equal(D.beastLimit*3.6,2000);
assert.equal(D.beastEdge*2,D.width*D.beastLanes);
const splits=[];
for(const boost of [false,true]){
  const c=D.start(E.events.beast.site),run=E.start('beast');
  const input={...go,boost},ratios=new Set();
  assert(c.beast);
  E.step(run,c,5);assert.equal(run.time,0);
  for(let i=0;i<120*25;i++){
    const before=c.speed;
    D.step(c,step,input);E.step(run,c,step);
    assert(c.speed>=before&&c.speed<=D.beastLimit);
    assert(c.rpm>=949&&c.rpm<=8501&&c.y===0&&!c.hits&&!c.ramp&&!c.jumps);
    ratios.add(c.gear);
  }
  assert(ratios.size===9&&c.speed===D.beastLimit);
  assert(run.maxAt>15&&run.maxAt<=21&&run.result===null);
  splits.push(run.maxAt);
  const startD=c.d;
  for(let i=0;i<120*60;i++){
    D.step(c,step,input);E.step(run,c,step);
    if(i%600===0)render(c);
  }
  assert(Math.abs(c.d-startD-2000000/60)<.001);
  assert(c.d===c.travel&&c.x===D.width/2&&!c.hits&&!c.deck);
  assert.equal(run.maxAt,splits.at(-1));assert.equal(run.result,null);
  for(const turn of [-1,1]){
    const lane={...c};
    for(let j=0;j<12;j++)D.step(lane,step,{...input,turn});
    for(let j=0;j<120;j++)D.step(lane,step,input);
    assert(Math.abs(lane.x-c.x-D.width*turn)<.02);
    for(let j=0;j<600;j++)D.step(lane,step,{...input,turn});
    assert(Math.abs(lane.x*turn-D.beastEdge+D.width/2)<.02);
    assert.equal(lane.speed,D.beastLimit);
    for(let j=0;j<150;j++)D.step(lane,step,{...input,turn:-turn,drift:true});
    assert(lane.drifting&&lane.x*turn<D.beastEdge-18);
  }
  for(const aspect of [.46,2.26])for(const mode of [0,1,2,3,4]){
    const angle=chase(c,1/30,aspect,mode,0,0,1,false,false);
    assert(Number.isFinite(angle+camera.fov));
    assert(camera.position.y>0&&camera.fov<100);
    render(c);
  }
  for(let j=0;j<840;j++)D.step(c,step,stop);
  assert.equal(c.speed,0);
  drive(c,2,{...go,reverse:true});assert(c.speed<0&&c.speed>=-9);
}
assert(splits[1]<splits[0]);
// At maximum speed a flick keeps momentum, held lock produces a genuine
// closed path and release regains the straight. Include both shoulders.
for(const side of [-1,1])for(const steering of [.72,1,1.28]){
  const c=Object.assign(D.start('beast'),{speed:D.beastLimit,x:side*62});
  const event=E.start('beast');
  const controls={...go,boost:true,drift:true,turn:side,steering};
  for(let i=0;i<120*13;i++){
    D.step(c,step,controls);E.step(event,c,step);
    assert(Math.abs(c.x)<=D.beastEdge-2&&Number.isFinite(c.d+c.yaw));
    if(i===59)assert(c.drifting&&side*c.slip>.55&&D.speedKmh(c)===2000&&!c.boosting);
    if(i%4===0){
      chase(c,step*4,.46,0,0,0,1,false,false);camera.updateMatrixWorld();
      for(const x of [-1,1])for(const z of [-2.35,2.35]){
        const corner=new THREE.Vector3(x,.1,z).applyAxisAngle(new THREE.Vector3(0,1,0),-c.yaw).project(camera);
        assert(Math.abs(corner.x)<1&&Math.abs(corner.y)<1,'car cropped in portrait drift');
      }
    }
  }
  assert(c.circling&&event.donuts>=1&&c.drifting&&c.speed<16);
  for(let j=0;j<120*2;j++)D.step(c,step,{...controls,turn:-side});
  assert(c.rate*side<0&&c.slip*side<0);
  for(let j=0;j<120*3;j++)D.step(c,step,go);
  assert(!c.circling&&!c.drifting&&Math.abs(c.yaw)<.01&&c.speed>30);
}
console.log('Spiral steering, hill starts, boost, sustained Beast drifts, circles and exits passed');
const expressway=scene.getObjectByName('Beast expressway');
const poolSize=expressway.children.length;
for(const d of [-300,-.01,0,249.99,250,2000000,2000249.99]){
  render(Object.assign(D.start('beast'),{d}));
  assert(expressway.parent.visible&&expressway.children.length===poolSize);
  assert(expressway.children.every(mesh=>Math.abs(mesh.position.z)<1100));
}
render(D.start('drift'));assert(!expressway.parent.visible);
console.log('Beast Mode reached and held 2,000 km/h. Normal and boosted times',splits.map(t=>t.toFixed(2)));

// Short taps must select one lane on either highway at every steering rate.
for(const site of ['rush','beast']){
  for(const steering of [.72,1,1.28])for(const turn of [-1,1]){
    const c=Object.assign(D.start(site),{speed:site==='rush'?80:D.beastLimit});
    const x=c.x;
    for(let n=0;n<132;n++)D.step(c,step,{...go,steering,turn:n<6?turn:0});
    assert(Math.abs(c.x-x-D.width*turn)<.03);
  }
  const inside=Object.assign(D.start(site),{d:site==='rush'?850:1100});
  assert.equal(scenery(inside,camera),1);
  assert.equal(scenery(D.start(site),camera),0);
}

const markers=vm.runInContext('roadMarkers',context)(scene);
const challenge=E.start('rush'),runner=D.start('rush');
assert.equal(challenge.traffic.cars.length,64);
E.step(challenge,runner,5);assert.equal(challenge.time,0);
let warned=false,slipstream=false;
for(let n=0;n<61*120&&challenge.result===null;n++){
  const tap=n%180<12?(Math.floor(n/180)%2?1:-1):0;
  D.step(runner,step,{...go,turn:tap,boost:n>3000});
  E.step(challenge,runner,step);
  warned||=challenge.traffic.warning;slipstream||=challenge.traffic.draft;
  assert(Math.abs(runner.x)<=D.rushEdge-2&&runner.speed<=D.rushLimit);
  if(n%120===0){
    markers(challenge,runner,camera);
    const vehicles=scene.getObjectByName('Rush traffic');
    assert(vehicles.visible&&vehicles.children.length===12);
    for(const mesh of vehicles.children)assert(mesh.count<=mesh.instanceMatrix.count);
  }
}
assert(warned&&slipstream&&runner.hits>0);
assert(challenge.result>0&&challenge.traffic.passes>0&&challenge.time===60);
assert(E.record('rush',500,400)&&!E.record('rush',400,500));
markers(E.start('beast'),D.start('beast'),camera);
assert(!scene.getObjectByName('Rush traffic').visible);
// Isolate a single car. Count a clean near miss just once and reset the
// multiplier on impact without losing points earned before the collision.
const passes=E.start('rush'),player=Object.assign(D.start('rush'),{speed:70,travel:1,boost:0});
const lane=passes.traffic.lanes[4],other=lane.cars[4];
passes.traffic.lanes=[lane];lane.cars=[other];
player.x=lane.x+2.7;player.d=6;other.d=0;
E.step(passes,player,step);
assert.equal(passes.traffic.tight,1);
assert(passes.points===200&&player.boost>0);
passes.previousD=0;E.step(passes,player,step);assert.equal(passes.points,200);
player.x=lane.x;other.d=20;player.d=16;E.step(passes,player,step);
assert(player.hits===1&&!passes.chain&&passes.points===200&&player.speed<lane.speed);
console.log('Traffic Rush, precision taps, tunnels, radar warnings, passes, impacts and retry state passed');

// Press/release pairs can occur within one animation frame on touch devices.
for(const site of ['rush','beast'])for(const side of [-1,1]){
  const c=D.start(site);
  for(let i=0;i<300;i++)D.step(c,step,{...go,turn:i<5?side:0,taps:i===0?2*side:0});
  assert(Math.abs(c.x-2-2*D.width*side)<.03,'lost taps while launching');
  const parked=D.start(site);
  D.step(parked,step,{turn:side,gas:0,taps:side});
  assert.equal(parked.tapLane,null);
}
for(const site of ['rush','beast'])for(const side of [-1,1])for(const delay of [0,8,19]){
  const c=Object.assign(D.start(site),{speed:site==='rush'?80:D.beastLimit});
  for(let n=0;n<170;n++){
    const taps=side*(Number(n===0)+Number(n===delay));
    D.step(c,step,{...go,turn:Math.sign(taps),taps});
  }
  assert(Math.abs(c.x-2-2*D.width*side)<.03,'missed a rapid lane change');
}
for(const open of [-1,0,1]){
  const r=E.start('rush'),c=Object.assign(D.start('rush'),{travel:1,speed:85});
  for(const [i,lane] of r.traffic.lanes.entries()){
    lane.cars=[lane.cars[4]];
    lane.cars[0].d=i===4?49:i===4+open?132:19;
  }
  E.step(r,c,step);
  assert(r.traffic.warning);
  assert.equal(r.traffic.gapX,open?c.x+D.width*open:null);
}
{
  const r=E.start('rush'),c=Object.assign(D.start('rush'),{travel:6,d:6,speed:73});
  for(const i of [3,5])r.traffic.lanes[i].cars[4].d=0;
  E.step(r,c,step);
  assert.equal(r.message,'double');assert.equal(r.traffic.doubles,1);assert.equal(r.points,900);
}
// Steer through an entire repeating course even on the slowest steering
// setting. Cancelled or missed gates must not award points twice.
for(const steering of [.72,1,1.28]){
  const c=D.start('beast'),r=E.start('gates');
  for(let i=0;i<8500&&r.index<26;i++){
    const dx=r.next.x-c.x;
    D.step(c,step,{...go,steering,turn:Math.abs(dx)>1.65?Math.sign(dx):0});
    E.step(r,c,step);
    if(i%60===0)markers(r,c,camera);
  }
  assert.equal(D.speedKmh(c),2000);assert.equal(r.cleared,26);assert.equal(r.lives,3);
  assert(r.points>10000&&r.result===null&&r.multiplier===5);
}
{
  const r=E.start('gates'),c=D.start('beast');
  for(let i=0;i<2000&&r.result===null;i++){
    D.step(c,step,{...go,turn:1});E.step(r,c,step);
  }
  assert.equal(r.lives,0);assert.equal(r.result,0);assert.equal(E.target(r),null);
  assert.equal(E.start('gates').lives,3);
}
{
  const r=E.start('beast'),c=D.start('beast');
  for(let i=0;i<2700;i++){D.step(c,step,go);E.step(r,c,step);}
  assert.equal(r.splits.length,4);assert.equal(r.splits[3],r.maxAt);
  assert(r.splits.every((t,i)=>!i||t>r.splits[i-1]));
}
// Exercise the no-WebGL path without requiring a browser or native canvas.
{
  let drawn=0;
  const check=(...args)=>{
    for(const a of args)if(typeof a==='number')assert(Number.isFinite(a));
    drawn++;
  };
  const canvas={width:390,height:812,getContext:kind=>{
    assert.equal(kind,'2d');
    return new Proxy({createRadialGradient:gradient,createLinearGradient:gradient},{get:(o,k)=>o[k]??check});
  }};
  const lite=context.liteRoadRenderer(canvas);
  lite.loadValley();
  for(const id of Object.keys(E.events)){
    const r=E.start(id),c=D.start(E.events[id].site);
    for(const mode of [0,1,2,3,4]){
      const start=drawn;
      chase(c,.02,390/812,mode,0,0,1,0,false);
      lite.draw(c,camera,r,0xff6409,mode,990);
      assert(drawn>start+10);
    }
  }
}
console.log('Rapid taps, traffic guidance, double passes, Gate Run, speed splits and Canvas cameras passed');

for(const id of ['speed','jump','sprint','parking']){
  const run=E.start(id),c=D.start(E.events[id].site);
  E.step(run,c,1);
  assert.equal(run.time,0);
  const prevCount=scene.children.length;
  for(let j=0;j<120*65&&run.result===null;j++){
    const brake=id==='parking'&&c.deck&&c.d+c.speed*c.speed/32>238;
    D.step(c,step,brake?stop:sport);
    E.step(run,c,step);
    if(j%10===0)markers(run,c);
  }
  assert(run.result>0,id+' did not finish');
  if(id==='sprint')assert(run.penalty>0&&run.index===E.gates.length);
  if(id==='parking')assert(c.deck&&Math.abs(c.speed)<.4);
  assert.equal(scene.children.length,prevCount);
  console.log(id,E.format(id,run.result));
}
const interrupted=E.start('drift'),c=D.start('drift');
Object.assign(c,{speed:12,drifting:true,slip:.6,travel:4});
E.step(interrupted,c,.1);
assert(interrupted.combo>0);
c.course+=.1;E.step(interrupted,c,.1);
assert(interrupted.arc>0);
c.hits++;
E.step(interrupted,c,.1);
assert(!interrupted.combo&&!interrupted.points&&!interrupted.arc&&interrupted.lastCourse===null);
console.log('Gearbox, nitro, five cameras, reverse, event scoring and collision reset passed');
