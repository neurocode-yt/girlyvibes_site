import assert from 'node:assert/strict';
import {ballSave,beat,steps,moveChair,collect,nextBow,chairAngle,keepRecipe,recipeId,bows} from '../public/games/petal-lane/house/festive-plan.mjs';
import {fittingSave,fit} from '../public/games/petal-lane/house/fitting-plan.mjs';
import {cafeSave,orders,mix} from '../public/games/petal-lane/house/outings-plan.mjs';
import {makePlan,createWalker,lift,rise} from '../public/games/petal-lane/house/layout.mjs';
import {key,near,memories} from '../public/games/petal-lane/house/journey.mjs';
import {directions} from '../public/games/petal-lane/house/directions.mjs';
import {petalMask} from '../public/games/petal-lane/house/petals.mjs';

for(const id of [undefined,null,-1,1.5,'2',3,NaN])assert.equal(recipeId(id),null);
for(const [order,o] of orders.entries()){
  const cafe=cafeSave({order}),data={cafe,recipe:null};
  for(const cmd of ['cup','tea','pour','pearls','seal','carry']){
    assert(!keepRecipe(data));assert(mix(cafe,cmd,o[cmd]));
  }
  assert(!keepRecipe(data));assert(mix(cafe,'serve',o.table));
  assert(keepRecipe(data));assert.equal(data.recipe,order);
  assert(mix(cafe,'next'));assert.notEqual(cafe.order,order);assert(!keepRecipe(data));
  assert.equal(data.recipe,order);
}
for(const view of ['seated','dance']){
  const s=ballSave(),v={view,count:0};
  for(const [i,n] of steps.entries()){
    assert(!beat(s,v,(n+1)%3));assert.equal(v.count,i);assert(!s.ribbon);
    assert(beat(s,v,n));assert.equal(v.count,i+1);
  }
  assert(!beat(s,v,0));assert(s.ribbon);
  for(const i of [3,2,1,0,4]){
    assert(!moveChair(s,true));assert(collect(s,i));assert(!collect(s,i));
  }
  assert(!moveChair(s,false));assert.equal(nextBow(s.bows),-1);
  for(const angle of [-.66,.66,0]){assert(moveChair(s,true));assert.equal(chairAngle(s),angle)}
}
assert.deepEqual(ballSave({bows:32,chair:2,flowers:['0',4],ribbon:'false'}),ballSave());
assert.deepEqual(fittingSave({draft:{trim:-1,dress:3,scarf:1},sketch:{count:2,clasp:1}}),fittingSave());
for(const mode of ['wrap','braid'])for(let n=0;n<3;n++)for(let clasp=0;clasp<=1;clasp++){
  const s=fittingSave();
  assert(!fit(s,'turn'));assert(!fit(s,'wear'));assert(!fit(s,'reopen'));
  for(const cmd of ['rail','turn','wear','scarf','display','return'])assert(fit(s,cmd));
  assert.equal(s.favorite.dress,1);assert.equal(s.draft.dress,0);
  assert(fit(s,'favorite'));assert(fit(s,'trim',2));assert.equal(s.favorite.trim,0);
  if(mode==='wrap')assert(fit(s,'mode',mode));
  for(let i=0;i<n;i++)assert(fit(s,'length'));
  for(let i=0;i<3;i++){assert(!fit(s,'clasp',clasp));assert(!fit(s,'print'));assert(fit(s,'cross'))}
  assert(!fit(s,'cross'));assert(fit(s,'clasp',clasp));assert(fit(s,'print'));
  const card={mode,length:n,count:3,clasp,dress:1,trim:0,scarf:true};
  assert(fit(s,'undo'));assert.equal(s.work.clasp,null);assert(fit(s,'undo'));assert.equal(s.work.count,2);
  assert(fit(s,'display'));assert.deepEqual(s.sketch,card);assert(fit(s,'reopen'));assert.deepEqual(s.sketch,card);
  assert.equal(s.work.clasp,clasp);assert.deepEqual(fittingSave(s),s);
}
const store={getItem:k=>k===key?store.text:null,setItem:(k,v)=>{assert.equal(k,key);store.text=v}};
const book=memories(store);
const s=book.data;
s.recipe=0;s.ball=ballSave({bows:31,chair:2,ribbon:true,party:true,open:true,flowers:[0,2]});
for(const cmd of ['rail','turn','wear','display','cross','cross','cross','clasp','print'])assert(fit(s.fitting,cmd,1));
const sketch=structuredClone(s.fitting.sketch);
assert(petalMask(s)&32);assert(book.choose('moon'));assert(!(petalMask(s)&32));assert.equal(s.recipe,null);
assert.deepEqual(s.ball,ballSave());assert(book.choose('rose'));
for(const id of ['wardrobe','braids','ballroom','cafe'])assert(book.reset(id));
assert(book.save());
const kept=memories(store).data;
assert.deepEqual(kept.ball,ballSave({bows:31,chair:2,ribbon:true}));
assert.equal(kept.recipe,0);assert.deepEqual(kept.fitting.sketch,sketch);
assert.equal(kept.fitting.favorite.dress,1);assert.deepEqual(kept.fitting.work,fittingSave().work);

const plan=makePlan(),{body:p,travel}=createWalker(plan),aim=directions(plan);
function start(x,z,f){Object.assign(p,{x,z,y:rise*f,floor:f,flight:null})}
function follow(id){
  for(let i=0;i<2100;i++){
    if(near(p)===id)return;
    const [x,z]=aim(p,id),length=Math.hypot(x-p.x,z-p.z);
    if(length<.001)break;
    travel(.048*(x-p.x)/length,.048*(z-p.z)/length);
  }
  assert.fail('Blocked toward '+id+' at '+[p.x,p.z,near(p)]);
}
for(const [i,[f]] of bows.entries()){
  start(lift.x,lift.stop,f);follow('seal'+i);
}
start(0,11.64,0);follow('ballroom');
start(6.7,-4.62,0);
for(let i=0;i<75;i++){plan.ball.update(false,p,null,.05,false);travel(0,-.06)}
assert(p.z> -6&&!plan.ball.passable);
plan.ball.update(true,p,null,.05,false);assert(!plan.ball.passable);
plan.ball.update(true,p,null,.05,true);assert(plan.ball.passable);
follow('waltz');plan.ball.update(false,p,null,.05,true);assert(plan.ball.passable);
for(let i=0;i<34;i++)travel(0,-.06);
plan.ball.update(false,p,{x:6.7,y:0,z:-6.3},.05,true);assert(plan.ball.passable);
plan.ball.update(false,p,null,.05,true);assert(!plan.ball.passable);
follow('library');follow('waltz');follow('ballroom');
start(lift.x,lift.stop,2);follow('wardrobe');follow('braids');follow('suite');follow('braids');follow('wardrobe');
for(const [x,z,edge] of [[-18.4,4.92,2.27],[-18.4,13.23,10.255],[-21.97,13.23,11.645]]){
  start(x,z,2);for(let j=0;j<84;j++)travel(0,-.063);assert(p.z>edge);
}
console.log('All three recipe cards, both rhythms, door safety, stamps, 12 designs, guest resets, furniture and guided walks passed.');
