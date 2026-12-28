import {festiveSpots,festiveGoal} from './festive-plan.mjs';
import {outings,waypoint} from './outings-plan.mjs';
import {stairX,secretFlight} from './secret-plan.mjs';
import {onRoof} from './roof-plan.mjs';
import {spots,flights,lift,rise,ground,clamp} from './layout.mjs';

// Build a small distance field only when the chosen room or the level changes.
// All arrow targets are on the player's side of the furniture. A straight line
// through the desk, rail or gallery void is never a shortcut.
const unit=.4,cols=121,rows=151;
const px=i=>(i%cols-60)*unit, pz=i=>(Math.floor(i/cols)-58)*unit;
const index=(x,z)=>Math.round(x/unit)+60+(58+Math.round(z/unit))*cols;
const steps=[1,-1,-cols,cols,cols+1,cols-1,-cols+1,-cols-1];
export function routeField(plan,f,x,z,preview=3){
  const d=new Int16Array(rows*cols);d.fill(-1);
  const walls=plan.walls.filter(w=>f*rise>=w.y-.06&&f*rise<w.y+w.h-.01);
  const stairs=flights.concat(secretFlight).filter(s=>f===s.level||s.level+1===f);
  for(let i=0;i<d.length;i++){
    const X=px(i),Z=pz(i);
    if(Math.abs(X)>23.31||Z<(f<=0?-22.38:-16.32)||Z>(f===0?36.36:f===2?20.8:f===3?28:16.32))continue;
    if(f===3&&!onRoof(X,Z))continue;
    if(f===0&&Z>18.68&&Z<21.9&&(Math.abs(X)>3.13&&Math.abs(X+6.9)>1.42))continue;
    if(f===0&&Z>21.84&&Z<28.23&&Math.abs(Math.abs(X+6.9)-1.88)<.6)continue;
    if(f===1&&Z>-2.01&&Math.abs(X)<10.65)continue;
    if(f===2&&Z>16.5&&Math.abs(X)>8.52)continue;
    if(stairs.some(s=>Z<s.start+.24&&Z>s.end-.24&&
        Math.abs(X-s.center(clamp((s.start-Z)/9,0,1)))<s.width/2+.42))continue;
    if(walls.some(w=>Math.abs(w.x-X)<w.w/2+.44&&Math.abs(w.z-Z)<w.d/2+.44))continue;
    d[i]=0;
  }
  const end=index(x,z),queue=[end];d[end]=1;
  function allowed(i,s){
    if(Math.abs(s)<cols-1||Math.abs(s)===cols)return true;
    const v=Math.sign(s)*cols;
    return d[i+v]!==-1&&d[i+s-v]!==-1;
  }
  for(let i=0;i<queue.length;i++){
    const at=queue[i];
    for(const step of steps){
      const next=at+step;
      if(d[next]!==0||!allowed(at,step))continue;
      if(f===0&&pz(at)>16&&Math.abs(ground(px(at),pz(at))-ground(px(next),pz(next)))>.16)continue;
      d[next]=d[at]+1;queue.push(next);
    }
  }
  return p=>{
    let at=index(p.x,p.z);
    if(d[at]<=0){
      let dist=Infinity;
      for(let i=0;i<queue.length;i++){
        const n=queue[i],v=(px(n)-p.x)**2+(pz(n)-p.z)**2;
        if(v<dist){dist=v;at=n}
      }
    }
    for(let j=0;j<preview&&d[at]>1;j++){
      let next=at,best=Infinity;
      for(const s of steps){
        const n=at+s;
        if(d[n]!==d[at]-1||!allowed(at,s))continue;
        const score=(px(n)-x)**2+(pz(n)-z)**2;
        if(score<best){next=n;best=score}
      }
      at=next;
    }
    return [px(at),pz(at)];
  };
}
export function directions(plan){
  let key='',seek;
  return (p,id)=>{
    const [f,x,z]=spots[id];
    if(p.z< -22.37){
      // The path rises to the west, with both exits facing the castle.
      const x=f===-1?22:-22;
      if(Math.abs(p.x-x)<1.15)return [x,-20];
      if(p.z> -24&&Math.abs(p.x)>20.35)return [p.x,-26];
      return [x,-26];
    }
    if(p.flight){
      const s=p.flight,up=f>s.level;
      return [s.center(clamp((s.start-p.z)/9,0,1)),up?s.end-.78:s.start+.78];
    }
    // Once unlatched, walk straight through the aperture at the selected
    // shelf. Other guides continue to use the existing lift and stairheads.
    if(plan.passage.passable&&Math.abs(p.x-stairX)<1.36){
      const z=p.z;
      if(p.floor===0&&z>=-13.24&&z<=-9&&f===-1)return [stairX,-8.4];
      if(p.floor===-1&&z>=0&&z<=4.14&&f===0)return [stairX,-.6];
      if(p.floor===0&&z>=-11.41&&z<=-9)return [stairX,-12.31];
      if(p.floor===-1&&z>=0&&z<=2.41)return [stairX,3.21];
    }
    let goal=[x,z+({service:1.42,alcove:-1.92,vanity:2.41,dream:0,calm:0,gate:0,nursery:3,talks:1.75,studio:-1.64,loft:2.24,poster:2.41,winter:2.32,sill:-1.93,grotto:-2.26,bed:3.18,musicBox:-2.27,storyShelf:-1.34,vaultShelf:1.48,salon:2.38,pins:2.38,post:-2.2,mailbox:-2.2,archive:2.54,library:2.4,desk:1.54,school:2,suite:1.87,telescope:1.91,garden:0,bridge:0,lanterns:0,clock:2.29,sundial:2.64,guest:0,fountain:0,swing:2.1}[id]??1.65)];
    if(Object.hasOwn(festiveSpots,id))goal=festiveGoal(id);
    if(Object.hasOwn(outings,id))goal=waypoint(id);
    if(id==='pantry')goal=[21.4,0];
    if(id==='fountain')goal=[x-3.52,z];
    if(p.floor===0&&f===1){
      const sx=p.x>0?6.25:-6.25;
      if(p.z<8.8&&p.z>=7&&Math.abs(p.x-sx)<.73)return [sx,6.52];
      goal=[sx,7.77];
    } else if(p.floor!==f)goal=[lift.x,lift.stop];
    const next=[p.floor,plan.passage.passable,plan.ball.passable,...goal].join('/');
    if(key!==next){key=next;seek=routeField(plan,p.floor,...goal)}
    return seek(p);
  };
}
