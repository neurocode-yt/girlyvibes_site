import {stageLights} from './stage-lights.mjs';
import {advanceFlight} from './flight-plan.mjs';
import {paperPlay} from './paper-play.mjs';
import {advancePlay} from './playbill.mjs';
import {ink} from './atelier.mjs';
import {theatreWalls} from './outings-plan.mjs';
import {frameCamera} from './pavilion.mjs';
import {ease,moveTo,plaque} from './room-tools.mjs';

const T=THREE,pi=Math.PI;
const {brass,cream,pink,berry,velvet,slate,gold}=ink;
const wine=0x701343,plum=0x39213e,flame=0xffe29c;
export const cinemaPose=avatar=>({...avatar,x:-17.35,y:-4.8+.594,z:12.77,ground:-4.8+.594,
  facing:0,gait:0,speed:0,dash:0,firstPerson:false,seated:true});

// A hand-drawn night panorama inside the projector. The focus wheel blends
// real optical blur levels. A luminous lantern drifts across the focused image.
function projection(){
  const art=Art.texture(1024,512,(g,w,h)=>{
    const sky=g.createLinearGradient(0,0,0,h);
    ['#241e50','#71568d','#ee929c','#ffcba0'].forEach((c,i)=>sky.addColorStop(i/3,c));
    g.fillStyle=sky;g.fillRect(0,0,w,h);
    const rng=Art.random(27);
    function dot(x,y,r,c){g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,pi*2);g.fill()}
    function shape(c,...p){g.fillStyle=c;g.beginPath();p.forEach(([x,y])=>g.lineTo(x,y));g.closePath();g.fill()}
    for(let i=0;i<196;i++){
      const x=rng()*w,y=rng()*306,r=.5+rng()*1.6;
      dot(x,y,r,'#ffe2be');
      if(i%9===0)shape('#fff3cc',[x-6,y],[x-1,y-1],[x,y-9],[x+1,y-1],[x+6,y],[x+1,y+1],[x,y+9],[x-1,y+1]);
    }
    const halo=g.createRadialGradient(735,138,30,735,138,150);
    halo.addColorStop(0,'#ffdb8290');halo.addColorStop(1,'#ffc58800');
    dot(735,138,152,halo);dot(735,138,68,'#ffebb3');
    for(let i=0;i<4;i++){
      g.beginPath();g.moveTo(0,h);
      for(let x=0;x<=w;x+=4)g.lineTo(x,305+i*47+46*Math.sin(x/140+i*4)+20*Math.cos(x/72+i));
      g.lineTo(w,h);g.fillStyle=['#9a638c','#764d80','#573862','#352348'][i];g.fill();
    }
    // Windows follow each turret's own width and height.
    function turret(x,y,b,r){
      g.fillStyle='#472959';g.fillRect(x-b/2,y,b,h-y);
      g.fillStyle='#613262';g.fillRect(x-b/2,y,b*.25,h-y);
      shape('#31224e',[x-b*.68,y],[x,y-r],[x+b*.68,y]);
      shape('#8c497b',[x-b*.68,y],[x,y-r],[x-b*.22,y]);
      g.fillStyle='#ffc376';g.fillRect(x-1,y-r-30,2,32);dot(x,y-r-30,4,'#fff1ae');
      shape('#f984a7',[x,y-r-28],[x+30,y-r-22],[x,y-r-15]);
      g.fillStyle='#edb06e';g.fillRect(x-b*.57,y,b*1.14,5);
      for(let j=y+35;j<h-10;j+=48)for(let k=-1;k<=1;k++){
        if(rng()<.14)continue;
        const cx=x+k*b*.27;g.fillStyle='#ffcb75';g.fillRect(cx-5,j,10,15);dot(cx,j,5,'#ffeb9f');
      }
    }
    turret(280,337,75,82);turret(558,330,74,102);turret(416,299,166,72);
    turret(428,210,98,107);turret(342,289,60,91);turret(499,293,64,87);
    for(let i=0;i<53;i++){
      const x=rng()*w,y=445+rng()*60;
      dot(x,y,27+rng()*36,'#302047');dot(x,y-12,2+rng()*2,'#ffb97e');
    }
    for(let i=0;i<19;i++){
      const x=rng()*(i%2?210:300)+(i%2?15:710),y=rng()*292+120;
      const r=4+rng()*6;dot(x,y,r*2.6,'#ffce6018');dot(x,y,r,'#ffd796');dot(x,y,r*.58,'#fff6cb');
    }
  });
  return [art,...[5,14].map(radius=>Art.texture(1024,512,(g,w,h)=>{
    g.fillStyle='#4f3568';g.fillRect(0,0,w,h);g.filter='blur('+radius+'px)';g.drawImage(art.image,-8,-8,w+16,h+16);
  }))];
}

export function lanternTheatre(k,parent,rise,hits){
  const {box,ball,post,group,mesh,pearl,hoop,bow,glow,shade,arch,inGroup,local}=k;
  const y=-rise,curtains=[],seats=[],maps=projection();
  let stall,stub,stage,glass,surround,knob,light,lantern;
  let room;
  inGroup(parent,()=>room=group());
  inGroup(room,()=>{
    // Short north and east walls enclose the theatre without cutting off the
    // route past the poster or the approach to the hidden stair.
    for(const [x,z,w,d] of theatreWalls)local(x,y,z,d>w?pi/2:0,()=>{
      const len=Math.max(w,d);
      box(0,2.4,0,len,4.8,.24,wine);
      for(const h of [.08,.28,1.04,4.38,4.62])box(0,h,0,len,.078,.319,brass);
      for(let j=0;j<Math.floor(len/.38);j++)box((j-(Math.floor(len/.38)-1)/2)*.38,2.71,0,.067,3.13,.285,berry);
    });
    for(const [x,z,a,w] of [[-17.35,10.56,pi,2.74],[-12.14,13.69,pi/2,3.42]]){
      local(x,y,z,a,()=>{
        box(0,4.11,0,w,1.38,.247,plum);
        arch(0,0,0,w,3.54,cream,.21);
        for(const s of [-1,1]){
          post(s*w/2,1.13,0,.13,2.26,brass);
          for(let j=0;j<9;j++)pearl(s*w/2,.28+.268*j,.16,.046,flame,'light');
          for(let j=0;j<9;j++){
            const t=j*pi/18;
            pearl(s*w/2*Math.cos(t),3.54-w/2+w/2*Math.sin(t),.16,.051,flame,'light');
          }
          local(0,0,.166*s,s>0?0:pi,()=>plaque(k,0,4.073,0,2.56,'Lantern Theatre','مسرح الفوانيس','#642144'));
        }
      });
    }
    // Blackout lining and a brass-trimmed coffer over the auditorium.
    box(-23.58,y+2.4,13.62,.123,4.76,5.88,plum);
    box(-17.9,y+4.496,13.62,11.52,.046,5.96,plum);
    for(let i=0;i<6;i++){
      const z=11.02+i*1.02;
      box(-23.48,y+2.36,z,.102,4.69,.09,brass);
      box(-17.9,y+4.457,z,11.46,.044,.052,brass);
      for(let j=0;j<9;j++)pearl(-22.73+1.236*j,y+4.411,z,.052,flame,'light');
    }
    for(const h of [.29,1.08,4.39])box(-23.49,y+h,13.63,.13,.094,5.9,gold);
    stall=group(-22.33,y,8.28);stall.rotation.y=pi/2;
    stage=group(-17.35,y,16.24);stage.rotation.y=pi;
    box(-17.35,y+.016,13.59,10.77,.027,5.89,0x76204b);
    for(const s of [-1,1])for(let i=0;i<2;i++)box(-17.35+s*(3.49+i*.13),y+.038,13.59,.045,.014,5.9,gold);
    for(let i=-2;i<=2;i++){
      const g=group(-17.35+1.242*i,y,12.7);
      inGroup(g,()=>{
        shade(0,.038,0,1.66,1.53);
        for(const s of [-1,1]){
          post(s*.457,.328,0,.08,.62,brass);
          box(s*.527,.5,0,.16,.74,1.019,wine);
          ball(s*.527,.897,0,.112,.093,.55,berry,0,0,0,'silk');
          hoop(.527*s,.93,.328,.073,brass,true);
        }
        ball(0,.894,-.41,.578,.818,.165,i?wine:berry,-.1,0,0,'silk');
        for(let j=0;j<3;j++)for(const s of [-1,1])pearl(s*.17,.864+j*.234,-.248-.028*j,.029,gold);
        bow(0,1.412,-.273,.242,i?pink:gold);
        local(0,1.115,-.611,pi,()=>{
          bow(0,0,0,.259,i?pink:gold);
          for(const s of [-1,1])pearl(s*.269,-.194,.007,.038,gold);
        });
        const pan=group(0,.516,-.318);seats.push(pan);
        inGroup(pan,()=>{
          ball(0,.026,.387,.522,.133,.474,i?berry:pink,0,0,0,'silk');
          box(0,-.064,.421,.937,.086,.761,wine);
          box(0,-.065,.805,.907,.045,.037,brass);
        });
        if(!i)hits.theatre.add(pan,'seat',0,.04,.51,.43);
      });
    }
  });
  inGroup(stall,()=>{
    shade(0,0,0,3.78,1.97);
    box(0,.53,0,2.76,1.06,1.21,wine);box(0,1.063,0,2.9,.15,1.4,brass);
    box(0,1.15,0,2.93,.07,1.41,cream);box(0,2.04,-.499,2.6,2.33,.12,plum);
    for(const s of [-1,1]){
      post(s*1.29,1.93,.475,.092,3.21,gold);
      for(let i=0;i<6;i++)pearl(s*1.291,1.39+.284*i,.565,.054,flame,'light');
    }
    box(0,3.177,0,3,.788,1.369,wine);plaque(k,0,3.18,.699,2.34,'Tickets','التذاكر');
    for(let i=-6;i<=6;i++)ball(i*.224,3.59,0,.154,.178,.683,i%2?pink:cream);
    box(0,1.96,-.282,2.26,1.48,.23,berry);
    box(0,1.986,-.124,2.16,1.36,.117,brass);
    box(0,1.995,-.048,2.069,1.23,.092,wine);
    // Two pieces of one perforated ticket. Only the right-hand stub tears.
    const print=Art.texture(768,300,(c,w,h)=>{
      c.fillStyle='#ffedc7';c.fillRect(0,0,w,h);c.fillStyle='#8b204e';
      c.strokeStyle='#bb7954';c.lineWidth=8;c.strokeRect(15,15,w-30,h-30);
      c.font='bold 46px Georgia';c.fillText('LANTERN THEATRE',43,87);
      c.font='bold 38px sans-serif';c.direction='rtl';c.fillText('مسرح الفوانيس',513,149);
      c.direction='ltr';c.font='bold 54px Georgia';c.fillText('A  03',45,238);c.font='64px Georgia';c.fillText('✦',654,164);
      c.setLineDash([8,10]);c.beginPath();c.moveTo(598,0);c.lineTo(598,h);c.stroke();
      for(let j=0;j<42;j++)c.fillRect(291+j*6,190,j%4+1,57);
    });
    const piece=(a,b)=>{
      const geo=new T.PlaneGeometry(1.88*(b-a),.734);
      const uv=geo.attributes.uv;
      for(let i=0;i<uv.count;i++)uv.setX(i,a+uv.getX(i)*(b-a));
      mesh(geo,new T.MeshBasicMaterial({map:print,side:T.DoubleSide}),0,0,0);
    };
    local(-.198,2,.038,0,()=>piece(0,.79));
    stub=group(.742,2,.038);inGroup(stub,()=>piece(.79,1));
    hits.tickets.add(stub,'tear',0,0,0,.374);
    box(0,1.206,.394,1.89,.057,.22,plum);bow(-1.007,1.211,.434,.27,berry);
  });
  inGroup(stage,()=>{
    box(0,2.36,-.272,10.78,4.73,.33,plum);
    box(0,.264,.269,10.72,.486,.868,wine);
    box(0,.526,.261,10.8,.083,.91,brass);
    surround=group();
    inGroup(surround,()=>box(0,2.424,-.04,6.55,3.55,.145,brass));
    glass=mesh(new T.PlaneGeometry(6.3,3.15),new T.MeshBasicMaterial({map:maps[2]}),0,2.416,.056);
    lantern=group(-1,2.8,.106);
    inGroup(lantern,()=>{
      glow(0,0,0,.92);ball(0,0,0,.108,.154,.047,flame,0,0,0,'light');
      for(const s of [-1,1])box(0,.123*s,.036,.146,.04,.05,brass);
    });
    hits.theatre.add(lantern,'program',0,0,0,.394);
    for(const side of [-1,1]){
      const curtain=group(side*4.83,.48,.383);curtains.push(curtain);
      inGroup(curtain,()=>{
        box(-side*2.427,1.93,0,4.86,3.82,.075,wine);
        for(let i=0;i<19;i++){
          const x=-side*(.1+.257*i);
          ball(x,2.02,.06,.202,2.24,.164,i%2===0?wine:velvet,0,0,0,'silk');
          ball(x,.198,.107,.149,.161,.112,brass);
        }
        box(-side*4.769,1.95,.224,.063,3.81,.089,gold);
      });
      hits.theatre.add(curtain,'drape',-side*3.12,2,.28,.954);
      for(const h of [.73,4.31])box(side*4.986,h,.125,.61,.146,.63,brass);
      post(side*4.99,2.44,.142,.223,3.4,cream);
      for(let i=0;i<10;i++)pearl(side*4.99,1.02+i*.299,.384,.061,flame,'light');
      for(let j=0;j<10;j++)pearl(side*(.215+j*.463),.271,.765,.044,flame,'light');
      bow(side*3.98,2.494,.668,.61,gold);
    }
    for(let i=-11;i<=11;i++){
      ball(i*.419,4.52,.457,.452,.394,.272,i%2?velvet:wine,0,0,0,'silk');
      pearl(i*.419,4.156,.605,.05,flame,'light');
    }
    bow(0,4.366,.73,.714,brass);
    // The lens dial is a tangible object at the right end of the apron.
    box(3.36,1.055,.84,1.06,1.04,.51,slate);
    hoop(3.36,1.093,1.115,.408,gold);
    knob=group(3.36,1.094,1.15);
    inGroup(knob,()=>{
      ball(0,0,0,.35,.35,.132,brass);
      box(0,.174,.132,.036,.21,.038,plum);
      pearl(0,0,.151,.064,cream);
    });
    for(let i=0;i<5;i++){
      const a=(i-2)*.556;
      pearl(3.36+Math.sin(a)*.458,1.094+Math.cos(a)*.458,1.102,.041,i===2?flame:pink,'light');
    }
    hits.theatre.add(knob,'dial',0,0,.139,.531);
    light=glow(0,.65,.993,6.71);light.rotation.x=-pi/2;
  });
  const play=paperPlay(k,stage,hits.theatre);
  const lights=stageLights(k,room,stage,hits.theatre,[stall,play.scene,knob,lantern]);
  let torn=0,draw=0,down=0,dial=0,time=0;
  function update(s,v,dt,reduced,auditorium=true){
    const speed=reduced||!v?8:dt;
    torn=moveTo(torn,+s.torn,speed*1.48);draw=moveTo(draw,+s.open,speed*.873);
    down=moveTo(down,+s.down,speed*1.75);dial=moveTo(dial,s.focus,speed*5.44);
    const u=ease(torn);
    stub.position.set(.742+.19*Math.sin(pi*u),2-.76*u*u,.038+.376*u);
    stub.rotation.set(-pi/2*u,0,-.59*u);
    const film=v?.program?.projection;
    if(!film){
      glass.scale.x=surround.scale.x=1;
      curtains.forEach(g=>g.scale.x=1-.739*ease(draw));
    }
    seats.forEach((g,i)=>g.rotation.x=-1.33*(i===2?1-ease(down):.62));
    knob.rotation.z=(2-dial)*.556;
    glass.material.map=maps[Math.abs(s.focus-2)];
    const running=v?.program?.page==='run';
    const changed=running?advanceFlight(v.program,dt,reduced)||v.program.still!==reduced:advancePlay(v?.program,dt,reduced);
    lights.update(s.lights,!!v&&auditorium,dt,reduced);
    play.update(v?.program,dt,reduced);
    lantern.visible=!film&&s.focus===2&&draw>.53&&!play.scene.visible;
    if(!reduced)time+=dt;
    lantern.position.set(1.594+(reduced?0:.153*Math.sin(time*.78)),2.12+(reduced?0:.27*Math.sin(time)),.139);
    light.visible=draw>.61;
    return changed;
  }
  function project(camera,film){
    // Look squarely at the castle screen. Match its four corners to the
    // live player, including the space reserved below it for the controls.
    const rect=film.getBoundingClientRect(),{width,height}=glass.geometry.parameters;
    const scale=rect.height/height,span=rect.width/scale;
    glass.scale.x=span/width;
    surround.scale.x=(span+.25)/(width+.25);
    curtains.forEach(g=>g.scale.x=(4.83-(span/2+.28)*.9)/4.86);
    const x=stage.position.x,h=stage.position.y+glass.position.y,z=stage.position.z-glass.position.z;
    camera.position.set(x,h,10.85);
    camera.lookAt(x,h,z);
    camera.zoom=1;
    camera.fov=2*Math.atan(innerHeight/(2*(z-camera.position.z)*scale))*180/pi;
    camera.setViewOffset(innerWidth,innerHeight,(innerWidth-rect.width)/2-rect.left,
      (innerHeight-rect.height)/2-rect.top,innerWidth,innerHeight);
  }
  function focus(camera,card,id,v){
    if(id==='tickets')frameCamera(camera,card,[-19.37,y+2.426,8.28],[-22.33,y+1.93,8.28],4.45,4.03);
    else if(v.view==='seat')frameCamera(camera,card,[-15.91,y+1.84,14.937],[-17.35,y+1.17,12.625],4.05,3.07);
    else if(v.program?.projection)project(camera,v.program.projection);
    else if(v.program)frameCamera(camera,card,[-17.35,y+2.21,12.67],[-17.35,y+2.30,15.86],8.16,4.55);
    else if(v.view==='screen')frameCamera(camera,card,[-17.35,y+1.957,12.67],[-17.35,y+2.15,16.07],11.72,6.24);
    else frameCamera(camera,card,[-17.35,y+2.41,10.82],[-17.35,y+1.963,15.87],11.66,5.85);
    return !v.sitting||v.view==='screen';
  }
  return {update,focus,play,lights,curtains,stub,seats,knob,glass,lantern};
}
