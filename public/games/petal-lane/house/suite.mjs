import {ink} from './atelier.mjs';
import {frameCamera} from './pavilion.mjs';
import {hotSpots,ease} from './room-tools.mjs';
import {themes,petalMask} from './petals.mjs';
import {bays,windowZ,vanity,fabrics,basin} from './suite-plan.mjs';

const T=THREE,pi=Math.PI;
const {oak,cream,white,brass,gold,berry,blush,mint,lilac,dark,velvet}=ink;
export function suiteFurniture(k,parent,rise){
  const {group,inGroup,box,ball,beam,mesh,post,heart,hoop,bloom,pearl,bow,shade,glow}=k;
  const y=2*rise,hits=hotSpots(),waterStep=basin(),gifts=[],pieces=[];
  const part=(p,...xyz)=>{let result;inGroup(p,()=>result=group(...xyz));return result};
  const accent=new T.MeshPhongMaterial({shininess:33}),paint=new T.MeshLambertMaterial();
  const cube=new T.BoxGeometry(),round=new T.SphereGeometry(1,28,16);
  const panel=(x,y,z,w,h,d,mat=paint)=>{
    const m=mesh(cube,mat,x,y,z);m.scale.set(w,h,d);return m;
  };
  const pillow=(x,y,z,w,h,d)=>{
    const m=mesh(round,accent,x,y,z);m.scale.set(w,h,d);return m;
  };
  const sink=part(parent,vanity[1],y,vanity[2]),knob=part(sink,.44,1.33,-.27);
  const aqua=new T.MeshPhongMaterial({color:0x83e2ec,specular:0xdfffff,transparent:true,opacity:.79,shininess:97});
  let stream,ripple,surface,stopper;
  inGroup(parent,()=>{
    // Matching inset panels behind the bed and on the return by the vanity.
    for(const [x,w] of [[-6.25,8.04],[2.88,2.09],[8.92,2.69]]){
      panel(x,y+2.71,-1.25,w,3.28,.038);
      for(const s of [-1,1])box(x+s*(w/2-.12),y+2.7,-1.215,.032,3.05,.034,brass);
      for(const h of [1.17,4.22])box(x,y+h,-1.215,w-.21,.03,.034,brass);
    }
  });
  inGroup(sink,()=>{
    shade(0,0,0,2.7,1.6);
    for(const s of [-1,1]){
      for(const z of [-.34,.36]){
        post(s*.79,.45,z,.07,.88,oak);post(s*.79,.14,z,.085,.068,brass);
      }
      post(s*.79,1.78,-.41,.028,.68,brass);
      pearl(s*.79,2.09,-.41,.112,0xffebaa,'light');glow(s*.79,2.09,-.36,.65);
      for(let j=0;j<4;j++)bloom(s*(.58+.074*Math.sin(j)),1.73+j*.19,-.394,.115,j%2?blush:berry);
    }
    box(0,.63,0,1.71,.42,.88,oak);panel(0,.63,.444,1.62,.32,.036,accent);
    for(let i=-2;i<=2;i++)heart(i*.291,.62,.48,.13,gold);
    box(0,.84,0,1.96,.086,1.07,brass);box(0,.91,0,2,.098,1.09,cream);
    // Porcelain lathe, with a hollow inside and a plug below the overflow.
    const profile=[[0,0],[.315,0],[.45,.13],[.48,.23],[.469,.264],[.441,.26],[.416,.139],[.285,.042],[0,.042]];
    const bowl=mesh(new T.LatheGeometry(profile.map(([x,z])=>new T.Vector2(x,z)),48),
      new T.MeshPhongMaterial({color:white,shininess:96,side:T.DoubleSide}),0,.96,.046);
    bowl.scale.z=.83;
    const rim=mesh(new T.TorusGeometry(.456,.012,8,60),new T.MeshPhongMaterial({color:brass}),0,1.22,.046,-pi/2);rim.scale.y=.83;
    post(0,1.26,-.413,.051,.64,brass);
    for(let i=0;i<13;i++){
      const point=t=>[0,1.57+.19*Math.sin(t),-.218-.195*Math.cos(t)];
      beam(...point(i*pi/13),...point((i+1)*pi/13),.05,brass);
    }
    post(0,1.554,-.023,.069,.09,gold);
    post(.44,1.145,-.27,.054,.39,brass);
    hits.add(knob,'tap',0,0,0,.21);hits.add(sink,'plug',0,1.13,.18,.265);
    post(0,1.009,.174,.089,.015,dark);
    stopper=mesh(new T.CylinderGeometry(.08,.08,.037,20),new T.MeshPhongMaterial({color:gold}),0,1.06,.174);
    stream=mesh(new T.CylinderGeometry(.031,.044,1,12),aqua,0,1.25,-.023);
    surface=mesh(new T.CylinderGeometry(1,1,.012,48),aqua,0,1.04,.046);
    ripple=mesh(new T.TorusGeometry(1,.027,5,36),new T.MeshBasicMaterial({color:0xe8ffff}),0,1.1,-.023,-pi/2);
    // A tiled rose mosaic above the basin leaves the tap silhouette clear.
    for(const r of [.42,.48])hoop(0,2.17,-.414,r,brass);
    for(let i=0;i<8;i++){
      const a=pi*i/4;ball(.23*Math.sin(a),2.17+.23*Math.cos(a),-.45,.086,.183,.049,i%2?berry:blush,0,0,-a);
    }
    pearl(0,2.17,-.39,.093,gold);
    post(-.71,1.12,-.16,.106,.34,mint);post(-.71,1.31,-.16,.068,.06,gold);
    for(let i=0;i<3;i++)ball(.723,1.01+i*.08,.18,.207,.063,.147,i===1?lilac:white);
  });
  inGroup(knob,()=>{
    post(0,0,0,.086,.095,gold);beam(-.152,.036,0,.152,.036,0,.024,brass);
    for(const s of [-1,1])pearl(.152*s,.036,0,.055,s<0?cream:berry);
  });
  const nook=part(parent,bays[1],y,windowZ);nook.rotation.y=pi;
  const lamps=part(nook,0,0,0);
  const light=new T.PointLight(0xffc387,3.2,4,1.5);light.position.set(0,2.05,.4);lamps.add(light);
  inGroup(nook,()=>{
    panel(0,.035,0,5.19,.066,1.42,accent);
    box(0,.072,.685,5.2,.017,.039,brass);
    for(const [i,x] of bays.entries()){
      const u=x-bays[1];shade(u,.08,0,1.83,1.36);
      hits.add(nook,'bay'+i,u,.62,.16,.74);
      for(const side of [-1,1])post(u+side*.683,.088,.58,.042,.035,gold);
    }
    for(const s of [-1,1]){
      for(let i=0;i<5;i++)pillow(s*(2.13+.1*i),2.15,-.69,.088,2.045,.1);
      bow(2.29*s,1.4,-.52,.48,brass);
    }
    for(let j=0;j<17;j++){
      const u=(j-8)*.303,v=2.58+.61*(u/2.43)**2;
      if(j)beam(u-.303,2.58+.61*((u-.303)/2.43)**2,-.57,u,v,-.57,.014,brass);
      post(u,v-.057,-.57,.032,.12,oak);
      pearl(u,v-.15,-.57,.076,brass);
      inGroup(lamps,()=>{pearl(u,v-.15,-.57,.083,0xffebb0,'light');glow(u,v-.15,-.46,.41)});
    }
    hits.add(nook,'lamp',0,2.43,-.46,.24);
  });
  for(let i=0;i<3;i++)pieces.push(part(nook,(i-1)*1.76,.08,0));
  inGroup(pieces[0],()=>{
    for(let i=0;i<6;i++){
      const r=.545+.022*i;
      const weave=mesh(new T.TorusGeometry(r,.047,7,48),new T.MeshLambertMaterial({color:i%2?0xbf7d52:0xe2ac73}),0,.066+i*.067,0,-pi/2);
      weave.scale.y=.83;
    }
    pillow(0,.35,0,.605,.127,.48);
    for(const s of [-1,1])ball(s*.265,.665,-.274,.13,.235,.104,blush,0,0,-s*.3);
    ball(0,.537,-.23,.41,.235,.163,cream);heart(0,.543,-.045,.154,berry);bow(0,.29,.57,.34,velvet);
  });
  inGroup(pieces[1],()=>{
    for(const s of [-1,1]){
      for(const z of [-.41,.4])post(.51*s,.176,z,.056,.35,oak);
      pillow(.553*s,.58,0,.14,.24,.52);
    }
    pillow(0,.743,-.35,.663,.626,.25);
    pillow(0,.406,.062,.622,.19,.515);
    ball(0,.787,-.08,.323,.324,.125,white,0,0,.17,'silk');heart(0,.765,.059,.25,berry);
    for(const s of [-1,1])pearl(s*.33,1.07,-.156,.039,gold);
  });
  const rack=pieces[2];
  inGroup(rack,()=>{
    panel(0,.728,-.317,1.43,1.38,.08);
    for(const h of [.135,.76,1.407]){
      box(0,h,0,1.51,.079,.74,oak);box(0,h,.37,1.53,.031,.023,brass);
    }
    for(const s of [-1,1])box(s*.702,.72,0,.061,1.37,.68,cream);
    for(let i=0;i<8;i++){
      const u=(i%4-1.5)*.338,v=i<4?.806:.18,c=themes[i][2];
      const g=part(rack,u,v,.071);gifts.push(g);
      post(u,v,.071,.15,.022,brass);
      hits.add(g,'gift'+i,0,.24,0,.147);
      inGroup(g,()=>{
        if(i===0){hoop(0,.311,0,.075,brass);heart(0,.157,0,.25,c);bow(0,.246,.033,.137,berry)}
        if(i===1){post(0,.131,0,.027,.245,brass);hoop(0,.317,0,.124,gold);ball(0,.317,0,.115,.128,.039,c)}
        if(i===2){box(0,.136,0,.29,.223,.079,cream);for(const s of [-1,1])beam(s*.14,.239,.043,0,.118,.043,.012,brass);heart(0,.106,.06,.087,c)}
        if(i===3||i===5){
          box(0,.22,0,.29,.419,.07,gold);box(0,.22,.039,.254,.379,.029,c);
          if(i===3){pearl(.045,.292,.062,.058,cream);box(0,.114,.068,.246,.136,.016,mint)}
          else{bow(0,.225,.075,.245,cream);pearl(0,.221,.11,.029,berry)}
        }
        if(i===4){post(0,.19,0,.109,.296,c,'light');post(0,.069,0,.132,.074,brass);post(0,.338,0,.13,.043,brass);hoop(0,.409,0,.064,brass)}
        if(i===6){beam(-.087,.015,0,.012,.224,0,.029,oak);hoop(.025,.308,0,.119,brass);ball(.025,.308,0,.112,.112,.029,c)}
        if(i===7)for(let j=0;j<9;j++)box((j%3-1)*.097,.092+Math.floor(j/3)*.1,0,.095,.098,.076,j%2?cream:c);
      });
    }
  });
  let previous='',remaining=0,start=[],ends=[];
  function update(data,v,dt,still){
    const s=data.decor,key=s.order.join('');
    accent.color.set(fabrics[s.color][2]);paint.color.set(fabrics[s.color][3]);
    lamps.visible=s.lamp;
    if(previous!==key){
      start=pieces.map(g=>g.position.x);
      ends=pieces.map((g,i)=>(s.order.indexOf(i)-1)*1.76);
      remaining=previous&&v?.view==='layout'&&!still?1:0;previous=key;
    }
    if(still||v?.view!=='layout')remaining=0;
    remaining=Math.max(0,remaining-dt*1.19);
    const t=1-remaining;
    pieces.forEach((g,i)=>{
      const dx=ends[i]-start[i];
      const raised=dx>0?Math.min(1,4*t,4*(1-t)):0;
      g.position.set(start[i]+dx*ease((t-.25)*2),.08+raised*1.47,0);
    });
    const mask=petalMask(data);
    gifts.forEach((g,i)=>g.visible=!!(mask&(1<<i)));
    const {tap,water,plug,phase}=waterStep(v?.view==='basin'?v:null,dt,still);
    knob.rotation.y=tap*pi/2;stopper.position.y=1.082-.051*plug;
    const level=1.018+water*.164,r=.29+Math.min(.137,water*.203);
    surface.visible=water>.002;surface.position.y=level;surface.scale.set(r,1,r*.83);
    stream.visible=tap>.01;stream.position.y=(1.513+level)/2;stream.scale.set(tap,1.513-level,tap);
    ripple.visible=tap>.1;ripple.position.y=level+.012;ripple.scale.setScalar(.05+.127*phase);
  }
  function focus(camera,card,v){
    if(v.view==='basin')return frameCamera(camera,card,[3.33,y+2.47,1.52],[2.88,y+1.36,-.68],2.36,2.03);
    if(v.view==='keepsakes'){
      const x=bays[1]-rack.position.x;
      return frameCamera(camera,card,[x,y+1.21,13.65],[x,y+.86,15.68],1.97,1.71);
    }
    frameCamera(camera,card,[7.12,y+2.72,10.32],[7.12,y+1.48,15.68],6.08,3.72);
  }
  return {hits,update,focus,pieces,gifts,stream,surface,knob,lamps};
}
