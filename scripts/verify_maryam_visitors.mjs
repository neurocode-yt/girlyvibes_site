import assert from 'node:assert/strict';
import {visitors,guestAt,tableGreeting} from '../public/games/petal-lane/house/cafe-friends.mjs';
import {orders,tables,mix} from '../public/games/petal-lane/house/outings-plan.mjs';
import {keepRecipe} from '../public/games/petal-lane/house/festive-plan.mjs';
import {memories} from '../public/games/petal-lane/house/journey.mjs';
import {guests} from '../public/games/petal-lane/house/guests.mjs';

assert.equal(visitors.length,orders.length);assert.equal(visitors.length,tables.length);
assert.equal(new Set(orders.map(o=>o.table)).size,tables.length);
for(const lang of [0,1]){
  assert.equal(new Set(visitors.map(o=>o.name[lang])).size,tables.length);
  for(const [i,o] of orders.entries()){
    assert.equal(guestAt(o.table),i);
    const g=visitors[i],text=tableGreeting(i)[lang];
    assert(text.startsWith(g.name[lang]));
    assert(text.endsWith(g.note[lang].join(' ')));
    assert(g.hello[lang].includes(g.name[lang]));
    assert.equal(/[\u0600-\u06ff]/.test(text),!!lang);
  }
}
let saved;
const store={getItem:()=>saved,setItem:(_,s)=>saved=s};
let book=memories(store);
for(const [n,slot] of guests.entries()){
  if(n)assert(book.choose(slot));
  const data=book.data,s=data.cafe;
  assert.equal(data.recipe,null);
  for(let i=0;i<=n;i++){
    const o=orders[i];
    assert(!keepRecipe(data));
    for(const cmd of ['cup','tea','pour','pearls','seal','carry'])assert(mix(s,cmd,o[cmd]));
    for(const wrong of orders.filter(a=>a!==o)){
      assert(!mix(s,'serve',wrong.table));assert(!keepRecipe(data));assert(s.carry);
    }
    assert(mix(s,'serve',o.table));assert(keepRecipe(data));assert.equal(data.recipe,i);
    assert(mix(s,'next'));assert.equal(data.recipe,i);
  }
  assert(book.reset('cafe'));assert.equal(data.recipe,n);
  assert(book.save());book=memories(store);assert.equal(book.data.recipe,n);
}
for(const [i,slot] of guests.entries()){
  assert(book.choose(slot));assert.equal(book.data.recipe,i);
  assert(guestAt(orders[book.data.recipe].table)===i);
}
for(const value of [true,-1,3,1.1,'1',{},[]]){
  saved=JSON.stringify({recipe:value});
  assert.equal(memories(store).data.recipe,null);
}
console.log('Three visitors, bilingual notes, wrong tables, guest changes, café resets, replacement and older saves passed.');
