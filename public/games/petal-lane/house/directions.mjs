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
      // A 40 cm grid step on the front stairs rises exactly 16 cm.
      // Rounding must not turn a tread into a wall and send walkers west.
      if(f===0&&pz(at)>16&&Math.abs(ground(px(at),pz(at))-ground(px(next),pz(next)))>.160001)continue;
      d[next]=d[at]+1;queue.push(next);
    }
  }
  // Look ahead along the field while the whole line is walkable. Aiming
  // at the third cell unconditionally cuts corners and alternates between
  // diagonals in a straight corridor. Keep one-cell probes for route audits.
  function visible(p,to){
    const dx=px(to)-p.x,dz=pz(to)-p.z;
    const count=Math.ceil(Math.hypot(dx,dz)/.12);
    let prev=index(p.x,p.z),clear=d[prev]>0;
    for(let i=1;i<=count;i++){
      const next=index(p.x+dx*i/count,p.z+dz*i/count);
      if(clear&&(d[next]<=0||!allowed(prev,next-prev)))return false;
      if(d[next]>0)clear=true;
      prev=next;
    }
    return clear;
  }
  return (p,info)=>{
    let at=index(p.x,p.z);
    if(d[at]<=0){
      let dist=Infinity;
      for(let i=0;i<queue.length;i++){
        const n=queue[i],v=(px(n)-p.x)**2+(pz(n)-p.z)**2;
        if(v<dist){dist=v;at=n}
      }
    }
    let aim=at;
    for(let j=0;j<(info?10:preview)&&d[at]>1;j++){
      let next=at,best=Infinity;
      for(const s of steps){
        const n=at+s;
        if(d[n]!==d[at]-1||!allowed(at,s))continue;
        const score=(px(n)-x)**2+(pz(n)-z)**2;
        if(score<best){next=n;best=score}
      }
      if(info&&j>0&&!visible(p,next))break;
      aim=at=next;
    }
    return [px(aim),pz(aim)];
  };
}
export function directions(plan){
  let key='',seek,side=0,lastId='';
  return (p,id,info)=>{
    const [f,x,z]=spots[id];
    if(lastId!==id){lastId=id;side=0}
    if(info)info.leg='room';
    if(p.z< -22.37){
      if(info)info.leg='terrace';
      // The path rises to the west, with both exits facing the castle.
      const x=f===-1?22:-22;
      if(Math.abs(p.x-x)<1.15)return [x,-20];
      if(p.z> -24&&Math.abs(p.x)>20.35)return [p.x,-26];
      return [x,-26];
    }
    if(p.flight){
      const s=p.flight,up=f>s.level;
      if(info)info.leg=up?'up':'down';
      return [s.center(clamp((s.start-p.z)/9,0,1)),up?s.end-.78:s.start+.78];
    }
    // Once unlatched, walk straight through the aperture at the selected
    // shelf. Other guides continue to use the existing lift and stairheads.
    if(plan.passage.passable&&Math.abs(p.x-stairX)<1.36){
      const z=p.z;
      if(p.floor===0&&z>=-13.24&&z<=-9&&f===-1){
        if(info)info.leg='secret';return [stairX,-8.4];
      }
      if(p.floor===-1&&z>=0&&z<=4.14&&f===0){
        if(info)info.leg='secret';return [stairX,-.6];
      }
      if(p.floor===0&&z>=-11.41&&z<=-9)return [stairX,-12.31];
      if(p.floor===-1&&z>=0&&z<=2.41)return [stairX,3.21];
    }
    let goal=[x,z+({service:1.42,alcove:-1.92,vanity:2.41,dream:0,calm:0,gate:0,nursery:3,talks:1.75,studio:-1.64,loft:2.24,poster:2.41,winter:2.32,sill:-1.93,grotto:-2.26,bed:3.18,musicBox:-2.27,storyShelf:-1.34,vaultShelf:1.48,salon:2.38,pins:2.38,post:-2.2,mailbox:-2.2,archive:2.54,library:2.4,desk:1.54,school:2,suite:1.87,telescope:1.91,garden:0,bridge:0,lanterns:0,clock:2.29,sundial:2.64,guest:0,fountain:0,swing:2.1}[id]??1.65)];
    if(Object.hasOwn(festiveSpots,id))goal=festiveGoal(id);
    if(Object.hasOwn(outings,id))goal=waypoint(id);
    if(id==='pantry')goal=[21.4,0];
    if(id==='fountain')goal=[x-3.52,z];
    if(id==='garden'&&p.floor===0&&p.z>34&&Math.abs(p.x)<2.7){
      if(info)info.leg='exit';
      return [0,38];
    }
    if(p.floor===0&&f===1){
      if(!side||Math.abs(p.x)>1.2)side=Math.sign(p.x)||Math.sign(x)||-1;
      const sx=side*6.25;
      if(info)info.leg='stairs';
      // At the invitation the player can stand flush against the desk,
      // inside the field's padded margin. Aim along its front until the
      // player clears the corner. Include the right edge where the letter
      // first becomes readable so the hint doesn't switch sides mid-step.
      const [,deskX,deskZ]=spots.desk;
      if(side<0&&p.x>deskX-2.1&&p.z>=deskZ+1.035&&Math.hypot(p.x-deskX,p.z-deskZ)<3.04)
        return [sx,p.z];
      if(p.z<8.8&&p.z>=7&&Math.abs(p.x-sx)<.73)return [sx,6.52];
      goal=[sx,7.77];
    } else if(p.floor!==f){
      if(info)info.leg='lift';
      goal=[lift.x,lift.stop];
    }
    const next=[p.floor,plan.passage.passable,plan.ball.passable,...goal].join('/');
    if(key!==next){key=next;seek=routeField(plan,p.floor,...goal)}
    return seek(p,info);
  };
}
