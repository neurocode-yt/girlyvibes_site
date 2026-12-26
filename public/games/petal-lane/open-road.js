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
    <div class="speed-readout"><b>0</b> ${text('km/h','كم/س')}<small></small></div>
    <div class="route-name"></div>
    <div class="drive-pad">
      <button data-key="left" aria-label="${text('Left','يسار')}">◀</button>
      <button data-key="right" aria-label="${text('Right','يمين')}">▶</button>
    </div>
    <div class="drive-pedals">
      <button data-cmd="drift" aria-pressed="false">${text('Drift','تفحيط')}</button>
      <button data-cmd="gear">D ⇄ R</button>
      <button data-key="brake">${text('Brake','فرامل')}</button>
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
  function controlsOff(){if(driftMode)drift();keys.clear();touch.clear();input.reset();}
  const instructions=text('← Stunts · Garage → · Pause for shortcuts',
    'ساحة القفز يساراً والمواقف يميناً. اختصارات في قائمة الإيقاف');
  function visit(site){
    if(!paused)return;
    controlsOff();
    car=ScenicDrive.start(site);
    lift=yaw=jumps=slides=milestone=elapsed=0;
    paused=reverse=false;panel.hidden=true;
    command('gear').textContent='D ⇄ R';
    note(site==='garage'?text('Hold Go up the spiral · Brake to stop','اضغطي على انطلاق للصعود وفرامل للتوقف'):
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
    controlsOff();s.running=false;active=true;
    hud.hidden=true;overlay.hidden=false;
    if(!world){
      world=new T.Scene();
      landscape=buildScenicRoad(world,ar);
      model=buildRoadster(world);
    }
    car=ScenicDrive.start();
    elapsed=milestone=jumps=slides=0;
    paused=reverse=false;lift=0;
    panel.hidden=true;command('gear').textContent='D ⇄ R';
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
  function gear(){
    if(paused)return;
    if(Math.abs(car.speed)>.15)return note(text('Stop to shift gears','توقفي لتغيير الاتجاه'));
    reverse=!reverse;
    command('gear').textContent=reverse?'R ⇄ D':'D ⇄ R';
    note(reverse?text('Reverse','رجوع'):text('Drive','قيادة'));
  }
  function view(){
    if(paused)return;
    follow=!follow;
    if(follow)yaw=car.course;
    note(follow?text('Follow camera','كاميرا متابعة'):text('Steady camera','كاميرا ثابتة'));
  }
  const commands={leave:exit,exit,pause,resume:pause,view,gear,drift,pace,
    garage:()=>visit('garage'),road:()=>visit('road'),stunts:()=>visit('stunts')};
  for(const [id,fn] of Object.entries(commands))command(id).onclick=e=>{e.currentTarget.blur();fn();};
  for(const b of overlay.querySelectorAll('[data-key]')){
    b.onpointerdown=e=>{
      if(paused)return;
      e.preventDefault();b.setPointerCapture(e.pointerId);touch.set(e.pointerId,b.dataset.key);
    };
    b.onpointerup=b.onpointercancel=b.onlostpointercapture=e=>touch.delete(e.pointerId);
  }
  const map={KeyW:'gas',ArrowUp:'gas',KeyS:'brake',ArrowDown:'brake',Space:'drift',
    KeyA:'left',ArrowLeft:'left',KeyD:'right',ArrowRight:'right'};
  function keyboard(e){
    if(!active||e.ctrlKey||e.altKey||e.metaKey)return;
    e.stopImmediatePropagation();
    if(map[e.code]||['Escape','KeyR','KeyV','KeyP'].includes(e.code))e.preventDefault();
    if(e.type==='keyup'){keys.delete(e.code);return;}
    if(e.repeat)return;
    if(e.code==='Escape'||e.code==='KeyP')return pause();
    if(e.code==='KeyR')return gear();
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
    const angle=follow?yaw:0;
    const x=Math.sin(angle),z=Math.cos(angle);
    const behind=follow?10:12.5, high=follow?6.2:7.8;
    lift=damp(lift,car.y*(car.ramp||car.deck?1:.77),5,tick);
    cam.aspect=aspect;
    cam.fov=53+clamp(1.22-aspect,0,1)*12;
    cam.position.set(-x*behind,high+lift,z*behind);
    cam.lookAt(x*6,1.8+lift,-z*6);
    cam.updateProjectionMatrix();
    model.update(car);landscape(car,cam);
    renderer.render(world,cam);
    const km=Math.floor(car.travel/1000);
    if(km>milestone){milestone=km;note('✦ '+km+' km ✦');storeTrip();}
    const set=(node,str)=>{if(node.textContent!==str)node.textContent=str;};
    set(dial,String(Math.round(speed*3.6)));
    set(distance,(reverse?'R':'D')+' · '+(car.travel/1000).toFixed(2)+' km');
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
      const gas=pressed('gas'),brake=pressed('brake');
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
