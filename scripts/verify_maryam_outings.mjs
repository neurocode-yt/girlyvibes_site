import assert from 'node:assert/strict';
import {cafeSave,delivery,mix,orders,reach,tables,theatreAction,theatreSave} from '../public/games/petal-lane/house/outings-plan.mjs';
import {makePlan,createWalker,lift,rise} from '../public/games/petal-lane/house/layout.mjs';
import {near,key,memories} from '../public/games/petal-lane/house/journey.mjs';
import {directions} from '../public/games/petal-lane/house/directions.mjs';
import {setAction,edit} from '../public/games/petal-lane/house/creative-plan.mjs';

const ticket=theatreSave();
for(const id of ['seat','drape','dial','back','return'])assert(!theatreAction(ticket,id));
assert(theatreAction(ticket,'tear'));assert(!theatreAction(ticket,'tear'));
assert(theatreAction(ticket,'seat'));assert(theatreAction(ticket,'drape'));
for(const n of [1,2,3,4,0]){
  assert(theatreAction(ticket,'dial'));assert.equal(ticket.focus,n);
}
assert(theatreAction(ticket,'back'));assert.equal(ticket.focus,4);
assert.deepEqual(theatreSave(ticket),ticket);
assert(theatreAction(ticket,'return'));assert.deepEqual(ticket,theatreSave());
assert.deepEqual(theatreSave({torn:1,open:true,down:true,focus:9}),theatreSave());
assert.deepEqual(cafeSave({order:-1,tea:0,full:true,pearls:1,carry:true,served:true,sealed:true}),cafeSave());
const serve=(s,o)=>{for(const key of ['cup','tea','pour','pearls','seal','carry'])assert(mix(s,key,o[key]))};
for(const [order,o] of orders.entries()){
  for(const cup of [0,1,2])for(const tea of [0,1,2])for(const pearls of [0,1]){
    const s=cafeSave({order});
    for(const id of ['tea','pour','pearls','seal','carry','serve','next'])assert(!mix(s,id,0));
    assert(mix(s,'cup',cup));assert(mix(s,'tea',tea));assert(mix(s,'pour'));
    assert(!mix(s,'tea',0));assert(mix(s,'pearls',pearls));
    const correct=cup===o.cup&&tea===o.tea&&pearls===o.pearls;
    assert.equal(mix(s,'seal'),correct);
    assert.equal(cafeSave({...s,sealed:true,carry:true}).carry,correct);
    assert(mix(s,'reset'));assert.deepEqual(s,cafeSave({order}));
  }
  const s=cafeSave({order});serve(s,o);assert.deepEqual(s,cafeSave(s));
  assert.equal(delivery(s),'table'+o.table);
  assert(!mix(s,'serve',o.table%3+1));assert(s.carry&&!s.served);
  assert(mix(s,'carry'));assert(!mix(s,'serve',o.table));assert(mix(s,'carry'));
  assert(mix(s,'serve',o.table));assert(!s.carry&&s.served);assert(!mix(s,'serve',o.table));
  assert.deepEqual(s,cafeSave({...s,carry:true}));
  assert(mix(s,'next'));assert.deepEqual(s,cafeSave({order:(order+1)%3}));
}
const store={getItem:k=>k===key?store.text:null,setItem:(k,v)=>{assert.equal(k,key);store.text=v}};
const book=memories(store),{theatre,cafe,studio,loft}=book.data;
studio.props=[2,1,0];assert(setAction(studio,'slate'));assert(edit(loft,'print',null,studio.take));
const poster=structuredClone(loft.poster);
for(const id of ['tear','seat','drape','dial'])assert(theatreAction(theatre,id));
serve(cafe,orders[0]);assert(book.choose('moon'));assert(!book.data.cafe.carry&&!book.data.theatre.open);
assert(book.save());const again=memories(store);assert(again.choose('rose'));
assert.deepEqual(again.data.theatre,theatre);assert.deepEqual(again.data.cafe,cafe);
again.reset('theatre');assert(!again.data.theatre.torn);assert(again.data.cafe.carry);
again.reset('cafe');assert.deepEqual(again.data.cafe,cafeSave());assert.deepEqual(again.data.loft.poster,poster);

const plan=makePlan(),{body:p,travel}=createWalker(plan),aim=directions(plan);
function start(x,z,f){Object.assign(p,{x,z,floor:f,y:f===0&&z>22?-.96:rise*f,flight:null})}
function follow(id,goal=id){
  for(let n=0;n<2100;n++){
    if(near(p)===goal)return;
    const [x,z]=aim(p,id),length=Math.hypot(x-p.x,z-p.z);
    if(length<.001)break;
    travel(.048*(x-p.x)/length,.048*(z-p.z)/length);
  }
  assert.fail('Blocked toward '+id+' at '+[p.x,p.z,near(p)]);
}
start(0,11.64,0);follow('cafe');
for(const i of [2,1,3]){follow('table'+i);follow('cafe')}
follow('tickets','lift');start(lift.x,lift.stop,-1);
for(const id of ['poster','tickets','theatre','tickets','poster','theatre'])follow(id);
follow('cafe','lift');
assert(!reach({floor:-1,x:-17.35,z:10.22},'theatre'));
assert(!reach({floor:0,x:-15.55,z:22.12},'cafe'));
for(const [x,z,f,step] of [[-22.33,8.28,-1,'x'],[-17.35,12.7,-1,'z'],[-15.55,24.38,0,'z'],
  ...tables.map(([x,z])=>[x,z,0,'z'])]){
  start(x+(step==='x'?2:0),z+(step==='z'?(f===0?2.69:-1.28):0),f);
  for(let i=0;i<80;i++)travel(step==='x'?-.04:0,step==='z'?(f===0?-.04:.04):0);
  assert(step==='x'?p.x>x+.59:(p.z-z)*(f===0?1:-1)>.56,'Walked through '+[x,z]);
}
console.log('Ticket, seat, dial, 54 cup combinations, three deliveries, room resets, retained poster, routes and furniture passed.');
