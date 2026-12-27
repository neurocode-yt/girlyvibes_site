import assert from 'node:assert/strict';
import {studyMotion,canSlide,restoreStudy} from '../public/games/petal-lane/house/study-state.mjs';
import {memories} from '../public/games/petal-lane/house/journey.mjs';
import {spots} from '../public/games/petal-lane/house/layout.mjs';
const [floor,x,z]=spots.school;
for(const offset of [0,.5,1,1.6]){
  assert(!canSlide({floor,x:x+.79,z:z+offset},spots.school));
}
assert(canSlide({floor,x,z:z+1.9},spots.school));
assert(canSlide({floor,x:x-1.2,z:z+1.1},spots.school));
const motion=studyMotion();
assert.equal(motion(.35,true,true,false).lid,0);
const end=motion(1,true,true,false);
assert.equal(end.slide,.54);assert.equal(end.slider,1);assert.equal(end.lid,-1.91);
const closed=motion(.01,false,false,true);
assert.equal(closed.slide,0);assert.equal(closed.slider,0);assert(!closed.lid);
assert.deepEqual(restoreStudy({sticker:'lost',unzipped:42,task:5}),restoreStudy());
let json='{}';
const storage={getItem:()=>json,setItem:(_,v)=>{json=v}};
for(const [task,sticker] of ['drawer','pocket','suite'].entries()){
  const book=memories(storage);
  const study={task,sticker,unzipped:true,lamp:false};
  book.data.study=study;
  book.save();
  assert.deepEqual(memories(storage).data.study,study);
}
console.log('Study desk clearance, slider order, stops, reduced motion, sticker and task saves passed.');
