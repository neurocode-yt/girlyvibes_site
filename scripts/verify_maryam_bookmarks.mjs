import assert from 'node:assert/strict';
import {collection,bookmarkAt,pointTo,moveIdea,unmark,reachedBookmark} from '../public/games/petal-lane/house/reading-plan.mjs';
import {mapPin,project} from '../public/games/petal-lane/house/bookmark-map.mjs';
import {spots} from '../public/games/petal-lane/house/layout.mjs';
import {memories} from '../public/games/petal-lane/house/journey.mjs';
import {temporaryStore} from '../public/games/petal-lane/house/playtest-plan.mjs';

const store=temporaryStore(),book=memories(store),data=book.data;
assert.equal(bookmarkAt(data).card,undefined);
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
