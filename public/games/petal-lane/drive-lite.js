// A Canvas 2D path for driving on devices without WebGL 2. The event clock,
// controls, saved records, vehicle dynamics and all five cameras are shared.
function startLiteDrive(canvas,loading){
  const renderer=liteRoadRenderer(canvas);
  const drive=createOpenRoad(renderer,canvas,{driveRequested:true,reset(){}});
  let resized=true,last=0;
  window.addEventListener('resize',()=>{resized=true;});
  function frame(now){
    const dt=Math.min(.1,Math.max(0,(now-last)/1000));
    last=now;
    if(resized){
      const w=canvas.clientWidth||innerWidth,h=canvas.clientHeight||innerHeight;
      const scale=Math.min(devicePixelRatio||1,2,Math.sqrt(1050000/(w*h)));
      canvas.width=Math.round(w*scale);canvas.height=Math.round(h*scale);
    }
    if(!document.hidden){drive(dt,resized);resized=false;}
    requestAnimationFrame(frame);
  }
  frame(performance.now());
  canvas.style.visibility='visible';
  loading.hidden=true;
}

function liteRoadRenderer(canvas){
  const ctx=canvas.getContext('2d',{alpha:false});
  const D=ScenicDrive,view=new THREE.Matrix4(),forward=new THREE.Vector3();
  const clamp=THREE.MathUtils.clamp,pi=Math.PI,sides=[-1,1],mint='#66ffde',gold='#ffba53';
  const palette=[0x24aee5,0xffbf29,0xe02345,0x6d62bc,0x45ccac,0xf1ede4];
  const objects=[],trails=[];
  let car,cam,w,h,eyeX,eyeD,horizon,night,cover,paint,level,owner,previous;
  const api={lite:true,draw,save(){},loadValley(){
    // Do not construct the valley on either expressway. Collect the same
    // collision volumes once, then let the unneeded meshes be collected.
    if(!api.obstacles)api.obstacles=buildScenicRoad(new THREE.Scene()).obstacles;
  }};
  const shade=(rgb,a=1,b=0)=>'rgb('+[16,8,0].map(n=>Math.round(clamp(((rgb>>n)&255)*a+b,0,255))).join(',')+')';
  function gradient(y,to,...colours){
    const g=ctx.createLinearGradient(0,y,0,to);
    colours.forEach((c,i)=>g.addColorStop(i/(colours.length-1),c));
    return g;
  }
  function rect(col,x,y,width,height){
    ctx.fillStyle=col;ctx.fillRect(x,y,width,height);
  }
  function disc(col,x,y,r){
    ctx.beginPath();ctx.arc(x,y,r,0,2*pi);ctx.fillStyle=col;ctx.fill();
  }
  // Use homogeneous coordinates until near-plane clipping is finished.
  // This keeps lane markings attached to the ground when orbiting the car.
  function p(x,y,d){
    const m=view.elements,u=x-car.x,v=car.d-d;
    return [m[0]*u+m[4]*y+m[8]*v+m[12],m[1]*u+m[5]*y+m[9]*v+m[13],
      m[3]*u+m[7]*y+m[11]*v+m[15]];
  }
  const sx=v=>w*.5*(1+v[0]/v[2]),sy=v=>h*.5*(1-v[1]/v[2]);
  function poly(col,points,seam=false){
    const near=.12;
    let left=true,right=true,top=true,bottom=true,behind=true,clip=false;
    for(const [x,y,z] of points){
      if(x>=-z)left=false;if(x<=z)right=false;if(y<=z)top=false;if(y>=-z)bottom=false;
      if(z>=near)behind=false;else clip=true;
    }
    if(left||right||top||bottom||behind)return;
    if(clip){
      let a=points.at(-1);
      const out=[];
      for(const b of points){
        if((a[2]<near)!==(b[2]<near)){
          const t=(near-a[2])/(b[2]-a[2]);
          out.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,near]);
        }
        if(b[2]>=near)out.push(b);
        a=b;
      }
      points=out;
    }
    ctx.beginPath();
    for(const v of points)ctx.lineTo(sx(v),sy(v));
    ctx.closePath();ctx.fillStyle=col;ctx.fill();
    if(seam){ctx.lineWidth=.8;ctx.strokeStyle=col;ctx.stroke();}
  }
  function band(col,x,X,d,D,y=0,a=x,b=X){
    poly(col,[p(x,y,d),p(X,y,d),p(b,y,D),p(a,y,D)],true);
  }
  function line(col,size,...points){
    if(points.some(v=>v[2]<.12))return;
    ctx.beginPath();
    for(const v of points)ctx.lineTo(sx(v),sy(v));
    ctx.lineWidth=size;ctx.strokeStyle=col;ctx.stroke();
  }
  function wall(col,x,d,X,D,y,Y){
    poly(col,[p(x,y,d),p(X,y,D),p(X,Y,D),p(x,Y,d)],true);
  }
  function block(x,d,y,rx,rd,height,front,side=front,roof=side){
    const a=x+Math.sign(eyeX-x)*rx,b=d+Math.sign(eyeD-d)*rd;
    if(Math.abs(eyeX-x)>rx)wall(side,a,d-rd,a,d+rd,y,y+height);
    if(Math.abs(eyeD-d)>rd)wall(front,x-rx,b,x+rx,b,y,y+height);
    if(cam.position.y>=y+height)band(roof,x-rx,x+rx,d-rd,d+rd,y+height);
  }
  function sky(){
    const a=Math.atan2(forward.x,-forward.z);
    horizon=h*.5*(1+cam.projectionMatrix.elements[5]*forward.y/Math.max(.03,Math.hypot(forward.x,forward.z)));
    const base=Math.max(0,horizon);
    rect(night?'#32485e':'#78ad9f',0,0,w,h);
    if(base<=0)return;
    rect(night?gradient(0,base,'#0c163a','#243468','#b07094'):
      gradient(0,base,'#558ad5','#a2deef','#ffe0bd'),0,0,w,base);
    const sun=p(car.x+117,77,car.d+420);
    if(sun[2]>0){
      const x=sx(sun),y=sy(sun),r=h*.054;
      const g=ctx.createRadialGradient(x,y,r,x,y,r*4.9);
      g.addColorStop(0,night?'#91d9ff88':'#fff8c5e0');g.addColorStop(1,'#ffb28300');
      disc(g,x,y,r*5);disc(night?'#e9ffff':'#ffffe0',x,y,r);
    }
    for(let k=0;k<2;k++){
      ctx.beginPath();ctx.moveTo(0,base);
      for(let i=0;i<=100;i++){
        const t=a+(i/100-.5)*w/h;
        const height=.04+.045*Math.sin(5*t+k*5)+.023*Math.cos(16*t)+.008*Math.sin(t*51);
        ctx.lineTo(w*i/100,base-h*(.023+(1-k*.4)*Math.abs(height)));
      }
      ctx.lineTo(w,base);ctx.closePath();ctx.fillStyle=night?k?'#343965':'#505382':k?'#7689a8':'#aaa6be';ctx.fill();
    }
    if(car.highway)rect(night?'#293461':'#4898ac',0,base,w,h);
  }
  function roadway(){
    const road=car.highway,edge=car.beast?D.beastEdge:D.rushEdge;
    const step=car.beast?50:road?12.5:12;
    const from=Math.floor((car.d-360)/step),to=Math.ceil((car.d+360)/step);
    const asphalt=gradient(Math.max(0,horizon),h,night?'#535474':'#8992aa','#434963','#24283d');
    if(!road)band('#59617a',-188,172,level+10,level+270);
    for(let j=from;j<to;j++){
      const d=j*step,end=d+step;
      const x=road?0:D.center(d),u=road?0:D.center(end);
      const e=road?edge:D.edge(d),f=road?edge:D.edge(end);
      const a=p(x,0,d),b=p(u,0,end);
      if(Math.max(a[2],b[2])< -Math.max(e,f)-8)continue;
      const plaza=!road&&d-level>=10&&d-level<270;
      const coast=!road&&d-level>=398&&d-level<844;
      if(coast){
        band('#f8c996',x-e-152,x-e-1,d,end,0,u-f-152,u-f-1);
        band('#40aab9',x-e-146,x-e-6,d,end,0,u-f-146,u-f-6);
      }
      band(asphalt,x-e-2,x+e+2,d,end,0,u-f-2,u+f+2);
      if(Math.max(a[2],b[2])<135||car.beast){
        const count=Math.floor((Math.min(e,f)-.4)/D.width);
        for(let i=-count;i<=count;i++){
          const k=i*D.width;
          if(!i)continue;
          const px=x+k;
          band('#d5dcec',px-.072,px+.072,d,d+step*.46,.01,px+(u-x)*.46-.072,px+(u-x)*.46+.072);
        }
      }
      for(const k of sides){
        band(gold,x+k*.055,x+k*.17,d,end,.01,u+k*.055,u+k*.17);
        const l=x+e*k,r=u+f*k;
        band('#e3eafa',l-.09,l+.09,d,end,.02,r-.09,r+.09);
        if(!plaza)band(j%2?'#f65376':'#fff4da',l+k*.6,l+k*1.21,d,end,.01,r+k*.6,r+k*1.21);
        if(road){
          wall('#273654',l+k*1.24,d,r+k*1.24,end,0,1.18);
          wall('#69eee6',l+k*1.24,d,r+k*1.24,end,.86,.97);
        }
      }
    }
  }
  function queue(x,d,y,r,render){
    const [u,v,z]=p(x,y,d);
    if(z< -r||z>350||Math.abs(u)>z+3*r||Math.abs(v)>z+3*r)return;
    objects.push({z,render});
  }
  function tower(x,d,rx,rd,height){
    const face=night?'#343754':'#6679a0',flank=night?'#232844':'#40577f';
    const stripe=night?'#ffce90':'#adc9dc',rim=x<0?'#ff7399':'#78ffe1';
    block(x,d,0,rx,rd,height,face,flank,'#859bbe');
    const b=d+Math.sign(eyeD-d)*(rd+.01),a=x+Math.sign(eyeX-x)*(rx+.01);
    const distance=Math.hypot(eyeX-x,eyeD-d);
    if(distance<178){
      for(let i=2;i<height;i+=distance<75?3.5:7){
        wall(stripe,x-rx*.84,b,x+rx*.84,b,i,i+.32);
        wall(night?'#728cba':'#8197b6',a,d-rd*.88,a,d+rd*.88,i,i+.28);
      }
      for(const k of sides)wall('#cfcede',x+k*rx*.78,b,x+k*rx*.84,b,0,height);
    }
    block(x,d,height,rx+.12,rd+.12,.75,rim,rim);
    block(x,d,height+.75,rx*.61,rd*.66,2.55,flank,face);
  }
  function pole(x,d,top){
    const a=p(x,0,d),b=p(x,top,d),k=Math.sign(car.x-x);
    if(a[2]<.5||b[2]<.5)return;
    const scale=h/b[2];
    line('#263251',Math.max(1,scale*.12),a,b,p(x+k*2.1,top,d));
    line('#fff4c1',Math.max(1,scale*.1),p(x+k,top-.08,d),p(x+k*2.1,top-.08,d));
    wall(x<0?'#eb4170':'#129c9a',x,d,x-k*1.1,d,top-4.5,top-1.7);
    wall('#fff6d1',x,d,x-k*1.1,d,top-2.1,top-1.95);
  }
  function tree(x,d,top){
    const a=p(x,0,d),b=p(x,top,d);
    if(b[2]<.45||a[2]<.45)return;
    const scale=h*cam.projectionMatrix.elements[5]/(2*b[2]);
    line('#574451',Math.max(1,.42*scale),a,b);
    const u=sx(b),v=sy(b);
    if(top<5){
      disc('#276963',u,v,scale*2.8);disc('#4c9776',u+scale,v-scale,scale*2.1);
      disc('#72b278',u-scale,v-scale*1.6,scale*1.55);return;
    }
    for(let i=0;i<8;i++){
      const t=i*pi/4;
      ctx.beginPath();ctx.moveTo(u,v);
      ctx.quadraticCurveTo(u+Math.cos(t+.5)*2.4*scale,v+Math.sin(t+.5)*1.6*scale-scale,
        u+Math.cos(t)*3.6*scale,v+Math.sin(t)*2.6*scale+scale);
      ctx.quadraticCurveTo(u+Math.cos(t-.54)*2.2*scale,v+Math.sin(t-.54)*1.5*scale-scale,u,v);
      ctx.fillStyle=i%3===0?'#287b63':i%3===1?'#1f594f':'#519761';ctx.fill();
    }
  }
  function expressway(){
    const edge=car.beast?D.beastEdge:D.rushEdge;
    const period=car.rush?2000:3000,half=car.rush?174:402,offset=car.rush?850:1100;
    const mid=offset+Math.round((car.d-offset)/period)*period;
    const start=mid-half,end=mid+half,r=edge+3.4;
    cover=clamp((half-Math.abs(car.d-mid))/18,0,1);
    const stride=car.beast?56:26;
    for(let j=Math.floor((car.d-290)/stride);j*stride<car.d+290;j++){
      const d=j*stride;
      if(d>start&&d<end)continue;
      for(const k of sides){
        const x=k*(edge+2),u=x+k*(13+7*Math.sin(j*7+k)),height=24+18*Math.sin(j*3.7+k);
        queue(x,d,4,6,()=>pole(x,d,8.2));
        queue(u,d,height/2,height,()=>tower(u,d,6,7,height));
        const v=u+k*23;
        if(j%3)queue(v,d,26,40,()=>tower(v,d+10,9,9,height+20));
      }
    }
    if(Math.abs(car.d-mid)>half+340)return;
    band('#111631b5',-r,r,start,end,.027);
    for(const k of sides){
      wall('#232846',r*k,start,r*k,end,0,12);
      wall('#416293',r*k,start,r*k,end,2,5);
      wall('#65e6df',r*k,start,r*k,end,2,2.22);
      wall(gold,r*k,start,r*k,end,7,7.2);
    }
    if(cam.position.y<11.9){
      band('#161d37',-r,r,start,end,12);
      for(const k of [-.7,-.22,.22,.7])band('#80fff5',k*r-.31,k*r+.31,start,end,11.95);
      for(let d=start;d<end;d+=car.rush?28:62)band('#53678c',-r,r,d,d+.55,11.94);
    }
    for(const d of [start,end])wall('#364664',-r,d,r,d,12,13.7);
  }
  function valley(){
    const g=D.garage;
    const seen=new Set();
    for(let j=Math.floor((car.d-level-260)/24);j<=Math.floor((car.d-level+260)/24);j++){
      for(const o of api.obstacles.get(j)||[]){
        if(seen.has(o))continue;
        seen.add(o);
        const x=o.x,d=o.d+level;
        queue(x,d,o.h*.5,o.h,()=>{
          if(o.rx>3)tower(x,d,o.rx-1,o.rd-1,o.h);
          else if(o.rx<1.18)pole(x,d,o.h);
          else tree(x,d,o.h);
        });
      }
    }
    for(const [x,v] of D.columns){
      const d=level+v,height=v<0?21.6:v===12||v===149?6.3:18;
      if(car.deck&&v>0)continue;
      if(car.ramp&&v>0&&v<190)continue;
      queue(x,d,height*.5,height,()=>block(x,d,0,.57,.64,height,'#36466d','#202d4b','#92a4c9'));
    }
    for(const d of [level-121,level-69]){
      const span=D.edge(d)+2.8;
      wall('#36466d',-span,d,span,d,19.6,21);
      for(const k of sides){
        for(let j=1;j<=5;j++)for(const sign of sides)
          line('#ff90a6',1.5,p(k*span,20-j*2,d),p(k*span,0,d+sign*(4+j*3)));
      }
    }
    for(const [type,x,v] of D.pads){
      const d=v+level;
      if(Math.hypot(x-car.x,d-car.d)>185)continue;
      if(type===1){
        for(const r of [6.8,14,24]){
          const points=[];
          for(let i=0;i<=72;i++)points.push(p(x+r*Math.sin(i*pi/36),.03,d+r*Math.cos(i*pi/36)));
          for(let i=1;i<points.length;i++)line(r===14?'#f57798':gold,2,points[i-1],points[i]);
        }
        continue;
      }
      const step=type===0?2:4;
      for(let i=-32;i<32;i+=step)for(let j=-32;j<32;j+=step){
        const point=(a,b)=>p(x+a,D.profile(type,a,b)+.015,d+b);
        if(!D.profile(type,i+step/2,j+step/2))continue;
        poly((i/step)%4?'#bd497a':'#ff97a9',[point(i,j),point(i+step,j),point(i+step,j+step),point(i,j+step)],true);
      }
    }
    if(Math.abs(car.x)>D.fieldStart-110){
      const u=8*Math.floor(car.x/8),v=8*Math.floor(car.d/8);
      for(let i=0;i<28;i++)for(let j=0;j<28;j++){
        const x=u+8*(forward.x<0?13-i:i-14),d=v+8*(forward.z>0?13-j:j-14);
        if(Math.abs(x+4)<D.fieldStart)continue;
        const pt=(a,b)=>p(a,D.height(a,b),b);
        poly((i+j)%2?'#6fac7f':'#74b281',[pt(x,d),pt(x+8,d),pt(x+8,d+8),pt(x,d+8)],true);
      }
    }
    if(Math.abs(car.x-g.x)>210||Math.abs(car.d-level-g.d)>240)return;
    const onTop=car.deck||cam.position.y>g.top;
    if(onTop||car.d-level<g.bridge||car.x<g.left||car.x>g.right){
      band('#394560',g.left,g.right,level+g.bridge,level+g.back,g.top);
      for(const k of sides){
        const x=g.launch+k*g.opening;
        band(mint,x-.17,x+.17,level+g.bridge,level+g.back,g.top+.05);
        wall('#fc8096',x,level+g.back,k<0?g.left:g.right,level+g.back,g.top,g.top+1);
      }
      for(let j=g.bridge+10;j<g.back;j+=10)for(const k of sides)
        line(mint,3,p(g.launch+k*3,g.top+.08,level+j),p(g.launch,g.top+.08,level+j+3));
    }
    if(car.deck)return;
    const point=(s,u)=>{const a=D.path(s,u);return p(a.x,a.y,level+a.d);};
    for(let s=0;s<D.total;s+=4){
      if(car.ramp&&Math.abs(s-car.ramp.s)>61)continue;
      const end=Math.min(s+4,D.total);
      poly('#4a6180',[point(s,-7),point(s,7),point(end,7),point(end,-7)],true);
      for(const k of sides)line(mint,2,point(s,7*k),point(end,7*k));
      if(s%20===0)for(const k of sides)line(mint,3,point(s,1.7*k),point(s+1.2,0));
    }
  }
  // Cross sections in local car coordinates. Project the same shell from
  // front, side, chase and overhead views, including body roll and jumps.
  function vehicle(x,d,type=-1){
    const hero=type===-1,van=type===5,suv=type===3||type===4;
    const rgb=hero?paint:palette[type],l=hero?2.36:van?2.67:2.31,r=hero?1.05:van?.98:.92;
    const y=hero?car.y:0,yaw=hero?car.yaw:0,cos=Math.cos(yaw),sin=Math.sin(yaw);
    const u=(eyeX-x)*cos-(eyeD-d)*sin,v=(eyeD-d)*cos+(eyeX-x)*sin;
    const pitch=hero?car.tilt+car.pitch:0,roll=hero?car.roll+car.bank:0;
    const f=(a,b,t)=>p(x+a*cos+t*sin,y+b+t*pitch+a*roll,d-a*sin+t*cos);
    const face=(col,...vs)=>poly(col,vs.map(q=>f(...q)),true);
    const deck=(col,t,A,B,q,C,E)=>face(col,[-A,B,t],[A,B,t],[C,E,q],[-C,E,q]);
    const belt=hero?.79:van?1.03:suv?.98:.85,roof=hero?1.18:van?2.26:suv?1.73:1.42;
    const rear=v<0,tip=rear?-l:l;
    const light=(night?.82:1)*(1-.21*cover),body=shade(rgb,light),dark=shade(rgb,light*.56);
    const shine=shade(rgb,light*.97,42),glass='#162842',carbon='#101625';
    const floor=hero&&(car.deck||car.ramp)?car.y:car.highway?0:D.height(x,d);
    const shadow=(a,t)=>p(x+a*cos+t*sin,floor+.024,d-a*sin+t*cos);
    poly('#1515269c',[shadow(-r-.2,-l),shadow(r+.2,-l),shadow(r+.2,l),shadow(-r-.2,l)]);
    for(const k of sides)for(const axle of sides){
      const s=k*r,t=axle*(l-.83);
      face('#0a0e19',[s,.035,t-.29],[s-k*.42,.035,t-.29],[s-k*.42,.57,t-.29],[s,.57,t-.29]);
    }
    // Rocker, belt line, and the top surfaces.
    const nose=hero?.54:belt-.11,tail=belt+.03;
    const a=hero?1.46:van?2.24:1.48,b=hero?-1.62:van?-2.53:suv?-2.04:-1.5;
    const A=hero?.22:van?1.66:.67,B=hero?-.61:van?-2.32:suv?-1.61:-.86;
    const cabin=r*.73;
    for(const k of sides){
      const R=k*r;
      face(dark,[R*.94,.15,-l],[R*.91,.17,l],[R*.96,nose,l],[R,tail,-l]);
      face(body,[R*.98,tail,-l],[R*.96,nose,l],[R*1.018,belt-.03,a],[R*1.018,belt,b]);
      face(shine,[R*.96,nose,l],[R*.95,belt,a],[R,belt+.03,b],[R,tail,-l]);
      face(carbon,[R,.12,-l],[R,.12,l],[R,.22,l],[R,.22,-l]);
    }
    deck(body,l,r*.95,nose,a,r,belt);
    deck(shine,-l,r,tail,b,r,belt);
    if(hero){
      deck(carbon,-l+.09,.85,tail+.008,b,.73,belt+.015);
      for(let i=0;i<4;i++)deck('#3a4454',-l+.12+i*.14,.73,tail+.02,-l+.18+i*.14,.71,tail+.02);
      for(const k of sides){
        face(shine,[k*.28,belt+.015,a],[k*.42,nose+.012,l],[k*.72,belt+.015,a]);
        face(glass,[k*.53,nose+.06,l-.19],[k*.88,nose+.038,l-.08],[k*.9,belt,a]);
      }
    }
    for(const k of sides){
      if(u*k<0)continue;
      face(glass,[k*r*.94,belt,b],[k*r*.94,belt,a],[k*cabin,roof,A],[k*cabin,roof,B]);
      face(body,[k*r,belt,b],[k*cabin,roof,B],[k*cabin,roof,B+.12],[k*r,belt,b+.25]);
      line(carbon,1.3,f(k*r*.94,belt,0),f(k*cabin,roof,0));
      if(hero){
        face(carbon,[k*r,.31,-.72],[k*r,.69,-1.07],[k*r,.68,-.04]);
        face(shine,[k*.92,.81,.74],[k*1.27,.89,.7],[k*1.23,.97,.7],[k*.98,.97,.7]);
      }
    }
    deck(rear?'#102039':'#28405d',rear?b:a,r*.94,belt,rear?B:A,cabin,roof);
    deck(shine,A,cabin,roof,B,cabin,roof);
    if(hero){
      if(rear){
        for(let i=1;i<=5;i++){
          const t=b+(B-b)*i/6,high=belt+(roof-belt)*i/6;
          deck('#2a3445',t,.78,high+.02,t+.061,.78,high+.047);
        }
      }else deck('#486582',a,.82,belt,A,.65,roof-.022);
      deck(body,A,.59,roof+.002,B,.59,roof+.002);
      deck('#202b3e',A,.46,roof+.003,B,.46,roof+.003);
    }
    if(Math.abs(v)>l-.1){
      const top=rear?tail:nose;
      face(body,[-r,.36,tip],[-r*.89,.17,tip],[r*.89,.17,tip],[r,.36,tip],[r*.98,top,tip],[-r*.98,top,tip]);
      const panel=(col,left,right,low,high)=>face(col,[left,low,tip],[right,low,tip],[right,high,tip],[left,high,tip]);
      panel(carbon,-r*.88,r*.88,.16,.32);
      if(!hero){
        panel(glass,-.26,.26,.39,.58);panel('#ffeecd',-.21,.21,.43,.54);
        for(const k of sides)panel(rear?'#ff203a':'#edffff',k*.57-.22,k*.57+.22,top-.22,top-.115);
      }else if(rear){
        face(carbon,[-.98,.72,tip],[.98,.72,tip],[.77,.39,tip],[-.77,.39,tip]);
        panel('#384556',-.48,.48,.43,.53);
        panel('#151929',-.37,.37,.4,.56);
        panel('#ffdc86',-.245,.245,.42,.51);
        panel(car.braking?'#ff8d8b':'#e81a4b',-.91,.91,.658,.693);
        for(const k of sides){
          const at=(a,b)=>f(k*a,b,tip);
          const size=Math.max(1,Math.abs(sy(at(0,.64))-sy(at(0,.68))));
          const leds=[at(.41,.58),at(.7,.66),at(.92,.66)];
          line('#ff174c55',size*(car.braking?6:3),...leds);
          line(car.braking?'#fff3d4':'#ff6471',size,...leds);
          line('#ff3559',size,at(.7,.66),at(.86,.55));
          panel('#344053',k*.56-.15,k*.56+.15,.23,.35);
          panel('#050a13',k*.56-.115,k*.56+.115,.25,.33);
          if(car.boosting){
            const reach=1.25+.29*Math.sin(car.d*1.7+k);
            poly('#47bbff99',[at(.42,.33),at(.71,.33),f(k*.61,.24,tip-reach)]);
            poly('#e9ffff',[at(.5,.31),at(.62,.31),f(k*.56,.23,tip-reach*.7)]);
          }
          for(let i=1;i<=3;i++)panel('#455068',k*i*.12-.012,k*i*.12+.012,.13,.25);
        }
        deck(carbon,-l-.035,1,.85,-l+.18,1,.85);
        for(const k of sides)panel('#151f30',k*.64-.035,k*.64+.035,.78,.85);
      }else{
        for(const k of sides){
          face(carbon,[k*.46,.45,l],[k*.94,.45,l],[k*.8,.25,l],[k*.37,.24,l]);
          line('#e4ffff',3,f(k*.48,.48,l),f(k*.83,.47,l),f(k*.92,.53,l));
        }
      }
    }
    for(const k of sides){
      if(u*k<r*.85)continue;
      for(const axle of sides){
        const z=axle*(l-.83);
        const wheel=(radius,colour)=>{
          const points=[];
          for(let j=0;j<16;j++)points.push(f(k*(r+.04),.358+radius*Math.sin(j*pi/8),z+radius*Math.cos(j*pi/8)));
          poly(colour,points);
        };
        wheel(.39,'#090e19');wheel(.279,'#a7acb6');wheel(.242,'#1b2438');
        if(hero){
          for(let i=0;i<5;i++){
            const angle=i*pi*.4+car.wheel;
            line('#afb9ca',1.7,f(k*(r+.05),.36,z),f(k*(r+.05),.36+.24*Math.sin(angle),z+.24*Math.cos(angle)));
          }
          wheel(.077,gold);
        }
      }
    }
  }
  function cabin(mode){
    const mid=w/2,scale=Math.min(h,w);
    const fill=(col,...pairs)=>{
      ctx.beginPath();for(const [x,y] of pairs)ctx.lineTo(x*w,y*h);
      ctx.closePath();ctx.fillStyle=col;ctx.fill();
    };
    const enamel=shade(paint,.9);
    fill(enamel,[0,1],[.06,.88],[.2,.815],[.8,.815],[.94,.88],[1,1]);
    for(const k of sides){
      const a=.5+k*.32;
      fill(shade(paint,1,47),[a,.818],[a+.16*k,1],[a+.07*k,1]);
    }
    if(mode===2)return;
    for(const k of sides){
      const a=.5+k*.5;
      fill('#101627',[a,0],[a-.086*k,0],[a,.76]);
      fill(enamel,[a,.67],[a-.12*k,.645],[a-.13*k,.719],[a,.758]);
      fill('#30445e',[a,.682],[a-.112*k,.658],[a-.114*k,.704],[a,.733]);
    }
    fill('#101624',[0,1],[0,.8],[.24,.753],[.76,.753],[1,.8],[1,1]);
    fill('#39495b',[0,.8],[.26,.758],[.74,.758],[1,.8],[.74,.78],[.26,.78]);
    rect(enamel,0,h*.852,w,3);
    const r=scale*.229,y=h*.967;
    disc('#070e1d',mid,y,r*.74);
    ctx.save();ctx.translate(mid,y);ctx.rotate(car.steer*2.2);
    ctx.beginPath();ctx.arc(0,0,r,0,pi*2);ctx.strokeStyle='#080d17';ctx.lineWidth=r*.184;ctx.stroke();
    rect(gold,-r*.047,-r*1.098,r*.094,r*.194);ctx.restore();
    ctx.textAlign='center';ctx.fillStyle='#fff';ctx.font='bold '+r*.305+'px sans-serif';
    ctx.fillText(String(D.speedKmh(car)),mid,y-r*.172);
    const chars=22;
    for(let i=0;i<chars;i++)rect(i<car.rpm/8500*chars?i>17?'#ff544b':mint:'#41506a',mid+(i-11)*r*.045,y-r*.591,r*.031,r*.065);
  }
  function tires(){
    if(car!==owner){trails.length=0;previous=null;owner=car;}
    if(!car.drifting||car.air)previous=null;
    else if(!previous||Math.hypot(car.x-previous.x,car.d-previous.d)>.4){
      const a=Math.sin(car.yaw),b=Math.cos(car.yaw);
      const now={x:car.x,d:car.d,ends:sides.map(k=>[car.x+k*.78*b-a*1.36,car.y+.037,car.d-k*.78*a-b*1.36])};
      if(previous)trails.push([previous.ends,now.ends]);
      previous=now;
      if(trails.length>220)trails.shift();
    }
    for(const [a,b] of trails)for(let i=0;i<2;i++){
      const point=p(...a[i]);
      if(point[2]>.4&&point[2]<80)line('#151527a6',clamp(h*.19/point[2],1,34),point,p(...b[i]));
    }
  }
  function draw(c,camera,run,colour,mode,minute){
    car=c;cam=camera;paint=colour;w=canvas.width;h=canvas.height;cover=0;
    level=D.base(c.d);eyeX=c.x+cam.position.x;eyeD=c.d-cam.position.z;
    cam.updateMatrixWorld();cam.getWorldDirection(forward);
    view.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);
    night=minute<325||minute>1165;
    objects.length=0;
    sky();roadway();
    if(c.highway)expressway();else valley();
    tires();
    const t=run.traffic;
    if(t){
      if(t.gapX!=null)for(let i=0;i<3;i++)for(const k of sides){
        const x=t.gapX,d=c.d+5+i*3;
        band(mint,x-.135,x+.135,d,d-1.14,.06,x+k*1.12-.135,x+k*1.12+.135);
      }
      for(const o of t.cars){
        if(o.d<c.d&&o.d>eyeD-3&&Math.abs(o.x-c.x)<2.2)continue;
        if(Math.hypot(eyeX-o.x,eyeD-o.d)<2.3)continue;
        queue(o.x,o.d,1,3,()=>vehicle(o.x,o.d,o.type));
      }
    }
    const gate=RoadEvents.target(run);
    if(gate){
      const {x,d,y,r}=gate;
      if(run.next){
        const end=Math.min(d,c.d+225);
        band('#48ffc928',x-r,x+r,c.d,end,.047);
        for(const k of sides){
          band(mint,x+k*r-.09,x+k*r+.09,c.d,end,.05);
          for(let i=0;i<3;i++){
            const start=c.d+5+i*3;
            band(mint,x-.135,x+.135,start,start-1.14,.06,x+k*1.12-.135,x+k*1.12+.135);
          }
        }
      }
      if(y){
        for(const k of sides){
          band(mint,x+r*k-.1,x+r*k+.1,d-5,d+5,y+.05);
          band(mint,x-r,x+r,d+5*k-.1,d+5*k+.1,y+.05);
        }
      }else queue(x,d,3,r,()=>{
        for(const k of sides)block(x+k*r,d,0,.14,.14,5.6,mint);
        block(x,d,5.5,r,.15,.29,mint);band('#fdfde0',x-r,x+r,d-.12,d+.12,.05);
      });
    }
    objects.sort((a,b)=>b.z-a.z);
    for(const item of objects)item.render();
    if(mode===2||mode===4)cabin(mode);else vehicle(c.x,c.d);
    return cover;
  }
  return api;
}
