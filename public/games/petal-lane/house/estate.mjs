import {gallery} from './gallery.mjs';
import {serviceArch} from './service-arch.mjs';
import {houseLight} from './house-light.mjs';
import {makeHost} from './host.mjs';
import {doorAngle} from './clearance.mjs';
import {pots,spires} from './floorplan.mjs';
import {suiteFurniture} from './suite.mjs';
import {signRooms} from './wayfinding.mjs';
import {roseGate} from './gate.mjs';
import {nursery} from './nursery.mjs';
import {festiveRooms} from './festive.mjs';
import {outingsRooms} from './outings.mjs';
import {moonlitGrotto} from './moonlit-grotto.mjs';
import {starProjector} from './star-projector.mjs';
import {buildPassage} from './secret-stair.mjs';
import {secretFlight,stairX} from './secret-plan.mjs';
import {confidenceSalon} from './salon.mjs';
import {postOffice} from './post-office.mjs';
import {themes} from './petals.mjs';
import {seasonalGarland} from './season-garland.mjs';
import {roomStream} from './room-stream.mjs';
import {castle} from './castle.mjs';
import {houseWeather} from './house-weather.mjs';
import {makePantry} from './pantry.mjs';
import {atelier,ink} from './atelier.mjs';
import {creativeRooms} from './creative.mjs';
import {winterGarden} from './winter-garden.mjs';
import {glass,surfaces} from './glass.mjs';
import {rise,flights,spots,lift,clamp} from './layout.mjs';
import {rooftop} from './rooftop.mjs';
import {furnish} from './rooms.mjs';

const T=THREE, pi=Math.PI, tau=2*pi;
export function estate(scene,plan) {
  const kit=atelier(scene), tex=glass(), floor=surfaces(kit,tex);
  const weatherKit=houseWeather(kit,plan.connected),storm=new T.Color(0xa2b8d5);
  kit.finishes.rain=weatherKit.wet;
  const {group,inGroup,local,box,post,ball,beam,mesh,heart,cone,hoop,pearl,bloom,bouquet,
    shade,path,spindle,rail,light,column,arch,bow,use,glow,random}=kit;
  const {cream,white,shell,sand,brass,gold,dark,oak,berry,pink,blush,leaf,moss,velvet,lilac,mint,roof,slate}=ink;
  const floors=Array.from({length:5},()=>group()), stairGroups=[];
  const exterior=group(),slabs=Array.from({length:5},()=>group());
  const sunset=plan.connected?null:mesh(new T.SphereGeometry(134,48,32),new T.MeshBasicMaterial({map:tex.sky,side:T.BackSide,fog:false,depthWrite:false}),0,0,0);
  if(sunset){
    sunset.renderOrder=-3;
    scene.fog=new T.FogExp2(0xffd5c1,.009);
  }
  const ambient=new T.HemisphereLight(0xfff4f3,0xffcdc1,1.74);
  const sun=new T.DirectionalLight(0xffe8bb,1.38);
  sun.position.set(-16,24,-9);
  const chandelierLight=new T.PointLight(0xffd491,21,14,1.65);
  chandelierLight.position.set(0,6,2);
  if(!plan.connected)scene.add(ambient,sun);
  scene.add(chandelierLight);
  function panel(x,y,z,w,h,accent=shell){
    box(x,y+h/2,z,w,h,.28,accent);
    for(const [height,width,t,c] of [[.09,.16,.42,sand],[.22,.075,.38,cream],[1,.12,.4,cream],[1.09,.04,.38,brass],[h-.34,.13,.36,sand],[h-.2,.085,.43,cream],[h-.11,.04,.5,brass],[h-.038,.072,.53,white]])box(x,y+height,z,w,width,t,c);
    const count=Math.ceil(w/1.5);
    for(let i=0;i<count;i++){
      const xx=x-w/2+(i+.5)*w/count;
      for(const side of [-1,1])for(const v of [-1,1]){
        box(xx+side*(w/count/2-.08),y+.59,z+.151*v,.057,.62,.04,cream);
        box(xx,y+.59+side*.31,z+.151*v,w/count-.13,.042,.04,cream);
      }
    }
  }
  function windowBay(w=3.3,h=3.86,c=0xffe1ba,clear=false){
    // The upper sash has a fan of radial glazing bars and recessed stone trim.
    const r=w/2,top=h-r;
    if(!clear)box(0,top/2,.04,w,top,.04,c,0,0,0,'glass');
    if(w>=3&&top>0)use('film',0,top/2,.074,w,top,1,0xffffff,0,0,0,'rain');
    if(!clear)mesh(new T.CircleGeometry(r,32,0,pi),pane,0,top,.055);
    arch(0,0,.12,w,h,cream,.24);
    arch(0,0,.18,w-.26,h-.12,brass,.065);
    for(let i=-1;i<=1;i++)box(i*w/4,top/2,.11,.064,top,.07,oak);
    for(const v of [.43,.95])box(0,top*v,.1,w,.05,.1,oak);
    for(let i=1;i<8;i++)beam(0,top,.08,r*Math.cos(i*pi/8),top+r*Math.sin(i*pi/8),.08,.025,oak);
    box(0,-.07,.21,w+.57,.17,.46,cream);
  }
  const pane=kit.finishes.glass;
  function curtains(w,h,c=0xcb5677){
    for(const side of [-1,1]){
      for(let j=0;j<5;j++){
        const x=side*(w/2+.04+.094*j);
        ball(x-side*.16,h*.69,.32,.144,h*.35,.155,j%2?c:pink,0,0,side*.16,'silk');
        ball(x-side*.06,h*.19,.32,.148,h*.235,.15,j%2?c:pink,0,0,-side*.16,'silk');
      }
      bow(side*(w/2+.19),h*.38,.514,.55,gold);
    }
    beam(-w*.72,h,.33,w*.72,h,.33,.05,brass);
  }
  let suiteCurtains;
  function facade(y,z,turn,hasGap,special){
    local(0,y,z,turn,()=>{
      if(hasGap) {
        for(const s of [-1,1]){
          if(s===1&&((y===rise*2&&z>0)||(y===0&&z<0))){
            // The suite faces forward at X = −6.5. The ballroom looks back over the garden at X = +6.5.
            panel(3.825,0,0,1.95,rise);panel(16.1,0,0,15.8,rise);
            box(6.5,.435,0,3.4,.87,.28,shell);box(6.5,4.545,0,3.4,.51,.28,shell);
            const surround=new T.Shape();
            surround.moveTo(-1.7,0);surround.lineTo(-1.7,1.74);surround.lineTo(1.7,1.74);surround.lineTo(1.7,0);
            surround.absarc(0,0,1.7,0,pi,false);
            mesh(new T.ShapeGeometry(surround),new T.MeshLambertMaterial({color:shell,side:T.DoubleSide}),6.5,2.57,0);
            mesh(new T.PlaneGeometry(3.4,3.4),new T.MeshPhongMaterial({color:0x9bdcd8,transparent:true,opacity:.12,depthWrite:false,side:T.DoubleSide}),6.5,2.6,0);
          }else panel(s*13.425,0,0,21.15,rise);
        }
        box(0,4.54,0,5.74,.52,.3,shell);
        for(const s of [-1,1]) {
          local(0,0,.19*s,s<0?pi:0,()=>{
            arch(0,0,0,5.68,4.55,cream,.34);
            arch(0,0,.1,5.25,4.34,brass,.084);
            for(const k of [-1,1])column(k*3.15,0,0,4.3,.35);
          });
        }
      } else panel(0,0,0,48,rise,special?0xf6c7b2:shell);
      for(const side of [-1,1])for(const xx of [6.5,13.3,19.8]) {
        const clear=((y===rise*2&&z>0)||(y===0&&z<0))&&xx*side===6.5;
        local(xx*side,.90,.16,0,()=>windowBay(3.4,3.37,undefined,clear));
        local(xx*side,.90,-.16,pi,()=>windowBay(3.4,3.37,undefined,clear));
        if(clear){
          if(z>0){
            suiteCurtains=group();
            inGroup(suiteCurtains,()=>local(xx*side,.18,-.21,pi,()=>curtains(3.52,4.13)));
          }
          // Consume the same seeded samples as the decorative window box.
          for(let i=0;i<11;i++)random();
          continue;
        }
        if(Math.abs(xx)===6.5||y===rise*2) local(xx*side,.18,.21,0,()=>curtains(3.52,4.13));
        if(y>=0){
          box(side*xx,.79,-.47,3.52,.35,.47,cream);
          for(let i=-5;i<=5;i++) {
            ball(side*xx+i*.29,1.03,-.51,.28,.23,.26,leaf);
            bloom(side*xx+i*.29,1.13+random()*.12,-.71,.15,i%2?white:pink);
          }
        }
      }
      if(!hasGap && special){
        for(const side of [-1,1])local(0,2.3,side*.32,side===-1?pi:0,()=>{
          mesh(new T.CircleGeometry(2.12,80),tex.stained,0,0,0);
          for(const [rad,c] of [[2.14,brass],[2.27,cream],[2.38,sand]])hoop(0,0,.03,rad,c);
        });
      }else if (!hasGap) local(0,.81,.16,0,()=>windowBay(3.6,3.56));
    });
  }
  function lampStand(x,y,z) {
    post(x,y+.59,z,.159,1.18,cream);
    for(const v of [.08,.24,1.1,1.21])post(x,y+v,z,.205,.088,brass);
    ball(x,y+1.45,z,.178,.22,.178,0xffe3a1,0,0,0,'light');
  }
  function flightArt(s) {
    const g=group();stairGroups.push({g,s});
    inGroup(g,()=>{
      const y=s.level*rise, w=s.width;
      const at=t=>[s.center(t),y+t*rise,s.start-t*9];
      for(let i=0;i<30;i++){
        const [cx,cy,cz]=at((i+1)/30);
        const depth=s.central?(i+1)*.16:.16;
        box(cx,cy-depth/2-.01,cz+.15,w,depth,.316,s.central?cream:shell);
        box(cx,cy,cz+.15,w+.07,.065,.341,white);
        const carpet=s.central?2.07:1.72;
        box(cx,cy-.07,cz+.162,carpet,.21,.331,s.central?0xcf5474:0x96486c);
        for(const side of [-1,1]){
          box(cx+side*(carpet/2-.06),cy+.04,cz+.163,.045,.014,.315,gold);
          if(i%2===0)spindle(cx+side*(w/2-.075),cy+.013,cz+.13);
        }
      }
      for(const side of [-1,1]){
        for(const [h,r,c] of [[.06,.123,sand],[.99,.115,white],[1.09,.045,brass]]){
          path(Array.from({length:31},(_,i)=>{
            const [x,b,z]=at(i/30);return [x+side*(w/2-.075),b+h,z];
          }),r,c);
        }
        for(const t of [0,1]){
          const [x,b,z]=at(t);lampStand(x+side*(w/2-.075),b,z);
        }
        if (s.central && side===-s.side) {
          for(let i=0;i<=23;i++){
            const t=i/23,[x,b,z]=at(t);
            const yy=b+.85-.24*Math.abs(Math.sin(t*pi*3));
            ball(x+side*w*.51,yy,z,.18,.19,.33,leaf);
            bloom(x+side*w*.52,yy+.04,z+.15,.15,i%3?pink:white);
          }
        }
      }
    });
  }
  for(const s of flights)flightArt(s);
  flightArt(secretFlight);
  function sideArcade(y,side) {
    for(const z of [-14.7,-8.2,-2,4.3,10.6,16.6]){
      column(10.3*side,y,z,rise,.38);
      use('film',10.3*side,y+.018,z,2.39,2.11,1,white,-pi/2,0,0,'contact');
      if(y===0)local(side*10.3,0,z,-side*pi/2,()=>{
        // Petal sconces share the lamp pools with the day cycle.
        ball(0,2.48,.396,.184,.332,.059,brass);
        beam(0,2.33,.4,0,2.44,.745,.047,brass);
        post(0,2.44,.746,.155,.054,brass);
        ball(0,2.67,.746,.166,.24,.166,0xffe3a2,0,0,0,'light');
        for(let i=0;i<6;i++){
          const a=i*pi/3;
          ball(.118*Math.sin(a),2.53,.746+.118*Math.cos(a),.087,.121,.052,gold,-.38,a);
        }
        use('film',0,1.11,.397,.79,2.02,1,white,0,0,0,'rose');
        use('film',0,.021,.987,1.48,2.63,1,white,-pi/2,0,0,'rose');
      });
    }
    for(const z of [-11.45,-5.1,1.15,7.45,13.6]) {
      local(10.3*side,y,z,-side*pi/2,()=>{
        arch(0,0,0,5.86,4.68,cream,.34);
        arch(0,0,.18,5.51,4.51,brass,.073);
        box(0,4.64,0,6.4,.32,.64,shell);
        for(const j of [-1,1]){
          if(y!==0)light(j*2.89,2.32,.46,.75);
          if(j<0&&y!==0)glow(j*2.89,2.68,.39,1.46);
        }
      });
    }
  }
  for(let f=-1;f<=3;f++){
    const y=f*rise;
    inGroup(floors[f+1],()=>{
      inGroup(slabs[f+1],()=>{
      // Partition the slab around actual openings. The void, lift shaft and
      // stair apertures share their dimensions with the walkable plan.
      const xs=[-24,-22.4,-18.8,-10.3,10.3,lift.x-1.76,lift.x+1.76,18.8,22.4,24];
      if(f===0)xs.splice(3,0,stairX-1.327,stairX+1.327);
      for(let i=1;i<xs.length;i++){
        const l=xs[i-1],r=xs[i],x=(l+r)/2;
        function slab(from,to){floor(x,(from+to)/2,y,r-l,to-from,Math.abs(x)>10.3&&f!==3?'oak':'tile')}
        if(f===0&&Math.abs(x-stairX)<.01){slab(-17,secretFlight.end);slab(secretFlight.start,17)}
        else if (Math.abs(Math.abs(x)-20.6)<.01) {slab(-17,-13);slab(-4,17)}
        else if(Math.abs(x-lift.x)<.01){slab(-17,-10.4);slab(-6.6,17)}
        else if(f===1 && x===0)slab(-17,-2);
        else slab(-17,17);
      }
      });
      if(f===3){
        for(const side of [-1,1]) {
          if(side<0)rail(-24,-17,24,-17,y);
          rail(side*24,-17,side*24,17,y);
          rail(side*18.94,-13,side*18.94,-4,y);
          rail(side*22.29,-13,side*22.29,-4,y);
          rail(side*18.94,-4,side*22.29,-4,y);
        }
      } else {
        for(const side of [-1,1]) {
          local(side*24,y,0,-side*pi/2,()=>{
            const bay=side===1&&f===0;
            if(bay){
              for(const s of [-1,1])panel(s*9.34,0,0,15.32,rise);
              box(0,.607,0,3.36,1.214,.28,shell);
              box(0,4.399,0,3.36,.802,.28,shell);
              for(const y of [4.466,4.69])box(0,y,0,3.36,.104,.43,cream);
            }else panel(0,0,0,34,rise);
            for(const z of [-13,-6.5,0,6.5,13]){
              if(!bay||z!==0)local(z,.83,.16,0,()=>windowBay(3.68,3.5));
            }
          });
          sideArcade(y,side);
          rail(side*18.94,-13,side*18.94,-4,y);
          rail(side*22.29,-13,side*22.29,-4,y);
          if(f===-1)rail(side*18.94,-13,side*22.29,-13,y);
        }
        facade(y,-17,0,f===0||f===-1,f===1);
        facade(y,17,pi,f===0||f===2,f===1);
      }
      if(f===1){
        rail(-4.55,-2,4.55,-2,y);
        for(const side of [-1,1]) {
          rail(side*8.1,-2,side*10.3,-2,y);
          rail(side*10.3,-2,side*10.3,16.8,y);
          box(side*10.3,y-.21,7.5,.47,.39,19,cream);
          box(side*10.3,y-.27,7.5,.49,.05,19,gold);
        }
        for(const [h,d,c] of [[.22,.54,sand],[.38,.4,cream],[.44,.08,brass]])
          box(0,y-h,-2,20.55,d,.43,c);
        bow(0,y-.28,-1.7,.83);
        floor(0,-4.3,y+.01,19.8,2.78,'carpet');
        // The gallery screen leaves a through passage behind both stairheads.
        local(0,y,-6.33,0,()=>{
          for(const side of [-1,1]){
            column(side*2.42,0,0,rise,.237);
            light(side*2.42,1.41,.373,.71);
            beam(side*2.42,.31,0,side*1.18,.56,0,.074,brass);
          }
          mesh(new T.CircleGeometry(2.09,80),tex.stained,0,2.35,0);
          for(const [r,c] of [[2.1,brass],[2.19,cream],[2.26,brass]])hoop(0,2.35,0,r,c);
          for(let i=0;i<32;i++){
            const a=i*pi/16;
            pearl(Math.cos(a)*2.2,2.35+Math.sin(a)*2.2,.117,.057,gold);
          }
          post(0,.16,0,.25,.35,brass);
          bow(0,.43,.16,.65,velvet);
        });
      }
    });
  }
  for (const side of [-1,1]) {
    for(const x of pots) {
      kit.contact(side*x,0,7.8,2.32,2.12);
      bouquet(side*x,0,7.8,x===3.88?1:1.21);
    }
    bouquet(side*9,rise,-3.35,1.03);
    for(const z of [-11,1,13]) {
      bouquet(side*9.45,0,z,.92);kit.contact(side*9.45,0,z,1.85,1.75);
    }
    // Four spires outside the protected rooftop path.
    for(const z of spires) {
      const x=side*25.46;
      post(x,15.3,z,1.86,1.78,shell);post(x,16.23,z,2,.27,cream);
      cone(x,18.48,z,2.32,4.54,roof);
      post(x,20.95,z,.063,.96,brass);ball(x,21.37,z,.172,.22,.172,gold);
    }
  }
  inGroup(exterior,()=>{
    for(const side of [-1,1]){
      const x=side*17.85;
      post(x,6.87,18,2.44,15.52,shell);
      for(const h of [-.42,4.49,9.28,14.08,14.53]){
        post(x,h,18,2.59,.29,cream);
        post(x,h+.174,18,2.63,.075,brass);
      }
      for(const y of [.74,5.54,10.34]){
        for(const a of [-1.13,0,1.13])local(x+Math.sin(a)*2.42,y,18+Math.cos(a)*2.42,a,()=>windowBay(1.67,3.03));
      }
      post(x,21.39,18,.048,1.1,brass);pearl(x,21.91,18,.19,gold);
      for(const pos of [3.28,9.49,14.84]){
        for(const y of [0,rise,rise*2])column(side*pos,y,17.31,4.8,.27);
      }
      box(side*15.1,15.16,17.79,1.2,.24,2.73,roof,.83);
      for(const y of [4.76,9.57,14.35]){
        box(side*12.4,y,17.22,17.76,.14,.44,cream);
        box(side*12.4,y-.14,17.22,17.76,.062,.46,gold);
      }
    }
  });
  const medallion=mesh(new T.CircleGeometry(4.45,96),tex.pool,0,.019,3.2,-pi/2);
  for(const r of [4.48,4.63]) {
    mesh(new T.RingGeometry(r,r+.048,96),new T.MeshBasicMaterial({color:brass}),0,.021,3.2,-pi/2);
  }
  const petals=[];
  for(let i=0;i<8;i++){
    const a=i*pi/4;
    const m=mesh(new T.SphereGeometry(1,22,12),new T.MeshPhongMaterial({color:0xffd7d7}),3.55*Math.sin(a),.032,3.2-3.55*Math.cos(a),0,-a);
    m.scale.set(.10,.018,.15);petals.push(m);
  }
  // A small gilded setting points to the selected pane in the guide.
  // Its own mesh keeps browsing separate from the earned colors on the floor.
  const setting=group(0,rise+2.35,-6.29);
  inGroup(setting,()=>{
    mesh(new T.TorusGeometry(.334,.021,8,48),new T.MeshBasicMaterial({color:0x773255}),0,0,0);
    mesh(new T.TorusGeometry(.334,.014,8,48),new T.MeshBasicMaterial({color:0xfff8ab}),0,0,.018);
    for(let i=0;i<8;i++)pearl(.332*Math.sin(pi*i/4),.332*Math.cos(pi*i/4),.045,.036,i%2?gold:white);
  });
  setting.visible=false;
  // Tiered chandelier of cast brass, hand-blown candle cups and cut glass drops.
  post(0,8.98,2,.056,1.25,brass);
  for(const [y,r,n] of [[8.23,.93,10],[7.68,1.67,16],[7.1,1.04,12],[6.77,.49,8]]) {
    hoop(0,y,2,r,brass,true);
    for(let i=0;i<n;i++){
      const a=i*tau/n,x=r*Math.sin(a),z=2+r*Math.cos(a);
      beam(0,8.67,2,x,y,z,.022,brass);
      light(x,y+.02,z,.52);
      use('drop',x,y-.42,z,.069,.216,.069,0xfff2d3,0,0,0,'light');
    }
  }
  ball(0,7.5,2,.49,.87,.49,0xffe1a2,0,0,0,'light');glow(0,7.68,2.3,3.5);
  const doors=[];
  for(const level of [0,2])for(const side of [-1,1]) {
    const pivot=group(side*2.8,rise*level,17);
    doors.push({pivot,side,level});
    inGroup(pivot,()=>{
      const x=-side*1.4;
      box(x,2.14,0,2.78,4.3,.169,oak);
      for(const dz of [-.11,.11]){
        for(const offset of [.94,2.95]) {
          box(x,offset,dz,2.36,1.52,.09,dark);
          box(x,offset,dz*1.5,2.09,1.27,.06,oak);
          for(const sx of [-1,1]){
            box(x+sx*1.11,offset,dz*1.68,.045,1.44,.056,brass);
            box(x,offset+.72*sx,dz*1.68,2.25,.045,.056,brass);
          }
        }
        heart(x,2.92,dz*2,.61,brass);
        ball(x-side*1.07,1.64,dz*2,.136,.144,.14,gold);
      }
    });
  }
  const cab=group(lift.x,0,lift.z);
  const gates=[];
  inGroup(cab,()=>{
    floor(0,0,0,3.52,3.8,'oak');
    box(0,3.55,0,3.45,.21,3.75,cream);
    for(const side of [-1,1])box(side*1.68,1.7,0,.08,3.38,3.76,oak);
    box(0,1.7,-1.82,3.49,3.38,.1,velvet);
    for(const v of [.27,1.13,3.19])box(0,v,-1.76,3.34,.056,.061,gold);
    bow(0,2.08,-1.66,1.2,brass);
    for(const s of [-1,1])light(s*1.21,1.8,-1.64,.68);
  });
  for(let f=-1;f<=3;f++){
    const y=f*rise;
    for(const side of [-1,1]) {
      box(lift.x+side*1.78,y+2.4,lift.z,.16,4.8,3.84,oak);
      box(lift.x+side*1.6,y+2,-6.53,.38,4,.28,brass);
      const gate=group(lift.x+.72*side,y,-6.58);
      gates.push({gate,f,side});
      inGroup(gate,()=>{
        box(0,1.93,0,1.43,3.92,.11,dark);box(0,1.97,.073,1.21,3.61,.12,oak);
        for(const sx of [-.48,.48])box(sx,1.97,.15,.046,3.4,.065,brass);
        heart(0,2.3,.18,.32,gold);
      });
    }
    box(lift.x,y+2.4,-10.34,3.56,4.8,.14,oak);
    box(lift.x,y+4.39,-6.58,3.64,.89,.32,shell);
    bow(lift.x,y+4.23,-6.33,.69);
  }
  // Beyond the closed front doors, keep the façade, window flower and roof
  // in view. There is no need to submit every furnishing behind those walls.
  const interiors=floors.map(level=>{
    const detail=new T.Group();level.add(detail);return detail;
  });
  const rooms=furnish(kit,tex,floor,plan,interiors);
  rooms.gallery=gallery(kit,interiors,rise,suiteCurtains);
  rooms.winter=winterGarden(kit,floors,rise);
  rooms.creative=creativeRooms(kit,interiors,rise);
  rooms.passage=buildPassage(kit,interiors,rise,plan);
  // Keep the mirror trim and ballroom columns with the shell. A few
  // samples on those edges are visible at oblique court angles.
  rooms.salon=confidenceSalon(kit,floors[2],rise);
  rooms.post=postOffice(kit,interiors[2],rise);
  rooms.weather=weatherKit;
  rooms.pantry=makePantry(kit,interiors[1],weatherKit.wet);
  const roofWalk=rooftop(kit,floor);
  rooms.grotto=moonlitGrotto(kit,interiors[0],rise);
  rooms.projector=starProjector(kit,floors,rise,roofWalk.scope);
  rooms.gate=roseGate(kit,plan.connected);
  rooms.nursery=nursery(kit,interiors[3],rise);
  const festiveLevels=interiors.slice();festiveLevels[1]=floors[1];
  rooms.festive=festiveRooms(kit,festiveLevels,rise,plan);
  rooms.outings=outingsRooms(kit,interiors[0],rise);
  rooms.decor=suiteFurniture(kit,interiors[3],rise);
  rooms.signs=signRooms(kit,floors,rise);
  rooms.castle=castle(kit,exterior,windowBay);
  rooms.season=seasonalGarland(kit,interiors[1]);
  rooms.host=makeHost(kit,interiors[1]);
  rooms.arch=serviceArch(kit,interiors[1]);
  rooms.cycle=houseLight(kit,rise,medallion,sun,ambient,chandelierLight);
  const stream=roomStream(interiors);
  kit.finish(stream.stage);
  return {stream,cab, doors, gates, petals, rooms, roofWalk, update(p,time,open,mask,day,selected=-1,previewHour=null,minute=980,weather='clear',light=false){
    setting.visible=selected>=0;
    if(setting.visible){
      const angle=selected*pi/4,rad=2.09*244/512;
      setting.position.set(rad*Math.sin(angle),rise+2.35+rad*Math.cos(angle),-6.29);
    }
    const inside=p.z<17.2&&p.z>-17.2;
    exterior.visible=p.z>12||p.y>rise*2;
    const low=Math.floor(p.y/rise),high=Math.ceil(p.y/rise);
    for(let i=0;i<floors.length;i++){
      const f=i-1;
      floors[i].visible=(f===-1&&p.y<=0&&p.x< -11&&plan.passage.angle>0)||(setting.visible&&f===1)||!inside||f>=low&&f<=high||
        (p.y<=rise&&f===0)||(p.y>=0&&p.y<=rise&&f===1);
      slabs[i].visible=floors[i].visible||f===high+1||f===2&&p.y<=rise;
    }
    kit.lighter(light);
    stream.update(p,floors,open);
    for(const {g,s} of stairGroups)g.visible=s.central?p.y<=rise:
      s.level>=low-1&&s.level<=high;
    for(const {pivot,side,level} of doors)pivot.rotation.y=level===p.floor?side*open*doorAngle:0;
    if(tex.paintRose(mask)){
      petals.forEach((m,i)=>{
        const lit=mask&(1<<i),c=themes[i][2];
        m.material.color.set(lit?c:0xffded5);
        m.material.emissive.set(lit?c:0).multiplyScalar(.46);
        m.scale.set(lit?.19:.10,lit?.044:.018,lit?.26:.15);
      });
    }
    rooms.cycle.update(p,previewHour??minute,weather,mask,light,previewHour!==null);
    pane.emissiveIntensity=.93-.53*day;
    kit.finishes.rose.opacity=(light?.09:.17)+.14*day;
    sunset?.material.color.setRGB(.18+.82*day,.19+.81*day,.42+.58*day);
    if(sunset&&weather!=='clear')sunset.material.color.lerp(storm,.45*day);
    rooms.update(p,time,day);
  }};
}
