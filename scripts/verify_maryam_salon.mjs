import assert from 'node:assert/strict';
import {drawerSafe,salonSpots,inSalon,doors,keepReply,pinReply,restoreSalon,salonView,stepSalon,voices} from '../public/games/petal-lane/house/salon-plan.mjs';
import {createWalker,makePlan,rise} from '../public/games/petal-lane/house/layout.mjs';
import {near,memories,key} from '../public/games/petal-lane/house/journey.mjs';
import {directions} from '../public/games/petal-lane/house/directions.mjs';
import {petalMask} from '../public/games/petal-lane/house/petals.mjs';
import {earnedColors} from '../public/games/petal-lane/house/roof-state.mjs';

const plan=makePlan(true),{body:p,travel,boom}=createWalker(plan),arrow=directions(plan);
const place=(x,z,f=1)=>Object.assign(p,{x,z,floor:f,y:f*rise,flight:null});
function follow(id,until=id){
  for(let i=0;i<2500;i++){
    if(near(p)===until)return;
    const [x,z]=arrow(p,id),len=Math.hypot(x-p.x,z-p.z);
    assert(len>.001,'Guidance stalled near '+[p.x,p.z]);
    travel((x-p.x)*.038/len,(z-p.z)*.038/len);
  }
  assert.fail('Missed '+id+' at '+[p.x,p.z]);
}
function walk(x,z){
  const a=x-p.x,b=z-p.z,n=Math.ceil(Math.hypot(a,b)/.03);
  for(let i=0;i<n;i++)travel(a/n,b/n);
}
for(const z of doors){
  place(11.65,z);walk(14.2,z);assert(inSalon(p));walk(11.65,z);assert(!inSalon(p));
}
for(const [x,z,f] of [[0,11.64,0],[15.2,-5.45,1],[16.16,5.47,1],[21,5.47,1],[-14.6,4.26,1]]){
  place(x,z,f);follow('salon');assert(inSalon(p));follow('pins');follow('post');follow('salon');follow('suite','lift');
}
for(const [id,[,x]] of Object.entries(salonSpots)){
  place(x,8);assert.notEqual(near(p),id);
  place(x,12.43);assert.equal(near(p),id);walk(x,9);
  assert(p.z>10.94&&p.z<11.12);assert(boom(p,0,0,-3)<.33);
  place(x,12.43,2);assert.notEqual(near(p),id);
}
place(11.7,13.26);walk(14.1,13.26);assert(!inSalon(p));
place(16.43,11.14);assert(!drawerSafe(p));place(16.43,11.68);assert(drawerSafe(p));
const values=new Map([[key,JSON.stringify({charm:'roof',lamp:false,lang:'ar'})]]);
const store={getItem:k=>values.get(k),setItem:(k,v)=>values.set(k,v)};
let book=memories(store);
const reload=()=>{assert(book.save());book=memories(store)};
assert.deepEqual(book.data.salon,restoreSalon());
assert.equal(petalMask(book.data),1);
for(const bad of [-1,1.5,'2',null,{},3,Infinity]){
  assert(!keepReply(book.data.salon,bad,0));assert(!keepReply(book.data.salon,0,bad));
  assert.deepEqual(restoreSalon({draft:{friend:0,line:bad},pins:[bad]}),restoreSalon());
}
for(const [i,f] of voices.entries()){
  assert.equal(f.replies.length,3);
  for(const l of [f.friend,f.worry,f.answer,f.echo,...f.replies]){
    assert(/[a-z]/i.test(l[0])&&/[\u0600-\u06ff]/.test(l[1]));
  }
  for(let j=0;j<3;j++){
    assert(keepReply(book.data.salon,i,j));reload();
    assert.deepEqual(book.data.salon.draft,{friend:i,line:j});
    assert(pinReply(book.data.salon));assert(!pinReply(book.data.salon));reload();
    assert.equal(book.data.salon.pins[i],j);assert.equal(petalMask(book.data),3);
    assert.deepEqual(earnedColors(book.data),[0,1]);
  }
}
book.data.salon.lights=false;keepReply(book.data.salon,2,1);
book.choose('moon');assert.equal(petalMask(book.data),0);assert.deepEqual(book.data.salon,restoreSalon());
book.choose('rose');book.reset('salon');assert.deepEqual(book.data.salon.pins,[2,2,2]);
assert(book.data.salon.lights&&book.data.salon.courage&&!book.data.salon.draft);
book.clear();assert.equal(petalMask(book.data),0);
for(const [start,end] of [['turn','choose'],['pin','kept']]){
  const v={...salonView(),stage:start};assert(!stepSalon(v,.06,false));
  assert(stepSalon(v,2,false));assert.equal(v.stage,end);
  v.stage=start;v.turn=v.fly=0;assert(stepSalon(v,0,true));assert.equal(v.stage,end);
}
for(const reduced of [true,false]){
  const v=salonView();
  for(const [move,end,t] of [['pull','drawer',1],['push','glass',0]]){
    v.stage=move;
    if(!reduced){assert(!stepSalon(v,.19,false));assert(v.slide>0&&v.slide<1)}
    assert(stepSalon(v,reduced?0:1,reduced));assert.equal(v.stage,end);assert.equal(v.slide,t);
  }
}
console.log('Salon arches, lift, stairs, adjoining post office, nine replies, keepsake, guests and reduced motion passed.');
