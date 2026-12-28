import assert from 'node:assert/strict';
import {carryReach,trayOrigin} from '../public/games/petal-lane/house/clearance.mjs';
import {makePlan,rise} from '../public/games/petal-lane/house/layout.mjs';

// Turn right beside the west studio jamb and both ways in a corner.
// At some angles a fully retracted tray used to overlap the wall.
const level=2*rise,low=level+.96,high=level+1.36;
const plan=makePlan(),jamb=plan.walls.find(w=>w.x===12.4&&w.z===8.99);
assert(jamb);
const corner={walls:[
  {x:0,z:-.1,d:.2,w:5,h:4,y:level},
  {z:0,x:-.1,w:.2,d:5,h:4,y:level},
]};
let corrected=0,checked=0;
for(const [room,x,z] of [[plan,12.65666666666667,10.64],[corner,.36,.36],[corner,.36,.4],
  [corner,.393,.36],[corner,.36,1.2],[corner,1.2,.36],[corner,.9,.9]]){
  const p=Object.freeze({x,z,floor:2,y:level});
  for(let i=0;i<720;i++){
    const a=i*Math.PI/360,c=Math.abs(Math.cos(a)),s=Math.abs(Math.sin(a));
    const rx=.354*c+.207*s,rz=.354*s+.207*c;
    const dx=.374*Math.sin(a),dz=.374*Math.cos(a);
    const direct=carryReach(room,p,dx,dz,rx,rz,low,high,false);
    const q=direct?p:trayOrigin(room,p,rx,rz,low,high,false);
    if(q!==p)corrected++;
    assert(Math.hypot(q.x-p.x,q.z-p.z)<.061);
    if(x===.9)assert.equal(q,p);
    const reach=carryReach(room,q,dx,dz,rx,rz,low,high,false);
    assert(reach>=0&&reach<=1);
    for(const w of room.walls){
      if(w.h<=0||w.y>=high||w.y+w.h<=low)continue;
      for(const t of [0,reach/2,reach]){
        assert(Math.abs(q.x+dx*t-w.x)>=w.w/2+rx-1e-6||
          Math.abs(q.z+dz*t-w.z)>=w.d/2+rz-1e-6,'tray clearance at '+[x,z,i,t]);
      }
    }
    checked++;
  }
}
assert(corrected>0);
console.log(checked,'turns at the Studio and corner,',corrected,'pose corrections. Walker positions unchanged.');
