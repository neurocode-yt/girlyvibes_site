import {ink} from './atelier.mjs';
import {frameCamera} from './pavilion.mjs';
import {stillLife,composition} from './still-life.mjs';
import {moveTo} from './room-tools.mjs';

const T=THREE,pi=Math.PI;
const {cream,white,brass,gold,berry,pink,blush,oak,velvet,lilac,slate,mint}=ink;
export function studio(k,parent,y,taps){
  const {group,inGroup,post,box,beam,mesh,ball,bow,hoop,pearl,shade,glow}=k;
  let set,mini,slateBase,clapper,tripod,lens,flash;
  const lamps=[];
  inGroup(parent,()=>{
    set=group(18.35,y+1,14.35);set.rotation.y=pi;
    mini=group(22.73,y+1.065,9.45);mini.rotation.y=-pi/2;mini.scale.setScalar(.396);
    box(22.78,y+.5,9.45,1.29,1,2.78,berry);
    box(22.78,y+.986,9.45,1.39,.097,2.86,brass);
    shade(22.74,y,9.45,2.11,3.74);
    for(const i of [-1,1]){
      box(22.102,y+.496,9.45+i*.659,.065,.836,1.28,pink);
      bow(18.35+i*2.569,y+.54,13.258,.38,gold);
      const x=18.35+i*3.55;
      shade(x,y,12.74,1.42,1.56);post(x,y+.056,12.74,.54,.083,slate);
      post(x,y+1.342,12.74,.049,2.68,brass);
      const g=group(x,y+2.657,12.74);lamps.push(g);
      g.rotation.order='YXZ';g.rotation.y=-i*1.05;
      inGroup(g,()=>{
        box(0,0,0,.912,.937,.235,slate);
        box(0,0,.112,.862,.882,.059,brass);
        box(0,0,.164,.806,.818,.031,0xfff1cb,0,0,0,'light');
        glow(0,0,.18,1.49);
      });
      taps.add(g,'light',0,0,0,.65);
    }
    shade(18.35,y,14.29,6.62,2.8);
    box(18.35,y+.443,14.35,5.36,.884,1.97,velvet);
    for(let j=0;j<24;j++)ball(15.8+j*.222,y+.45,13.344,.137,.459,.121,j%2?velvet:berry,0,0,0,'silk');
    // Track stops leave the outside walk unobstructed, even at full travel.
    for(const dz of [-.42,.42])box(18.35,y+.048,10.38+dz,3.76,.078,.065,brass);
    for(const i of [-1,0,1]){
      const x=18.35+1.16*i;
      post(x,y+.095,9.96,.155,.074,berry);
      taps.add(parent,'track'+(1-i),x,y+.135,9.96,.34);
    }
    tripod=group(18.35,y,10.38);
  });
  const models=stillLife(k,set),small=stillLife(k,mini,models.materials);
  taps.add(set,'scene',0,2.33,-1,.91);
  for(let j=0;j<3;j++)taps.add(set,'place'+j,...models.stands[j].toArray(),.54);
  inGroup(tripod,()=>{
    box(0,.131,0,1.18,.105,1.06,slate);
    for(let j=0;j<3;j++){
      const a=j*pi*2/3,x=.49*Math.sin(a),z=.49*Math.cos(a);
      beam(x,.146,z,0,1.57,0,.042,slate);
      beam(x,.146,z,x*.466,.875,z*.466,.019,brass);
      pearl(x,.209,z,.075,brass);
    }
    post(0,1.788,0,.061,.512,brass);post(0,1.516,0,.164,.142,slate);
    lens=group(0,2.19,0);
    inGroup(lens,()=>{
      box(0,0,-.119,.842,.524,.46,slate);box(0,.256,-.119,.411,.137,.346,brass);
      for(let i=0;i<5;i++)hoop(0,0,.117+i*.076,.219,brass);
      beam(0,0,.058,0,0,.499,.21,slate);
      ball(0,0,.466,.215,.214,.067,0x5482a2);
      box(0,0,-.356,.568,.337,.036,mint);bow(0,.051,-.393,.36,berry);
      pearl(.333,.151,-.366,.043,0xff7460,'light');
    });
    slateBase=group(-.57,1.1,-.318);
    inGroup(slateBase,()=>{
      box(0,0,0,.821,.498,.076,slate);box(0,.169,-.044,.81,.102,.029,white);
      for(let i=-1;i<=1;i++)box(i*.198,.169,-.065,.089,.11,.024,slate,0,0,-.38);
      for(const h of [-.146,-.04])box(0,h,-.045,.647,.014,.012,white);
      clapper=group(.39,.267,0);
      inGroup(clapper,()=>{
        box(-.39,0,0,.82,.113,.121,white);
        for(let i=-3;i<=3;i++)box(-.39+i*.113,0,-.067,.057,.11,.021,slate,0,0,-.32);
      });
      flash=glow(0,.11,-.097,1.45);flash.rotation.y=pi;
    });
    taps.add(lens,'frame',0,0,0,.48);taps.add(slateBase,'slate',0,0,0,.42);
  });
  taps.add(mini,'compare',0,1.28,0,1.36);
  const stagePoint=pt=>[18.35-pt[0],y+1+pt[1],14.35-pt[2]];
  function focus(camera,card,v,s){
    if(v.view==='frame'){
      const [at,to,width]=composition(s);
      const [w,h]=frameCamera(camera,card,stagePoint(at),stagePoint(to),width,width*9/16);
      const frame=card.querySelector('#photoFrame'),span=Math.min(w,h*16/9);
      frame.hidden=false;
      Object.assign(frame.style,{width:span+'px',height:span*9/16+'px',left:(w-span)/2+'px',top:(h-span*9/16)/2+'px'});
      return;
    }
    if(v.view==='compare')return frameCamera(camera,card,[20.08,y+1.96,9.56],[22.73,y+1.54,9.45],2.86,1.89);
    return frameCamera(camera,card,[17.87,y+2.97,7.92],[18.35,y+1.57,12.27],9.26,4.67);
  }
  let track=1,light=1;
  function update(s,v,dt,still){
    const speed=still||!v?5:dt*2;
    track=moveTo(track,s.track,speed);light=moveTo(light,s.light,speed);
    tripod.position.x=18.35-(track-1)*1.16;
    lens.rotation.y=Math.atan2(18.35-tripod.position.x,3.97);
    for(const [i,g] of lamps.entries())g.rotation.x=.389+(i?1:-1)*(light-1)*.369;
    models.arrange(s,dt,!still&&!!v);small.arrange(s.take);
    const t=v?.snap??0;
    clapper.rotation.z=still?0:t>0?-.58*Math.max(0,(t-.36)/.39):-.25;
    flash.visible=t>.08&&t<.43;
    if(t>0)v.snap=Math.max(0,t-dt);
  }
  return {focus,update,tripod,clapper,mini,models,small,lamps};
}
