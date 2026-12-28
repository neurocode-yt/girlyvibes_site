import {ink} from './atelier.mjs';
import {frameCamera} from './pavilion.mjs';
import {hotSpots,moveTo,ease,plaque} from './room-tools.mjs';

const {berry,cream,blush,brass,gold,velvet,pink,mint,oak}=ink;
const bronze=0xb46234,dusk=0x57304c,pi=Math.PI;
export function roseGate(k,connected){
  const {group,inGroup,box,beam,pearl,post,ball,bow,hoop,heart,arch,bloom,mesh}=k;
  const part=(p,...args)=>{let g;inGroup(p,()=>g=group(...args));return g};
  const gate=group(0,-.96,37),hits=hotSpots();
  const panel=part(gate,-4.72,0,.52),crest=part(panel,0,2.58,.22);
  // The bronze control at the gate and the full-size crest turn together.
  const entry=group(0,4.83,17.98),gem=group(0,4.83,18.37);
  inGroup(entry,()=>{
    bow(0,0,0,1.84,velvet);
    for(const s of [-1,1]){
      beam(.21*s,.06,.18,.88*s,.296,.18,.034,gold);
      pearl(.9*s,.304,.18,.084,brass);
    }
    hits.add(entry,'entry',0,0,.26,1.04);
  });
  inGroup(gem,()=>{
    hoop(0,0,0,.28,brass);
    k.use('heart',0,.04,.093,.31,.31,.31,0xffefa6,0,0,0,'light');
  });
  const handle=part(panel,-.35,1.07,.22),bell=part(panel,.92,2.08,.24);
  const shutter=part(panel,0,1.78,.132),arrow=part(panel,.23,2.17,.193);
  // This small panel sits outside the walkable opening of the arch.
  inGroup(panel,()=>{
    for(const s of [-1,1]){
      post(.695*s,1.38,0,.1,2.76,cream);pearl(.695*s,2.79,0,.122,brass);
      for(const y of [.23,.83,2.43])post(.695*s,y,0,.125,.073,brass);
      for(let j=0;j<4;j++)bloom(.61*s,.43+j*.39,.18,.088,j%2?pink:blush);
    }
    box(0,1.38,0,1.31,2.28,.175,berry);
    box(0,1.46,.091,1.02,1.9,.036,dusk);
    hoop(0,1.78,.151,.412,brass);
    heart(0,1.78,.114,.57,0xffefb7);
    plaque(k,0,.66,.143,1.09,'Rose Walk','طريق الورد');
    beam(.7,2.35,0,.92,2.35,.24,.037,brass);
    beam(.92,2.35,.24,.92,2.08,.24,.021,gold);
    hits.add(panel,'key',0,1.78,.18,.39);
    hits.add(panel,'bow',0,2.58,.29,.38);
    hits.add(panel,'bell',.92,1.75,.24,.265);
    hits.add(panel,'latch',-.06,1.07,.26,.29);
  });
  inGroup(shutter,()=>{
    heart(0,0,.026,.52,brass);heart(0,0,.058,.34,dusk);
    box(0,-.117,.094,.087,.22,.031,dusk);
  });
  inGroup(handle,()=>{
    beam(0,0,0,.69,0,0,.052,brass);pearl(0,0,.048,.091,gold);ball(.65,0,.05,.105,.09,.09,blush);
  });
  inGroup(crest,()=>{bow(0,0,0,.83,bronze);heart(0,.016,.13,.16,gold)});
  inGroup(arrow,()=>{for(const y of [-.09,.09])beam(.02,y,0,.23,0,0,.03,gold)});
  inGroup(bell,()=>{
    post(0,-.065,0,.033,.13,brass);
    mesh(new THREE.CylinderGeometry(.071,.176,.28,18),new THREE.MeshPhongMaterial({color:brass,shininess:40}),0,-.237,0);
    hoop(0,-.376,0,.182,gold,true);pearl(0,-.413,0,.063,bronze);
    beam(0,-.43,0,0,-.66,0,.013,cream);bow(0,-.66,0,.18,velvet);
  });
  const bay=part(gate,5.1,.015,3.3),arm=part(bay,.67,.68,.23);
  const pouch=part(bay,-.57,1.06,.34),lid=part(pouch,0,.195,-.124),ribbon=part(pouch,0,.23,.027);
  inGroup(bay,()=>{
    if(!connected){
      box(0,-.061,0,4.89,.13,4.3,cream);
      for(const x of [-1.29,1.29])post(x,.63,0,.066,1.26,brass);
      box(0,.66,-.34,2.68,.095,.12,brass);
      const bike=group();bike.rotation.y=pi/2;
      createBicycle(bike).update({riding:true,bike:Cycling.create()});
    }
    beam(-1.29,1.21,0,-.56,1.21,.29,.044,brass);
    beam(.67,.68,.23,1.29,.68,0,.038,brass);pearl(.67,.68,.265,.083,gold);
    hits.add(bay,'stand',.71,.47,.32,.43);
  });
  inGroup(arm,()=>{
    for(const s of [-1,1])beam(0,0,0,s*.24,-.61,0,.041,bronze);
    box(0,-.606,0,.62,.1,.16,berry);
  });
  inGroup(pouch,()=>{
    box(0,0,0,.83,.39,.31,oak);box(0,.19,0,.73,.034,.24,dusk);
    for(const s of [-1,1])box(.32*s,0,.161,.055,.38,.035,brass);
    bow(0,-.024,.187,.225,pink);
    hits.add(pouch,'pouch',0,0,.21,.32);
    hits.add(pouch,'take',0,.304,.13,.204);
  });
  inGroup(lid,()=>{box(0,.028,.144,.84,.078,.355,berry);box(0,-.051,.293,.114,.16,.072,brass)});
  inGroup(ribbon,()=>bow(0,.043,.106,.438,velvet));
  const ties=[];
  inGroup(gate,()=>{
    if(!connected){
      for(const s of [-1,1])post(3.45*s,2.15,0,.25,4.3,cream);
      arch(0,0,0,6.9,7.12,cream,.36);arch(0,0,.15,6.6,6.92,brass,.083);
      plaque(k,0,5.42,.12,4.32,'Maryam’s House','بيت مريم');
      bow(0,7.33,.32,1.32);
      box(0,-.111,3.64,6.58,.19,7.61,0xf8ccaa);
    }
    for(const s of [-1,1]){
      const id=s<0?'west':'east',x=2.54*s,c=s<0?pink:mint;
      beam(s*3.45,3.57,.22,x,3.57,.65,.05,brass);
      beam(x,3.57,.65,x,2.98,.65,.024,brass);
      post(x,2.57,.65,.3,.72,c,'light');
      for(const h of [2.19,2.96])post(x,h,.65,.39,.097,brass);
      for(let i=0;i<6;i++)post(x+.32*Math.cos(i*pi/3),2.56,.65+.32*Math.sin(i*pi/3),.022,.76,bronze);
      k.cone(x,3.13,.65,.47,.32,c);pearl(x,3.33,.65,.094,gold);
      const knot=group(x,2.19,1);
      inGroup(knot,()=>bow(0,0,0,.83,velvet));ties.push([id,knot]);
      hits.add(gate,id,x,2.5,.65,.61);
    }
  });
  // The visitor sees the actual second-floor east window, including its
  // planted sill. The working sash of the suite opposite stays unobstructed.
  const window=group(6.5,10.57,17.56),curtains=[];
  inGroup(window,()=>{
    beam(-1.72,2.39,0,1.72,2.39,0,.043,brass);
    const note=group(0,1.4,.04);
    inGroup(note,()=>{heart(0,0,0,.86,velvet);bow(0,.4,.04,.38,gold)});
    for(const s of [-1,1]){
      const g=group(s*1.39,2.35,.23);curtains.push(g);
      inGroup(g,()=>{
        for(let j=0;j<7;j++){
          const x=-s*(j+.5)*.204;
          ball(x,-.99,0,.179,1.18,.121,j%2?0xc55476:0xe68ca0,0,0,-s*.044,'silk');
          pearl(x,-2.077,.073,.047,gold);
        }
        bow(-s*.78,-1.32,.159,.43,blush);
      });
    }
  });
  let last=null,ring=0,clock=3,pull=0,turn=0,lever=0,flip=0,spread=0,prior;
  function update(s,v,dt,still){
    if(last!==v){last=v;ring=0}
    if(v?.ring&&ring!==v.ring){ring=v.ring;clock=0}
    clock+=dt;
    const snap=still||prior!==s;prior=s;
    const approach=(a,b)=>moveTo(a,+b,snap?1:dt*2.64);
    pull=approach(pull,s.latch);turn=approach(turn,s.bow);
    lever=approach(lever,s.stand);flip=approach(flip,s.pouch);
    handle.rotation.z=.68*ease(pull);shutter.position.x=.434*ease(pull);
    shutter.scale.setScalar(1-.7*ease(pull));
    entry.rotation.z=-.37*ease(turn);gem.visible=s.bow;
    crest.rotation.z=-.64*ease(turn);arrow.visible=turn>.62;
    bell.rotation.z=still?0:Math.sin(clock*13.52)*.69*Math.exp(-clock*1.65);
    arm.rotation.z=1.52*(1-ease(lever));lid.rotation.x=-1.87*ease(flip);
    ribbon.visible=s.ribbon==='pouch'&&flip>.36;
    for(const [id,knot] of ties)knot.visible=id===s.ribbon;
    spread=moveTo(spread,+(v?.view==='window'||clock<1.73),snap?1:dt*1.17);
    for(const edge of curtains)edge.scale.x=1-.69*ease(spread);
  }
  function focus(camera,card,v){
    const frames={
      castle:[[0,15.19,43.6],[0,10.09,18.42],49,27],
      entrance:[[0,4.02,27.8],[0,4.57,17.68],11.25,10.96],
      gate:[[-4.31,1.04,40.95],[-4.56,.67,37.68],2.57,3.08],
      bike:[[5.61,1.01,43.5],[5.1,-.12,40.48],3.27,2.04],
      peek:[[4.79,1.15,42.17],[4.53,.19,40.74],1.39,1.17],
      lanterns:[[0,2.52,43.74],[0,1.8,37.4],7.98,4.41],
      window:[[6.63,11.87,23.56],[6.5,12.07,17.75],5.18,4.74],
    };
    frameCamera(camera,card,...frames[v.view]);
  }
  return {update,focus,hits,bell,entry,gem,curtains,arm,lid,ties};
}
