function roadGate(art) {
  const z=228, teal=0x136466, gilt=0xffbe57, ivory=0xfff2da, pink=0xe4487a;
  for(const k of [-1,1]){
    const x=k*3.75;
    Town.barrier(x,z,1.16,1.16,.12,6.2);
    art.box(x,2.5,z,.83,5,.84,teal);
    for(let i=0;i<4;i++){
      art.box(x,.18+i*.28,z,1.41-i*.097,.27,1.43-i*.097,i%2?ivory:teal);
      art.box(x,4.27+i*.18,z,1.03+i*.14,.18,1.03+i*.14,i%2?gilt:ivory);
    }
    art.post(x,2.77,z-.445,.088,3.2,gilt);
    art.ball(x,5.37,z,.468,.56,.468,0xffdc99);
    art.heart(x,6.055,z,.56,pink);
    for(let j=0;j<8;j++)art.post(k*2.96,.36+j*.49,z,.066,.36,j%2?ivory:teal);
    for(let i=0;i<3;i++){
      art.beam(k*.86,.068,z-8+i*.72,0,.068,z-7.42+i*.72,.063,i===1?ivory:gilt);
    }
    for(let j=0;j<10;j++){
      const u=z-j*2.49;
      art.post(x,.448,u,.076,.89,teal);
      art.ball(x,.96,u,.141,.16,.141,gilt);
      if(j)art.box(x,.515,u+1.245,.08,.095,2.49,ivory);
      for(let i=0;i<4;i++){
        const px=x+k*(.56+i%2*.37),pz=u+i*.55;
        art.ball(px,.44,pz,.674,.682,.66,i%2?0x409457:0x77b94b);
        for(let a=0;a<5;a++)art.ball(px+.225*Math.cos(a*1.26),1.061,pz+.225*Math.sin(a*1.26),
          .168,.146,.16,j%2?pink:ivory);
        art.ball(px,1.17,pz,.147,.138,.137,gilt);
      }
    }
  }
  for(let j=0;j<28;j++){
    const a=j*Math.PI/28,b=(j+1)*Math.PI/28;
    for(const [r,c] of [[3.76,teal],[3.39,gilt]]){
      art.beam(r*Math.cos(a),4.31+r*.609*Math.sin(a),z,
        r*Math.cos(b),4.31+r*.609*Math.sin(b),z,r===3.76?.271:.09,c);
    }
    art.ball(3.73*Math.cos(a),4.31+2.29*Math.sin(a),z-.254,.119,.119,.119,j%2?ivory:pink);
  }
  const sign=Art.texture(1024,180,c=>{
    c.fillStyle='#17545a';c.fillRect(0,0,1024,180);
    c.strokeStyle='#ffcb72';c.lineWidth=8;c.strokeRect(7,7,1010,166);
    c.textAlign='center';c.fillStyle='#fff5cd';c.font='1000 86px Nunito,sans-serif';
    c.fillText(new URLSearchParams(location.search).get('lang')==='ar'?'الطريق المفتوح':'OPEN ROAD',512,120);
  });
  art.detail(new THREE.PlaneGeometry(5.8,1.02),new THREE.MeshBasicMaterial({map:sign}),0,5.01,z-.37,0,Math.PI);
  art.heart(0,6.53,z-.37,.91,pink,Math.PI);
}

function createOpenRoad(renderer,canvas,input){
  const T=THREE, s=Town.state, {damp,clamp}=T.MathUtils;
  const ar=new URLSearchParams(location.search).get('lang')==='ar';
  const text=(en,arabic)=>ar?arabic:en;
  const hud=document.getElementById('hud'), overlay=document.createElement('section');
  overlay.id='drive-hud';
  overlay.lang=ar?'ar':'en';
  overlay.hidden=true;
  overlay.innerHTML=`
    <div class="road-options">
      <button data-cmd="leave">${text('← Valley','العودة للوادي')}</button>
      <button data-cmd="view">${text('View','الكاميرا')}</button>
      <button data-cmd="pause">${text('Pause','إيقاف')}</button>
    </div>
    <div class="speed-readout"><b>0</b> ${text('km/h','كم/س')}<small></small><div class="rev-track"><div class="rev-fill"></div></div></div>
    <div class="route-name"></div>
    <div class="drive-pad">
      <button data-key="left" aria-label="${text('Left','يسار')}">◀</button>
      <button data-key="right" aria-label="${text('Right','يمين')}">▶</button>
    </div>
    <div class="drive-pedals">
      <button data-cmd="drift" aria-pressed="false">${text('Drift','تفحيط')}</button>
      <button data-cmd="motor">♪</button>
      <button data-key="back">${text('Reverse','رجوع')}</button>
      <button data-key="gas">${text('Go','انطلاق')}</button>
    </div>
    <div class="road-guide" dir="auto"></div>
    <div class="drive-pause" hidden>
      <h2>${text('Open Road','الطريق المفتوح')}</h2><p></p>
      <div class="road-trips">
        <button data-cmd="road">${text('Highway','الطريق')}</button>
        <button data-cmd="stunts">${text('Stunts','الحركات')}</button>
        <button data-cmd="garage">${text('Garage','المواقف')}</button>
      </div>
      <button data-cmd="pace"></button>
      <button data-cmd="resume">${text('Resume','متابعة')}</button>
      <button data-cmd="exit">${text('Back to Petal Lane','عودة إلى درب الزهور')}</button>
    </div>`;
  document.body.append(overlay);
  const el=q=>overlay.querySelector(q);
  const command=id=>el('[data-cmd="'+id+'"]');
  const guide=el('.road-guide'), panel=el('.drive-pause');
  const dial=el('b'),distance=el('small'),place=el('.route-name');
  const keys=new Set(),touch=new Map(),cam=new T.PerspectiveCamera(59,1,.06,670);
  let world, car, model, landscape, active=false, paused=false, follow=false, sport=false, lift=0, reverse=false;
  let yaw=0, flash=0, elapsed=0, best=0, milestone=0;
  const engine=roadEngine(),rev=el('.rev-fill');
  let audible=s.sound,orbit=0,elevation=0,zoom=1;
  function soundLabel(){
    command('motor').textContent=audible?text('Sound','صوت'):text('Muted','صامت');
    command('motor').setAttribute('aria-pressed',String(audible));
  }
  function motor(){
    audible=!audible;soundLabel();
    try{localStorage.setItem("petal.motor",audible?"1":"0");}catch{}
    if(audible)engine.start();else engine.stop();
  }
  soundLabel();
  const fingers=new Map();
  const span=()=>{
    const [a,b]=fingers.values();
    return Math.max(12,Math.hypot(a.x-b.x,a.y-b.y));
  };
  function resetCamera(){fingers.clear();orbit=elevation=0;zoom=1;}
  overlay.onpointerdown=e=>{
    if(!active||paused||fingers.size>=2||e.target.closest('button')||e.button!==0)return;
    overlay.setPointerCapture(e.pointerId);
    fingers.set(e.pointerId,{x:e.clientX,y:e.clientY});
  };
  overlay.onpointermove=e=>{
    const last=fingers.get(e.pointerId);
    if(!last)return;
    const before=fingers.size===2?span():0;
    fingers.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(before){zoom=clamp(zoom*before/span(),.58,1.48);return;}
    orbit-=(e.clientX-last.x)*4.8/Math.max(320,canvas.clientWidth);
    elevation=clamp(elevation+(e.clientY-last.y)*1.6/Math.max(240,canvas.clientHeight),-.32,.68);
  };
  overlay.onpointercancel=overlay.onpointerup=overlay.onlostpointercapture=e=>fingers.delete(e.pointerId);
  overlay.onwheel=e=>{
    if(paused||!active||e.ctrlKey)return;
    e.preventDefault();zoom=clamp(zoom*Math.exp(.001*e.deltaY),.58,1.48);
  };
  const record='petal-lane.open-road.v1';
  try{best=Number(localStorage.getItem(record))||0;}catch{}
  function storeTrip(){
    if(car.travel<=best)return;
    best=car.travel;
    try{localStorage.setItem(record,String(best));}catch{}
  }
  let driftMode=false,jumps=0,slides=0;
  function drift(){
    driftMode=!driftMode;
    command('drift').setAttribute('aria-pressed',String(driftMode));
  }
  function controlsOff(){fingers.clear();engine.stop();landscape?.save();if(driftMode)drift();keys.clear();touch.clear();input.reset();}
  const instructions=text('Drag to look around · Pinch to zoom · View resets',
    'اسحبي لتدوير الكاميرا واضغطي على الكاميرا لإعادتها');
  function visit(site){
    if(!paused)return;
    controlsOff();
    car=ScenicDrive.start(site);
    lift=yaw=jumps=slides=milestone=elapsed=0;
    paused=reverse=false;panel.hidden=true;
    resetCamera();
    note(site==='garage'?text('Hold Go up the spiral · Release to slow','اضغطي على انطلاق للصعود واتركيها للإبطاء'):
      site==='stunts'?text('Straight ahead · Jump ramp','منحدر القفز أمامك'):instructions,6);
  }
  const paceLabel=()=>command('pace').textContent=sport?text('Speed · Sport','السرعة · رياضية'):text('Speed · Easy','السرعة · هادئة');
  function pace(){
    if(!paused)return;
    sport=!sport;paceLabel();
  }
  paceLabel();
  function note(label,seconds=2.5){guide.textContent=label;flash=seconds;}
  function enter(){
    controlsOff();audible=s.sound;
    try{audible=audible&&localStorage.getItem('petal.motor')!=='0';}catch{}
    soundLabel();s.running=false;active=true;
    hud.hidden=true;overlay.hidden=false;
    if(!world){
      world=new T.Scene();
      landscape=buildScenicRoad(world,ar);
      model=buildRoadster(world);
    }
    car=ScenicDrive.start();
    elapsed=milestone=jumps=slides=0;
    paused=reverse=false;lift=0;
    panel.hidden=true;resetCamera();
    yaw=car.yaw;
    note(instructions,9);
    draw(0);
  }
  function exit(){
    if(!active)return;
    storeTrip();controlsOff();
    active=false;overlay.hidden=true;hud.hidden=false;
    const riding=s.riding,first=s.firstPerson;
    Town.travel('road');
    s.riding=riding;s.firstPerson=first;s.yaw=0;s.facing=Math.PI;
    s.running=true;
  }
  function pause(){
    if(!active)return;
    controlsOff();paused=!paused;panel.hidden=!paused;
    if(paused){
      storeTrip();
      el('.drive-pause p').textContent=text('Longest trip · ','أطول رحلة · ')+(best/1000).toFixed(2)+' km';
    }
  }
  function view(){
    if(paused)return;
    if(orbit||elevation||zoom!==1){resetCamera();return;}
    follow=!follow;
    if(follow)yaw=car.course;
    note(follow?text('Follow camera','كاميرا متابعة'):text('Steady camera','كاميرا ثابتة'));
  }
  const commands={leave:exit,exit,pause,resume:pause,view,motor,drift,pace,
    garage:()=>visit('garage'),road:()=>visit('road'),stunts:()=>visit('stunts')};
  for(const [id,fn] of Object.entries(commands))command(id).onclick=e=>{e.currentTarget.blur();fn();};
  for(const b of overlay.querySelectorAll('[data-key]')){
    b.onpointerdown=e=>{
      if(paused)return;
      if(audible)engine.start();
      e.preventDefault();b.setPointerCapture(e.pointerId);touch.set(e.pointerId,b.dataset.key);
    };
    b.onpointerup=b.onpointercancel=b.onlostpointercapture=e=>touch.delete(e.pointerId);
  }
  const map={KeyW:'gas',ArrowUp:'gas',KeyS:'back',ArrowDown:'back',KeyR:'back',Space:'drift',
    KeyA:'left',ArrowLeft:'left',KeyD:'right',ArrowRight:'right'};
  function keyboard(e){
    if(!active||e.ctrlKey||e.altKey||e.metaKey)return;
    e.stopImmediatePropagation();
    if(map[e.code]||['Escape','KeyR','KeyV','KeyP'].includes(e.code))e.preventDefault();
    if(e.type==='keyup'){keys.delete(e.code);return;}
    if(e.repeat)return;
    if(e.code==='Escape'||e.code==='KeyP')return pause();
    if(audible&&!paused&&map[e.code])engine.start();
    if(e.code==='KeyV')return view();
    if(!paused&&map[e.code])keys.add(e.code);
  }
  window.addEventListener('keydown',keyboard,true);
  window.addEventListener('keyup',keyboard,true);
  window.addEventListener('blur',()=>{if(active&&!paused)pause();});
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&active&&!paused)pause();});
  function pressed(action){
    for(const key of keys)if(map[key]===action)return 1;
    for(const cmd of touch.values())if(cmd===action)return 1;
    return 0;
  }
  const bearings=ar?['شمال','شمال شرق','شرق','جنوب شرق','جنوب','جنوب غرب','غرب','شمال غرب']:
    ['N','NE','E','SE','S','SW','W','NW'];
  function draw(dt){
    const aspect=canvas.clientWidth/Math.max(1,canvas.clientHeight);
    const speed=Math.abs(car.speed);
    // Steady view stays north-up for full turns, slides and gear changes.
    // Follow is opt-in. Follow travel direction, never the swinging rear.
    const tick=paused?0:dt;
    if(follow){
      const delta=car.course-yaw;
      const error=Math.atan2(Math.sin(delta),Math.cos(delta));
      yaw+=clamp(damp(0,error,4,tick),-.9*tick,.9*tick);
    }
    const angle=(follow?yaw:0)+orbit;
    const x=Math.sin(angle),z=Math.cos(angle);
    const pitch=Math.atan2(follow?5.4:6.3,follow?9.5:10.8)+elevation;
    const range=(follow?10.9:12.5)*zoom;
    const behind=Math.cos(pitch)*range, high=.8+Math.sin(pitch)*range;
    lift=damp(lift,car.y*(car.ramp||car.deck?1:.77),5,tick);
    cam.aspect=aspect;
    cam.fov=53+clamp(1.22-aspect,0,1)*12;
    const floor=ScenicDrive.height(car.x-x*behind,car.d-z*behind);
    cam.position.set(-x*behind,Math.max(high+lift,floor+1.3),z*behind);
    const lead=clamp((pitch-.17)*7,0,2.9)*zoom;
    cam.lookAt(x*lead,1.3+lift,-z*lead);
    cam.updateProjectionMatrix();
    model.update(car);landscape(car,cam,tick);
    renderer.render(world,cam);
    const km=Math.floor(car.travel/1000);
    if(km>milestone){milestone=km;note('✦ '+km+' km ✦');storeTrip();}
    const set=(node,str)=>{if(node.textContent!==str)node.textContent=str;};
    set(dial,String(Math.round(speed*3.6)));
    const power=engine.update(car,tick);
    rev.style.transform='scaleX('+Math.min(1,power.rpm/8400)+')';
    set(distance,(reverse?'R':'D'+power.gear)+' · '+(car.travel/1000).toFixed(2)+' km');
    if(car.jumps>jumps){
      jumps=car.jumps;
      note(text('Jump · ','قفزة · ')+car.lastJump.toFixed(1)+' m');
    }
    if(car.slides>slides){
      slides=car.slides;
      note(text('Drift · ','انزلاق · ')+car.lastSlide.toFixed(1)+' m');
    }
    const along=car.d-ScenicDrive.base(car.d);
    const lateral=car.x-ScenicDrive.center(car.d);
    set(place,car.ramp?text('Spiral · ','المنحدر · ')+Math.round(car.y/ScenicDrive.garage.top*100)+'%':
      car.deck?text('Rooftop · Exit south','السطح · المخرج جنوباً'):
      car.air?text('Air · ','طيران · ')+car.air.toFixed(1)+' s':
      car.drifting?text('Drift · ','انزلاق · ')+Math.round(car.slide)+' m':
      (Math.abs(lateral)<40?text('Lane ','مسار ')+(1+Math.floor((lateral+40)/4))+' · ':
        along>=9&&along<=271?(lateral<0?text('Stunts · ','قفز · '):text('Garage · ','مواقف · ')):'')+bearings[(Math.round(car.yaw*4/Math.PI)%8+8)%8]);
    guide.hidden=flash<=0;
  }
  return dt=>{
    if(!active){
      if(s.running&&!s.tower&&!s.swim&&!s.ride&&Math.abs(s.x)<2.96&&s.z>=227.6&&s.vz>0){
        enter();return true;
      }
      return false;
    }
    if(!paused){
      const forward=pressed('gas'),back=pressed('back');
      // Change direction only at rest, including on the garage spiral.
      const changing=forward!==back&&Boolean(back)!==reverse;
      if(changing&&Math.abs(car.speed)<.12&&!car.air)reverse=!!back;
      const brake=(forward&&back)||(forward&&!back&&reverse)||(back&&!forward&&!reverse);
      const gas=brake?0:forward||back;
      const control={gas,brake,reverse,sport,drift:driftMode||pressed('drift'),turn:(pressed('right')-pressed('left'))*s.sensitivity/100};
      elapsed+=dt;flash-=dt;
      if(gas&&elapsed<9&&guide.textContent===instructions)flash=Math.min(flash,4);
      const n=Math.ceil(dt*120);
      for(let i=0;i<n;i++)ScenicDrive.step(car,dt/n,control);
    }
    draw(dt);
    return true;
  };
}

// Synthesize the engine from crankshaft harmonics. A four-stroke ten-cylinder
// engine has ten combustion pulses per two crankshaft revolutions.
function roadEngine(){
  let ctx,master,crank,exhaust,air,skid,tyres,filter,whine;
  let gear=0,shift=0,rpm=950;
  const ratios=[10,17,24,31,38,45];
  function start(){
    if(!window.AudioContext)return;
    if(ctx){if(ctx.state==='suspended')ctx.resume().catch(()=>{});return;}
    try{
      ctx=new window.AudioContext();
      const gain=(target,value=0)=>{
        const node=ctx.createGain();node.gain.value=value;node.connect(target);return node;
      };
      master=gain(ctx.destination,.52);
      const tone=(type,frequency)=>{
        const node=ctx.createBiquadFilter();
        node.type=type;node.frequency.value=frequency;node.Q.value=.8;
        return node;
      };
      filter=tone('lowpass',850);filter.connect(master);
      exhaust=gain(filter);
      const real=new Float32Array(41),imag=new Float32Array(41);
      for(const [i,w] of [[2,.12],[4,.16],[5,.51],[7,.12],[9,.14],[10,1],[11,.19],[15,.28],[20,.44],[30,.22],[40,.13]])imag[i]=w;
      crank=ctx.createOscillator();crank.setPeriodicWave(ctx.createPeriodicWave(real,imag));
      crank.frequency.value=8;crank.connect(exhaust);crank.start();
      const noise=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate),samples=noise.getChannelData(0);
      for(let j=0;j<samples.length;j++)samples[j]=Math.random()*2-1;
      const src=ctx.createBufferSource();src.buffer=noise;src.loop=true;
      const wind=tone('lowpass',680);air=gain(master);src.connect(wind).connect(air);
      tyres=tone('bandpass',1390);tyres.Q.value=6;
      skid=gain(master);src.connect(tyres).connect(skid);
      whine=ctx.createOscillator();whine.frequency.value=970;
      whine.connect(gain(skid,.085));whine.start();src.start();
      if(ctx.state==='suspended')ctx.resume().catch(()=>{});
    }catch{if(ctx)ctx.close().catch(()=>{});ctx=null;}
  }
  function stop(){
    if(!ctx)return;
    const old=ctx;ctx=null;
    master.gain.setTargetAtTime(0,old.currentTime,.012);
    setTimeout(()=>old.close().catch(()=>{}),100);
  }
  function update(c,dt){
    const v=Math.abs(c.speed),load=c.braking?0:c.throttle;
    if(v<.2||c.speed<0)gear=0;
    else if(gear<5&&v>ratios[gear]){gear++;shift=.16;}
    else if(gear>0&&v<ratios[gear-1]-2){gear--;shift=.08;}
    shift=Math.max(0,shift-dt);
    const goal=Math.min(8400,920+v/ratios[gear]*6450+load*720+(c.drifting?900:0));
    rpm=THREE.MathUtils.damp(rpm,goal,10,dt);
    if(ctx){
      const t=ctx.currentTime;
      const set=(p,value)=>p.setTargetAtTime(value,t,.047);
      set(crank.frequency,rpm/120);
      set(exhaust.gain,(.088+.105*load+.045*v/42)*(shift>.055?.4:1));
      set(filter.frequency,420+rpm*.21+load*820);
      set(air.gain,.22*(v/42)**2);
      set(skid.gain,c.drifting?.39:c.braking&&v>15?.09:0);
      set(tyres.frequency,1150+v*15);
      set(whine.frequency,840+v*8+Math.sin(t*21)*19);
    }
    return {rpm,gear:gear+1};
  }
  return {start,stop,update};
}
