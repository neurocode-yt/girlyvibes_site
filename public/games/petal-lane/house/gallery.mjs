import {gardenTable} from './paper-garden.mjs';
import {quietTank} from './quiet-tank.mjs';
import {ink} from './atelier.mjs';
import {windows} from './gallery-plan.mjs';

const {cream,berry,brass,lilac,oak,gold,blush,white}=ink;
export function gallery(k,floors,rise,curtains){
  const {box,post,pearl,group,inGroup,bloom,bow}=k;
  const parent=floors[2],upstairs=floors[3];
  function consoleAt(x,c){
    let root;
    inGroup(parent,()=>{root=group(x,rise,-15.6)});
    inGroup(root,()=>{
      k.contact(0,.012,0,4.16,2);
      box(0,.53,0,3.52,.81,1.31,c);
      for(const side of [-1,1]){
        for(const z of [-.55,.55])post(side*1.62,.21,z,.097,.42,brass);
        box(side*.866,.53,.669,1.644,.64,.044,cream);
        box(side*.866,.53,.696,1.53,.524,.021,c);
        pearl(side*.257,.54,.734,.061,gold);
        bloom(side*.925,.518,.72,.238,blush);
      }
      box(0,.91,0,3.71,.06,1.5,brass);
      box(0,.97,0,3.72,.09,1.53,cream);
    });
    return root;
  }
  const garden=gardenTable(k,consoleAt(-6.5,berry),upstairs,rise);
  const tank=quietTank(k,consoleAt(6.5,0x26757a),rise);
  let planner,boxes;
  inGroup(upstairs,()=>{
    planner=group(-2.87,rise*2+1.018,.18);
    inGroup(planner,()=>{
      box(0,0,0,.49,.046,.62,lilac);box(0,.028,0,.426,.023,.53,cream);
      for(let i=0;i<5;i++){
        box(.021,.043,(i-2)*.085,.264,.008,.016,berry);
        pearl(-.152,.045,(i-2)*.085,.024,brass);
      }
      bow(.117,.046,-.23,.121);
    });
    boxes=group();
    inGroup(boxes,()=>{
      for(const x of [-8.25,-4.75]){
        box(x,rise*2+.627,17.42,1.29,.37,.36,white);
        box(x,rise*2+.814,17.42,1.36,.079,.4,cream);
        for(let j=-2;j<=2;j++){
          const y=rise*2+1+.056*Math.cos(j*2);
          post(x+j*.25,y-.116,17.42,.021,.29,0x509663);
          bloom(x+j*.25,y,17.41,.196,white);
        }
      }
    });
  });
  // Recolour these dedicated instances without changing any shared material
  // or overwriting the bedding swatch, including after a guest switch.
  const originals=new WeakMap();
  function tintGroup(g,choice){
    if(!g?.children.length||g.userData.choice===choice)return;
    g.userData.choice=choice;
    const c=new THREE.Color(),accent=[0xff98ab,0xba9fed,0x81d8ba][choice];
    for(const part of g.children){
      if(!part.instanceColor)continue;
      if(!originals.has(part))originals.set(part,part.instanceColor.array.slice());
      const original=originals.get(part);
      for(let i=0;i<part.count;i++){
        c.fromArray(original,i*3);
        if(choice>=0&&[white,0xcb5677,ink.pink].includes(c.getHex())){
          c.set(accent);if(i%2)c.lerp(new THREE.Color(white),.34);
        }
        part.setColorAt(i,c);
      }
      part.instanceColor.needsUpdate=true;
    }
  }
  function update(data,v,dt,still){
    const choice=windows.indexOf(data.welcome?.window);
    planner.visible=data.welcome?.goal==='school'||data.routine.some(i=>i!==null);
    boxes.visible=choice>=0;
    tintGroup(curtains,choice);tintGroup(boxes,choice);
    garden.update(data,dt,still);
    return tank.update(data.calm,v?.id==='calm'?v:null,dt,still);
  }
  function focus(camera,card,v){
    if(v.id==='calm')tank.focus(camera,card);
    else garden.focus(camera,card,v);
  }
  const hits={dream:garden.hits,calm:tank.hits,printWall:garden.wallHits};
  return {update,focus,hits,garden,tank,planner,boxes,curtains};
}
