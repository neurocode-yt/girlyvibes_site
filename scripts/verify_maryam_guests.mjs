import assert from 'node:assert/strict';
import {key,memories} from '../public/games/petal-lane/house/journey.mjs';
import {rooms} from '../public/games/petal-lane/house/guests.mjs';
import {restoreItems} from '../public/games/petal-lane/house/placement.mjs';

const items=restoreItems();
Object.assign(items.tray,{room:'tea',turn:2,x:-.4});
Object.assign(items.flower,{room:'kitchen',turn:3});
const legacy={bookmarks:{beans:2},charm:'roof',bow:true,bedding:3,lang:'ar',items,water:false,lamp:false,
  study:{unzipped:true,lamp:false,task:1,sticker:'suite'},awning:false,
  roof:{links:7,open:true,beds:[{color:0,turn:1}]}};
const values=new Map([[key,JSON.stringify(legacy)],['petal-lane.street.v1','safe'],['petal-lane.companion.v1','safe']]);
const store={getItem:k=>values.get(k),setItem:(k,v)=>values.set(k,v)};
let book=memories(store);
const rose=structuredClone(book.data),ref=book.data;
assert.equal(book.active,'rose');assert.equal(rose.roof.beds[0].turn,1);
assert.equal(values.get(key),JSON.stringify(legacy));
assert(!book.choose('__proto__'));assert(!book.reset('roof'));
assert(book.choose('moon'));assert.equal(ref,book.data);
assert.equal(ref.charm,null);assert.equal(ref.lang,'ar');
ref.study.task=2;ref.bedding=2;
assert(book.choose('butterfly'));ref.water=false;
assert(book.save());
book=memories(store);
assert.equal(book.active,'butterfly');assert(!book.data.water);
assert(book.choose('moon'));assert.equal(book.data.study.task,2);
book.clear();assert.equal(book.data.study.task,null);assert.equal(book.data.lang,'ar');
assert(book.choose('rose'));assert.deepEqual(book.data,rose);
assert(book.save());
for(const id of rooms){
  const test=memories(store),expected=structuredClone(rose);
  if(id==='library')expected.bookmarks={};
  if(id==='hall')expected.lamp=true;
  if(id==='court')expected.water=true;
  if(id==='pavilion')expected.awning=true;
  if(id==='school')Object.assign(expected.study,{task:null,unzipped:false,lamp:true});
  if(id==='suite'){
    expected.bedding=0;expected.study.sticker='pocket';
    Object.assign(expected.items.tray,{x:-.27,turn:0});
  }
  if(id==='kitchen')expected.items.flower.turn=0;
  assert(test.reset(id));assert.deepEqual(test.data,expected);
}
book.data.items.tray.held=true;
book.reset('suite');assert.equal(book.data.items.tray.turn,2);
assert(book.save());
const stale=memories(store);
book.choose('moon');assert.equal(book.data.bedding,0);
assert(book.save());assert(!stale.save());
assert.equal(memories(store).active,'moon');
assert.equal(values.get('petal-lane.street.v1'),'safe');
assert.equal(values.get('petal-lane.companion.v1'),'safe');
values.set(key,JSON.stringify({guests:{version:9}}));assert(!memories(store).save());
values.set(key,JSON.stringify({guests:{version:2,active:'x',others:{moon:{bedding:999},rose:{bow:true}}}}));
book=memories(store);assert.equal(book.active,'rose');assert(!book.data.bow);
book.choose('moon');assert.equal(book.data.bedding,0);
const denied=memories({getItem(){throw Error('blocked')},setItem(){throw Error('blocked')}});
denied.data.lamp=false;denied.choose('butterfly');denied.choose('rose');
assert(!denied.data.lamp);assert(!denied.save());
console.log('House migration, three guest slots, all registered room resets, blocked storage and stale tabs passed.');
