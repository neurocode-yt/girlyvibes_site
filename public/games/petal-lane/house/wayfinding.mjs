import {ink} from './atelier.mjs';
import {plaque} from './room-tools.mjs';
import {destinations,partitions,arches,gardenArches} from './floorplan.mjs';

const {cream,shell,brass,berry,blush,lilac,mint,gold}=ink;
const pi=Math.PI;
export function signRooms(k,floors,rise){
  const {inGroup,local,box,arch,bow,mesh,post,bloom,light,shade}=k;
  for(const [f,x,z,w,d] of partitions)inGroup(floors[f+1],()=>{
    local(x,f*rise,z,d>w?pi/2:0,()=>{
      const span=Math.max(w,d),panels=Math.ceil(span/1.8);
      box(0,2.4,0,span,4.8,.24,f===1?(x<0?lilac:mint):f===0?mint:f===2?blush:shell);
      for(const y of [.12,.85,1,4.48,4.7])box(0,y,0,span,.1,.32,y===1?brass:cream);
      for(let j=0;j<panels;j++){
        const u=span/panels,c=(j+.5)*u-span/2;
        for(const s of [-1,1]){
          box(c+s*(u/2-.12),2.74,0,.048,2.88,.27,cream);
          box(c,2.74+s*1.44,0,u-.19,.046,.27,cream);
        }
      }
    });
  });
  // Keep the numbered plaques readable when a walk is active. Their
  // decorative chevrons can then yield to the single live direction.
  const signs=[];
  const chevron=new THREE.Shape();
  chevron.moveTo(0,.26);
  for(const [x,y] of [[.45,-.04],[.39,-.14],[0,.11],[-.39,-.14],[-.45,-.04]])chevron.lineTo(x,y);
  const inlay=new THREE.ShapeGeometry(chevron);
  const finish=new THREE.MeshBasicMaterial({color:gold});
  for(const {id,f,en,ar,number,door:[x,z,dx,dz,w]} of destinations){
    const y=f===0&&z>20?-.96:f*rise;
    inGroup(floors[f+1],()=>local(x,y,z,Math.atan2(-dx,-dz),()=>{
      const width=Math.min(3.1,w-.22),inkColor=['#583958','#823850','#643d74','#903b59','#375557'][f+1];
      const texture=Art.texture(512,192,(g,W,H)=>{
        g.fillStyle=inkColor;g.fillRect(0,0,W,H);g.strokeStyle='#f0c77e';g.lineWidth=5;
        g.strokeRect(6,6,W-12,H-12);g.strokeRect(15,15,W-30,H-30);
        g.beginPath();g.arc(72,96,43,0,2*pi);g.stroke();g.textAlign='center';
        g.fillStyle='#fff0be';g.font='bold 44px Georgia';g.fillText(String(number).padStart(2,'0'),72,110);
        g.fillStyle='#fff9ef';g.font='bold 45px Georgia';g.fillText(en,309,80,350);
        g.direction='rtl';g.font='bold 40px sans-serif';g.fillText(ar,309,143,350);
      });
      const length=width*.375;
      const mat=new THREE.MeshBasicMaterial({map:texture});
      const plaqueMesh=mesh(new THREE.PlaneGeometry(width,length),mat,0,.044,.17+length/2,-pi/2);
      plaqueMesh.name='threshold-'+id;signs.push(plaqueMesh);
      const marker=new THREE.Mesh(inlay,finish);
      marker.position.y=length/2+.35;
      plaqueMesh.add(marker);
      plaqueMesh.marker=marker;
      const garden=gardenArches.includes(id);
      if(!garden&&!arches.includes(id))return;
      const top=garden?3.48:3.64;
      if(!garden)box(0,4.19,0,w,1.22,.23,shell);
      arch(0,0,0,w,top,cream,.21);arch(0,0,.108,w-.14,top-.11,brass,.055);
      for(const s of [-1,1]){
        const u=s*w/2;
        post(u,1,0,.124,2,cream);shade(u,0,0,.72,.72);
        for(const h of [.14,.26,1.79,1.95])post(u,h,0,.155,.078,brass);
        light(u,2.19,.18,.68);
        if(garden)for(let j=0;j<6;j++)bloom(u+.085*Math.cos(j*2),1.75-.25*j,.119,.12,j%2?blush:berry);
      }
      if(!garden){
        plaque(k,0,4.08,.14,2.48,en,ar,inkColor);
        bow(0,4.51,.155,.53,berry);
      }else bow(0,top,.12,.72,berry);
    }));
  }
  // Complete the service passage and the two side exits on the gallery.
  for(const [f,x,z,w,angle=pi/2] of [[0,19,11.9,2.7,0],[0,12.9,6.19,2.98],[1,-10.3,-12.83,3.1],[1,10.3,-12.83,3.1]]){
    inGroup(floors[f+1],()=>local(x,f*rise,z,angle,()=>{
      box(0,4.2,0,w,1.2,.24,shell);
      arch(0,0,0,w,3.7,cream,.16);arch(0,0,.11,w-.1,3.62,brass,.047);
    }));
  }
  return signs;
}
