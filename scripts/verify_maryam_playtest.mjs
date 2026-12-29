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
  assert.equal(trial.finish('alone'),false);
  visit(0);take(book.data);visit(1,'telescope');
  assert(trial.results.every(t=>!t.reached));
  visit(1,'guest',true);visit(1,'guest',false,true);assert(!trial.current.reached);
  visit(1,'guest');assert(trial.current.reached);
  assert(!trial.finish('unfinished'));assert(trial.finish('alone'));
  visit(2,'telescope');assert(!trial.current.reached);
  visit(3,'telescope');assert(trial.current.reached);
  assert(trial.finish('helped'));assert(!trial.current.reached);
  visit(3,'telescope');assert(trial.finish('alone'));assert(!trial.current);
  assert(!trial.finish('alone'));
  assert.deepEqual(trial.results.map(t=>t.outcome),['alone','helped','alone']);
}
const other=tasks(),book=memories(temporaryStore());
other.observe({floor:0},false,'',book,'guide');
assert(other.finish('unfinished'));assert(!other.current.guideOpened);
book.data.items.tray.held=true;other.observe({floor:0},false,'',book);
book.data.items.tray.held=false;book.data.items.flower.held=true;other.observe({floor:1},false,'',book);
book.choose('moon');book.data.items.flower.held=true;other.observe({floor:2},false,'guest',book);
assert(other.results.every(t=>!t.reached));
assert.deepEqual(other.results.map(t=>t.guideOpened),[true,false,false]);
console.log('One goal at a time, six carry choices, help, guide use, skipped goals and guest changes passed.');
