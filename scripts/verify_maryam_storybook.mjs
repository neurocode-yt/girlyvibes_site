import assert from 'node:assert/strict';
import {restoreBook,bindBook,boundStory} from '../public/games/petal-lane/house/swallow-book.mjs';
import {catalogue,restoreFlowers,stories} from '../public/games/petal-lane/house/stories.mjs';
import {temporaryStore} from '../public/games/petal-lane/house/playtest-plan.mjs';
import {memories} from '../public/games/petal-lane/house/journey.mjs';

for(const raw of [[],null,'after',[3],[1,0,1,0,1,2,3],[1,'3'],[4,5],[4,4],[0,1,1],[2.71,1],{}]){
  assert.equal(restoreBook(raw),null);
}
const endings=new Set(),openings=new Set(),editions=new Set(),text=new Set();
function read(order){
  if(order.length>=2){
    const copy=restoreBook(order);assert.deepEqual(copy,order);assert.notEqual(copy,order);
    const s=boundStory(copy);assert.equal(boundStory(copy),s);
    assert.equal(s.pages.length,order.length);
    assert.equal(s.minutes,order.length<=3?1:2);
    assert(!editions.has(s.edition));editions.add(s.edition);
    assert.deepEqual(catalogue({topic:'Sky'},copy),[s]);
    assert.deepEqual(catalogue({mood:'Dreamy'},copy),[s]);
    assert.deepEqual(catalogue({minutes:s.minutes},copy).at(-1),s);
    assert.deepEqual(catalogue({},copy).slice(0,3),stories);
    assert.deepEqual(restoreFlowers({star:order.length},copy),{});
    assert.equal(restoreFlowers({star:order.length-1},copy).star,order.length-1);
    openings.add(s.pages[0]);endings.add(s.pages.at(-1));
    assert.equal(new Set(s.pages).size,s.pages.length);
    for(const line of s.pages){
      assert(/[a-z]/i.test(line[0])&&/[\u0600-\u06ff]/.test(line[1]));
      assert(line[0].length<128&&line[1].length<128);text.add(line);
    }
  }
  if(order.length<6)for(let i=0;i<5;i++)if(i!==order.at(-1))read([...order,i]);
}
read([]);assert.equal(editions.size,6820);assert.equal(openings.size,5);
assert.equal(endings.size,5);assert.equal(text.size,25);
const store=temporaryStore(),b=memories(store),d=b.data;
assert.equal(d.flightBook,null);assert.equal(bindBook(d),false);
d.theatre.flight=[1,4,2,0];assert(bindBook(d));
d.bookmarks={star:3,beans:1};assert(!bindBook(d));assert.equal(d.bookmarks.star,3);
d.theatre.flight.pop();assert.deepEqual(d.flightBook,[1,4,2,0]);
assert(b.save());const c=memories(store);
assert.deepEqual(c.data.flightBook,[1,4,2,0]);assert.equal(c.data.bookmarks.star,3);
assert(c.choose('moon'));assert.equal(c.data.flightBook,null);assert.deepEqual(c.data.bookmarks,{});
assert(c.choose('rose'));assert.deepEqual(c.data.flightBook,d.flightBook);
assert(bindBook(c.data));assert.deepEqual(c.data.bookmarks,{beans:1});
assert(c.reset('theatre'));assert.deepEqual(c.data.flightBook,[1,4,2]);
c.data.theatre.flight=[4,2];assert(c.reset('library'));
assert.equal(c.data.flightBook,null);assert.deepEqual(c.data.theatre.flight,[4,2]);
assert.deepEqual(restoreFlowers({star:0,beans:1},null),{beans:1});
console.log('All 6,820 books, 25 bilingual spreads, filters, snapshot isolation, corrupt saves, guests, flowers and room resets passed.');
