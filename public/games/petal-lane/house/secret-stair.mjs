import {ink} from './atelier.mjs';
import {secretSpots,stairX,advancePart} from './secret-plan.mjs';
import {sign} from './post-room.mjs';
import {plaque} from './post-art.mjs';
import {frameCamera} from './pavilion.mjs';
import {bridgeBox} from './bridge-box.mjs';

const T=THREE,pi=Math.PI;
const {brass,gold,cream,white,berry,velvet,blush,oak,mint,lilac,pink,shell}=ink;
const cedar=0x764248,teal=0x30625f,blue=0x303850,mahogany=0x502f40;
const ease=u=>T.MathUtils.smoothstep(u,0,1);
export function buildPassage(kit,floors,rise,plan){
  const {group,inGroup,local,box,post,pearl,mesh,arch,light,glow,bloom,beam,hoop,bow}=kit;
  const part=(parent,...xyz)=>{let g;inGroup(parent,()=>g=group(...xyz));return g};
  const hinges=[],marks=[],targets=[];
  function target(parent,id,name,x,y,z,w,h,tilt=0){
    const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({visible:false,side:T.DoubleSide}));
    m.position.set(x,y,z);m.rotation.x=tilt;m.userData.action=[id,name];parent.add(m);targets.push(m);
  }
  function star(){
    const shape=new T.Shape();
    for(let i=0;i<10;i++){
      const a=pi*i/5,r=i%2?.054:.119;
      shape[i?'lineTo':'moveTo'](r*Math.sin(a),r*Math.cos(a));
    }
    shape.closePath();return new T.ExtrudeGeometry(shape,{depth:.016,bevelEnabled:false});
  }
  const emblem=star(),lamp=new T.MeshBasicMaterial({color:0xffeeac});
  const ornamental=new T.MeshLambertMaterial({color:brass});
  const rand=Art.random(512);
  for(const id of ['vaultShelf','storyShelf']){
    const [f,x,z]=secretSpots[id],y=f*rise;
    const door=part(floors[f+1],x,y,z);door.rotation.y=f===0?pi:0;
    inGroup(door,()=>{
      // The rear is solid on this storey. The actual floor aperture is
      // cut only under the flight, leaving a landing behind each hinge.
      box(0,2.4,-13.08,2.908,4.8,.334,teal);
      // A rose compass in the blind end gives the player a landmark.
      for(const r of [.81,.91,1.103])hoop(0,2.143,-12.854,r,r<1?gold:cream);
      for(let k=0;k<16;k++){
        const a=k*pi/8,u=Math.cos(a),v=Math.sin(a);
        pearl(u*1.009,2.143+v*1.009,-12.828,.068,k%2?pink:brass);
        beam(.34*u,2.143+.34*v,-12.83,.788*u,2.143+.788*v,-12.83,.023,brass);
      }
      bloom(0,2.143,-12.786,.431,blush);
      for(const sign of [-1,1]){
        const u=1.445*sign;
        box(u,2.4,-6.54,.256,4.8,13.48,teal);
        for(const h of [.15,.33,1.17,4.52,4.738])box(u,h,-6.54,.302,.074,13.46,h===.33?brass:cream);
        for(let j=0;j<7;j++){
          const v=-.92-j*1.88;
          box(u+sign*.145,2.786,v,.047,2.946,1.684,0x527c73);
          for(const k of [-1,1]){
            box(u+sign*.18,2.78,v+k*.804,.032,2.8,.023,brass);
            box(u+sign*.18,2.78+k*1.392,v,.032,.026,1.631,brass);
          }
          local(u+sign*.197,0,v,sign*pi/2,()=>{
            hoop(0,2.8,0,.482,brass);bloom(0,2.803,.052,.228,j%2?blush:cream);
          });
        }
        post(u,2.041,.237,.168,4.082,cream);
        for(const h of [.07,.232,3.36,3.52,3.878])post(u,h,.237,.194,.087,brass);
        light(u,2.19,.421,.687);glow(u,2.38,.47,.93);
      }
      box(0,4.106,0,2.89,1.41,.418,mahogany);
      for(const h of [3.407,3.52,4.49,4.69])box(0,h,.057,3.249,.084,.477,h<4?brass:cream);
      arch(0,0,.145,2.781,4.64,cream,.106);
      sign(kit,plaque('Three stars','ثلاث نجمات'),0,3.911,.33,2.23);
      bow(0,4.41,.349,.438,gold);
      for(const a of [-1,1]){
        box(a*.72,.011,.668,1.33,.021,.039,gold);
        beam(a*.72,.027,.668,a*.47,.027,.886,.026,brass);
      }
    });
    for(const side of [-1,1]){
      // Each door leaf carries its own spines, shelves, seals and handle.
      const g=part(door,side*1.28,0,0);
      hinges.push({g,side});
      const mid=-side*.64;
      inGroup(g,()=>{
        box(mid,1.706,-.139,1.28,3.372,.081,mahogany);
        for(const u of [-.594,.594]){
          box(mid+u,1.7,.012,.083,3.382,.357,cedar);
          box(mid+u,1.7,.201,.018,3.32,.036,brass);
        }
        for(let i=0;i<7;i++){
          const h=.133+i*.529;
          box(mid,h,0,1.25,.061,.416,oak);box(mid,h,.206,1.236,.025,.021,gold);
          if(i===6)break;
          for(let j=0;j<7;j++){
            const v=.289+rand()*.166,u=mid+.151*(j-3),cz=.042+rand()*.023;
            if(i===3&&Math.abs(side*1.28+u)<.573)continue;
            box(u,h+.034+v/2,cz,.139,v,.253,[berry,teal,blue,blush,mint,velvet,lilac][(i*4+j)%7]);
            for(const d of [.1,v-.02])box(u,h+d,cz+.131,.131,.021,.012,brass);
          }
        }
        box(-side*1.009,1.994,.078,.529,.442,.297,blue);
        beam(-side*1.122,1.162,.249,-side*1.122,1.568,.249,.033,brass);
        for(const h of [1.162,1.568])pearl(-side*1.122,h,.25,.063,gold);
        for(const u of [0,side*.36]){
          if(!u&&side===1)continue;
          const k=u-side*1.28+(u===0?.101:0),h=u===0?1.907:2.024;
          mesh(emblem,ornamental,k,h,.232);
          const gleam=mesh(emblem,lamp,k,h,.25);
          marks.push(gleam);
        }
      });
    }
    target(door,id,'unlock',0,1.714,.319,2.738,3.383);
  }
  // Warm lights trace the actual tread heights up the stairwell.
  const guide=part(floors[1],stairX,0,0);
  inGroup(guide,()=>{
    for(let j=0;j<8;j++){
      const t=(j+.5)/8,side=j%2?1:-1;
      local(side*1.283,rise*(t-1),-9*t,-side*pi/2,()=>{
        box(0,1.96,0,.315,.832,.097,cedar);
        light(0,1.747,.143,.627);glow(0,1.893,.21,.947);
        bloom(0,1.551,.169,.102,pink);
        for(const s of [-1,1]){
          for(let k=0;k<12;k++){
            const a=.524*k;
            pearl(s*.431+.239*Math.cos(a),1.994+.392*Math.sin(a),.014,.029,gold);
          }
          bloom(s*.431,1.99,.025,.136,j%2?cream:blush);
        }
      });
    }
  });
  const music=bridgeBox(kit,part,target,floors[2],rise);
  function update(dt,data,p,pet,v,reduced){
    const s=data.passage;
    const u=plan.passage.update(s,p,pet,dt,reduced);
    for(const {g,side} of hinges)g.rotation.y=-side*ease(u)*pi/2;
    marks.forEach(m=>m.visible=s.found);
    const changed=advancePart(v,dt,reduced,u);
    music.update(s,v,data.lang,dt,reduced);
    return changed;
  }
  function focus(camera,card,id){
    if(id==='musicBox')return music.focus(camera,card);
    const [f,x,z]=secretSpots[id],y=f*rise,dir=f===0?-1:1;
    frameCamera(camera,card,[x,y+2.022,z+dir*2.984],[x,y+2.04,z],3.992,4.68);
  }
  function touch(camera,e,id,v){
    const ray=new T.Raycaster();camera.updateMatrixWorld();
    if(id==='musicBox'&&v.commands.pin&&music.kept.hit(camera,e)){v.commands.pin();return}
    for(const m of targets)m.updateWorldMatrix(true,false);
    ray.setFromCamera({x:e.clientX*2/innerWidth-1,y:1-e.clientY*2/innerHeight},camera);
    if(id==='musicBox'&&v.commands.entry){
      const row=music.kept.entry(ray);
      if(row>=0)v.commands.entry(row);
      return;
    }
    for(const {object} of ray.intersectObjects(targets,false)){
      const [page,action]=object.userData.action;
      if(id===page&&v.commands[action]){v.commands[action]();break}
    }
  }
  return {update,focus,touch,targets,hinges,music};
}
