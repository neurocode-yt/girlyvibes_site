// node scripts/verify_maryam_items.mjs
import assert from 'node:assert/strict';
import {key,memories,elevator,near} from '../public/games/petal-lane/house/journey.mjs';
import {heldItem,pickUp,putDown,preview,resetItem,restoreItems,tables,valid} from '../public/games/petal-lane/house/placement.mjs';
import {createWalker,makePlan,rise} from '../public/games/petal-lane/house/layout.mjs';
import {directions} from '../public/games/petal-lane/house/directions.mjs';

const saves=new Map([[key,JSON.stringify({charm:'roof',bow:true,bedding:3,lang:'ar'})]]);
const store={getItem:k=>saves.get(k),setItem:(k,v)=>saves.set(k,v)};
let book=memories(store);
const defaults=restoreItems();
assert.deepEqual(book.data.items,defaults);
function reload(){
  const before=book.data;
  assert(book.save());
  book=memories(store);
  assert.deepEqual(book.data,before);
  assert.deepEqual([...saves.keys()],[key]);
}
const plan=makePlan(),{body:p,travel}=createWalker(plan);
const car=elevator(p,{cab:{position:{y:0}},gates:[]}),guide=directions(plan);
Object.assign(p,{x:0,z:11.64,y:0});
function follow(room){
  const f=tables[room][0];
  for(let i=0;i<4000;i++){
    if(near(p)===room)return;
    if(near(p)==='lift'&&p.floor!==f){
      assert(car.go(f));
      for(let t=0;t<320&&car.active;t++)car.tick(.05);
      assert(!car.active);assert.equal(p.y,rise*f);continue;
    }
    const [x,z]=guide(p,room),d=Math.hypot(x-p.x,z-p.z);
    assert(d>0);
    travel((x-p.x)*.046/d,(z-p.z)*.046/d);
  }
  assert.fail('Cannot reach '+room+' at '+[p.x,p.z,p.floor]);
}
function carry(id,to,turn){
  const from=book.data.items[id].room;
  follow(from);
  assert(pickUp(book.data.items,from,id));
  assert(!pickUp(book.data.items,from,id));
  reload();
  assert.equal(heldItem(book.data.items),id);
  follow(to);
  const draft=preview(book.data.items[id],to);
  draft.turn=turn;
  if(id==='tray'){draft.x=-.37;draft.z=.1}
  assert(!putDown(book.data.items,to,{...draft,x:1.2}));
  assert(!putDown(book.data.items,'nowhere',draft));
  assert(putDown(book.data.items,to,draft));
  assert(!putDown(book.data.items,to,draft));
  reload();
  assert.deepEqual(book.data.items[id],draft);
}
carry('tray','pavilion',1);
carry('flower','pavilion',5);
assert.equal(book.data.items.tray.room,'pavilion');
carry('tray','tea',4);
carry('flower','flowers',3);
carry('tray','kitchen',0);
for(const id of ['tray','flower']){
  resetItem(book.data.items,id);reload();
}
assert.deepEqual(book.data.items,defaults);
assert.equal(book.data.charm,'roof');assert.equal(book.data.bedding,3);assert(book.data.bow);
for(const invalid of [{turn:-1},{turn:8},{x:Infinity},{x:.73},{z:1},{room:'constructor'},{id:'lost'},{y:0}]){
  const bad={...defaults.tray,...invalid};
  assert(!valid(bad));
  assert.deepEqual(restoreItems({tray:bad}),defaults);
}
const both=restoreItems({tray:{...defaults.tray,held:true},flower:{...defaults.flower,held:true}});
assert(both.tray.held&&!both.flower.held);
console.log('Tray and roses, table bounds, old saves, reload in hand, lift, return and independent resets passed.');
