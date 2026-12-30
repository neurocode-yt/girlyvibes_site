import {ink} from './atelier.mjs';
import {creativeSpots,creativeTitles,partitions} from './creative-plan.mjs';
import {plaque} from './room-tools.mjs';

export function creativeWalls(k,floors,rise){
  const {local,box,arch,bow,post,inGroup,light}=k;
  const {cream,brass,shell,berry,blush,oak,mint,lilac}=ink;
  for(const [id,{segments,doors}] of Object.entries(partitions)){
    const f=creativeSpots[id][0],y=f*rise;
    const c={studio:blush,talks:0xd4909e,loft:lilac}[id];
    inGroup(floors[f+1],()=>{
      for(const [x,z,w,d] of segments)local(x,y,z,d>w?Math.PI/2:0,()=>{
        const length=Math.max(w,d),n=Math.ceil(length/1.64);
        box(0,2.4,0,length,4.8,.246,c);
        for(const h of [.09,1.04,1.16,4.46,4.59,4.73])box(0,h,0,length,.09,.307,h===1.16||h===4.46?brass:cream);
        for(let i=0;i<n;i++){
          const s=length/n,u=(i+.5)*s-length/2;
          for(const sign of [-1,1])for(const [a,b] of [[.55,.349],[2.8,1.35]]){
            box(u+sign*(s/2-.08),a,0,.038,b*2,.27,shell);
            box(u,a+sign*b,0,s-.12,.042,.27,shell);
          }
        }
      });
      for(const [x,z,angle] of doors)local(x,y,z,angle,()=>{
        box(0,4.15,0,2.86,1.3,.27,c);
        arch(0,0,0,2.64,3.71,cream,.235);arch(0,0,.127,2.5,3.58,brass,.058);
        for(const s of [-1,1]){
          post(s*1.35,1.1,0,.135,2.2,cream);
          for(const h of [.14,.27,2.03,2.15])post(s*1.35,h,0,.177,.068,brass);
          light(s*1.35,2.44,.183,.73);
          local(0,0,.2*s,s>0?0:Math.PI,()=>{
            box(0,4.04,0,2.48,.7,.08,brass);
            plaque(k,0,4.04,.055,2.37,...creativeTitles[id]);
            bow(0,4.48,.076,.56,id==='studio'?berry:mint);
          });
        }
      });
    });
  }
}
