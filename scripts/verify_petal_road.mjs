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
function run(c,frames,options){
  for(let i=0;i<frames;i++){
    D.step(c,1/120,{gas:1,turn:0,...options});
    assert(c.y>=D.height(c.x,c.d)-1e-6);
    assert(Math.abs(c.speed)<=42);
    assert(Number.isFinite(c.yaw+c.x+c.d+c.y));
  }
}
const car=D.start();
run(car,4800);
assert(car.jumps===0 && car.y===0 && car.speed<=26);
Object.assign(car,D.start(),{x:36});
run(car,1200);
assert(car.jumps===1 && car.lastJump>20 && !car.air);
const easy=D.start();
run(easy,1200,{turn:1});
assert(Math.abs(easy.rate)<=.481);
const sport=D.start();
run(sport,3000,{sport:true});
assert(sport.speed>35);
const reverse=D.start();
run(reverse,480,{reverse:true});
assert(reverse.d<-15 && reverse.speed>=-7);
run(reverse,180,{reverse:true,brake:true});
assert(reverse.speed===0);
const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera();
const stream=buildScenicRoad(scene),model=buildRoadster(scene);
const fixed=scene.children.length;
function render(c){
  model.update(c);stream(c,camera);scene.updateMatrixWorld();
  assert.equal(scene.children.length,fixed);
  scene.traverse(o=>{
    assert(o.matrixWorld.elements.every(Number.isFinite));
    if(o.isInstancedMesh)assert(o.count<=o.instanceMatrix.count);
  });
}
// Surface height and UVs must stay continuous as the world scrolls.
for(const [x,d] of [[0,0],[91,158],[-92,-100]]){
  render({...D.start(),x,d});
  const tiles=scene.children.filter(o=>o.isMesh&&o.geometry.parameters?.width===D.spacing);
  assert.equal(tiles.length,49);
  for(const tile of tiles){
    const {position:p,uv}=tile.geometry.attributes;
    for(let i=0;i<p.count;i+=11){
      const u=p.getX(i),v=-p.getZ(i);
      assert(Math.abs(uv.getX(i)-(.5+u/D.spacing))<1e-5);
      assert(Math.abs(uv.getY(i)-(.5+v/D.spacing))<1e-5);
      assert(Math.abs(p.getY(i)-D.height(x+tile.position.x+u,d-tile.position.z+v))<1e-4);
    }
  }
}
for(const turn of [-1,1]){
  const test=D.start();
  run(test,240);
  for(let i=0;i<420;i++){
    run(test,4,{turn,drift:true});
    render(test);
  }
  assert(test.slide>40 && turn*test.yaw>2*Math.PI);
  run(test,120,{turn:0,drift:false});
  assert(!test.drifting && test.lastSlide>40);
  console.log('Drift',turn,test.lastSlide.toFixed(1),'m');
}
for(const yaw of [0,Math.PI/2,Math.PI,-Math.PI/2]){
  const test=D.start();
  test.yaw=test.course=yaw;
  run(test,3600);
  assert(Math.hypot(test.x,test.d)>600);
  render(test);
}
for(const x of [-1e6,-500,0,500,1e6]){
  car.x=x;car.d=x;render(car);
}
console.log('Free driving, reverse, drifting and jumps passed');
