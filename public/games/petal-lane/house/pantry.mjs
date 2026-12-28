import {ink} from './atelier.mjs';
import {eastWall,pantryMotion,linens} from './pantry-plan.mjs';
import {frameCamera} from './pavilion.mjs';

const {mint,berry,oak,gold,cream,brass,lilac,leaf,pink,blush,white,dark}=ink;
const pi=Math.PI;
export const thread={lilac,rose:pink,mint};

export function pantryCamera(camera,card,detail){
  const [at,target,w,h]=({
    drawer:[[21.74,1.83,0],[22.87,.89,0],2.32,1.28],
    door:[[20.55,.93,0],[23.36,.48,0],2.97,1.44],
    window:[[20.67,2.56,0],[24,2.62,0],4.57,3.48],
    bay:[[18.88,2.12,0],[23.64,2.12,0],5.21,4.88],
  })[detail];
  frameCamera(camera,card,at,target,w,h);
}

export function makePantry(kit,floor,beads){
  const {box,group,inGroup,ball,post,beam,mesh,hoop,pearl,local,bow,bloom,shade}=kit;
  const child=(g,...pos)=>{let node;inGroup(g,()=>{node=group(...pos)});return node};
  const bay=child(floor,eastWall,0,0);
  bay.rotation.y=-pi/2;
  const glaze=new THREE.MeshPhongMaterial({color:0x98dbee,transparent:true,opacity:.18,
    map:kit.finishes.glass.map,specular:0x7690a3,shininess:72,depthWrite:false,side:THREE.DoubleSide});
  const pane=new THREE.PlaneGeometry(1.448,2.40);
  const doors=[],windows=[],cloths={};
  inGroup(bay,()=>{
    // The wall is built around this opening. The live world is visible even
    // with the catches shut. Exterior flowers stay below the moving panes.
    box(0,1.186,0,3.82,.16,.69,cream);
    box(0,1.225,.232,3.69,.035,.25,brass);
    box(0,4.07,0,3.86,.16,.53,cream);
    box(0,4.18,.13,4.03,.09,.42,gold);
    box(0,2.63,-.043,.085,2.74,.127,oak);
    // Low brass guard on the room side. Both casements swing outside it.
    for(const u of [-1.56,-.78,0,.78,1.56]){
      post(u,1.482,.157,.018,.437,brass);
      pearl(u,1.707,.157,.035,gold);
    }
    for(const y of [1.368,1.667])beam(-1.58,y,.157,1.58,y,.157,.016,brass);
    for(let i=-5;i<=5;i++)hoop(.265*i,1.518,.157,.126,brass);
    for(const side of [-1,1]){
      box(side*1.69,2.63,0,.18,2.82,.46,cream);
      box(side*1.611,2.63,.212,.048,2.83,.048,brass);
      for(let j=0;j<6;j++){
        const u=side*(1.74+j*.079),c=j%2?0xc75581:0xe87f94;
        ball(u,3.32,.36,.126,.921,.127,c,0,0,-side*.138,'silk');
        ball(u,1.931,.36,.123,.64,.133,c,0,0,side*.132,'silk');
      }
      bow(1.99*side,2.481,.53,.5,brass);
      for(const y of [1.48,3.78])post(side*1.55,y,-.17,.041,.204,brass);
    }
    beam(-2.3,4.24,.33,2.3,4.24,.33,.044,brass);
    for(let i=-7;i<=7;i++){
      const t=i/7;
      ball(t*1.69,4.093-.16*(1-t*t),.36,.203,.165,.147,i%2?berry:pink);
      pearl(t*1.69,3.93-.16*(1-t*t),.393,.036,gold);
    }
    bow(0,4.05,.49,.64,brass);
    box(0,.77,-.45,3.42,.39,.56,oak);
    box(0,.936,-.45,3.55,.09,.68,mint);
    for(let i=-7;i<=7;i++){
      const u=.21*i,h=1.014+Math.cos(i*2)*.1;
      ball(u,.988,-.48,.21,.154,.21,leaf);
      bloom(u,h,-.31,.102,[white,pink,blush][(i+9)%3]);
    }
    // Fixed frame and side pigeonholes flank the moving fronts.
    shade(0,.008,.53,4.4,1.6);
    box(0,.552,.181,3.54,1.063,.086,dark);
    box(0,.082,.529,3.57,.147,.728,mint);
    box(0,.12,.875,3.52,.037,.096,brass);
    for(const u of [-1.73,-.866,.866,1.73])box(u,.591,.518,.08,1.009,.68,mint);
    for(const y of [.797,1.065])box(0,y,.542,3.5,.055,.72,cream);
    box(0,1.116,.526,3.688,.088,.862,mint);
    box(0,1.147,.946,3.64,.024,.043,brass);
    for(const s of [-1,1]){
      box(1.29*s,.455,.52,.819,.044,.64,mint);
      box(s*1.302,.928,.878,.757,.226,.058,mint);
      bloom(s*1.302,.93,.91,.082,white);
      for(const d of [-1,1]){
        ball(s*1.302+d*.14,.93,.911,.074,.023,.013,leaf,0,0,d*.25);
        pearl(s*1.302+d*.254,.93,.916,.018,brass);
      }
      for(let i=0;i<5;i++){
        post(1.292*s,.182+i*.046,.551,.24,.034,cream,'silk');
        hoop(1.292*s,.194+i*.046,.551,.24,gold,true);
      }
      for(let j=0;j<2;j++){
        const u=s*(1.14+.31*j);
        post(u,.584,.48,.118,.199,j?blush:lilac,'silk');
        post(u,.711,.48,.088,.057,oak);
        post(u,.68,.48,.129,.02,brass);
      }
      local(s*1.39,1.15,.644,0,()=>{
        ball(0,.162,0,.185,.187,.185,white,0,0,0,'silk');
        post(0,.308,0,.117,.08,brass);
        for(let i=-2;i<=2;i++){
          const u=i*.109,v=.55+Math.cos(i*2)*.1;
          beam(0,.26,0,u,v,0,.011,leaf);
          bloom(u,v,0,.1,i%2?pink:blush);
        }
      });
    }
    for(const y of [.2,.503]){
      box(0,y-.027,.513,1.616,.039,.575,cream);
      for(let i=-2;i<=2;i++){
        const u=i*.296;
        post(u,y,.54,.12,.019,white);
        ball(u,y+.094,.54,.107,.089,.106,(i+(y>.3?1:0))%2?blush:mint,0,0,0,'silk');
        post(u,y+.142,.54,.09,.038,cream);
        hoop(u,y+.16,.54,.088,brass,true);
        hoop(u+.101,y+.096,.54,.047,brass);
        pearl(u,y+.089,.648,.021,brass);
      }
      beam(-.81,y+.053,.752,.81,y+.053,.752,.013,brass);
    }
  });
  for(const side of [-1,1]){
    const sash=child(bay,side*1.548,1.307,-.161);
    windows.push({side,sash});
    inGroup(sash,()=>local(-side*.74,0,0,0,()=>{
      mesh(pane,glaze,0,1.307,0);
      if(beads)mesh(pane,beads,0,1.307,.011);
      for(const sign of [-1,1]){
        box(sign*.704,1.307,0,.071,2.615,.072,oak);
        box(sign*.655,1.307,.041,.019,2.515,.019,brass);
      }
      for(const y of [.042,.82,1.799,2.571])box(0,y,0,1.43,.079,.072,oak);
      box(0,1.306,0,.042,2.512,.044,cream);
      box(-side*.589,1.19,.082,.046,.201,.062,brass);
      pearl(-side*.59,1.25,.131,.038,brass);
    }));
    const pivot=child(bay,side*.81,.153,.89);
    doors.push({side,pivot});
    inGroup(pivot,()=>local(-side*.399,0,0,0,()=>{
      box(0,.303,0,.794,.596,.056,mint);
      box(0,.298,.035,.686,.49,.022,cream);
      box(0,.298,.049,.613,.426,.02,blush);
      for(const sign of [-1,1]){
        box(sign*.309,.3,.061,.018,.445,.022,brass);
        box(0,.3+sign*.22,.061,.639,.018,.022,brass);
      }
      bow(0,.325,.075,.275,berry);
      pearl(-side*.316,.35,.106,.047,brass);
    }));
  }
  const drawer=child(bay,0,.854,.875);
  inGroup(drawer,()=>{
    box(0,0,-.289,1.553,.045,.569,oak);
    for(const u of [-.766,.766])box(u,.071,-.279,.026,.151,.566,oak);
    box(0,.068,-.559,1.55,.143,.027,oak);
    box(0,.082,.017,1.623,.192,.064,mint);
    box(0,.082,.051,1.51,.149,.012,cream);
    for(const s of [-1,1])pearl(s*.46,.079,.108,.052,brass);
    for(let j=0;j<3;j++){
      const u=-.657+.103*j;
      ball(u,.056,-.424,.041,.022,.061,brass);
      beam(u,.058,-.427,u,.049,-.105,.012,gold);
      box(u,.055,-.166,.04,.032,.151,pink);
    }
  });
  linens.forEach((id,i)=>{
    const linen=child(drawer,-.173+.343*i,.056,-.28);
    inGroup(linen,()=>{
      box(0,0,0,.318,.064,.384,thread[id]);
      for(const s of [-1,1])box(0,.034,s*.14,.313,.006,.019,cream);
      box(0,.036,0,.048,.008,.377,brass);
    });
    cloths[id]=linen;
  });
  const motion=pantryMotion();
  return {doors,windows,drawer,update(dt,editor,room,reduced){
    const pose=motion(dt,editor,room.window,reduced);
    drawer.position.z=.875+pose.drawer;
    for(const {side,pivot} of doors)pivot.rotation.y=side*pose.door;
    for(const {side,sash} of windows)sash.rotation.y=-side*pose.window;
    for(const id of linens)cloths[id].visible=room.linen!==id;
  }};
}
