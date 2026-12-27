import assert from 'node:assert/strict';
import {talksSave,studioSave,loftSave,setAction,edit,sceneFrame,creativeSpots,partitions} from '../public/games/petal-lane/house/creative-plan.mjs';
import {makePlan,createWalker,lift,rise} from '../public/games/petal-lane/house/layout.mjs';
import {near,key,memories} from '../public/games/petal-lane/house/journey.mjs';
import {directions} from '../public/games/petal-lane/house/directions.mjs';

const orders=[[0,1,2],[1,0,2],[1,2,0],[2,1,0],[2,0,1],[0,2,1]];
for(const props of orders){
  const s=studioSave();
  assert(!setAction(s,'slate'));assert(!setAction(s,'prop','1'));
  for(const id of props){
    assert(setAction(s,'prop',id));assert(!setAction(s,'prop',id));
  }
  assert(setAction(s,'track',props[0]));assert(setAction(s,'scene',props[1]));
  assert(setAction(s,'light',props[2]));assert(setAction(s,'slate'));
  assert(setAction(s,'undo'));assert.deepEqual(s.take.props,props);
  for(const clips of orders){
    const l=loftSave({clips}),seen=new Set();
    for(let i=0;i<90;i++){
      assert(edit(l,'seek',i));seen.add(sceneFrame(l));
      assert.equal(sceneFrame(l),30*clips[Math.floor(i/30)]+i%30);
    }
    assert.equal(seen.size,90);assert(!edit(l,'seek',90));
    assert(edit(l,'print',null,s.take));
    const snapshot=structuredClone(l.poster);
    for(const pair of [0,1,2]){
      assert(edit(l,'swap',pair));assert.notDeepEqual(clips,l.clips);
      assert(edit(l,'undo'));assert.deepEqual(clips,l.clips);
    }
    assert(!edit(l,'undo'));assert.deepEqual(l,loftSave(l));
    const next=studioSave(s);
    assert(setAction(next,'prop',props[2]));assert(setAction(next,'scene',(s.scene+1)%3));
    assert(setAction(next,'slate'));s.take.light=(s.take.light+1)%3;
    assert.deepEqual(snapshot,l.poster);assert(edit(l,'print',null,next.take));
    assert.notDeepEqual(snapshot,l.poster);assert(edit(l,'remove'));assert.equal(l.poster,null);
  }
}
assert.deepEqual(talksSave({station:-1,cushion:7,fire:'false'}),talksSave());
assert.deepEqual(studioSave({props:[0,0,1],take:{props:[2,4,1]},scene:2.3}),studioSave());
assert.deepEqual(loftSave({clips:[0,2],undo:[2,1,2],poster:{frame:90,take:{props:[0,1,2]}},frame:-4}),loftSave());
const store={getItem:k=>k===key?store.text:null,setItem:(k,v)=>{assert.equal(k,key);store.text=v}};
const book=memories(store),{talks,studio,loft}=book.data;
talks.station=2;talks.cushion=1;
studio.props=[2,1,0];assert(setAction(studio,'slate'));assert(edit(loft,'print',null,studio.take));
assert(book.choose('moon'));assert.equal(book.data.talks.station,null);
assert(!book.data.loft.poster&&!book.data.studio.take);assert(book.save());
const again=memories(store);assert(again.choose('rose'));
assert.equal(again.data.talks.station,2);assert.deepEqual(again.data.studio,studio);
assert.deepEqual(again.data.loft,loft);again.reset('talks');again.reset('studio');again.reset('loft');
assert.equal(again.data.talks.station,null);assert(again.data.studio.take&&again.data.loft.poster);
assert.equal(again.data.studio.props.length,0);again.clear();assert(!again.data.loft.poster&&!again.data.studio.take);

const plan=makePlan(),{body:p,travel}=createWalker(plan),aim=directions(plan);
function start(x,z,f){Object.assign(p,{x,z,floor:f,y:rise*f,flight:null})}
function follow(id,goal=id){
  for(let n=0;n<2100;n++){
    if(near(p)===goal)return;
    const [x,z]=aim(p,id),length=Math.hypot(x-p.x,z-p.z);
    if(length<.001)break;
    travel(.048*(x-p.x)/length,.048*(z-p.z)/length);
  }
  assert.fail('Blocked toward '+id+' at '+[p.x,p.z,near(p)]);
}
for(const [id,[floor]] of Object.entries(creativeSpots)){
  start(lift.x,lift.stop,floor);follow(id);
  if(id==='studio')follow('loft');
  if(id==='loft')follow('studio');
  follow(floor===-1?'loft':'poster','lift');
  for(const [x,z,angle] of partitions[id]?.doors||[]){
    const dx=Math.sin(angle),dz=Math.cos(angle);
    start(x-dx,z-dz,floor);
    for(let j=0;j<40;j++)travel(.05*dx,.05*dz);
    assert(Math.hypot(p.x-x-dx,p.z-z-dz)<.01,'Blocked '+id+' entrance');
    for(let j=0;j<40;j++)travel(-.05*dx,-.05*dz);
    assert(Math.hypot(p.x-x+dx,p.z-z+dz)<.01,'Blocked '+id+' exit');
  }
}
// The Girly Talks marker is an open aisle. Probe the hearth, armchair and radio separately.
const furniture={...creativeSpots,talks:[0,-18.72,4.88],chair:[0,-20.25,8.12],radio:[0,-16.04,7.3],light:[2,14.8,12.74]};
for(const [id,[f,x,z]] of Object.entries(furniture)){
  const sign=id==='studio'||id==='light'?-1:1;
  start(x,z+sign*2.29,f);
  for(let j=0;j<98;j++)travel(0,-.04*sign);
  assert((p.z-z)*sign>.32,'Unprotected '+id+' furniture');
}
console.log('All six clip orders and prop orders, 90 frame seeks, undo, independent posters, guest saves, guides and six doorways passed.');
