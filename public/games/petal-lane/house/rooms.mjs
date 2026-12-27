import {storyLibrary} from './library.mjs';
import {schoolTools} from './school-tools.mjs';
import {pavilion} from './pavilion.mjs';
import {teaService} from './tea-service.mjs';
import {lowerGarden} from './lower-garden.mjs';
import {canopy} from './canopy.mjs';
import {ink} from './atelier.mjs';
import {rise,spots} from './layout.mjs';

export function furnish(kit,tex,floor,plan,floors) {
  const {box,ball,beam,post,hoop,group,mesh,local,inGroup,heart,bloom,bouquet,shade,glow,
    pearl,light,path,bow,rail,random,cone}=kit;
  const {white,shell,cream,brass,gold,dark,oak,berry,pink,blush,leaf,moss,velvet,lilac,mint,roof,slate}=ink;
  const pi=Math.PI,tau=2*pi;
  const grape=0x9157c9, sky=0x72cfcf;
  // Low, layered hills give the open loggias a horizon, including from the roof.
  if(!plan.connected){
  box(0,-5.29,0,170,.4,170,0x91b96e);
  for(let i=0;i<43;i++){
    const a=i*2.4,d=51+random()*40;
    ball(Math.sin(a)*d,-6,Math.cos(a)*d,17+random()*7,6+random()*15,19,
      d<65?0x94b572:i%2?0xc0a0bb:0x9c9cba);
  }
  for(let i=0;i<105;i++) {
    const a=i*2.4,d=36+random()*16,x=Math.sin(a)*d,z=Math.cos(a)*d,h=2+random()*5;
    if((z>20||z< -26)&&Math.abs(x)<27)continue;
    post(x,-2.7,z,.26,4.8,oak);
    ball(x,h*.33-1.1,z,2.4,h*.64,2.4,[0xef9bb8,0xffc0c6,leaf,moss][i%4]);
  }
  }
  floor(0,27,-.96,48,20);
  box(0,-3.1,27,48,3.9,20,shell);
  const terrace=lowerGarden(kit,floor);
  floor(0,19.2,2*rise,18,4.4);
  rail(-9,21.4,9,21.4,2*rise);
  for(const side of [-1,1]) {
    rail(side*9,17,side*9,21.4,2*rise);
    for(const x of [4,8])bouquet(side*x,2*rise,20.76,.92);
  }
  // Front apron, six limestone steps, and the separate step-free approach.
  floor(-2.6,18.1,0,12.4,2.2);
  box(-2.6,-.56,18.1,12.4,.78,2.2,shell);
  for(let i=0;i<6;i++){
    const h=.96-i*.16;
    box(0,-.96+h/2,19.4+.4*i,7.2,h,.405,shell);
    box(0,-.98+h,19.4+.4*i,7.26,.056,.45,cream);
  }
  const a=Math.atan2(.96,8.8);
  box(-6.9,-.635,23.58,3.8,.32,Math.hypot(8.8,.96),cream,a);
  for(const x of [-8.75,-5.05]){
    beam(x,1,19.2,x,.04,28,.08,brass);
    for(let i=0;i<12;i++)post(x,.48-.087*i,19.2+.8*i,.046,1,cream);
    plan.block(x,23.6,.12,8.8,-1,2);
  }
  for(const side of [-1,1]){
    const x=side*4.8;
    post(x,.87,34,.32,3.66,cream);post(x,2.8,34,.41,.24,brass);
    ball(x,3.22,34,.32,.46,.32,0xfff0bd,0,0,0,'light');
    rail(side*23.68,17,side*23.68,37,-.96);
    for(let i=0;i<6;i++){
      const z=19+i*3;
      post(side*22,-.47,z,.72,.98,cream);post(side*22,.022,z,.8,.13,brass);
      ball(side*22,1.54,z,.73,1.96,.73,i%2?moss:leaf);
      plan.block(side*22,z,1.36,1.36,-1,5);
    }
  }
  if(plan.connected){
    for(const side of [-1,1])rail(3.45*side,37,23.7*side,37,-.96);
  }else rail(-23.7,37,23.7,37,-.96);
  bow(0,4.83,17.68,1.84,velvet);
  for(const side of [-1,1]){
    for(let i=0;i<11;i++){
      const x=side*(.48+i*.32),y=4.61-.45*Math.sin(i*pi/10);
      ball(x,y,17.48,.25,.18,.18,leaf);
      bloom(x,y,17.64,.19,i%2?blush:pink);
    }
  }
  const drops=group(6.6,-.96,26),jets=group(),valve=group(6.6,-.41,28.74);
  inGroup(valve,()=>{
    hoop(0,0,0,.27,brass);
    for(let i=0;i<6;i++)beam(0,0,0,.26*Math.sin(i*pi/3),.26*Math.cos(i*pi/3),0,.022,gold);
    ball(0,0,0,.092,.092,.079,velvet);pearl(0,.266,.045,.055,berry);
  });
  local(6.6,-.96,26,0,()=>{
    shade(0,0,0,7,7);
    for(const [y,r,h,c] of [[.16,2.63,.3,shell],[.36,2.52,.25,cream],[.52,2.65,.13,brass],
      [.61,2.66,.11,white],[.68,2.43,.046,sky],[1.14,.3,1.07,cream],[1.61,.96,.21,cream],
      [1.76,1.1,.094,brass],[1.81,1.01,.04,sky],[2.02,.14,.46,shell]])post(0,y,0,r,h,c);
    ball(0,2.32,0,.25,.25,.25,brass);
    for(let i=0;i<8;i++){
      const a=i*pi/4,x=Math.sin(a),z=Math.cos(a);
      local(x*1.26,.704,z*1.26,a,()=>{
        ball(0,0,0,.294,.023,.64,brass);
        ball(0,.021,0,.241,.019,.575,i%2?lilac:pink);
        pearl(0,.054,.19,.093,cream);
        ball(0,-.29,1.327,.29,.198,.094,cream);heart(0,-.28,1.422,.24,berry);
      });
      bloom(x*2.49,.754,z*2.49,.114,i%2?pink:white);
    }
    inGroup(jets,()=>{for(let i=0;i<12;i++){
      const x=Math.sin(i*pi/6),z=Math.cos(i*pi/6);
      path(Array.from({length:15},(_,n)=>{
        const t=n/14;
        return [x*(.17+1.8*t),2.38+1.63*t-3.34*t*t,z*(.17+1.8*t)];
      }),.022,0xbde9f2,'light');
      hoop(x*1.97,.711,z*1.97,.22,white,true);
    }});
  });
  const spray=new THREE.InstancedMesh(new THREE.OctahedronGeometry(.042),
    new THREE.MeshBasicMaterial({color:0xfffaff}),48);
  const drop=new THREE.Object3D();drop.scale.y=1.72;
  spray.frustumCulled=false;jets.add(spray);
  inGroup(drops,()=>{
    for(let i=0;i<85;i++){
      const a=tau*random(),r=1.97+.15*random();
      pearl(Math.sin(a)*r,.71+random()*.15,Math.cos(a)*r,.018+random()*.038,white,'light');
    }
  });

  function table(study=false) {
    shade(0,0,0,4.9,2.8);
    for(const side of [-1,1]) {
      for(const z of [-.49,.49]){
        const x=side*1.41;
        post(x,.43,z,.089,.86,oak);
        for(const y of [.1,.6,.75])post(x,y,z,.126,.061,brass);
        ball(x,.37,z,.12,.2,.12,dark);
      }
      if(study&&side===1)continue;
      box(side*.79,.8,0,1.52,.31,1.16,dark);
      box(side*.79,.8,.59,1.41,.245,.064,oak);
      ball(side*.79,.8,.674,.063,.061,.043,gold);
    }
    box(0,.945,0,3.29,.054,1.29,brass);
    box(0,1,0,3.34,.093,1.36,oak);
    box(0,1.049,0,2,.012,1,0x8a414a);
  }
  const bulbs=[];
  function lamp(x,z) {
    post(x,1.115,z,.211,.11,brass);
    post(x,1.51,z,.037,.84,brass);
    ball(x,1.33,z,.092,.163,.092,gold);
    const bulb=mesh(new THREE.CylinderGeometry(.17,.34,.41,26),new THREE.MeshBasicMaterial({color:0xffda8d}),x,1.955,z);
    bulbs.push(bulb);
    for (const y of [1.75,2.16])hoop(x,y,z,y<2?.333:.17,brass,true);
    pearl(x,2.216,z,.057,brass);
  }
  function journal(x,y,z,color) {
    box(x,y,z,.53,.066,.68,color);
    box(x+.014,y,z+.002,.512,.048,.652,cream);
    for(let j=0;j<7;j++)box(x-.227,y+.04,z-.28+j*.091,.074,.026,.014,brass);
    ball(x,y+.04,z,.092,.017,.094,brass);
  }
  function shelves(x,y,z,rotation) {
    local(x,y,z,rotation,()=>{
      shade(0,0,0,5.1,2);
      box(0,1.89,-.28,4.13,3.72,.13,dark);
      for(const side of [-1,1])box(side*2,1.86,0,.16,3.72,.69,oak);
      for(let i=0;i<6;i++){
        const yy=.33+.64*i;
        box(0,yy,0,4,.12,.68,oak);
        box(0,yy+.04,.343,4,.022,.01,brass);
        if(i===5)break;
        for(let j=0;j<19;j++){
          const h=.31+random()*.21,xx=(j-9)*.196;
          // Preserve the seeded heights of the rest of the room.
          if(y===0&&x===spots.library[1]&&i===2&&j>=4&&j<=14)continue;
          box(xx,yy+.054+h/2,.064,.176,h,.42,[velvet,roof,berry,blush,mint,brass,lilac][(i*5+j*3)%7]);
          for(const offset of [.121,h-.016])box(xx,yy+offset,.28,.151,.025,.021,gold);
        }
      }
      box(0,3.75,0,4.38,.23,.83,shell);bow(0,3.76,.44,.56,brass);
    });
    plan.block(x,z,rotation?.8:4.16,rotation?4.16:.8,y,3.94);
  }
  function seat(x,y,z,rotation=0) {
    local(x,y,z,rotation,()=>{
      shade(0,0,0,4.94,2.6);
      box(0,.38,0,3.37,.58,1.26,cream);
      ball(0,.68,0,1.94,.222,.88,pink,0,0,0,'silk');
      for(const side of [-1,1]){
        ball(side*1.2,.99,-.27,.456,.45,.211,side===1?lilac:blush,-.21,0,.17*side,'silk');
        pearl(side*1.2,.99,-.057,.052,brass);
      }
    });
    plan.block(x,z,rotation?1.63:3.73,rotation?3.73:1.63,y,1.21,false);
  }
  const [,sx,sz]=spots.school;
  const charm=group(-6,2*rise+1.4,9.3),zip=group(sx,rise+1.48,sz+.36);
  inGroup(charm,()=>{
    hoop(0,.2,0,.129,brass);
    heart(0,-.062,0,.36,grape);heart(0,-.062,.05,.23,lilac);bow(0,.08,.068,.22,pink);
    glow(0,0,0,1.34);
  });
  inGroup(zip,()=>{pearl(.36,.038,.023,.052,brass);glow(.36,.042,.12,.44)});
  inGroup(floors[1],()=>{
    local(spots.desk[1],0,spots.desk[2],0,()=>{
      table(); lamp(-1.19,-.19);
      box(0,1.083,.14,.92,.047,.53,cream);
      for(const side of [-1,1])beam(.454*side,1.11,-.11,0,1.11,.195,.01,brass);
      post(0,1.135,.16,.1,.04,berry);bow(.02,1.21,.18,.224,pink);
      bouquet(1.23,1.04,-.1,.47);
    });
    for(const s of [-1,1]){
      seat(s*6.54,0,-15.63);
      floor(s*15.8,6.5,.013,7.2,9,'carpet');
      shelves(s*15.9,0,-15.96,0);
      seat(s*22.66,0,6.5,-s*pi/2);
    }
  });
  inGroup(floors[2],()=>{
    floor(-16.38,4,rise+.013,10.06,9.63,'carpet');
    shelves(-14.5,rise,-1.14,0);shelves(-19.07,rise,-1.14,0);
    seat(-22.68,rise,6.45,pi/2);
    for(const z of [4.18,8.65])bouquet(-22.52,rise,z,1.22);
    local(sx,rise,sz,0,()=>{
      table(true);lamp(-1.28,-.23);
      // Gussets, straps, double seams, ribbon and brass slider.
      for(const side of [-1,1]){
        ball(side*.463,1.47,-.058,.167,.329,.21,grape);
        ball(side*.289,1.58,-.31,.103,.425,.145,berry);
      }
      hoop(0,2.126,-.101,.161,grape);
      ball(0,1.617,-.084,.551,.592,.406,lilac,0,0,0,'silk');
      box(0,1.38,-.086,.87,.54,.59,lilac);
      ball(0,1.41,.247,.445,.285,.161,grape);
      ball(0,1.397,.276,.424,.261,.165,pink,0,0,0,'silk');
      heart(0,1.39,.448,.174,cream);bow(0,1.904,.287,.439,velvet);
      path(Array.from({length:25},(_,i)=>[.46*Math.cos(i*pi/24),1.584+.511*Math.sin(i*pi/24),.143]),.013,brass);
      journal(.997,1.101,-.176,mint);
      // Pocket timetable, with a little drawing lesson pinned to the page.
      const diary=Art.texture(256,244,(g,w,h)=>{
        g.fillStyle='#fff8e8';g.fillRect(0,0,w,h);
        g.fillStyle='#c94a71';g.fillRect(0,0,w,46);
        for(let j=0;j<6;j++){
          g.fillStyle='#8c4e36';g.fillRect(13+44*j,2,9,24);
          g.fillStyle='#fff3c7';g.fillRect(13+44*j,3,3,22);
        }
        g.translate(107,142);
        for(let n=0;n<8;n++){
          g.rotate(pi/4);g.beginPath();g.ellipse(0,38,17,34,0,0,tau);
          g.fillStyle=n%2?'#b88acf':'#f0aacb';g.fill();
        }
        g.fillStyle='#e4ad42';g.beginPath();g.arc(0,0,21,0,tau);g.fill();
        g.translate(93,-6);g.rotate(.36);g.fillStyle='#de704e';g.fillRect(-11,-67,22,135);
        g.fillStyle='#523349';g.beginPath();g.moveTo(-11,68);g.lineTo(11,68);g.lineTo(0,93);g.fill();
      });
      box(1,1.53,-.485,.723,.695,.066,brass,-.12);
      mesh(new THREE.PlaneGeometry(.68,.652),new THREE.MeshBasicMaterial({map:diary}),1,1.53,-.442,-.12);
      for(let j=0;j<3;j++)box(-.81+.073*j,1.085,.134,.05,.05,.67,[gold,pink,mint][j],0,-.17);
      box(-1.27,1.092,.364,.185,.071,.12,pink);
    });
    for(const s of [-1,1])seat(6.5*s,rise,-15.6);
  });
  inGroup(floors[3],()=>{
    floor(-5.51,9.3,rise*2+.01,7.2,6.2,'carpet');
    local(-6,2*rise,9.3,0,()=>{
      table();lamp(-1.15,-.29);journal(1.03,1.096,.06,lilac);
      post(0,1.115,0,.38,.1,brass);post(0,1.18,0,.34,.049,pink);
    });
    for(const s of [-1,1]){
      seat(s*6.5,rise*2,-15.6);shelves(s*13.28,rise*2,-16.25,0);
      bouquet(s*3.85,rise*2,15.73,1.35);
    }
  });
  inGroup(floors[0],()=>{
    for(const x of [-19,-14,-6,6,14,19])shelves(x,-rise,-16.29,0);
    floor(0,0,-rise+.01,7.3,19,'carpet');
  });
  inGroup(floors[4],()=>{
    for(const side of [-1,1]){
      for(const x of [4,9,14,19])light(side*x,1.2+rise*3,-16.58,.88);
      for(const z of [-9.2,5,14])bouquet(side*8,rise*3,z,1.19);
    }
  });
  const bedding=canopy(kit,floor,floors[3]);
  return {library:storyLibrary(kit,floors[1]),study:schoolTools(kit,floors,bulbs),pavilion:pavilion(kit,floors[4]),service:teaService(kit,floors),charm,bulbs,bedding,water(on,dt){
    jets.visible=drops.visible=on;
    valve.rotation.z=THREE.MathUtils.damp(valve.rotation.z,on?0:2.7,7,dt);
  },update(p,t,day){
    terrace.visible=p.z< -7||p.y>rise*2;
    spray.visible=jets.visible&&p.z>12&&p.y<10;
    if(spray.visible)for(let i=0;i<spray.count;i++){
      const u=(t*.86+i/48)%1,a=i*pi/6,d=.17+u*1.8;
      drop.position.set(6.6+d*Math.sin(a),1.42+1.63*u-3.34*u*u,26+d*Math.cos(a));
      drop.updateMatrix();spray.setMatrixAt(i,drop.matrix);
    }
    if(spray.visible)spray.instanceMatrix.needsUpdate=true;
    drops.rotation.y=t*.47;
    zip.position.y=rise+1.5+.038*Math.sin(t*2);
    charm.rotation.y=Math.sin(.95*t)*.37;
  }};
}
