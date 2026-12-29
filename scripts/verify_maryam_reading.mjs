import assert from 'node:assert/strict';
import {activities} from '../public/games/petal-lane/house/house-cards.mjs';
import {timeGroup,lengths,featured,bookmarks,collection,newDrawer,videoLink,matches,cardsOnStand,runtime} from '../public/games/petal-lane/house/reading-plan.mjs';
import {makePlan,createWalker,lift,rise,spots} from '../public/games/petal-lane/house/layout.mjs';
import {byRoom} from '../public/games/petal-lane/house/floorplan.mjs';
import {directions} from '../public/games/petal-lane/house/directions.mjs';
import {near,key,memories,elevator} from '../public/games/petal-lane/house/journey.mjs';
import {waypoint} from '../public/games/petal-lane/house/outings-plan.mjs';
import {petalMask} from '../public/games/petal-lane/house/petals.mjs';

import {openProgram,startPlay,advancePlay,chooseLight} from '../public/games/petal-lane/house/playbill.mjs';
for(const rate of [15,30,60,120])for(const route of ['garden','tower']){
  const v=openProgram();
  assert(!chooseLight(v,route));assert(!advancePlay(v,3,true));
  startPlay(v);
  v.paused=true;assert(!advancePlay(v,1,true));assert.equal(v.t,0);v.paused=false;
  for(let frame=0;frame<4*rate+1;frame++)advancePlay(v,1/rate,false);
  assert.equal(v.page,'choose');assert(!chooseLight(v,'other'));assert(chooseLight(v,route));
  assert(!chooseLight(v,'garden'));
  for(let frame=0;frame<5*rate+1;frame++)advancePlay(v,1/rate,false);
  assert.equal(v.page,'end');assert.equal(v.route,route);assert.equal(v.t,5);
  startPlay(v);assert.equal(v.route,null);
  assert(advancePlay(v,0,true));assert(chooseLight(v,route));assert(advancePlay(v,0,true));
  assert.equal(v.page,'end');
}
assert.equal(runtime({original:'fixture',seconds:3909}),'1:05:09');
assert.deepEqual([1,120,121,600,601].map(seconds=>timeGroup({seconds})),['quick','quick','short','short','long']);
for(const length of lengths){
  const rows=matches({...newDrawer(),length},[]);
  assert(rows.length&&rows.every(c=>timeGroup(c)===length));
}
const all=collection.map(c=>c.id);
assert.equal(activities.length,93);
assert.deepEqual(activities.filter(c=>c.target==='subjects').map(c=>c.subject),[0,1,2]);
assert.deepEqual(bookmarks([...all,...all,'not-a-card',3,null,'toString']),all);
assert.deepEqual(bookmarks({}),[]);
assert.equal(new Set(all).size,all.length);
const rooms=new Set(activities.map(c=>c.room));
assert.equal(rooms.size,30);
for(const room of rooms){
  const v={...newDrawer(),room};
  const list=matches(v,[]);
  assert.equal(list.filter(c=>!c.original).length,room==='library'?6:3);
  assert.deepEqual(featured(room),list.slice(0,3));
  assert.equal(cardsOnStand(v,[]),list.length);
  assert.equal(v.shown.length,3);
}
for(const c of collection){
  assert(byRoom[c.room]&&spots[c.target],c.id);
  assert.equal(byRoom[c.room].f,spots[c.target][0]);
  for(const lang of ['en','ar']){
    const i=+(lang==='ar');
    assert(runtime(c,lang));
    assert.match(c.title[i],i?/[ا-ي]/:/[a-z]/i);
    assert.match(c.focus[i],i?/[ا-ي]/:/[a-z]/i);
    assert(matches({...newDrawer(),query:c.title[i]},[]).includes(c));
  }
  if(!c.original)assert.equal(videoLink(c),null);
}
assert.deepEqual(matches({...newDrawer(),query:'حَـقِيبة بنفسجية'},[]).filter(c=>!c.original).map(c=>c.id),['house-bag']);
assert.equal(matches({...newDrawer(),query:'telescope',length:'quick',theme:'6',room:'telescope'},[]).filter(c=>!c.original).length,1);
const v={...newDrawer(),offset:999,saved:true};
assert.equal(cardsOnStand(v,[all[1]]),1);assert.equal(v.offset,0);assert.equal(v.shown[0].id,all[1]);
assert.equal(cardsOnStand(v,[]),0);assert.deepEqual(v.shown,[]);
const raw=new Map([[key,JSON.stringify({bookmarks:{beans:1},charm:'suite',reading:['house-tap','house-tap','stale']})]]);
const storage={getItem:k=>raw.get(k),setItem:(k,v)=>raw.set(k,v)};
const book=memories(storage),mask=petalMask(book.data);
assert.deepEqual(book.data.reading,['house-tap']);
for(const guest of ['moon','butterfly','rose']){
  assert(book.choose(guest));if(guest!=='rose')assert.deepEqual(book.data.reading,[]);
}
assert.equal(book.data.bookmarks.beans,1);
book.data.reading=all;assert(book.save());assert.deepEqual(memories(storage).data.reading,all);
assert(book.reset('library'));assert.deepEqual(book.data.reading,[]);assert.deepEqual(book.data.bookmarks,{});
assert.equal(petalMask(book.data),mask);

const targets=new Set(collection.map(c=>c.target)),failed=[];
for(const linked of [false,true]){
  const plan=makePlan(linked),guide=directions(plan),{body:p,travel}=createWalker(plan);
  const [seatX,seatZ]=waypoint('theatre');
  for(const id of targets)for(const fromSeat of [false,true]){
    const [floor]=spots[id];
    // The same action can start in the library or at A03. Exercise the
    // complete walk out of the auditorium, including boarding the lift.
    const start=fromSeat?{x:seatX,z:seatZ,floor:-1,y:-rise}:
      {x:floor?lift.x:-15.9,z:floor?lift.stop:-13.5,floor,y:floor*rise};
    Object.assign(p,start,{flight:null,withKitten:true});
    const car=elevator(p,{cab:{position:{y:0}},gates:[]});
    for(let n=0;n<(fromSeat?2500:1900)&&near(p)!==id;n++){
      if(near(p)==='lift'&&floor!==p.floor){
        assert(car.go(floor));
        for(let t=0;t<300&&car.active;t++)car.tick(.05);
        assert(!car.active&&p.floor===floor);
        continue;
      }
      const [x,z]=guide(p,id),d=Math.hypot(x-p.x,z-p.z);
      if(d<.001)break;
      travel(.05*(x-p.x)/d,.05*(z-p.z)/d);
    }
    if(near(p)!==id)failed.push({id,linked,fromSeat,x:p.x,z:p.z});
  }
}
assert.deepEqual(failed,[]);
console.log(activities.length+' original cards, '+rooms.size+' rooms, '+targets.size*4+' approaches including A03, guest bookmarks, searches and reset passed.');
