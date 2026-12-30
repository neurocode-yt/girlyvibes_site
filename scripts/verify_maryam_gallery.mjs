import assert from 'node:assert/strict';
import {goals,windows,guides,welcomeSave,dreamSave,calmSave,maxLayers,cutDot,place,
  editLayer,frame,hang,matchFish,sandTime,advanceCalm} from '../public/games/petal-lane/house/gallery-plan.mjs';
import {guestBook} from '../public/games/petal-lane/house/guests.mjs';
import {temporaryStore} from '../public/games/petal-lane/house/playtest-plan.mjs';

for(const goal of goals)for(const window of windows)for(const guide of guides){
  const w={goal,window,guide};
  assert.deepEqual(welcomeSave({...w,extra:'ignored'}),w);
  for(const k of Object.keys(w))assert.equal(welcomeSave({...w,[k]:'unknown'}),null);
}
for(const bad of [null,'',{},[],5,false]){
  assert.equal(welcomeSave(bad),null);
  assert.deepEqual(dreamSave(bad),dreamSave());
  assert.deepEqual(calmSave(bad),calmSave());
}
assert.deepEqual(dreamSave({draft:[null,{},-1,{pattern:15},{pattern:0,cell:9,turn:8}],cut:4,
  selected:4,pattern:-1,open:1}),{...dreamSave(),draft:[{pattern:0,cell:0,turn:0}]});
assert.deepEqual(calmSave({rain:4,lamp:-1,fish:1.5,matched:'true',fed:1,open:1}),calmSave());
const dotRun=s=>{
  for(let i=0;i<3;i++){
    assert(!cutDot(s,i+1));if(i)assert(!place(s,0)&&!frame(s)&&!editLayer(s,'turn'));
    assert(cutDot(s,i));assert(!cutDot(s,i));
  }
  assert(!cutDot(s,3));assert(!frame(s));assert(!place(s,-1));assert(!place(s,9));
};
for(let pattern=0;pattern<15;pattern++)for(let cell=0;cell<9;cell++){
  const s=dreamSave({pattern});
  assert(!cutDot(s,0)&&!frame(s)&&!hang(s));s.open=true;dotRun(s);
  assert(place(s,cell));assert(frame(s));assert(hang(s));
  for(let turn=0;turn<8;turn++){
    assert.deepEqual(dreamSave(s).draft,[{pattern,cell,turn}]);
    assert(editLayer(s,'turn'));
  }
  assert(place(s,(cell+1)%9));assert.deepEqual(s.print,[{pattern,cell,turn:0}]);
  assert(frame(s));assert.deepEqual(s.hung,[{pattern,cell,turn:0}]);
  assert(editLayer(s,'remove'));assert(!frame(s));assert(hang(s));
  assert.equal(s.hung[0].cell,(cell+1)%9);
}
const s=dreamSave({open:true});
for(let i=0;i<maxLayers;i++){
  s.pattern=i;dotRun(s);assert(place(s,i%9));
}
assert(!cutDot(s,0));assert.equal(dreamSave({draft:s.draft.concat(s.draft)}).draft.length,maxLayers);
assert(editLayer(s,'back'));assert.equal(s.selected,0);assert.equal(s.draft[0].pattern,maxLayers-1);
assert(editLayer(s,'front'));assert.equal(s.selected,maxLayers-1);
assert(editLayer(s,'next'));assert.equal(s.selected,0);assert(frame(s)&&hang(s));
for(let fish=0;fish<3;fish++)for(let lamp=0;lamp<3;lamp++){
  const a=calmSave({fish});
  assert.equal(matchFish(a,lamp),lamp===fish);
  assert.equal(a.matched,lamp===fish);
  assert(matchFish(a,fish));assert(!matchFish(a,(fish+1)%3));assert(a.matched);
  assert(!matchFish(a,-1)&&!matchFish(a,3));
}
const v={running:true,sand:sandTime,food:4,leaf:true};
for(let i=0;i<79;i++)assert(!advanceCalm(v,.25));
assert.equal(v.sand,.25);assert.equal(v.food,0);assert(advanceCalm(v,.25));
assert(!v.running&&v.phase===4);assert(!advanceCalm(v,2));

const store=temporaryStore();
store.setItem('house',JSON.stringify({lang:'ar',bedding:2}));
const old=guestBook('house',store);
assert.equal(old.data.welcome,null);assert.equal(old.data.bedding,2);
old.data.dream=s;old.data.calm=calmSave({matched:true,fed:true,rain:3});
old.data.welcome={goal:'dream',window:'rose',guide:'ribbon'};
assert(old.save());assert(old.choose('moon'));assert.deepEqual(old.data.dream,dreamSave());
old.data.calm.rain=1;assert(old.save());
const next=guestBook('house',store);
assert.equal(next.active,'moon');assert(next.choose('rose'));assert.deepEqual(next.data.dream,s);
assert.equal(next.data.calm.rain,3);assert.equal(next.data.lang,'ar');assert.equal(next.data.welcome.goal,'dream');
assert(next.reset('dream')&&next.reset('calm'));
assert.deepEqual(next.data.dream,dreamSave({print:s.print,hung:s.hung}));
assert.deepEqual(next.data.calm,calmSave({matched:true}));
next.clear();assert.equal(next.data.welcome,null);assert(!next.data.dream.hung.length);
assert(next.choose('moon'));assert.equal(next.data.calm.rain,1);
console.log('36 welcome choices, 1,080 pattern placements and turns, layer copies, fish, timer, saves and resets passed.');
