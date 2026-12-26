// node scripts/verify_petal_road.mjs
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const dir = new URL('../public/games/petal-lane/',import.meta.url);
const gradient=()=>({addColorStop(){}});
const context=vm.createContext({AbortController,document:{createElement:()=>({
  getContext:()=>({fillRect(){},fillText(){},createRadialGradient:gradient,createLinearGradient:gradient}),
})}});
for(const name of ['vendor/three.min','art','drive','roadster','scenic-road']){
  vm.runInContext(readFileSync(new URL(name+'.js',dir),'utf8'),context,{filename:name});
}
const {THREE,ScenicDrive:D,buildScenicRoad,buildRoadster}=vm.runInContext(
  '({THREE,ScenicDrive,buildScenicRoad,buildRoadster})',context);
const car=D.start();
assert.equal(D.lanes,5);
assert.equal(car.x,D.center(0));
const go={gas:1,turn:0};
let peak=0;
for(let i=0;i<108000;i++){
  D.step(car,1/120,go);
  peak=Math.max(peak,car.speed);
  assert(Math.abs(car.x-D.center(car.d))<D.laneWidth/2);
}
assert(peak===42&&car.travel>35000);
const distance=car.travel;
for(let i=0;i<600;i++)D.step(car,1/120,{...go,brake:true});
assert.equal(car.speed,0);
const stop=car.d;
for(let i=0;i<600;i++)D.step(car,1/120,{...go,reverse:true});
assert(car.d<stop&&car.speed>=-7&&car.speed<0);
const start=D.start();
for(let i=0;i<120;i++)D.step(start,1/120,{...go,reverse:true});
assert.equal(start.x,D.start().x);
for(const turn of [-1,1]){
  const test=D.start();
  let grass=false,outer=false;
  for(let j=0;j<3600;j++){
    D.step(test,1/120,{...go,turn});
    const lateral=turn*(test.x-D.center(test.d));
    if(Math.abs(lateral-2*D.laneWidth)<.1 && !test.off)outer=true;
    grass ||= test.off;
    assert(Math.abs(test.x-D.center(test.d))<=D.limit+.001);
  }
  assert(outer && grass);
}
const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera();
const stream=buildScenicRoad(scene),model=buildRoadster(scene);
const fixed=scene.children.length;
for(const d of [0,48,576,1152,1728,1000000,1e8,48,0]){
  car.d=d;car.x=D.center(d);car.yaw=D.heading(d);
  model.update(car);stream(car,camera,d===48);
  assert.equal(scene.children.length,fixed);
  scene.updateMatrixWorld();
  scene.traverse(o=>{
    assert(o.matrixWorld.elements.every(Number.isFinite));
    if(o.isInstancedMesh)assert(o.count<=o.instanceMatrix.count);
    if(o.isMesh)assert(o.geometry.attributes.position.array.every(Number.isFinite));
  });
}
console.log('Open Road tests passed',Math.round(distance),'m',peak*3.6,'km/h');
