import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const root=new URL('../public/games/petal-lane/',import.meta.url);
const street='petal-lane.street.v1',pet='petal-lane.companion.v1';
const db=new Map(),storage={
  getItem:k=>db.get(k)??null,
  setItem:(k,v)=>db.set(k,v)
};
function open(localStorage=storage){
  const context=vm.createContext({AbortController,localStorage});
  for(const script of ['vendor/three.min','routes','cycling','park','sky-clock','wardrobe','state','cat-care']){
    vm.runInContext(readFileSync(new URL(script+'.js',root),'utf8'),context,{filename:script});
  }
  return vm.runInContext('({town:Town,kitten:CatCare.start(Town.state.amount)})',context);
}
db.set(street,JSON.stringify({coins:[0],sensitivity:62}));
db.set(pet,JSON.stringify({name:'Lulu',owned:[0,2],worn:2}));
const older=open(),newer=open();
newer.town.state.collected.add(1);
assert(newer.town.save());
assert(newer.kitten.rename('Coco'));
assert.equal(older.town.save(),false);
assert(older.town.saveIssue);
older.kitten.care('play');
assert.equal(older.kitten.persistent,false);
assert.deepEqual(JSON.parse(db.get(street)).coins,[0,1]);
assert.equal(JSON.parse(db.get(pet)).name,'Coco');
db.clear();
assert.equal(newer.town.save(),false);
newer.kitten.care('brush');
assert.equal(db.size,0);
db.set(street,'{');
db.set(pet,JSON.stringify({name:'Mimi',best:85,days:'oops',last:null,owned:{},worn:2,done:42}));
const damaged=open();
assert.equal(damaged.kitten.balance(),85);
assert.equal(damaged.kitten.data.worn,2);
assert(damaged.kitten.wear(2));
damaged.kitten.care('hug');
assert(damaged.kitten.health().every(Number.isFinite));
assert(damaged.town.saveIssue);
const blocked=open({getItem(){throw Error('disabled')},setItem(){throw Error('disabled')}});
blocked.kitten.earn(135);
assert(blocked.kitten.adopt('Mimi'));
assert.equal(blocked.kitten.persistent,false);
assert.equal(blocked.town.save(),false);
console.log('Two-tab saves, cleared storage, malformed data, unavailable storage and kitten ownership passed.');
