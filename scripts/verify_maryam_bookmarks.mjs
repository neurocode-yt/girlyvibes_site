import assert from 'node:assert/strict';
import {collection,bookmarkAt,pointTo,moveIdea,unmark,reachedBookmark,savedSpread,spreadSize} from '../public/games/petal-lane/house/reading-plan.mjs';
import {entryAt} from '../public/games/petal-lane/house/walk-pages.mjs';
import {mapPin,project} from '../public/games/petal-lane/house/bookmark-map.mjs';
import {spots} from '../public/games/petal-lane/house/layout.mjs';
import {memories} from '../public/games/petal-lane/house/journey.mjs';
import {temporaryStore} from '../public/games/petal-lane/house/playtest-plan.mjs';

const store=temporaryStore(),book=memories(store),data=book.data;
assert.equal(bookmarkAt(data).card,undefined);
assert.deepEqual(savedSpread(data,'',0),{start:0,count:0,rows:[]});
for(const d of [0,1,-1,3,NaN])assert(!moveIdea(data,d));
const used=new Set();
for(const c of collection){
  const {room,point:[x,y],floor}=mapPin(c);
  const [f,u,v]=spots[c.target];assert.equal(floor,f);assert.equal(f,room.f);
  assert.deepEqual(project(u,v),[x,y]);
  assert(x>=44&&x<=340&&y>=106&&y<=421,c.id+' clipped at '+[x,y]);
  used.add(c.target);
}
const ids=collection.map(c=>c.id);
data.reading=ids.slice();assert.equal(bookmarkAt(data).card,collection[0]);
const all=[];
for(let i=0;i<ids.length;i+=spreadSize){
  const spread=savedSpread(data,'',i);
  assert.equal(spread.start,i);assert.equal(spread.count,ids.length);
  for(const {card,index} of spread.rows){
    assert.equal(index,all.length);all.push(card.id);
  }
}
assert.deepEqual(all,ids);
for(let i=0;i<spreadSize;i++){
  assert.equal(entryAt(Math.floor(i/3),.5,1-(137+124*(i%3))/504),i);
}
for(const [x,y] of [[.5,0],[0,.4],[1,.5],[.5,1]])assert.equal(entryAt(0,x,y),-1);
const reversed={reading:ids.toReversed(),readingAt:ids[7]};
for(const query of ['أَثَر الختم','wax IMPRESSION']){
  const spread=savedSpread(reversed,query,300);
  assert.equal(spread.start,0);assert.equal(spread.count,1);
  assert.equal(spread.rows[0].card.id,'house-guestbook');
  assert.equal(spread.rows[0].index,reversed.reading.indexOf('house-guestbook'));
}
assert.equal(reversed.readingAt,ids[7]);assert.deepEqual(reversed.reading,ids.toReversed());
assert.equal(savedSpread(reversed,'zzzz',6).count,0);
assert(!moveIdea(data,-1));assert(!pointTo(data,-1));assert(!pointTo(data,ids.length));
for(let i=0;i<ids.length;i++){
  const c=collection[i],guide={...c,savedWalk:true};
  assert(pointTo(data,i));assert.equal(bookmarkAt(data).card,c);
  assert(!reachedBookmark(data,c,c.target));
  assert(!reachedBookmark(data,guide,'elsewhere'));
  assert(reachedBookmark(data,guide,c.target));
  assert.equal(data.readingAt,ids[(i+1)%ids.length]);
  assert(!reachedBookmark(data,guide,c.target));
}
for(let i=1;i<ids.length;i++){
  assert(moveIdea(data,1));assert.equal(bookmarkAt(data).index,i);
  assert.equal(data.readingAt,ids[0]);
}
assert(!moveIdea(data,1));assert(book.save());
const second=memories(store);assert.deepEqual(second.data.reading,data.reading);
assert.equal(second.data.readingAt,ids[0]);
assert(second.choose('moon'));assert.equal(second.data.readingAt,null);assert.equal(second.data.reading.length,0);
assert(second.choose('rose'));assert.deepEqual(second.data.reading,data.reading);
assert(second.reset('library'));assert.equal(second.data.readingAt,null);assert.deepEqual(second.data.reading,[]);
assert(!unmark(data,'deleted-id'));assert(unmark(data,ids[0]));assert.equal(data.readingAt,ids.at(-1));
assert(pointTo(data,0));assert(unmark(data,ids[1]));assert.equal(data.readingAt,ids[2]);
data.readingAt='removed';assert(book.save());assert.equal(memories(store).data.readingAt,null);
console.log(collection.length+' map pins at '+used.size+' objects, ordering, wraparound, deletion, stale IDs, guests, reset and persistence passed.');
