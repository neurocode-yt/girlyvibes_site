import assert from 'node:assert/strict';
import {letters,orders,archiveView,archiveStep,fileLetter,restoreArchive} from '../public/games/petal-lane/house/letters.mjs';
import {memories,near} from '../public/games/petal-lane/house/journey.mjs';
import {makePlan,createWalker,lift} from '../public/games/petal-lane/house/layout.mjs';
import {directions} from '../public/games/petal-lane/house/directions.mjs';

assert.deepEqual(restoreArchive({filed:3.1,opened:2,mark:[],by:{toString:null}}),restoreArchive());
assert(!restoreArchive({filed:3,opened:true}).opened);
for(const category of Object.keys(orders))for(const side of [-1,1])for(const reduced of [true,false]){
  const data=restoreArchive();
  for(let i=0;i<letters.length;i++){
    const v=archiveView(data);v.by=category;v.rail=side;v.stage='rolling';
    function finish(stage){
      for(let j=0;j<240;j++){
        archiveStep(v,data,.016,reduced);
        for(const key of ['draw','flap','lift','file'])assert(v[key]>=0&&v[key]<=1);
        assert(Math.abs(v.slide)<=1);
        if(v.draw>0)assert.equal(v.slide,side);
        if(v.stage===stage)return;
      }
      assert.fail('Did not reach '+stage);
    }
    assert(!fileLetter(v,data,i));finish('ready');
    v.stage='opening';finish('drawer');assert.equal(v.draw,1);
    v.stage='lifting';finish('seal');assert.equal(v.draw,0);
    data.opened=true;v.stage='breaking';finish('read');assert.equal(v.flap,1);
    const tray=orders[category].indexOf(i);
    assert(!fileLetter(v,data,(tray+1)%3));assert(v.hint);assert.equal(data.filed,i);
    assert(fileLetter(v,data,tray));assert(!fileLetter(v,data,tray));
    finish('filed');assert.equal(v.flap,0);assert.equal(data.filed,i+1);
  }
  assert.equal(archiveView(data).stage,'filed');
}
let raw=null;
const store={getItem:()=>raw,setItem:(_,s)=>{raw=s}};
let book=memories(store);
Object.assign(book.data.archive,{opened:true,filed:1,mark:true,by:'subject'});assert(book.save());
book=memories(store);book.choose('butterfly');assert.deepEqual(book.data.archive,restoreArchive());
book.choose('rose');assert(book.data.archive.opened);assert.equal(book.data.archive.filed,1);assert.equal(book.data.archive.by,'subject');
book.reset('archive');assert.deepEqual(book.data.archive,{filed:0,opened:false,mark:true,by:'season'});
const plan=makePlan(),walker=createWalker(plan),arrow=directions(plan),p=walker.body;
Object.assign(p,{x:lift.x,z:lift.stop,y:-4.8,floor:-1});
for(let i=0;i<1000&&near(p)!=='archive';i++){
  const [x,z]=arrow(p,'archive'),len=Math.hypot(x-p.x,z-p.z);assert(len>.001);
  walker.travel(.035*(x-p.x)/len,.035*(z-p.z)/len);
}
assert.equal(near(p),'archive');
Object.assign(p,{x:6,z:-13.6});
for(let i=0;i<60;i++)walker.travel(0,-.04);
assert(p.z>-14.52);
console.log('Archive route, ladder, drawer interlock, seal, three filing modes, guest reset and reduced motion passed.');
