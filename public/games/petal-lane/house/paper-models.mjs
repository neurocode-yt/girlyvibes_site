import {ease,moveTo} from './room-tools.mjs';
import {ink} from './atelier.mjs';

const {white,cream,brass,gold,berry,leaf,mint}=ink;
const pi=Math.PI,T=THREE,navy=0x283953,rose=0xe4507b,azure=0x397eb1;
// A paper silhouette can be seen from either side while it unfolds.
function cut(parent,points,color,x,y,z){
  const shape=new T.Shape(points.map(([a,b])=>new T.Vector2(a,b)));
  const part=new T.Mesh(new T.ShapeGeometry(shape),new T.MeshBasicMaterial({color,side:T.DoubleSide}));
  part.position.set(x,y,z);parent.add(part);return part;
}
function disk(parent,x,y,z,r,color,angle=0,arc=2*pi){
  const face=new T.Mesh(new T.CircleGeometry(r,arc<pi?24:48,angle,arc),
    new T.MeshBasicMaterial({color,side:T.DoubleSide}));
  face.position.set(x,y,z);parent.add(face);return face;
}
function pivot(parent,x=0,y=0,z=0){
  const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g;
}

// The four parts always have equal area. The small gaps are cut after the
// same angular inset on both edges. A lifted corner follows the fold.
function fractions(k,page,hits){
  const center=pivot(page,0,.333,.026);
  disk(center,0,0,0,.313,0xcf9160);disk(center,0,0,.001,.303,navy);
  const parts=[];
  for(const [i,start] of [1,0,2,3].entries()){
    const a=start*pi/2,mid=a+pi/4,hinge=pivot(center,0,0,.004);
    hinge.rotation.z=mid;
    const part=disk(hinge,.004,0,0,.286,cream,-pi/4+.014,pi/2-.028);
    const tab=disk(hinge,.236,0,.002,.013,0xde9c65);
    hits.add(hinge,'step'+i,.167,0,0,.113);
    parts.push({part,hinge,tab,turn:0});
  }
  k.inGroup(center,()=>{
    k.ball(0,0,.024,.035,.035,.021,brass);
    k.pearl(0,0,.043,.013,gold);
  });
  return (s,dt,still,t)=>{
    for(const [i,q] of parts.entries()){
      const selected=!!(s.quarters&(1<<i));
      q.turn=moveTo(q.turn,+selected,still?1:dt*3.6);
      q.hinge.rotation.order='ZYX';
      q.hinge.rotation.y=-.32*Math.sin(pi*q.turn)-.32*(1-t);
      q.part.material.color.set(q.turn>=.5?rose:cream);
      q.tab.material.color.set(q.turn>=.5?white:0xde9c65);
    }
  };
}

function meadow(k,page,hits){
  const petals=[],dust=[],wings=[],delivered=[];
  const bee=pivot(page,0,.53,.14);
  k.inGroup(bee,()=>{
    k.ball(0,0,0,.061,.041,.04,0xfca921);
    for(const x of [-.021,.011])k.ball(x,0,0,.011,.042,.041,navy);
    k.ball(.048,.009,.007,.032,.032,.039,navy);
    k.pearl(.06,.018,.044,.006,white);
    for(const a of [-1,1]){
      k.beam(.056,.022,0,.057+.021*a,.069,.008,.003,navy);
      k.pearl(.057+.021*a,.069,.008,.006,navy);
      const hinge=k.group(-.011,.017,.008);
      k.inGroup(hinge,()=>k.ball(-.019,.04,0,.025,.056,.009,white,0,0,.5));
      wings.push(hinge);
    }
  });
  for(const [i,x] of [-.177,.177].entries()){
    const y=i?.36:.26;
    const flower=pivot(page,x,y,.045);
    k.inGroup(page,()=>{
      k.beam(x*.55,.023,.02,x,y,.03,.009,leaf);
      for(const side of [-1,1])k.ball(x*.69+.045*side,.117+.038*side,.035,.073,.024,.014,side>0?leaf:0x89b27c,0,0,side*.52);
    });
    for(let j=0;j<8;j++){
      const stalk=pivot(flower);stalk.rotation.z=j*pi/4;
      const petal=pivot(stalk,0,.021,.002*(j%2));
      const left=i?0x589dcc:0xf46c95,right=i?0x97d3ef:0xffb2bc;
      for(const a of [-1,1]){
        cut(petal,[[0,0],[.035*a,.046],[.031*a,.087],[0,.123]],a===1?left:right,0,0,0);
      }
      petals.push({petal,j});
    }
    disk(flower,0,0,.024,.052,0xdc7e31);disk(flower,0,0,.026,.04,gold);
    k.inGroup(flower,()=>{
      for(let j=0;j<7;j++)k.pearl(Math.sin(j*2*pi/7)*.028,Math.cos(j*2*pi/7)*.028,.03,.007,0xfffbad);
    });
    if(i)k.inGroup(flower,()=>{
      for(let j=0;j<8;j++){
        const a=pi*j/4,d=k.group(Math.sin(a)*.06,Math.cos(a)*.06,.046);
        k.inGroup(d,()=>k.pearl(0,0,0,.012,0xffba2b,'light'));delivered.push(d);
      }
    });
    hits.add(flower,'step'+i,0,0,.064,.135);
  }
  k.inGroup(bee,()=>{
    for(let j=0;j<5;j++){
      const d=k.group((j-2)*.014,-.034+.007*(j%2),.027);
      k.inGroup(d,()=>k.pearl(0,0,0,.009,gold,'light'));dust.push(d);
    }
  });
  const stops=[[0,.543],[-.178,.315],[.177,.414]];
  let location=0;
  return (s,dt,still,t)=>{
    for(const {petal,j} of petals)petal.rotation.x=(1-t)*1.32+t*(.12+.11*(j%2));
    location=moveTo(location,s.bee,still?2:dt*1.32);
    const a=Math.min(1,Math.floor(location)),b=location-a,hop=Math.sin(pi*b);
    const mix=i=>stops[a][i]+(stops[a+1][i]-stops[a][i])*ease(b);
    bee.position.set(mix(0),mix(1)+.123*hop,.137+.035*hop);
    bee.rotation.y=location<=1?pi:0;
    // Keep the visible eye and pollen on the front of the folded card.
    bee.scale.z=location<=1?-1:1;
    wings.forEach((g,i)=>g.rotation.y=(i?1:-1)*(.58+.72*Math.sin(b*32)*hop));
    for(const d of dust)d.visible=location>=.94&&location<1.94;
    for(const d of delivered)d.visible=location>=1.94;
  };
}

function river(k,page,hits){
  const water=0x4497ba;
  const range=pivot(page,0,.295,.024),bridge=pivot(page,0,.21,.07);
  disk(range,.143,.216,.001,.081,0xffc856);
  for(const [x,y,r] of [[-.065,.26,.024],[-.033,.27,.038],[.001,.26,.025],[.247,.144,.029],[.275,.137,.017]]){
    disk(range,x,y,.002,r,white);
  }
  const points=[[-.327,0],[-.32,.101],[-.181,.314],[-.038,.099],[.066,.213],[.318,.025],[.318,0]];
  cut(range,points,0x486d80,0,0,.003);
  cut(range,[[-.181,.314],[-.065,.145],[-.181,0]],0x7399ae,0,0,.005);
  cut(range,[[-.181,.314],[-.251,.208],[-.202,.221],[-.185,.19],[-.158,.22],[-.11,.206]],white,0,0,.006);
  cut(page,[[-.332,0],[-.332,.328],[-.197,.262],[.036,.332],[.205,.285],[.333,.345],[.333,0]],0x8db36b,0,.019,.039);
  // A single printed stream and the moving boat share a centreline.
  const pts=[[-.161,.426],[-.117,.364],[.004,.305],[.006,.241],[-.047,.199],[.028,.156],[.186,.09]];
  const band=pts.map(([x,y],i)=>[x-.024-i*.009,y]);
  band.push(...pts.map(([x,y],i)=>[x+.024+i*.009,y]).reverse());
  cut(page,band,water,0,0,.052);
  cut(page,[[-.328,.02],[-.328,.112],[-.16,.073],[.059,.109],[.24,.128],[.331,.109],[.331,.02]],water,0,0,.055);
  k.inGroup(page,()=>{
    for(const [x,y] of [[.223,.147],[-.113,.23],[.106,.262],[-.284,.177],[-.122,.275]]){
      k.ball(x,y,.062,.032,.018,.012,0x659659);
      k.ball(x+.017,y+.007,.064,.021,.018,.014,0xabc66a);
    }
    for(let i=0;i<8;i++)k.box((i%4-1.5)*.137,.047+.038*(i%3),.06,.063,.006,.006,0xc1eeed);
    for(const [x,y] of [[-.225,.203],[.22,.245],[.145,.188],[-.15,.161]]){
      k.post(x,y,.073,.009,.08,0x683b37);k.cone(x,y+.056,.073,.046,.106,leaf);
    }
  });
  k.inGroup(bridge,()=>{
    for(const a of [-1,1])k.box(a*.107,.052,.046,.024,.126,.027,berry);
    for(const y of [.105,.142])k.box(0,y,.046,.283,.021,.023,0x9c4538);
    for(let i=-3;i<=3;i++)k.box(i*.031,.124,.046,.007,.033,.007,gold);
  });
  const boat=pivot(page);
  cut(boat,[[-.048,.002],[.046,.002],[.026,-.02],[-.026,-.02]],0xe54255,0,0,0);
  cut(boat,[[0,.068],[.038,.007],[0,.007]],cream,0,0,.004);
  cut(boat,[[0,.057],[-.033,.01],[-.003,.01]],gold,0,0,.004);
  hits.add(page,'step0',-.181,.475,.052,.107);hits.add(bridge,'step1',0,.102,.05,.104);
  hits.add(page,'step2',.16,.081,.06,.124);
  let travel=0;
  return (s,dt,still,t)=>{
    range.rotation.x=(1-t)*pi/2;bridge.rotation.x=(1-t)*pi/2;
    travel=moveTo(travel,s.river,still?3:dt*1.3);
    // Bow stays behind the span until the boat reaches the lower meadow.
    const u=travel<=1?0:(travel-1)*3,i=Math.min(5,Math.floor(u)),mix=j=>pts[i][j]+(pts[i+1][j]-pts[i][j])*(u-i);
    boat.position.set(mix(0),mix(1),.089);
    boat.visible=travel>.1;boat.scale.setScalar(ease(travel*2));
  };
}

export function paperModels(k,parent,hits){
  const scenes=[fractions,meadow,river].map((build,i)=>{
    const root=pivot(parent);
    return {root,pose:build(k,root,hits[i])};
  });
  return (s,dt,still,t)=>{
    scenes.forEach(({root,pose},i)=>{
      root.visible=i===s.subject;
      if(root.visible)pose(s,dt,still,t);
    });
  };
}
