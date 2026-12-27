import assert from 'node:assert/strict';
// Load both ends of the UI as well as the physical movement model.
import '../public/games/petal-lane/house/library-panel.mjs';
import '../public/games/petal-lane/house/archive-panel.mjs';
import '../public/games/petal-lane/house/passage-panel.mjs';
import {createWalker,makePlan,rise} from '../public/games/petal-lane/house/layout.mjs';
import {near,memories,key} from '../public/games/petal-lane/house/journey.mjs';
import {directions} from '../public/games/petal-lane/house/directions.mjs';
import {companion} from '../public/games/petal-lane/house/kitten.mjs';
import {restorePassage,playPart,advancePart,passageView,secretFlight,stairX as x} from '../public/games/petal-lane/house/secret-plan.mjs';
const plan=makePlan(true),{body:p,travel,boom}=createWalker(plan),guide=directions(plan);
const place=(x,z,f)=>Object.assign(p,{x,z,y:f*rise,floor:f,flight:null});
let pet,cat;
function walk(x,z,check=true){
  const dx=x-p.x,dz=z-p.z,n=Math.ceil(Math.hypot(dx,dz)/.032);
  for(let i=0;i<n;i++){
    const last=p.y;
    travel(dx/n,dz/n);
    assert(Math.abs(p.y-last)<.042,'No unguarded level changes');
    if(pet)cat=pet.tick(.011,false).at;
  }
  if(check)assert(Math.hypot(p.x-x,p.z-z)<.038,'Blocked at '+[p.x,p.z]+' toward '+[x,z]);
}
const active=restorePassage({turns:3,open:true}),fresh=restorePassage();
const step=(s,dt=.05,reduced=false)=>plan.passage.update(s,p,cat,dt,reduced);
for(const [f,z,dir,id] of [[-1,3.55,-1,'vaultShelf'],[0,-12.4,1,'storyShelf']]){
  place(x,z,f);assert.equal(near(p),id);
  assert(boom(p,0,0,dir*3)<.5);
  walk(x,z+dir*5,false);assert(!p.flight);assert(Math.abs(p.z-z)<1.3);
  step(active,.59);assert(!plan.passage.passable);walk(x,z+dir*5,false);assert(!p.flight);
  step(fresh,1);assert(!plan.passage.passable);
}
place(0,-4.28,1);assert.notEqual(near(p),'musicBox');
place(0,-9.44,1);assert.equal(near(p),'musicBox');walk(0,-6,false);assert(p.z< -8.2);
place(x,3.53,-1);step(active,1);assert(plan.passage.passable);
pet=companion(p,true);
for(const t of [.11,.48,.916]){
  walk(x,-9*t);assert.equal(p.flight,secretFlight);assert(Math.abs(p.y+(1-t)*rise)<.01);
  walk(x,3.53);assert.equal(p.floor,-1);
}
walk(x,-4.5);walk(x+3,-4.5,false);assert(p.x-x<.89);walk(x,-4.5);
step(fresh,1,true);assert(plan.passage.passable,'Do not shut a guest in the passage');
walk(x,-12.48);assert.equal(p.floor,0);assert.equal(cat.y,0);
assert.equal(near(p),'storyShelf');step(fresh,1,true);assert(plan.passage.passable,'Wait for the kitten');
walk(-12,-12.48);step(fresh,1,true);assert(!plan.passage.passable);
for(const f of [-1,0]){
  place(-12,-7,f);walk(x,-7,false);assert(p.x>x+1.766);assert(!p.flight);
  place(-17.89,-4.5,f);walk(x,-4.5,false);assert(p.x<x-1.766);assert(!p.flight);
}
place(x,-12.39,0);step(active,0,true);assert(plan.passage.passable);
walk(x,3.48);assert.equal(p.floor,-1);assert.equal(cat.y,-rise);
function follow(id){
  for(let i=0;i<2500&&near(p)!==id;i++){
    const [a,b]=guide(p,id),l=Math.hypot(a-p.x,b-p.z);
    assert(l>.001,'Direction stalled for '+id+' at '+[p.x,p.z]);
    travel((a-p.x)*.04/l,(b-p.z)*.04/l);
  }
  assert.equal(near(p),id,'Missed '+id+' at '+[p.x,p.z,p.floor]);
}
follow('library');follow('storyShelf');follow('archive');follow('vaultShelf');follow('library');
place(-6.25,-4.26,1);follow('musicBox');
const data=new Map([[key,JSON.stringify({archive:{filed:1,mark:true}})]]);
const storage={getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)};
let book=memories(storage);
assert(book.data.passage.found);assert(book.choose('moon'));assert.deepEqual(book.data.passage,fresh);
const v=passageView(),s=book.data.passage;
assert(!playPart(s,v,'unlock'));assert(!playPart(s,v,'bogus'));
for(let j=0;j<3;j++){
  assert(playPart(s,v,'page'));assert(!playPart(s,v,'wind'));assert.equal(s.page,(j+1)%3);
  assert(advancePart(v,0,true,0));
  assert(playPart(s,v,'wind'));assert(!advancePart(v,.25,false,0));
  assert(advancePart(v,1,false,0));assert.equal(s.found,j===2);
  assert(book.save());assert.deepEqual(memories(storage).data.passage,s);
}
assert(playPart(s,v,'unlock'));assert(!advancePart(v,.9,false,.6));assert(advancePart(v,0,true,1));
assert(!playPart(s,v,'unlock'));assert(book.save());book=memories(storage);
assert(book.data.passage.open);assert(book.choose('rose'));assert(!book.data.passage.open);
assert(book.reset('archive'));assert(book.data.passage.found);
assert(book.choose('moon'));assert(book.data.passage.open);
book.clear();assert.deepEqual(book.data.passage,fresh);
assert.deepEqual(restorePassage({open:true,turns:4,page:-2,found:1}),fresh);
console.log('Both hidden shelf routes, locks, landings, reversals, guided exits, kitten safety, album, winding, guests and older saves passed.');
