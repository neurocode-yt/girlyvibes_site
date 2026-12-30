import {placeSave,tableX} from './party-plan.mjs';
// All coordinates in the walker's house frame. Each bow is attached to a
// column, with its interaction point on the aisle side of that column.
export const bows=[
  [-1,10.3,-2.535,-1],[0,-10.3,-2.535,-1],[1,10.3,-7.665,1],
  [2,-10.3,-7.665,1],[3,8,-8.63,1],
];
export const nextBow=mask=>bows.findIndex((_,i)=>!(mask&1<<i));
export const festiveSpots={
  ballroom:[0,6.7,-6.3],waltz:[0,6.7,-11.83],
  wardrobe:[2,-18.4,1.1],braids:[2,-18.4,9.3],
  ...Object.fromEntries(bows.map(([f,x,z],i)=>['seal'+i,[f,x,z]])),
};
export const names={
  ballroom:['Ballroom doors','أبواب قاعة الرقص'],waltz:['Rose Ballroom','قاعة الورد'],
  wardrobe:['Wardrobe & runway','خزانة الملابس والمنصّة'],braids:['Style & Braids','الأناقة والضفائر'],
  ...Object.fromEntries(bows.map((_,i)=>['seal'+i,['Hidden bow','الفيونكة المخفيّة']])),
};
export const insideBall=p=>p.floor===0&&p.x>3.25&&p.x<10.18&&p.z< -6.32&&p.z> -16.75;
export function byFestive(p,id){
  const [f,x,z]=festiveSpots[id];
  if(p.floor!==f)return false;
  if(id==='ballroom')return Math.abs(p.x-x)<2.28&&p.z> -6.32&&p.z< -3.71;
  if(id==='waltz')return insideBall(p);
  if(id==='wardrobe'||id==='braids'){
    return p.x< -13.3&&p.z>.4&&p.z<16.6&&(id==='wardrobe'?p.z<8.5:p.z>=8.5);
  }
  return (p.z-z)*bows[Number(id.at(-1))][3]>0&&Math.hypot(p.x-x,p.z-z)<1.52;
}
export function festiveGoal(id){
  const [,x,z]=festiveSpots[id];
  return [x,z+(id.startsWith('seal')?bows[Number(id.at(-1))][3]*1.14:
    ({ballroom:1.85,waltz:2.26,wardrobe:3.55,braids:3.3})[id])];
}
export const ballWalls=[
  [4.24,-6.3,2.06,.6],[9.18,-6.3,2.06,.6],
  [3.25,-7.13,.25,1.9],[3.25,-13.8,.25,6.02],[10.15,-11.57,.22,10.66],
];
// Leave an always open side passage to the library, even with the doors shut.
export const salonWalls=[
  [-18.54,.46,10.64,.24],[-13.3,2.03,.24,3.38],[-13.3,9.26,.24,5.72],
  [-13.3,15.83,.24,1.97],[-20.48,8.5,6.62,.22],[-13.87,8.5,1.14,.22],
];
export function festiveWalls(block,rise){
  for(const row of ballWalls)block(...row,0,rise);
  block(6.7,-15.78,6.7,1.94,0,rise);
  for(const i of [0,1]){
    const x=tableX(i);
    block(x,-13.61,1.23,1.21,0,1.93);
    // Each chair occupies the narrow gap behind the existing table.
    block(x,-14.56,1.09,.76,0,2.23);
  }
  block(6.7,-14,1.34,1.15,0,1.83);
  for(const row of salonWalls)block(...row,2*rise,rise);
  block(-18.4,1.39,7.89,1.76,2*rise,3.9);
  block(-23.37,5.19,.89,4.84,2*rise,3.95);
  for(const side of [-1,1])block(-18.4+side*1.929,8.98,.735,.583,2*rise,3.07);
  block(-18.4,9.48,3.03,1.55,2*rise,3.3);
  block(-21.97,10.66,1.61,1.97,2*rise,3.1);
  const gate=block(6.7,-6.3,2.89,.26,0,rise);
  const state={amount:0,passable:false,update(open,p,pet,dt,still){
    const occupied=q=>q&&Math.abs(q.y)<.45&&Math.abs(q.x-6.7)<1.97&&Math.abs(q.z+6.3)<.72;
    const target=Number(open||state.passable&&(occupied(p)||occupied(pet)));
    state.amount=still?target:state.amount+Math.sign(target-state.amount)*Math.min(dt*1.18,Math.abs(target-state.amount));
    state.passable=state.amount===1;
    gate.h=state.passable?0:rise;gate.camera=!state.passable;
  }};
  return state;
}
const pick=(x,n=3,fallback=0)=>Number.isInteger(x)&&x>=0&&x<n?x:fallback;
export const recipeId=i=>pick(i,3,null);
export function keepRecipe(data){
  if(!data.cafe?.served||recipeId(data.cafe.order)===null)return false;
  data.recipe=data.cafe.order;return true;
}
export const ballSave=s=>({
  open:s?.open===true,curtain:s?.curtain===true,party:s?.party===true,
  places:[0,1].map(i=>placeSave(s?.places?.[i],i)),
  flowers:[0,1].map(i=>pick(s?.flowers?.[i],3,-1)),ribbon:s?.ribbon===true,
  bows:pick(s?.bows,32),chair:s?.bows===31?pick(s?.chair):0,
});
export const chairAngle=s=>[0,-.66,.66][s.chair];
export function collect(s,n){
  if(!Number.isInteger(n)||n<0||n>=bows.length||s.bows&1<<n)return false;
  s.bows|=1<<n;return true;
}
export function moveChair(s,open){
  if(s.bows!==31||!open)return false;
  s.chair=(s.chair+1)%3;return true;
}
export const steps=[0,2,1];
export const tileX=i=>6.7+(i-1)*1.62;
export function beat(s,v,i){
  if(!['dance','seated'].includes(v.view)||v.count>=3)return false;
  v.miss=steps[v.count]!==i;
  if(v.miss)return false;
  v.count++;v.beat=i;
  if(v.count===3)s.ribbon=true;
  return true;
}
