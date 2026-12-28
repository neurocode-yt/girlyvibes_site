import assert from 'node:assert/strict';
import {temporaryStore,tasks} from '../public/games/petal-lane/house/playtest-plan.mjs';
import {key,memories,readSave} from '../public/games/petal-lane/house/journey.mjs';

const temp=temporaryStore(),guest=memories(temp);
assert.equal(temp.getItem(key),null);
guest.data.bedding=2;assert(guest.save());
assert.equal(readSave(key,temp).bedding,2);
assert.equal(memories(temp).data.bedding,2);
assert.equal(memories(temporaryStore()).data.bedding,0);
assert(guest.choose('moon'));assert(guest.save());
assert.equal(memories(temp).data.bedding,0);
assert(guest.choose('rose'));assert.equal(guest.data.bedding,2);
temp.removeItem(key);assert.deepEqual(readSave(key,temp),{});

for(const take of [
  d=>d.items.tray.held=true,d=>d.items.flower.held=true,d=>d.charm='held',
  d=>d.study.sticker='pocket',d=>d.grotto.star='carried',d=>d.cafe.carry=true,
]){
  const trial=tasks(),book=memories(temporaryStore());
  const visit=(floor,id='',ride=false,flight=false)=>trial.observe({floor,flight},ride,id,book);
  visit(0);take(book.data);visit(1); // Picking something up after the climb is not a delivery.
  visit(0);visit(1,'guest',true);visit(1,'telescope',false,true);
  assert.deepEqual(trial.complete,[false,false,false]);
  visit(1,'guest');assert.deepEqual(trial.complete,[true,true,false]);
  visit(3,'telescope');assert(trial.complete.every(Boolean));
}
const other=tasks(),book=memories(temporaryStore());
book.data.items.tray.held=true;other.observe({floor:0},false,'',book);
book.data.items.tray.held=false;book.data.items.flower.held=true;other.observe({floor:1},false,'',book);
book.choose('moon');book.data.items.flower.held=true;other.observe({floor:2},false,'',book);
assert.deepEqual(other.complete,[false,false,false]);
console.log('Isolated guests, six carry choices, guest changes and floor transitions passed.');
