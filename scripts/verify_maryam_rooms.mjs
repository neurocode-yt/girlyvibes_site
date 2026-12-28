import assert from 'node:assert/strict';
import {destinations,gallerySpots} from '../public/games/petal-lane/house/floorplan.mjs';
import {audit} from './maryam_room_routes.mjs';

const result=destinations.map(audit);
assert.equal(result.length,30);
for(const {id,cells,found,other,controls} of result){
  console.log(id,cells,found?'reached':'inspect',other?.join(',')||'single',controls.join(','));
  if(!Object.hasOwn(gallerySpots,id))assert(found,id+' activity');
  assert(other,id+' alternate passage');
}
console.log('30 signed door pairs,',result.filter(v=>v.found).length,'primary activities,',result.filter(v=>v.other).length,'other traversable boundaries.');
