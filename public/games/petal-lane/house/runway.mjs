import {ink} from './atelier.mjs';
import {trim} from './ballroom.mjs';
import {frameCamera} from './pavilion.mjs';
import {plaque,moveTo,ease} from './room-tools.mjs';
import {salonWalls} from './festive-plan.mjs';
import {swatches} from './fitting-plan.mjs';
import {ribbonStudio} from './ribbons.mjs';

const T=THREE,pi=Math.PI,center=-18.4;
const {brass,gold,white,cream,berry,blush,pink,lilac,mint,velvet}=ink;
const iris=0x765580,plum=0x60365c;

// A private fitting copy shares the avatar rig but owns all its materials.
// It is created on the first fitting. Nothing is written to the street outfit.
function fittingMirror(parent){
  const model=new T.Group();
  parent.add(model);
  let trim;
  const animate=createCharacter(model,({head,bow,curls,palette,ruby,petal,hair,chestnut,puff,heart,group})=>{
    const hairParts=head.children.filter(o=>o.material===palette.get(hair)||o.material===palette.get(chestnut));
    const scarf=group(head);
    puff(scarf,ruby,0,.035,-.151,.57,.585,.548);
    for(const side of [-1,1]){
      puff(scarf,ruby,side*.429,-.092,.14,.133,.414,.207).rotation.z=side*.135;
      puff(scarf,petal,side*.156,-.402,.016,.346,.147,.407).rotation.z=side*.34;
    }
    const edge=new T.Mesh(new T.TorusGeometry(.452,.073,12,48),palette.get(ruby));
    edge.position.set(0,-.005,.216);scarf.add(edge);
    puff(scarf,petal,.309,-.545,-.088,.13,.287,.099).rotation.z=.392;
    heart(scarf,gold,.292,-.385,.377,.078);
    trim=d=>{
      palette.get(ruby).color.setHex(swatches[d.trim][4]);
      palette.get(petal).color.setHex(swatches[d.trim][5]);
      scarf.visible=d.scarf;bow.visible=!d.scarf;
      for(const {tail} of curls)tail.visible=!d.scarf;
      for(const part of hairParts)part.visible=!d.scarf;
    };
  });
  // The runway has its own contact shadow.
  return {model,show(avatar,d,turn,time){
    animate({...avatar,style:{...avatar.style,look:swatches[d.dress][2],hat:d.scarf?'none':avatar.style.hat},
      x:0,y:.058,z:0,ground:.058,firstPerson:false,seated:false,carryGrip:null,time,
      facing:turn,gait:0,dash:0,speed:0,stride:0,turn:0});
    for(const o of model.children)if(o.isMesh&&o.position.y===.06)o.visible=false;
    trim(d);
  }};
}

function hanger(k,swatch){
  const {beam,hoop,ball,mesh,pearl,bow}=k;
  const [,,,silk,sash,ribbon]=swatch;
  hoop(0,.92,0,.114,brass);
  for(const s of [-1,1]){
    beam(0,.812,0,s*.526,.587,0,.038,brass);
    ball(s*.344,.505,0,.166,.167,.185,silk,0,0,s*.43,'silk');
    ball(s*.171,.584,0,.185,.061,.206,cream,0,0,-s*.42);
  }
  ball(0,.351,0,.318,.351,.213,silk,0,0,0,'silk');
  const skirt=mesh(new T.CylinderGeometry(.26,.612,.882,36),new T.MeshPhongMaterial({color:silk}),0,-.292,0);
  skirt.scale.z=.44;
  for(let j=0;j<26;j++){
    const a=pi*j/13,x=Math.sin(a),z=Math.cos(a);
    ball(.581*x,-.704,.254*z,.098,.059,.046,ribbon);
    pearl(.535*x,-.532,.24*z,.026,gold);
  }
  ball(0,.154,0,.31,.087,.236,sash);
  bow(0,.145,.223,.308,ribbon);
  for(let j=0;j<3;j++)pearl(0,.292+j*.092,.216,.025,gold);
}
export function fashion(k,floor,rise,hits){
  const {group,inGroup,mesh,ball,box,beam,post,light,glow,hoop,arch,shade,pearl,bloom,bow}=k;
  let room,rail,mirror,stage,studio;
  const base=2*rise,clothes=[],gems=[];
  inGroup(floor,()=>room=group(0,base,0));
  inGroup(room,()=>{
    trim(k,salonWalls,0xeccbdc);
    for(const [z,en,ar] of [[5.05,'Wardrobe','خزانة الملابس'],[13.48,'Style & Braids','الأناقة والضفائر']]){
      const frame=group(-13.3,0,z);frame.rotation.y=pi/2;
      inGroup(frame,()=>{
        arch(0,0,0,2.68,4.02,cream,.179);
        for(const x of [-1.41,1.41]){
          light(x,2.11,.27,.86);glow(x,2.51,.36,1.4);
        }
        plaque(k,0,3.8,.161,2.52,en,ar,'#653a63');
      });
    }
    arch(-15.805,0,8.5,2.714,3.99,cream,.154);
    bow(-15.805,3.991,8.588,.604,iris);
    const cabinet=group(center,0,1.15);
    inGroup(cabinet,()=>{
      box(0,2.13,-.344,7.87,4.09,.34,plum);
      for(const s of [-1,1]){
        box(s*3.828,2.09,.23,.236,4.15,1.28,cream);
        k.column(s*3.824,0,.826,4.163,.167);
      }
      for(const y of [.141,.784,3.525,4.12]){
        box(0,y,.224,7.88,.129,1.2,cream);
        box(0,y,.852,7.883,.045,.083,brass);
      }
      for(let i=0;i<3;i++){
        const x=(i-1)*2.38;
        box(x,2.158,-.152,2.3,2.68,.076,iris);
        arch(x,.79,-.076,2.187,2.562,brass,.058);
        for(const s of [-1,1]){
          box(x+s*.59,.458,.512,1.121,.506,.54,blush);
          box(x+s*.59,.458,.779,.946,.339,.047,white);
          pearl(x+s*.59,.458,.836,.067,brass);
        }
        for(let j=-2;j<=2;j++)bloom(x+j*.421,3.823,0,.139,[blush,lilac,mint][i]);
        gems.push(mesh(new T.OctahedronGeometry(.13),new T.MeshBasicMaterial({color:gold}),x,.944,.866));
      }
      rail=group();
      inGroup(rail,()=>{
        beam(-3.668,3.106,0,3.668,3.106,0,.043,brass);
        for(let i=0;i<3;i++){
          const outfit=group((i-1)*2.38,2.18,0);
          inGroup(outfit,()=>hanger(k,swatches[i]));
          hits.wardrobe.add(outfit,'pick'+i,0,.012,0,.826);
          clothes.push(outfit);
        }
        hits.wardrobe.add(rail,'rail',0,3.11,0,.58);
      });
    });
    // The mirror faces east along the pearl-edged carpet.
    mirror=group(-23.37,0,5.19);mirror.rotation.y=pi/2;
    inGroup(mirror,()=>{
      box(0,1.966,-.105,4.81,3.931,.294,iris);
      const glass=new T.SphereGeometry(1,58,32);
      mesh(glass,new T.MeshPhongMaterial({color:brass}),0,2.03,.072).scale.set(1.668,1.796,.12);
      mesh(glass,new T.MeshPhongMaterial({color:0xb7d7e7}),0,2.03,.132).scale.set(1.576,1.696,.122);
      for(let i=0;i<40;i++){
        const a=i*pi/20;pearl(1.65*Math.sin(a),2.03+1.774*Math.cos(a),.192,.049,0xffeda9,'light');
      }
      bow(0,3.784,.24,.63,berry);
      for(const s of [-1,1]){
        for(let j=0;j<5;j++)ball(s*(1.726+.138*j),1.981,.13,.147,2.04,.13,j%2?velvet:berry,0,0,0,'silk');
        bow(s*2,1.471,.235,.51,gold);
      }
      box(0,.03,4.92,3.18,.048,8.97,iris);
      for(const s of [-1,1]){
        box(s*1.44,.062,4.92,.067,.016,8.904,brass);
        for(let i=0;i<25;i++)pearl(s*1.55,.062,.64+i*.35,.033,0xffefba,'light');
      }
      stage=group(0,0,2.205);
      inGroup(stage,()=>{
        post(0,.058,0,1.349,.03,brass);post(0,.081,0,1.285,.026,0xc68daf);
        hoop(0,.098,0,1.071,gold,true);shade(0,.094,0,1.522,.951);
        for(let i=0;i<16;i++)bloom(1.133*Math.sin(pi*i/8),.112,1.133*Math.cos(pi*i/8),.078,cream);
        hits.wardrobe.add(stage,'spin',0,1.132,0,.85);
      });
    });
    studio=ribbonStudio(k,hits.braids);
  });
  let amount=0,turn=0,model,elapsed=0;
  function update(s,v,dt,still,avatar){
    amount=moveTo(amount,+s.rail,still?1:dt*1.98);
    rail.position.z=.147+ease(amount)*.584;
    for(let i=0;i<3;i++){
      const n=clothes[i],chosen=s.hanger===i;
      n.rotation.y=moveTo(n.rotation.y,s.rail?(chosen?0:.719):1.26,still?2:dt*3.15);
      n.position.z=chosen?.155*amount:0;
      gems[i].visible=s.rail&&chosen;
    }
    const active=v?.id==='wardrobe'&&v.view==='runway';
    if(active){
      if(!model)model=fittingMirror(stage);
      if(!still)elapsed+=dt;
      const target=(v.turn||0)*pi/2;
      turn=still?target:moveTo(turn,target,dt*4.84);
      model.show(avatar,s.draft,turn,elapsed);
    }else turn=0;
    if(model)model.model.visible=active;
    studio.update(s,dt,still,v?.id);
  }
  function focus(camera,panel,id,v){
    if(id==='braids'||v.view==='display')return studio.focus(camera,panel,v,base);
    if(v.view==='runway')
      frameCamera(camera,panel,[-17.76,base+1.5,5.19],[-21.165,base+1.397,5.19],3.1,3.236);
    else frameCamera(camera,panel,[center,base+2.302,7.065],[center,base+2.096,1.77],8.46,4.72);
    return true;
  }
  return {focus,update,room,rail,clothes,stage,studio};
}
