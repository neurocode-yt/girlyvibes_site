import assert from 'node:assert/strict';
import {advanceMap,directory,directoryRows,directoryView,chooseStop,pressStamp,restoreStamp} from '../public/games/petal-lane/house/directory-plan.mjs';
import {pinXY,petalXY} from '../public/games/petal-lane/house/directory-paper.mjs';
import {spots,makePlan,createWalker} from '../public/games/petal-lane/house/layout.mjs';
import {key,memories,near} from '../public/games/petal-lane/house/journey.mjs';
import {directions} from '../public/games/petal-lane/house/directions.mjs';
import {themes,petalMask} from '../public/games/petal-lane/house/petals.mjs';
import '../public/games/petal-lane/house/directory-panel.mjs';

const plan=makePlan(true),{body:p,travel}=createWalker(plan),guide=directions(plan);
Object.assign(p,{z:11.64,y:0});
for(let j=0;j<500&&near(p)!=='desk';j++){
  const [x,z]=guide(p,'desk'),len=Math.hypot(x-p.x,z-p.z);
  travel(.04*(x-p.x)/len,.04*(z-p.z)/len);
}
assert.equal(near(p),'desk');
assert.equal(new Set(directory.flat()).size,directory.flat().length);
assert.equal(themes.length,8);
for(const [f,rows] of directory.entries()){
  const positions=rows.map(id=>{assert.equal(spots[id][0],f-1);return pinXY(id)});
  for(const [i,[x,y]] of positions.entries()){
    assert(x>=239&&x<=800&&y>125&&y<=591,'Unprintable stop '+rows[i]);
    for(const [u,v] of positions.slice(i+1))assert(Math.hypot(x-u,y-v)>82,'Overlapping marks');
    for(let n=0;n<8;n++){const [u,v]=petalXY(n);assert(Math.hypot(x-u,y-v)>115)}
  }
}
const old={charm:'suite',lamp:false,bedding:2};
const raw=new Map([[key,JSON.stringify(old)]]);
const store={getItem:k=>raw.get(k),setItem:(k,v)=>raw.set(k,v)};
let book=memories(store);
assert.equal(book.data.stamp,null);
for(const bad of [1,'guest','constructor','vaultShelf','storyShelf','__proto__',{},'garden'])assert.equal(restoreStamp(bad,false),null);
for(const found of [false,true]){
  book.data.passage.found=found;
  for(let level=-1;level<=3;level++){
    for(const id of directoryRows(level,found)){
      const s=book.data,prev=s.stamp,v=directoryView(s);
      assert(!pressStamp(v,s));assert(!advanceMap(v,s,.4,false,book.save));
      assert(advanceMap(v,s,1,false,book.save));
      assert(!chooseStop(v,8,id,found));assert(!chooseStop(v,level,'garden',found));
      assert(chooseStop(v,level,id,found));assert(pressStamp(v,s));assert(!pressStamp(v,s));
      let writes=0;
      const save=()=>{writes++;assert(book.save())};
      assert(!advanceMap(v,s,.13,false,save));assert.equal(s.stamp,prev);
      assert.equal(writes,0);
      assert(advanceMap(v,s,1,false,save));assert.equal(writes,1);
      book=memories(store);assert.equal(book.data.stamp,id);
      assert.equal(directoryView(book.data).floor,level);
      assert.equal(petalMask(book.data),1);
    }
  }
}
const v=directoryView(book.data);
assert(advanceMap(v,book.data,0,true,book.save));assert(chooseStop(v,1,'salon',true));
assert(pressStamp(v,book.data));assert(advanceMap(v,book.data,0,true,book.save));
assert.equal(book.data.stamp,'salon');assert(book.choose('moon'));assert.equal(book.data.stamp,null);
assert(book.choose('rose'));assert.equal(book.data.stamp,'salon');assert(book.reset('hall'));
assert.equal(book.data.stamp,null);assert(book.data.lamp);assert.equal(book.data.bedding,2);
assert.equal(book.data.charm,'suite');assert(book.data.passage.found);
console.log('Grand Hall, five paper levels, all '+directory.flat().length+' stamp positions, discovery, interruption, guests, reload and reduced motion passed.');
