// Run from the project root with node scripts/verify_maryam_post.mjs.
import assert from 'node:assert/strict';
import {friends,notes,stamps,restorePost,indexOfCard,mailAction} from '../public/games/petal-lane/house/friend-mail.mjs';
import {createWalker,makePlan,rise} from '../public/games/petal-lane/house/layout.mjs';
import {stations,inOffice} from '../public/games/petal-lane/house/post-plan.mjs';
import {near,memories,key} from '../public/games/petal-lane/house/journey.mjs';
import {directions} from '../public/games/petal-lane/house/directions.mjs';
import {petalMask} from '../public/games/petal-lane/house/petals.mjs';
import {earnedColors} from '../public/games/petal-lane/house/roof-state.mjs';

const plan=makePlan(true),{body:p,travel,boom}=createWalker(plan),direction=directions(plan);
const place=(x,z,f=1)=>Object.assign(p,{x,z,floor:f,y:f*rise,flight:null});
function follow(id,until=id){
  for(let i=0;i<2500;i++){
    if(near(p)===until)return;
    const [x,z]=direction(p,id),length=Math.hypot(x-p.x,z-p.z);
    assert(length>.001,'stalled at '+[p.x,p.z]);
    travel((x-p.x)*.039/length,(z-p.z)*.039/length);
  }
  assert.fail('Cannot follow route to '+id+' from '+[p.x,p.z]);
}
for(const [x,z,f] of [[0,11.64,0],[-14,4,1],[15.2,-5.45,1],[18,11,1],[21,-3,1]]){
  place(x,z,f);follow('post');assert(inOffice(p));
  follow('mailbox');assert(inOffice(p));follow('post');follow('library','lift');
}
function go(x,z){
  const a=x-p.x,b=z-p.z,n=Math.ceil(Math.hypot(a,b)/.04);
  for(let j=0;j<n;j++)travel(a/n,b/n);
}
place(18.37,-2.5);go(18.37,4.94);assert(inOffice(p));
go(11.79,4.94);assert(!inOffice(p));go(18.37,4.94);go(18.37,-2.2);assert(!inOffice(p));
for(const [id,[,x,z]] of Object.entries(stations)){
  place(x,4.7);go(x,z+.5);assert(p.z<z-.5);assert.equal(near(p),id);
  place(x,10.2);go(x,8.2);assert(p.z>10);assert.equal(near(p),'');
  assert(boom(p,0,0,-3)<.4);
  place(x,-1);go(x,1.6);assert(p.z<0);
  place(x,5.5,2);assert(!inOffice(p));assert.notEqual(near(p),id);
}
console.log('Walked both arches, east lift, stairs, west studio, room perimeter and both furniture guards.');

const values=new Map([[key,JSON.stringify({lamp:false,lang:'ar',charm:'held',bedding:3})]]);
const store={getItem:k=>values.get(k)??null,setItem:(k,v)=>values.set(k,v)};
let book=memories(store);
const act=(a,i)=>mailAction(book.data,a,i);
function reload(){
  assert(book.save());
  const expected=structuredClone(book.data);
  book=memories(store);assert.deepEqual(book.data,expected);
}
assert.deepEqual(restorePost(null),book.data.post);
assert.equal(petalMask(book.data),1);
for(const action of ['post','stamp','unfold','wax','raise','open'])assert(!act(action,0));
for(const bad of ['0',-1,1.4,Infinity,NaN,{},3]){
  assert(!act('friend',bad));assert(!act('note',bad));
}
assert(act('friend',2));reload();assert(act('fold'));assert(!act('post'));assert(!act('wax'));
assert(!act('stamp',3));assert(act('stamp',1));assert(!act('friend',1));reload();
assert(act('unfold'));assert.equal(book.data.post.card.stamp,-1);
assert.equal(book.data.post.card.friend,2);
book.reset('post');assert.deepEqual(book.data.post,restorePost());
const messages=[new Set(),new Set()];
for(let friend=0;friend<friends.length;friend++)for(let note=0;note<notes.length;note++){
  const f=friends[friend];
  f.replies[note].forEach((text,lang)=>{assert(text.length>12);messages[lang].add(text)});
  for(let stamp=0;stamp<stamps.length;stamp++){
    const wax=stamp===1;
    if(wax)book.data.roof.dial.seal=true;
    assert(act('friend',friend));assert(act('note',note));assert(act('fold'));assert(act('stamp',stamp));
    if(wax)assert(act('wax'));
    const sent=structuredClone(book.data.post.card),index=indexOfCard(sent);
    reload();assert(act('post'));assert(!act('post'));assert(!act('open'));assert(!act('unfold'));
    reload();assert(book.reset('post'));assert.equal(book.data.post.phase,'posted');
    assert(act('raise'));assert(!act('raise'));reload();
    assert(book.choose('moon'));assert.equal(petalMask(book.data),0);
    assert.deepEqual(book.data.post,restorePost());reload();assert(book.choose('rose'));
    assert.equal(book.data.post.phase,'waiting');assert.deepEqual(book.data.post.card,sent);
    if(!friend&&!note&&!stamp)assert.equal(petalMask(book.data),1);
    assert(act('open'));assert(!act('open'));reload();
    assert.deepEqual(book.data.post.replies[index],sent);
    assert.equal(book.data.post.replies.filter(Boolean).length,index+1);
    assert.deepEqual(earnedColors(book.data),[0,2]);
    assert(book.reset('post'));assert.deepEqual(book.data.post.replies[index],sent);
    if(wax)assert(book.data.roof.dial.seal);
  }
}
assert.deepEqual(messages.map(s=>s.size),[9,9]);
assert.equal(book.data.bedding,3);assert.equal(book.data.lang,'ar');assert(!book.data.lamp);
book.clear();assert.deepEqual(book.data.post,restorePost());assert.equal(petalMask(book.data),0);
const forged={friend:1,note:2,stamp:2,wax:true};
for(const bad of [null,true,{},'hello',{...forged,stamp:9},{...forged,note:-1},{...forged,friend:'1'}]){
  const old=restorePost({phase:'waiting',card:bad,replies:Array(40).fill(bad)});
  assert.equal(old.phase,'writing');assert.equal(old.replies.length,9);assert(!old.replies.some(Boolean));
}
const old=restorePost({phase:'waiting',card:forged,replies:[forged]});
assert(!old.card.wax);assert(!old.replies.some(Boolean));
console.log('27 combinations, both languages, wax, wrong order, interruptions, malformed saves, guests and repeated rewards passed.');
