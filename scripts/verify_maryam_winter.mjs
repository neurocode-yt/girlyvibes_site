import assert from 'node:assert/strict';
import {winterSave,tend} from '../public/games/petal-lane/house/winter-plan.mjs';
import {makePlan,createWalker,lift,rise,ground} from '../public/games/petal-lane/house/layout.mjs';
import {near,key,memories} from '../public/games/petal-lane/house/journey.mjs';
import {directions} from '../public/games/petal-lane/house/directions.mjs';

for(const seed of [0,1,2])for(const source of ['fill','gutter']){
  const s=winterSave();
  assert(!tend(s,'fill'));assert(!tend(s,'plant',12));assert(!tend(s,'sun'));
  assert(tend(s,'plant',seed));assert(!tend(s,'pour'));assert(tend(s,'unhook'));
  assert(tend(s,source));assert.equal(s.can,'full');assert(tend(s,'pour'));assert(!tend(s,'plant',0));
  assert(!tend(s,'sun'));assert(tend(s,'vent'));assert(tend(s,'sun'));assert(!tend(s,'sun'));
  assert.equal(s.cutting,seed);assert(tend(s,'turn'));assert.deepEqual(winterSave(s),s);
  assert(tend(s,'restart'));assert.equal(s.cutting,seed);assert.equal(s.can,'hook');
  assert.deepEqual(winterSave(s),s);
}
assert.deepEqual(winterSave({can:9,wet:true,seed:'1',sun:true,turn:-1,cutting:-1}),winterSave());
const store={getItem:k=>k===key?store.text:null,setItem:(k,v)=>{assert.equal(k,key);store.text=v}};
const b=memories(store);
Object.assign(b.data.winter,{vent:true,seed:1,wet:true,sun:true,cutting:1,turn:2});
b.reset('suite');assert(b.data.winter.sun);b.reset('winter');assert(!b.data.winter.sun);
assert(b.choose('moon'));assert.equal(b.data.winter.cutting,null);assert(b.save());
const next=memories(store);assert(next.choose('rose'));assert.equal(next.data.winter.turn,2);
assert.equal(next.data.winter.cutting,1);next.clear();assert.equal(next.data.winter.cutting,null);

const plan=makePlan(),{body:p,travel,boom}=createWalker(plan),aim=directions(plan);
const start=(x,z,f=0)=>Object.assign(p,{x,z,floor:f,y:f?rise*f:ground(x,z),flight:null});
function go(x,z){
  const count=Math.ceil(Math.hypot(x-p.x,z-p.z)/.04);
  for(let n=count;n>0;n--)travel((x-p.x)/n,(z-p.z)/n);
  assert(Math.hypot(p.x-x,p.z-z)<.01,'Blocked '+[p.x,p.z,x,z]);
}
function follow(id,until=id){
  for(let n=0;n<2400;n++){
    if(near(p)===until)return;
    const [x,z]=aim(p,id),len=Math.hypot(x-p.x,z-p.z);
    assert(len>.001);travel(.05*(x-p.x)/len,.05*(z-p.z)/len);
  }
  assert.fail('Guide stuck toward '+id+' at '+[p.x,p.z]);
}
start(0,11.64);follow('winter');follow('sill','lift');
start(lift.x,lift.stop,2);follow('sill');follow('winter','lift');
start(0,29.55);go(15.7,29.55);go(15.7,27.6);assert.equal(near(p),'winter');
go(15.7,35.7);go(15.7,29.55);go(0,29.55);
for(const [x,z,dx,dz] of [[15.7,27.6,0,-1],[12.2,28.1,-1,0],[18,29.7,1,0],[16.5,22.13,0,1],[13,34.86,0,-1]]){
  start(x,z);
  for(let i=0;i<90;i++)travel(dx*.045,dz*.045);
  assert(Math.hypot(x-p.x,z-p.z)<2.2,'Unblocked '+[x,z,p.x,p.z]);
  assert(boom(p,dx*4,0,dz*4)<.15);
}
console.log('Winter Garden walls, bench, both arches, lift routes, three flowers, two water sources, reset and guests passed.');
