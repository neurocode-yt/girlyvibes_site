import assert from 'node:assert/strict';
import {aligned,beamPath,rotateGlass,restoreGrotto,takeGlass,fitGlass,traceStar,complete,stops,
  indoorWeather,poolRails,mirrors,paw} from '../public/games/petal-lane/house/grotto-plan.mjs';
import {makePlan,createWalker,rise,lift} from '../public/games/petal-lane/house/layout.mjs';
import {companion} from '../public/games/petal-lane/house/kitten.mjs';
import {directions} from '../public/games/petal-lane/house/directions.mjs';
import {near} from '../public/games/petal-lane/house/journey.mjs';
import {guestBook} from '../public/games/petal-lane/house/guests.mjs';
import {linkStar,aim,stars} from '../public/games/petal-lane/house/roof-state.mjs';
import {constellationProgress} from '../public/games/petal-lane/house/constellation.mjs';

const plan=makePlan(),{body:p,travel,boom}=createWalker(plan),direction=directions(plan);
function place(x,z,f=-1){Object.assign(p,{x,z,y:f*rise,floor:f,flight:null})}
for(const path of [
  [[17,-3.6],[17,2.17],[21.7,2.17],[21.7,12],[17,12],[12.1,12],[12.1,13.55],[8,13.55]],
  [[17,-3.6],[17,2.17],[12.1,2.17],[12.1,13.55],[17,13.55],[8,13.55]],
]){
  for(const pts of [path,path.slice().reverse()]){
    place(...pts[0]);const cat=companion(p,true);
    for(const [x,z] of pts.slice(1)){
      const dx=x-p.x,dz=z-p.z,n=Math.ceil(Math.hypot(dx,dz)/.046);
      for(let j=0;j<n;j++){
        travel(dx/n,dz/n);
        const {at}=cat.tick(.016,false);
        assert(Math.hypot(at.x-p.x,at.z-p.z)<1.22);
        assert(at.x<13.7||at.x>20.3||at.z<4||at.z>10.1);
        assert.equal(p.floor,-1);
      }
      assert(Math.hypot(p.x-x,p.z-z)<.002,'Blocked on the dry path');
      if(x===17&&z>10)assert.equal(near(p),'grotto');
    }
    assert.notEqual(near(p),'grotto');
  }
}
for(const [x,z,u,v] of poolRails){
  const a=(x+u)/2,b=(z+v)/2,dx=Math.sign(a-17),dz=Math.sign(b-7.05);
  place(a+dx,b+dz);
  for(let n=0;n<100;n++)travel(-dx*.045,-dz*.045);
  assert((p.x-a)*dx+(p.z-b)*dz>.45);
}
place(17,12);assert(boom(p,0,.2,-4)<.66);
for(const [f,from,goal,action] of [
  [-1,[lift.x,lift.stop],'grotto','grotto'],[-1,[6,-13.8],'grotto','grotto'],
  [-1,[17,12],'telescope','lift'],[3,[lift.x,lift.stop],'telescope','telescope'],
  [3,[0,-5.45],'bed','lift'],[2,[lift.x,lift.stop],'bed','bed'],[2,[-5.75,4.8],'suite','suite']
]){
  place(...from,f);
  for(let i=0;i<1500&&near(p)!==action;i++){
    const [x,z]=direction(p,goal),d=Math.hypot(x-p.x,z-p.z);
    assert(d>.001,'Direction ended before '+goal);
    travel(.045*(x-p.x)/d,.045*(z-p.z)/d);
  }
  assert.equal(near(p),action,'Direction to '+goal+' stopped at '+[p.x,p.z]);
}
console.log('Both grotto doors and paths in both directions with the kitten, four rails, camera and lift guides passed.');

const solutions=[];
for(let i=0;i<5;i++)for(let j=0;j<5;j++){
  const s=restoreGrotto({turns:[i,j]}),path=beamPath(s.turns);
  assert.equal(path.length===4,i===stops[0]);
  if(path.length===4)assert.deepEqual(path[2],mirrors[1]);
  for(const [x,y] of path)assert(Math.abs(x)<=3.641&&y>=.479&&y<=3.791);
  if(aligned(s)){solutions.push([i,j]);assert.deepEqual(path.at(-1),paw)}
  assert.equal(takeGlass(s),aligned(s));assert(!takeGlass(s));
}
assert.deepEqual(solutions,[stops]);
const fresh=restoreGrotto();
assert.deepEqual(restoreGrotto({turns:[-2,99],star:'placed',traced:7,dim:true}),fresh);
assert(!rotateGlass(fresh,2,1));assert(!rotateGlass(fresh,0,-9));
assert(rotateGlass(fresh,0,-1));assert.equal(fresh.turns[0],4);
assert(rotateGlass(fresh,0,1));assert.equal(fresh.turns[0],0);
const records=new Map(),store={getItem:k=>records.get(k),setItem:(k,v)=>records.set(k,v)};
let book=guestBook('test',store);
const reload=()=>{assert(book.save());book=guestBook('test',store);return book.data.grotto};
let s=book.data.grotto;
assert(!fitGlass(s));assert(!traceStar(s,0));
for(const i of [0,1])for(let j=0;j<2;j++)assert(rotateGlass(s,i,i?-1:1));
s=reload();assert(takeGlass(s));assert(!traceStar(s,0));
s=reload();assert.equal(s.star,'carried');assert(fitGlass(s));assert(!fitGlass(s));
for(let i=0;i<7;i++){
  assert(!traceStar(s,i+1));assert(traceStar(s,i));assert(!traceStar(s,i));
  s=reload();assert.equal(s.traced,i+1);assert.equal(complete(s),i===6);
}
s.dim=true;assert(book.reset('grotto'));assert.deepEqual(s.turns,fresh.turns);
assert.equal(s.star,'fitted');assert(!takeGlass(s));assert(complete(s)&&s.dim);
for(const guest of ['moon','butterfly']){
  assert(book.choose(guest));assert.deepEqual(book.data.grotto,fresh);
}
assert(book.choose('rose'));assert(book.data.grotto.dim);assert(book.reset('suite'));
s=reload();assert(!s.dim&&complete(s));
assert.deepEqual(['clear','rain','snow','clouds'].map(indoorWeather),[false,true,true,true]);
const data=book.data;
data.court.mark=true;data.archive.mark=true;
for(const pt of stars){
  aim(data.roof,...pt);assert(!linkStar(data));assert(linkStar(data,true));
}
assert(!data.roof.open&&data.bow&&constellationProgress(data).lit);
data.roof.links=0;reload();assert(constellationProgress(book.data).lit);
book.clear();assert.deepEqual(book.data.grotto,fresh);
console.log('All 25 mirror settings, single pickup, seven steps, saves, guest isolation, resets, indoor bow and replay passed.');
