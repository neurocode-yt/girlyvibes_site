// node scripts/verify_petal_road.mjs
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const dir = new URL('../public/games/petal-lane/',import.meta.url);
const gradient=()=>({addColorStop(){}});
const context=vm.createContext({AbortController,document:{createElement:()=>({
  getContext:()=>({fillRect(){},fillText(){},translate(){},scale(){},rotate(){},beginPath(){},moveTo(){},lineTo(){},arc(){},stroke(){},createRadialGradient:gradient,createLinearGradient:gradient}),
})}});
for(const name of ['vendor/three.min','art','drive','roadster','scenic-road']){
  vm.runInContext(readFileSync(new URL(name+'.js',dir),'utf8'),context,{filename:name});
}
const {THREE,ScenicDrive:D,buildScenicRoad,buildRoadster}=vm.runInContext(
  '({THREE,ScenicDrive,buildScenicRoad,buildRoadster})',context);
const go={gas:1,turn:0},stop={gas:0,brake:true,turn:0};
const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera();
const scenery=buildScenicRoad(scene),model=buildRoadster(scene);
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
    assert(Math.abs(c.speed)<=42);
    assert(c.y>=D.height(c.x,c.d)-1e-5);
  }
}
assert.equal(D.lanes,20);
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
const stunt=D.start('stunts');drive(stunt,10);assert(stunt.jumps>0);render(stunt);
for(const turn of [-1,1]){
  const car=D.start('stunts');car.x=-142;car.d=62;
  drive(car,2);drive(car,10,{...go,turn,drift:true});
  assert(car.slide>35&&car.yaw*turn>Math.PI);render(car);
}
console.log('20 lanes, assisted bends, stunts, drifts and three garage round trips passed');
