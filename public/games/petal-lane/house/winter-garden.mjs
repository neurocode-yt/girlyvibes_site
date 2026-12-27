import {ink} from './atelier.mjs';
import {conservatory} from './conservatory.mjs';
import {gardenOrigin} from './winter-plan.mjs';
import {frameCamera} from './pavilion.mjs';
import {ease,hotSpots,moveTo} from './room-tools.mjs';

const T=THREE,pi=Math.PI;
const {brass,gold,cream,white,pink,blush,berry,oak,dark,mint,leaf,velvet,lilac}=ink;
const jade=0x337869,water=0x68c4dc,soil=0x663c37,clay=0xc47356;
const petals=[0xe15177,0xfffcdf,0x9c75d9];

function flower(k,i){
  const {beam,use,ball,pearl}=k;
  for(let j=0;j<3;j++){
    const x=(j-1)*.188,y=j===1?.75:.47+.06*j,z=j===1?-.04:.11;
    beam(0,0,0,x,y,z,.014,jade);
    for(const s of [-1,1])use('pearl',x*.61+s*.074,y*.53,z*.55,.049,.137,.04,s===1?leaf:jade,0,.15,s*-.94);
    const n=[8,12,5][i];
    for(let m=0;m<n;m++){
      const a=2*pi*m/n+j;
      ball(x+.094*Math.sin(a),y+.092*Math.cos(a),z,.21/n+.028,.097,.036,petals[i],-.2,0,-a,'silk');
    }
    pearl(x,y,z+.04,.064,i===1?0xfb9c28:gold);
    pearl(x-.014,y+.018,z+.086,.021,white);
  }
}
function planter(k,parent,x,y,z){
  const {group,inGroup,post,hoop,ball,bloom,mesh}=k;
  let base;
  inGroup(parent,()=>{base=group(x,y,z)});
  const blooms=[];
  inGroup(base,()=>{
    post(0,.024,0,.29,.049,brass);
    mesh(new T.CylinderGeometry(.245,.174,.327,24),new T.MeshPhongMaterial({color:cream,shininess:38}),0,.216,0);
    post(0,.371,0,.266,.078,brass);post(0,.416,0,.231,.02,soil);
    for(let i=0;i<12;i++){
      const a=pi*i/6;
      ball(.215*Math.sin(a),.232,.215*Math.cos(a),.047,.118,.024,mint,.2,a);
    }
    hoop(0,.23,.24,.108,gold);bloom(0,.23,.251,.092,berry);
    for(let i=0;i<3;i++){
      const g=group(0,.43,0);blooms.push(g);inGroup(g,()=>flower(k,i));
    }
  });
  return {base,update(i,scale){
    blooms.forEach((g,j)=>{g.visible=i===j&&scale>.01;g.scale.setScalar(scale)});
  }};
}

export function winterGarden(k,floors,rise){
  const {box,beam,ball,group,inGroup,shade,post,mesh,hoop,pearl,path,glow,bow,bloom}=k;
  const root=group(...gardenOrigin),taps=hotSpots();
  const roof=conservatory(k,root,taps);
  const sill=planter(k,floors[3],-6.5,rise*2+.922,16.28);
  taps.add(sill.base,'turn',0,.54,0,.55);
  inGroup(floors[3],()=>{
    box(-6.5,2*rise+.813,16.44,3.79,.203,.972,cream);
    box(-6.5,2*rise+.872,15.953,3.81,.055,.035,brass);
    for(const s of [-1,1])beam(-6.5+s*1.32,2*rise+.25,16.69,-6.5+s*1.32,2*rise+.76,16.05,.085,brass);
    shade(-6.5,2*rise+.914,16.28,1.1,.63);
  });
  const tray=planter(k,root,.27,1.09,-3.08);
  taps.add(tray.base,'sun',0,.45,0,.41);
  let can,canWater,stream,shower,pivot,crop,sun,ray,barrelWater,spoutFlow,sunDisc,soilTop;
  const seedMarks=[];
  inGroup(root,()=>{
    // Inlaid worktable, seed flats and their three matching seed markers.
    shade(.26,.026,-3.15,6.81,2.8);
    for(const x of [-1.74,1.05,2.76])for(const z of [-3.72,-2.63]){
      post(x,.52,z,.094,1,jade);
      for(const y of [.13,.86])post(x,y,z,.116,.102,brass);
    }
    box(.51,.928,-3.18,5.31,.22,1.55,jade);
    box(.51,1.052,-3.18,5.37,.072,1.58,cream);
    box(.51,.986,-2.389,5.37,.035,.064,gold);
    for(const z of [-3.29,-2.87])box(1.26,1.09,z,2.55,.025,.048,brass);
    for(let i=0;i<3;i++){
      const x=-.64+i*.55;
      post(x,1.57,-3.78,.034,.93,brass);
      box(x,1.98,-3.76,.479,.558,.065,clay,-.07);
      box(x,1.989,-3.72,.417,.48,.038,cream,-.07);
      bloom(x,2.04,-3.68,.159,petals[i]);
      box(x,1.835,-3.68,.28,.043,.036,jade);
      seedMarks.push(glow(x,1.99,-3.55,.96));
      taps.add(root,'seed'+i,x,2,-3.68,.268);
    }
    for(const side of [-1,1])for(let j=0;j<2;j++){
      const x=side<0?-.55:.99,z=-3.26+j*.47;
      box(x,1.19,z,.68,.19,.43,clay);box(x,1.289,z,.619,.028,.38,soil);
    }
    crop=group(0,1.31,0);
    inGroup(crop,()=>{for(const x of [-.72,-.4,.84,1.16])for(const z of [-3.26,-2.79]){
      beam(x,0,z,x,.185,z,.014,jade);
      for(const s of [-1,1])ball(x+.059*s,.18,z,.058,.116,.049,s<0?leaf:jade,0,0,-s*.8);
    }});
    soilTop=group(0,1.31,0);
    inGroup(soilTop,()=>{for(const x of [-.72,-.4,.84,1.16])for(const z of [-3.26,-2.79])pearl(x,.015,z,.036,gold)});
    // Coopered barrel, tap, rain collector and a brass swivelling spout.
    const bx=-2.76,bz=-3.05;
    shade(bx,.03,bz,1.89,1.55);
    for(let i=0;i<22;i++){
      const a=i*2*pi/22;
      box(bx+Math.sin(a)*.55,.767,bz+Math.cos(a)*.55,.157,1.47,.072,i%2?oak:dark,0,a);
    }
    for(const y of [.138,.41,1.19,1.46])post(bx,y,bz,.604,.069,brass);
    barrelWater=mesh(new T.CylinderGeometry(.525,.525,.018,30),new T.MeshPhongMaterial({color:water,shininess:75}),bx,1.49,bz);
    hoop(bx,.819,bz+.595,.19,brass);k.heart(bx,.819,bz+.623,.22,mint);
    taps.add(root,'fill',bx,1.27,bz+.25,.67);
    path([[-2.12,3.62,-4.87],[-2.12,3.13,-4.51],[-2.12,3.13,-3.61],[-2.12,2.54,-3.61]],.077,jade);
    pivot=group(-2.12,2.56,-3.61);
    inGroup(pivot,()=>{
      path([[0,0,0],[0,-.077,.85],[0,-.28,.85]],.07,brass);
      post(0,-.283,.85,.104,.082,jade);
      hoop(0,0,0,.188,gold);pearl(0,0,.078,.105,velvet);
    });
    taps.add(pivot,'gutter',0,-.19,.81,.28);
    spoutFlow=group(-2.12,2.27,-3.05);
    inGroup(spoutFlow,()=>{post(0,-.5,0,.031,1,water,'light');pearl(0,-.98,0,.064,white)});
    // The side pump feeds the can when rain is diverted back to the barrel.
    path([[bx,1.47,bz-.38],[bx,2.023,bz-.38],[-1.48,2.023,bz-.38],[-1.48,1.87,bz]],.043,brass);
    post(bx,2.12,bz-.38,.051,.21,jade);box(bx,2.215,bz-.38,.52,.049,.07,berry);
    stream=group(-1.48,1.87,bz);
    inGroup(stream,()=>post(0,-.165,0,.036,.33,water,'light'));
    path([[-1.48,3.54,-4.81],[-1.48,3.14,-3.15],[-1.48,2.88,-3.15],[-1.48,2.88,-2.99],[-1.48,3,-2.99]],.035,brass);
    can=group(-1.48,2.165,bz);
    inGroup(can,()=>{
      post(0,.221,0,.249,.433,mint);
      for(const y of [.039,.414])post(0,y,0,.261,.063,brass);
      post(0,.449,0,.207,.015,0x367169);
      canWater=group(0,.465,0);
      inGroup(canWater,()=>post(0,0,0,.202,.01,water,'light'));
      const arc=Array.from({length:21},(_,i)=>[.234*Math.cos(pi*i/20),.421+.321*Math.sin(pi*i/20),0]);
      path(arc,.025,jade);
      hoop(-.27,.265,0,.154,brass);bow(0,.235,.248,.33,berry);
      beam(.19,.135,0,.652,.445,0,.064,jade);
      ball(.65,.45,0,.052,.109,.112,brass,0,0,.56);
    });
    for(const id of ['unhook','fill','pour'])taps.add(can,id,0,.31,0,.37);
    shower=group();
    inGroup(shower,()=>{
      for(let i=-2;i<=2;i++){
        const x=.08*i;
        path([[0,0,.029*i],[.105+x*.49,-.2,.05*i],[.177+x,-.59,.068*i]],.012,0x94e6ed,'light');
        pearl(.177+x,-.61,.068*i,.024,white);
      }
    });
    // A mirrored grow lamp provides a warm spot even under cloud or at night.
    post(2.23,1.104,-3.08,.57,.023,brass);post(2.23,1.121,-3.08,.515,.015,cream);
    for(let i=0;i<12;i++){
      const a=i*pi/6;
      ball(2.23+.438*Math.sin(a),1.136,-3.08+.438*Math.cos(a),.027,.01,.074,brass,0,a);
    }
    post(2.21,3.98,-3.08,.034,1.052,brass);
    k.cone(2.21,3.394,-3.08,.398,.51,jade);
    post(2.21,3.14,-3.08,.407,.078,gold);
    sunDisc=mesh(new T.CylinderGeometry(.366,.366,.054,24),new T.MeshBasicMaterial(),2.21,3.071,-3.08);
    ray=mesh(new T.CylinderGeometry(.294,.632,1.91,30,1,true),new T.MeshBasicMaterial({
      transparent:true,blending:T.AdditiveBlending,depthWrite:false,color:0xffdf72,opacity:.14}),2.21,2.1,-3.08);
    sun=glow(2.21,1.17,-3.08,2.31);sun.rotation.x=-pi/2;
    taps.add(root,'sun',2.21,1.2,-3.08,.55);
    taps.add(root,'vent',2.21,3.15,-3.08,.39);
  });
  let clock=0,angle=0,divert=0,previous;
  function update(s,v,dt,still,rain,day,p){
    const changed=previous!==s;previous=s;
    root.visible=p.z>9||p.y>rise*2||p.floor===0&&p.x>4;
    const settled=still||changed||!root.visible;
    angle=moveTo(angle,+s.vent,settled?1:dt*1.42);
    divert=moveTo(divert,+s.gutter,settled?1:dt*2);
    if(!still&&root.visible)clock+=dt;
    const filling=s.gutter&&(v?.animation==='gutter'||v?.animation==='fill');
    const flow=rain||v?.shower||filling||v?.animation==='gutter';
    roof.update(ease(angle),flow,still?0:clock,day);
    pivot.rotation.y=(ease(divert)*2-1)*.85;
    const end=-2.12+.85*Math.sin(pivot.rotation.y);
    spoutFlow.visible=!!flow&&(s.gutter?filling&&s.can==='full'&&divert===1:divert===0);
    spoutFlow.position.x=end;
    spoutFlow.scale.y=(s.gutter?.72:.78)+(still?0:.016*Math.sin(clock*25));
    const a=v?.animation,done=v?.busy&&(still||(v.elapsed+=dt)>=(a==='pour'?2.3:a==='sun'?1.56:.89));
    const u=done?1:v?.busy?v.elapsed/(a==='pour'?2.3:a==='sun'?1.56:.89):1;
    if(done){v.busy=false;v.animation=null;spoutFlow.visible=false}
    const waiting=a==='pour'&&u<.55;
    const pour=a==='pour'?ease(u/.34)*ease((1-u)/.31):0;
    const hook=s.can==='hook'?1:a==='unhook'?1-ease(u):0;
    can.position.set(-1.48+.875*pour,1.099+1.066*hook+.996*pour,-3.05+.52*Math.sin(pi*hook)+.42*Math.sin(pi*pour)+.026*pour);
    can.rotation.z=-.53*pour;
    shower.position.set(can.position.x+.79,can.position.y+.056,can.position.z);
    shower.visible=pour>.99;
    stream.visible=a==='fill'&&!s.gutter&&u<.81;
    barrelWater.position.y=s.can==='full'&&!s.gutter?1.36:1.49;
    canWater.visible=waiting||s.can==='full'&&u>.6;
    crop.visible=s.wet&&!waiting;crop.scale.y=a==='pour'?ease((u-.55)*4):1;
    soilTop.visible=s.seed!==null&&!crop.visible;
    seedMarks.forEach((m,i)=>m.visible=s.seed===i);
    const shift=s.sun?(a==='sun'?ease(u*1.6):1):0;
    tray.base.position.set(.27+shift*1.96,1.096+.055*shift+.53*Math.sin(pi*shift),-3.08);
    tray.update(s.seed,crop.visible?.26+.74*(s.sun?(a==='sun'?ease((u-.52)*2.1):1):0):0);
    sunDisc.material.color.set(s.vent?0xfff7a9:0xbea371);
    ray.visible=sun.visible=s.vent;
    sill.base.visible=s.cutting!==null;
    sill.base.rotation.y=pi+s.turn*2*pi/3;
    sill.update(s.cutting,1.23);
    return done;
  }
  function focus(camera,card,id,v){
    if(id==='sill')return frameCamera(camera,card,[-6.85,11.54,13.75],[-6.5,11.14,16.3],3.08,2.35);
    if(v.view==='roof')return frameCamera(camera,card,[15.4,.6,29.3],[15.7,3.94,26.08],8.26,5.91);
    return frameCamera(camera,card,[15.65,2.15,30.01],[15.55,.67,25.05],7.29,3.93);
  }
  return {focus,update,roof,root,sill,tray,can,taps};
}
