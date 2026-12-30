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

function createOpenRoad(renderer,canvas,input,clouds){
  const T=THREE,s=Town.state,{clamp}=T.MathUtils;
  const lite=!!renderer.lite;
  const ar=new URLSearchParams(location.search).get('lang')==='ar';
  const text=(en,arabic)=>ar?arabic:en;
  const gateCount=n=>n+(n===1?text(' gate',' بوابة'):text(' gates',' بوابات'));
  const passCount=n=>n+(n===1?text(' pass',' تجاوز'):text(' passes',' تجاوزات'));
  const hud=document.getElementById('hud'),overlay=document.createElement('section');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mobile=matchMedia('(pointer:coarse)').matches;
  const requestedSite=new URLSearchParams(location.search).get('site');
  let firstSite=['beast','rush','drift','gates','garage'].includes(requestedSite)?requestedSite:'road';
  const E=RoadEvents, events=E.events;
  const title=id=>text(...events[id].name);
  const colours=[0xff6409,0xec195d,0x1ba8e6,0x95cd27,0xeeece6,0x292937];
  const names=ar?['برتقالي','وردي','أزرق','أخضر','لؤلؤي','فحمي']:['Tangerine','Rose','Azure','Lime','Pearl','Graphite'];
  const views=ar?['قريبة','بعيدة','غطاء المحرك','علوية','من الداخل']:['Near','Far','Hood','Overhead','Cockpit'];
  const viewOrder=[0,1,4,2,3];
  const steeringNames=ar?['سلس','سريع','حاد']:['Smooth','Quick','Sharp'];
  const steeringRates=[.72,1,1.28];
  const read=(key,fallback)=>{
    try{return localStorage.getItem('petal.'+key)??fallback;}catch{return fallback;}
  };
  function save(key,value){try{localStorage.setItem('petal.'+key,String(value));}catch{}}
  const best=id=>Math.max(0,Number(read('gt.record.'+id,0))||0);
  const icons={
    leave:'M20 12H4 m7-7-7 7 7 7',
    view:'M3 7h4l2-3h6l2 3h4v13H3z M16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
    motor:'M3 9h4l5-5v16l-5-5H3z M16 8q4 4 0 8 M19 5q7 7 0 14',
    quiet:'M3 9h4l5-5v16l-5-5H3z M16 9l6 6 M22 9l-6 6',
    pause:'M6 5v14h3V5z M15 5v14h3V5z',
    reset:'M4 10a8 8 0 1 1 2 8 M4 4v6h6',
    left:'M15 5l-7 7 7 7',right:'M9 5l7 7-7 7',
    boost:'M14 2 4 14h7l-1 8 10-12h-7z',
    auto:'M3 18a10 10 0 1 1 18 0 M12 15l5-7 M10 15a2 2 0 1 0 4 0 2 2 0 1 0-4 0',
    rear:'M2 12q10-14 20 0-10 14-20 0 M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0'
  };
  const icon=k=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+icons[k]+'"/></svg>';
  const button=(id,label,show=false)=>'<button data-cmd="'+id+'" title="'+label+'" aria-label="'+label+'">'+icon(id)+(show?'<span>'+label+'</span>':'')+'</button>';
  overlay.id='drive-hud';overlay.lang=ar?'ar':'en';overlay.hidden=true;
  overlay.innerHTML=[
    '<div class="gt-home">'+button('leave',lite?text('Home','الرئيسية'):text('Valley','الوادي'),true)+'</div>',
    '<div class="road-options">'+button('reset',text('Restart','إعادة'))+button('motor',text('Engine audio','صوت المحرك'))+
      button('view',text('Camera','الكاميرا'))+button('pause',text('Events','التحديات'),true)+'</div>',
    '<div class="gt-status"><div class="gt-place"></div><div class="gt-event"></div><i class="gt-limit"></i></div>',
    '<div class="gt-map"><canvas width="240" height="240" aria-hidden="true"></canvas><small></small></div>',
    '<div class="speed-readout"><div class="gt-instruments"><em></em><b>0</b><small>KM/H</small></div>',
    '<div class="rev-track"><i></i></div><div class="gt-boost">'+icon('boost')+'<div><i></i></div></div></div>',
    '<div class="gt-combo"></div><div class="road-guide" role="status"></div>',
    '<div class="gt-keys">WASD&nbsp; '+text('Drive','قيادة')+' &nbsp;·&nbsp; Space&nbsp; '+text('Drift','انزلاق')+' &nbsp;·&nbsp; Shift&nbsp; '+text('Boost','تسارع')+' &nbsp;·&nbsp; V&nbsp; '+text('View','كاميرا')+'</div>',
    '<div class="drive-pad"><button data-key="left" aria-label="'+text('Left','يسار')+'">'+icon('left')+'</button>',
    '<button data-key="right" aria-label="'+text('Right','يمين')+'">'+icon('right')+'</button></div>',
    '<div class="drive-pedals"><button data-cmd="drift" aria-pressed="false">'+text('Drift','انزلاق')+'</button>',
    '<button data-key="boost" aria-label="'+text('Boost','تسارع')+'">'+icon('boost')+'</button>',
    '<button data-key="back">'+text('Brake','فرامل')+'</button><button data-key="gas">'+text('Go','انطلاق')+'</button></div>',
    '<button data-key="rear" aria-label="'+text('Look back','نظر للخلف')+'">'+icon('rear')+'</button>',
    '<button data-cmd="auto" aria-pressed="false" aria-label="'+text('Auto acceleration','التسارع التلقائي')+
      '" title="'+text('Auto throttle (F)','تسارع تلقائي (F)')+'">'+icon('auto')+text('Auto','تلقائي')+'</button>',
    '<div class="drive-pause" hidden><section class="gt-menu" role="dialog" aria-modal="true" aria-labelledby="gt-title" dir="'+(ar?'rtl':'ltr')+'">',
    '<div class="gt-head"><div><small>PETAL LANE &nbsp; / &nbsp; GT'+(lite?' LITE':'')+'</small><h2 id="gt-title">'+text('Open Road','الطريق المفتوح')+'</h2></div>',
    '<button data-cmd="resume">'+text('Resume','متابعة')+'</button></div><p></p>',
    '<div class="gt-events">'+Object.keys(events).map(id=>'<button data-event="'+id+'">'+title(id)+'<small></small></button>').join('')+'</div>',
    '<div class="road-trips"><button data-site="stunts">'+text('Stunt park','ساحة القفز')+'</button><button data-site="coast">'+text('Coast','الساحل')+'</button><button data-site="garage">'+text('Garage','المواقف')+'</button>',
    '<button data-site="sky">'+text('Rooftop jump','قفزة السطح')+'</button><button data-site="fields">'+text('Open fields','الحقول')+'</button><button data-site="drift">'+text('Drift pad','ساحة التفحيط')+'</button></div>',
    '<div class="gt-paint">'+colours.map((v,i)=>'<button data-colour="'+i+'" aria-label="'+names[i]+'" style="--swatch:#'+v.toString(16).padStart(6,'0')+'"></button>').join('')+'</div>',
    '<div class="gt-prefs"><button data-cmd="steering"></button><button data-cmd="angle"></button><button data-cmd="jumpCam"></button>',
    '<button data-cmd="pace"></button><button data-cmd="assist"></button><button data-cmd="exit">'+(lite?text('Home','الرئيسية'):text('Back to valley','عودة للوادي'))+'</button></div>',
    '<small class="gt-help">'+text('WASD / arrows to drive · Hold brake to reverse · F for auto throttle · Space to drift · Shift to boost · V or 1–5 for cameras · B to look back · R to restart · Esc to pause','استخدمي الأسهم للقيادة والفرامل للرجوع. اضغطي F للتسارع التلقائي والمسافة للتفحيط. غيّري الكاميرا بالأرقام ١–٥.')+'</small>',
    '</section></div>'
  ].join('');
  document.body.append(overlay);
  const el=q=>overlay.querySelector(q),cmd=id=>el('[data-cmd="'+id+'"]');
  const guide=el('.road-guide'),panel=el('.drive-pause'),combo=el('.gt-combo'),keysHint=el('.gt-keys');
  const dial=el('b'),gear=el('em'),rev=el('.rev-track i'),charge=el('.gt-boost i');
  const place=el('.gt-place'),status=el('.gt-event'),distance=el('.gt-map small'),brakeButton=el('[data-key=back]');
  const limitBar=el('.gt-limit');
  const controls=[...overlay.querySelectorAll('[data-key]')];
  const keys=new Set(),touch=new Map(),fingers=new Map();
  const driftButton=cmd('drift'),autoButton=cmd('auto');
  let autoGas=false,taps=0;
  let driftPointer=null,driftStarted=0;
  const cam=new T.PerspectiveCamera(50,1,.055,670);
  const chase=roadCamera(cam),engine=roadEngine(),radar=roadRadar(el('.gt-map canvas'));
  let world,car,model,cockpit,landscape,markers,run,locationId,sky;
  const lamps=new T.Vector4();
  let active=false,paused=false,reverse=false,driftMode=false,audible=false,reverseHold=0;
  let mode=0,orbit=0,elevation=0,zoom=1,flash=0,elapsed=0,milestone=0,jumps=0,slides=0;
  let sport=read('gt.sport','1')==='1',assist=read('gt.assist','1')==='1';
  let jumpCam=read('gt.jumpCam',reduced?'0':'1')==='1';
  let steering=Number(read('gt.steering','1'));
  if(!steeringRates[steering])steering=1;
  let colour=Number(read('gt.paint',0));
  if(!Number.isInteger(colour)||!colours[colour])colour=0;
  const record='petal-lane.open-road.v1';
  let longest=0;
  try{longest=Number(localStorage.getItem(record))||0;}catch{}
  const set=(node,v)=>{if(node.textContent!==v)node.textContent=v;};
  function note(v,seconds=2.25){set(guide,v);flash=seconds;}
  function storeTrip(){
    if(!car||car.travel<=longest)return;
    longest=car.travel;
    try{localStorage.setItem(record,String(longest));}catch{}
  }
  function syncButtons(){
    cmd('motor').innerHTML=icon(audible?'motor':'quiet');
    cmd('motor').setAttribute('aria-pressed',String(audible));
    driftButton.setAttribute('aria-pressed',String(driftMode||driftPointer!==null));
    cmd('pace').disabled=!!car?.highway;
    set(cmd('pace'),car?.rush?text('400 km/h','٤٠٠ كم/س'):car?.beast?text('2,000 km/h','٢٠٠٠ كم/س'):sport?text('Sport','رياضي'):text('Cruise','هادئ'));
    set(cmd('steering'),text('Steering · ','التوجيه · ')+steeringNames[steering]);
    set(cmd('angle'),text('View · ','الكاميرا · ')+views[mode]);
    set(cmd('jumpCam'),jumpCam?text('Jump cam on','كاميرا القفز مفعّلة'):text('Jump cam off','كاميرا القفز معطّلة'));
    set(cmd('assist'),car?.highway?
      (assist?text('Lane assist on','مساعدة المسار مفعّلة'):text('Lane assist off','مساعدة المسار معطّلة')):
      (assist?text('Bend assist on','مساعدة المنعطفات مفعّلة'):text('Bend assist off','مساعدة المنعطفات معطّلة')));
    for(const b of overlay.querySelectorAll('[data-colour]'))b.setAttribute('aria-pressed',String(+b.dataset.colour===colour));
  }
  function motor(){
    audible=!audible;save('motor',+audible);syncButtons();
    if(audible)engine.start();else engine.stop();
  }
  function resetCamera(){fingers.clear();orbit=elevation=0;zoom=1;}
  function view(next=viewOrder[(viewOrder.indexOf(mode)+1)%viewOrder.length]){
    resetCamera();mode=next;
    if(paused){syncButtons();draw(0);}
    else note(views[mode],1.4);
  }
  function setAuto(on){
    autoGas=on;
    autoButton.setAttribute('aria-pressed',String(on));
  }
  function auto(){
    if(!active||paused||pressed('back'))return;
    setAuto(!autoGas);
    if(autoGas&&audible)engine.start();
    note(autoGas?text('Auto on · Brake to cancel','تسارع تلقائي · اضغطي الفرامل للإلغاء'):text('Auto off','توقف التسارع التلقائي'),1.5);
  }
  function controlsOff(){
    setAuto(false);
    keys.clear();touch.clear();fingers.clear();engine.stop();input.reset();reverseHold=taps=0;
    for(const b of controls)b.classList.remove('held');
    driftMode=false;driftPointer=null;syncButtons();
  }
  function launch(id='road',site=events[id].site){
    storeTrip();landscape.save();controlsOff();
    locationId=site;car=ScenicDrive.start(site);run=E.start(id);
    overlay.classList.toggle('is-beast',car.beast);overlay.classList.toggle('is-rush',car.rush);syncButtons();
    for(const b of [...directions,brakeButton])b.classList.remove('suggested');
    elapsed=milestone=jumps=slides=flash=0;
    paused=reverse=false;panel.hidden=true;
    overlay.classList.remove('is-paused');resetCamera();model?.colour(colours[colour]);
    if(lite&&!car.highway)renderer.loadValley();
    if(car.rush)note(text('Tap to change lanes · Pass between two cars for a bonus','انقري لتغيير المسار · تجاوزي بين سيارتين لمكافأة'),6);
    if(car.beast&&!run.next)note(mobile?text('Go for 2,000 · Hold Drift + ← or → for circles','انطلاق لبلوغ ٢٠٠٠ · انزلاق مع سهم للدوران'):
      text('W for 2,000 · Hold Space + ← or → for circles','W لبلوغ ٢٠٠٠ · المسافة مع سهم للدوران'),6);
    if(site==='drift')note(mobile?
      text('Hold Drift + ← or → for circles · Switch sides for an 8','اضغطي انزلاق مع سهم للدوران وبدّلي الاتجاه لرسم ٨'):
      text('Hold W + Space + A or D · Switch sides for a figure eight','اضغطي W والمسافة مع A أو D وبدّلي الاتجاه لرسم ٨'),8);
    if(id==='sprint')note(text('Pass the green gates · Miss adds 3 s','اعبري البوابات الخضراء لتجنب إضافة ٣ ثوانٍ'),5);
    if(id==='speed')note(text('Hit the speed trap 400 m ahead','بوابة السرعة بعد ٤٠٠ متر'),5);
    if(site==='stunts')note(text('Launch from the pink ramp','انطلقي من المنحدر الوردي'),4);
    if(site==='garage')note(text('Climb the spiral to the roof','اصعدي المنحدر الحلزوني للسطح'),5);
    if(site==='sky')note(text('Follow the arrows and drive off the roof','اتبعي الأسهم واقفزي من السطح'),4);
    if(site==='fields')note(text('Follow the dirt trails or explore freely','اتبعي مسارات التراب أو استكشفي بحرية'),4);
    if(id==='road'&&site==='road'&&mobile)
      note(text('Hold Drift + ← or → · Hold Brake to reverse','اضغطي انزلاق مع السهم للتفحيط والفرامل باستمرار للرجوع'),5);
  }
  function enter(){
    audible=s.sound&&read('motor','1')!=='0';
    s.running=false;input.syncSound?.();active=true;
    hud.hidden=true;overlay.hidden=false;
    if(lite)landscape=renderer;
    else if(!world){
      world=new T.Scene();landscape=buildScenicRoad(world,ar);
      sky=createValleySky(world,world,landscape.lights,clouds);
      weatherSurface(landscape.pavement,sky.uniforms,lamps);
      model=buildRoadster(world);markers=roadMarkers(world);
    }
    if(firstSite==='drift'||firstSite==='garage')launch('road',firstSite);else launch(firstSite);
    firstSite='road';draw(0);
  }
  function exit(){
    if(!active)return;
    storeTrip();controlsOff();landscape.save();active=false;
    if(lite)return location.assign('/');
    overlay.hidden=true;hud.hidden=false;
    const riding=s.riding,first=s.firstPerson;
    Town.travel('road');s.riding=riding;s.firstPerson=first;s.yaw=0;s.facing=Math.PI;
    s.running=true;input.syncSound?.();
  }
  const descriptions={
    road:text('Explore at your pace','استكشفي بحرية'),sprint:text('9 gates','٩ بوابات'),
    beast:text('32 lanes · 2,000 km/h','٣٢ مسارًا · ٢٠٠٠ كم/س'),
    rush:text('Close passes · 60 s','تجاوز قريب · ٦٠ ثانية'),
    gates:text('3 lives · 2,000 km/h','٣ فرص · ٢٠٠٠ كم/س'),
    drift:text('45 seconds','٤٥ ثانية'),jump:text('Best distance','أبعد مسافة'),
    speed:text('400 m','٤٠٠ متر'),parking:text('Stop in the bay','توقفي في الموقف')
  };
  function pause(result){
    if(!active)return;
    paused=!paused;panel.hidden=!paused;overlay.classList.toggle('is-paused',paused);
    if(!paused)return;
    controlsOff();storeTrip();landscape.save();
    set(el('.gt-head h2'),result?title(run.id):text('Open Road','الطريق المفتوح'));
    const circles=run.donuts?'  ·  '+run.donuts+' × 360°':'';
    const split=run.next?run.points+text(' pts · ',' نقطة · ')+gateCount(run.cleared):
      car.beast&&best('beast')?text('Best 0–2,000 · ','أفضل زمن ٠–٢٠٠٠ · ')+E.format('beast',best('beast')):'';
    const stats=run.traffic?' · '+passCount(run.traffic.passes)+text(' · Best streak ',' · أفضل سلسلة ')+run.traffic.bestChain+
      (run.traffic.doubles?' · '+run.traffic.doubles+text(run.traffic.doubles===1?' double pass':' double passes',' تجاوز مزدوج'):''):'';
    set(el('.gt-menu p'),(result||split||(run.traffic?E.format('rush',run.points):text('Longest drive · ','أطول رحلة · ')+(longest/1000).toFixed(2)+' km'))+circles+stats);
    for(const b of overlay.querySelectorAll('[data-event]')){
      const id=b.dataset.event,n=best(id);
      set(b.querySelector('small'),n&&id!=='beast'?text('Best ','الأفضل ')+E.format(id,n):descriptions[id]);
      b.classList.toggle('selected',id===run.id);
    }
    set(cmd('resume'),run.result!==null?text('Retry','إعادة'):text('Resume','متابعة'));
    cmd('resume').focus({preventScroll:true});
  }
  function retry(){launch(run.id,locationId);}
  function toggle(){if(paused&&run.result!==null)retry();else pause();}
  function drift(){driftMode=!driftMode;syncButtons();}
  const commands={leave:exit,exit,pause:toggle,resume:toggle,view,motor,drift,auto,reset:retry,
    angle:view,
    steering:()=>{steering=(steering+1)%steeringRates.length;save('gt.steering',steering);syncButtons();},
    jumpCam:()=>{jumpCam=!jumpCam;save('gt.jumpCam',+jumpCam);syncButtons();},
    pace:()=>{sport=!sport;save('gt.sport',+sport);syncButtons();},
    assist:()=>{assist=!assist;save('gt.assist',+assist);syncButtons();}};
  for(const [id,fn] of Object.entries(commands))cmd(id).onclick=e=>{e.currentTarget.blur();fn();};
  // Press and steer with two thumbs, or tap to arm drifting for the Go pedal.
  // The keyboard-generated click has detail zero and no preceding pointer.
  driftButton.onpointerdown=e=>{
    if(paused||e.button!==0||driftPointer!==null)return;
    e.preventDefault();driftButton.setPointerCapture(e.pointerId);
    driftPointer=e.pointerId;driftStarted=e.timeStamp;
    if(audible)engine.start();
    syncButtons();
  };
  driftButton.onpointerup=driftButton.onpointercancel=driftButton.onlostpointercapture=e=>{
    if(e.pointerId!==driftPointer)return;
    driftPointer=null;
    driftMode=e.type==='pointerup'&&e.timeStamp-driftStarted<230&&!driftMode;
    syncButtons();
  };
  driftButton.onclick=e=>{if(!e.detail&&!paused)drift();};
  driftButton.oncontextmenu=e=>e.preventDefault();
  for(const b of overlay.querySelectorAll('[data-site]'))b.onclick=()=>launch('road',b.dataset.site);
  for(const b of overlay.querySelectorAll('[data-event]'))b.onclick=()=>launch(b.dataset.event);
  for(const b of overlay.querySelectorAll('[data-colour]'))b.onclick=()=>{
    colour=+b.dataset.colour;model?.colour(colours[colour]);save('gt.paint',colour);syncButtons();draw(0);
  };
  const span=()=>{
    const [a,b]=fingers.values();return Math.max(12,Math.hypot(a.x-b.x,a.y-b.y));
  };
  overlay.onpointerdown=e=>{
    if(!active||paused||fingers.size>=2||e.target.closest('button')||e.button!==0||mode===2||mode===4)return;
    overlay.setPointerCapture(e.pointerId);fingers.set(e.pointerId,{x:e.clientX,y:e.clientY});
  };
  overlay.onpointermove=e=>{
    const last=fingers.get(e.pointerId);if(!last)return;
    const before=fingers.size===2?span():0;
    fingers.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(before){zoom=clamp(zoom*before/span(),.82,1.64);return;}
    orbit-=(e.clientX-last.x)*5.2/Math.max(320,canvas.clientWidth);
    elevation=clamp(elevation+(e.clientY-last.y)*1.6/Math.max(240,canvas.clientHeight),-.17,.78);
  };
  overlay.onpointercancel=overlay.onpointerup=overlay.onlostpointercapture=e=>fingers.delete(e.pointerId);
  overlay.onwheel=e=>{
    if(paused||!active||e.ctrlKey||mode===2||mode===4)return;
    e.preventDefault();zoom=clamp(zoom*Math.exp(.001*e.deltaY),.82,1.64);
  };
  const pad=el('.drive-pad'),directions=controls.filter(b=>['left','right'].includes(b.dataset.key));
  function steerPress(key){
    if((key==='left'||key==='right')&&!pressed(key))taps+=key==='left'?-1:1;
  }
  function showSteering(){
    for(const b of directions)b.classList.toggle('held',!!pressed(b.dataset.key));
  }
  for(const b of controls){
    b.onpointerdown=e=>{
      if(paused||e.button!==0)return;
      if(b.dataset.key==='back'||b.dataset.key==='gas')setAuto(false);
      if(audible)engine.start();
      if((b.dataset.key==='boost'&&!car.beast)||b.dataset.key==='back'){
        driftMode=false;driftPointer=null;syncButtons();
      }
      steerPress(b.dataset.key);
      e.preventDefault();b.setPointerCapture(e.pointerId);touch.set(e.pointerId,b.dataset.key);
      b.classList.add('held');
    };
    if(directions.includes(b))b.onpointermove=e=>{
      if(!touch.has(e.pointerId))return;
      const bounds=pad.getBoundingClientRect();
      const dx=e.clientX-bounds.left-bounds.width*.5;
      const key=Math.abs(dx)<3?'':dx<0?'left':'right';
      if(key&&touch.get(e.pointerId)!==key)steerPress(key);
      touch.set(e.pointerId,key);
      showSteering();
    };
    b.onpointerup=b.onpointercancel=b.onlostpointercapture=e=>{
      touch.delete(e.pointerId);
      if(directions.includes(b))showSteering();
      else if(!pressed(b.dataset.key))b.classList.remove('held');
    };
  }
  const map={KeyW:'gas',ArrowUp:'gas',KeyS:'back',ArrowDown:'back',Space:'drift',KeyB:'rear',
    ShiftLeft:'boost',ShiftRight:'boost',KeyA:'left',ArrowLeft:'left',KeyD:'right',ArrowRight:'right'};
  function keyboard(e){
    if(!active||e.ctrlKey||e.altKey||e.metaKey)return;
    e.stopImmediatePropagation();
    if(e.type==='keyup'){keys.delete(e.code);return;}
    if(e.code==='Escape'||e.code==='KeyP'){if(!e.repeat)toggle();e.preventDefault();return;}
    if(paused)return;
    if(map[e.code]||['KeyR','KeyV','KeyC','KeyM','KeyF'].includes(e.code))e.preventDefault();
    if(e.repeat)return;
    if(/^Digit[1-5]$/.test(e.code)){e.preventDefault();return view(viewOrder[+e.code.at(-1)-1]);}
    if(e.code==='KeyV'||e.code==='KeyC')return view();
    if(e.code==='KeyM')return motor();
    if(e.code==='KeyF')return auto();
    if(e.code==='KeyR')return retry();
    if(map[e.code]){
      if(map[e.code]==='back'||map[e.code]==='gas')setAuto(false);
      if(audible)engine.start();
      steerPress(map[e.code]);keys.add(e.code);
    }
  }
  window.addEventListener('keydown',keyboard,true);
  window.addEventListener('keyup',keyboard,true);
  window.addEventListener('blur',()=>{if(active&&!paused)pause();});
  canvas.addEventListener('webglcontextlost',()=>{if(active&&!paused)pause();});
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&active&&!paused)pause();});
  function pressed(action){
    for(const key of keys)if(map[key]===action)return 1;
    for(const cmd of touch.values())if(cmd===action)return 1;
    return 0;
  }
  function drawScene(dt,inside){
    if(inside&&!cockpit)cockpit=buildRoadCockpit(world);
    if(cockpit)cockpit.cabin.visible=inside;
    model.root.visible=!inside;
    if(inside)cockpit.update(car,cam,colours[colour]);
    model.update(car);
    const cover=landscape(car,cam,dt)||0;
    markers(run,car,cam);
    // The track scrolls below a stationary car. Keep weather anchored to
    // the road, including when looking back or switching to the cockpit.
    sky.uniforms.weatherOrigin.value.set(car.x,car.highway?-(car.d%10000):-car.d);
    lamps.set(Math.sin(car.yaw),-Math.cos(car.yaw),
      car.deck||car.ramp?0:1/(1+Math.max(0,car.y-ScenicDrive.height(car.x,car.d))),car.braking?1:.46);
    sky.update(s.sky,cam.position,dt,dt===0,cover);
    landscape.clouds.color.copy(sky.uniforms.horizon.value);
    landscape.mountains.color.copy(sky.uniforms.middle.value).multiplyScalar(.52);
    renderer.render(world,cam);
    return cover;
  }
  function draw(dt){
    const aspect=canvas.clientWidth/Math.max(1,canvas.clientHeight);
    const rear=pressed('rear'),inside=mode===4&&!rear;
    const angle=chase(car,dt,aspect,mode,orbit,elevation,zoom,rear,reduced,jumpCam);
    const cover=lite?renderer.draw(car,cam,run,colours[colour],rear?0:mode,s.sky.minute):drawScene(dt,inside);
    radar(car,angle,E.target(run),dt,run.traffic);
    const km=Math.floor(car.travel/1000);
    if(km>milestone){milestone=km;storeTrip();}
    set(dial,String(ScenicDrive.speedKmh(car)).padStart(3,'0'));
    set(gear,reverse?'R':String(car.gear));
    set(brakeButton,reverse?text('Reverse','رجوع'):text('Brake','فرامل'));
    engine.update(car,inside,run.traffic,cover);
    rev.style.transform='scaleX('+car.rpm/8500+')';
    charge.style.transform='scaleX('+car.boost+')';
    set(distance,(car.travel/1000).toFixed(2)+' km');
    const t=car.d-ScenicDrive.base(car.d), x=car.x-ScenicDrive.center(car.d);
    const offRoad=!ScenicDrive.paved(car.x,car.d);
    const bridge=car.ramp&&car.ramp.s>=ScenicDrive.arc;
    const district=bridge?text('Sky bridge','جسر السطح'):car.ramp?text('Spiral','المنحدر')+' '+Math.floor(car.y/ScenicDrive.garage.top*100)+'%':
      car.deck?text('Sky garage','موقف السطح'):offRoad?
      text('Open fields','الحقول'):t>=10&&t<=270&&Math.abs(x)>ScenicDrive.edge(car.d)?
      x<0?text('Stunt park','ساحة القفز'):text('Sky garage','موقف السطح'):
      t>395&&t<850?text('Coral Coast','ساحل المرجان'):t>850||t<-180?text('Valley Hills','تلال الوادي'):
      t<0?text('Sunset Bridge','جسر الغروب'):text('Petal Boulevard','شارع الزهور');
    const onPad=Math.hypot(car.x-ScenicDrive.sites.drift[0],t-ScenicDrive.sites.drift[1])<32;
    set(place,run.id==='road'?(onPad?text('Drift pad','ساحة التفحيط'):district):title(run.id));
    let label=sport?'SPORT':'CRUISE';
    if(canvas.clientWidth>520)label+=' · '+ValleyClock.time(s.sky.minute,ar);
    if(offRoad&&run.id==='road')label=text('Road · ','الطريق · ')+Math.round(Math.abs(x)-ScenicDrive.edge(car.d))+' m';
    if(run.id==='road'&&(onPad||run.donuts))label=run.donuts+' × 360°  ·  '+(run.points+Math.round(run.combo))+' pts';
    if(car.beast){
      const lane=1+Math.floor((car.x+ScenicDrive.beastEdge)/ScenicDrive.width);
      const max=car.speed>=ScenicDrive.beastLimit;
      overlay.classList.toggle('at-limit',max);
      limitBar.style.transform='scaleX('+Math.max(0,car.speed/ScenicDrive.beastLimit)+')';
      const prefix=canvas.clientWidth<420?'':text('Lane ','مسار ');
      label=(max?text('MAX','أقصى سرعة'):prefix+lane+'/'+ScenicDrive.beastLanes)+
        ' · '+(run.maxAt||run.time).toFixed(2)+' s';
    }
    if(run.traffic){
      const left=TrafficRush.duration-run.time;
      label=Math.ceil(left)+' s · '+run.points+' pts';
      limitBar.style.transform='scaleX('+left/TrafficRush.duration+')';
      overlay.classList.toggle('is-blocked',run.traffic.warning);
    }
    if(run.next)label='♥'.repeat(run.lives)+' · '+run.points+' pts';
    if(run.id==='sprint')label=run.index+'/9  ·  '+(run.time+run.penalty).toFixed(1)+' s';
    if(run.id==='drift')label=Math.ceil(45-run.time)+' s  ·  '+(run.points+Math.round(run.combo))+' pts';
    if(run.id==='speed')label=Math.round(Math.max(0,250-car.d))+' m';
    if(run.id==='jump')label=car.airDistance.toFixed(1)+' m';
    if(run.id==='parking')label=car.deck?text('Stop in the bay','توقفي في الموقف'):run.time.toFixed(1)+' s';
    if(car.ramp&&run.id==='road')label=bridge?
      Math.ceil(reverse?car.ramp.s-ScenicDrive.arc:ScenicDrive.total-car.ramp.s)+' m':
      (car.vy<-.01?'↓ ':car.vy>.01?'↑ ':'')+car.y.toFixed(1)+' / '+ScenicDrive.garage.top+' m';
    set(status,label);
    if(car.beast&&!run.next&&!car.drifting&&(driftPointer!==null||driftMode||pressed('drift'))){
      note(text('Steer ← or → to slide · Keep holding for circles','اختاري سهمًا للانزلاق واستمري للدوران'),.45);
    }
    if(car.ramp&&Math.abs(car.speed)<1&&!reverse&&!car.braking){
      note(mobile?text('Hold Go or tap Auto to climb','اضغطي انطلاق أو تلقائي للصعود'):
        text('Hold W or press F to climb','اضغطي W أو F للصعود'),.6);
    }
    if(run.next){
      const dx=run.next.x-car.x,side=Math.abs(dx)<=run.next.r?0:Math.sign(dx);
      const distance=Math.ceil(run.next.d-car.d)+' m';
      directions[0].classList.toggle('suggested',side<0);
      directions[1].classList.toggle('suggested',side>0);
      const aim=side<0?'←  '+distance:side>0?distance+'  →':'✓  '+distance;
      const score=run.message==='miss'?text('Miss · −1 ♥','فوات · −١ ♥'):
        (run.message==='centre'?text('Perfect','ممتاز'):'×'+run.multiplier)+' +'+run.award;
      set(combo,run.flash?score+'  ·  '+aim:!run.time?text('Follow the green gates','اتبعي البوابات الخضراء'):aim);
      guide.hidden=keysHint.hidden=true;
      return;
    }
    if(car.jumps>jumps){jumps=car.jumps;note(text('Jump · ','قفزة · ')+car.lastJump.toFixed(1)+' m');}
    if(car.slides>slides){slides=car.slides;note(text('Drift · ','انزلاق · ')+car.lastSlide.toFixed(1)+' m',1);}
    if(run.traffic){
      if(run.message==='contact')note(text('Contact · Streak reset','اصطدام · بدأت سلسلة جديدة'),1.15);
      const t=run.traffic;
      const side=t.gapX==null?0:Math.sign(t.gapX-car.x);
      const alert=t.warning?(side<0?text('← Move left','يسار ←'):side>0?text('Move right →','→ يمين'):text('Brake','فرامل')):
        t.draft?text('Slipstream · Boost ↑','خلف السيارة · شحن التسارع'):'';
      directions[0].classList.toggle('suggested',side<0);
      directions[1].classList.toggle('suggested',side>0);
      brakeButton.classList.toggle('suggested',t.warning&&!side);
      const pass=run.flash?(run.message==='double'?text('Double pass','تجاوز مزدوج'):run.message==='tight'?text('Near miss','تجاوز دقيق'):text('Pass','تجاوز'))+
        '  ×'+run.multiplier+'  +'+t.award:'';
      set(combo,(t.warning?alert:pass||alert)||(run.chain?passCount(run.chain)+' · ×'+run.multiplier:''));
      if(!run.flash)run.message='';
      guide.hidden=flash<=0||!!combo.textContent;
      keysHint.hidden=true;
      return;
    }
    if(run.message){
      const messages={gate:text('Checkpoint','بوابة'),miss:text('Missed gate · +3 s','بوابة فائتة · +٣ ث'),lost:text('Combo lost','خسرت المضاعفة'),retry:text('Missed · Restart to retry','أعيدي المحاولة')};
      note(messages[run.message]||run.message,1.15);run.message='';
    }
    const turn=run.flash?'360°!':car.beast&&car.drifting&&!car.circling?
      text('Drift ','انزلاق ')+Math.round(Math.abs(car.slip)*180/Math.PI)+'°':
      run.arc?Math.floor(Math.abs(run.arc)*180/Math.PI)+'°':'';
    set(combo,run.combo?turn+'   ×'+run.multiplier+'   '+Math.round(run.combo)+' pts':
      car.air?text('Air  ','طيران  ')+car.airDistance.toFixed(1)+' m':'');
    guide.hidden=flash<=0||!!combo.textContent;
    keysHint.hidden=inside||run.id!=='road'||car.travel>8||elapsed>10;
  }
  return (dt,needsRender=false)=>{
    if(!active){
      const requested=input.driveRequested;
      input.driveRequested=false;
      if(s.running&&!s.tower&&!s.swim&&!s.ride&&(requested||(Math.abs(s.x)<2.96&&s.z>=227.6&&s.vz>0))){
        enter();return true;
      }
      return false;
    }
    if(paused){if(needsRender)draw(0);return true;}
    if(!document.hidden)ValleyClock.advance(s.sky,dt);
    // Touch boost doubles as a pedal so the other thumb stays on steering.
    const boost=pressed('boost'),back=pressed('back');
    const turn=pressed('right')-pressed('left')||Math.sign(taps);
    const handbrake=driftPointer!==null||driftMode||pressed('drift');
    const powered=!!turn&&!back&&(car.beast?handbrake:driftPointer!==null&&!boost);
    const forward=pressed('gas')||+autoGas||+powered||+(boost&&Array.from(touch.values()).includes('boost'));
    // Leave a moment to release the brake at a standstill. A steady brake
    // in the marked bay should complete parking without rolling back out.
    if(Math.abs(car.speed)<.12&&!car.air&&forward!==back){
      if(forward)reverse=false;
      else if(!reverse)reverseHold+=dt;
      if(reverseHold>=.42&&!run.parked)reverse=true;
    }else reverseHold=0;
    if(!back)reverseHold=0;
    const brake=(forward&&back)||(forward&&!back&&reverse)||(back&&!forward&&!reverse);
    const control={gas:brake?0:forward||back,brake,reverse,sport,assist,boost,taps,
      steering:steeringRates[steering],obstacles:landscape.obstacles,
      drift:!back&&(car.beast||!boost)&&handbrake,turn};
    elapsed+=dt;flash-=dt;
    if(car.travel>5&&((run.id==='road'&&locationId!=='drift')||(car.beast&&!run.maxAt)))flash=Math.min(flash,.7);
    if(control.gas&&!fingers.size&&Math.abs(car.speed)>3){
      orbit=T.MathUtils.damp(orbit,0,3,dt);elevation=T.MathUtils.damp(elevation,0,3,dt);
      if(Math.abs(orbit)+Math.abs(elevation)<.002)orbit=elevation=0;
    }
    const n=Math.ceil(dt*120),wasMax=run.maxAt,previousSplits=run.splits.length;
    for(let j=0;j<n;j++){
      ScenicDrive.step(car,dt/n,control);
      control.taps=taps=0;
      E.step(run,car,dt/n);
      if(run.result!==null)break;
    }
    if(!run.maxAt&&run.splits.length>previousSplits){
      const speed=run.splits.length*500,now=run.splits.at(-1),key='beast.'+speed,old=best(key);
      if(!old||now<old)save('gt.record.'+key,now);
      const diff=old?' · '+(now>old?'+':'')+(now-old).toFixed(2)+' s':'';
      note('0–'+speed+' · '+E.format('beast',now)+diff,2.3);
    }
    if(!wasMax&&run.maxAt){
      const pb=E.record('beast',run.maxAt,best('beast'));
      if(pb)save('gt.record.beast',run.maxAt);
      note((pb?text('New best · ','رقم جديد · '):'')+'0–2,000 · '+E.format('beast',run.maxAt),3);
    }
    draw(dt);
    if(run.result!==null){
      const pb=E.record(run.id,run.result,best(run.id));
      if(pb)save('gt.record.'+run.id,run.result);
      pause((pb?text('New best · ','رقم جديد · '):text('Result · ','النتيجة · '))+E.format(run.id,run.result)+
        (run.penalty?'  (+'+run.penalty+' s)':'')+(run.next?' · '+gateCount(run.cleared):''));
    }
    return true;
  };
}
