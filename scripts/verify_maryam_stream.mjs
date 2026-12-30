import assert from 'node:assert/strict';
import {roomStream} from '../public/games/petal-lane/house/room-stream.mjs';
import {elevator,near} from '../public/games/petal-lane/house/journey.mjs';
const floors=Array.from({length:5},()=>({visible:true})),rooms=floors.map(parent=>({parent}));
const stream=roomStream(rooms);
const counts=[0,0,0,0,0];
for(const [i,parent] of rooms.entries())for(let j=0;j<60;j++)stream.stage({parent},()=>counts[i]++);
let shell=0;stream.stage(floors[0],()=>shell++);
assert.equal(shell,1);assert.equal(stream.built,0);
for(let z=38;z>22.42;z-=.209){
  stream.update({x:0,y:-.96,z,floor:0},floors,0);
  assert(rooms[3].visible&&rooms[4].visible);
  if(z<26.7)assert(stream.ready(0)&&stream.ready(1));
}
assert.deepEqual(counts,[0,60,60,60,60]);
const sprint=roomStream(rooms);
for(const i of [1,2])for(let j=0;j<330;j++)sprint.stage(rooms[i],()=>{});
for(let z=32.2;z>26.4;z-=.31)sprint.update({x:0,y:-.96,z,floor:0},floors,0);
assert(sprint.ready(0)&&sprint.ready(1),'Both floors must be ready before the door animation');
for(const x of [-21,0,21])for(const z of [-19,17,28]){
  stream.update({x,y:0,z,floor:0},floors,1);assert(rooms.slice(1).every(g=>g.visible));
}
assert.equal(stream.built,300);assert(counts.every(n=>n===60));
const p={floor:0,y:0,x:15.2,z:-5.45},queue=[];
assert.equal(near(p),'lift');
const lift=elevator(p,{gates:[],cab:{position:{y:0}},stream:{preload:f=>queue.push(f)}});
assert(!lift.go(0));assert(lift.go(-1));assert(!lift.go(2));assert.deepEqual(queue,[-1]);
assert.equal(p.y,0);
console.log('Shell ready immediately, budgeted interior batches, adjacent floors, open doors, window exemption, lift prefetch and no duplicate uploads passed.');
