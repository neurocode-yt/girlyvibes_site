// The adoption room uses the same animated kitten as the valley. Only draw
// its small canvas while the dialog is open and the valley simulation is paused.
function createCatPanel(care,kitten,pause,resume) {
  const ar=new URLSearchParams(location.search).get('lang')==='ar';
  const t=(en,arabic)=>ar?arabic:en;
  const T=THREE, data=care.data, outfits=CatCare.outfits;
  const launch=document.createElement('button');
  launch.id='cat-launch';
  launch.className='shell';
  launch.setAttribute('aria-haspopup','dialog');
  launch.innerHTML=`<svg viewBox="0 0 48 48" aria-hidden="true">
    <path d="M5 21Q3 3 8 4L18 11Q24 9 30 11Q45-4 43 21C55 50-7 50 5 21Z" fill="#fff5e1" stroke="#794456" stroke-width="3"/>
    <g stroke="none">
      <path d="M5 21Q3 3 8 4L18 11L22 10Q19 25 4 27Z" fill="#ffaf63"/>
      <path d="M43 21Q45 3 40 4L30 11L26 10Q28 25 44 27Z" fill="#935558"/>
      <path d="M8 18 8 8 15 14M40 18 40 8 33 14" fill="#ff9b98"/>
      <g id="kitten-eye"><ellipse cx="15" cy="25" rx="5.1" ry="5.7" fill="#37213f"/>
        <path d="M11 26Q15 30 19 26Q16 33 11 26" fill="#64e9d6"/>
        <circle cx="13.5" cy="23" r="1.8" fill="white"/>
        <ellipse cx="9" cy="31" rx="3.6" ry="2" fill="#ffa49c"/></g>
      <use href="#kitten-eye" transform="translate(48) scale(-1 1)"/>
      <path d="M34 13Q25 3 25 13T34 13Q45 12 42 19T34 13" fill="#fa3766"/>
      <circle cx="34" cy="14" r="2.6" fill="#ffcf50"/>
    </g>
    <path d="M19 32Q22 35 24 31Q26 35 29 32" stroke="#673041" stroke-width="2" fill="none"/>
    <path d="M21 28H27L24 31Z" stroke="#ef7080" fill="#ef7080"/></svg><span></span>`;
  document.getElementById('hud').append(launch);
  const box=document.createElement('dialog');
  box.id='kitten-room';
  box.dir=ar?'rtl':'ltr';
  box.lang=ar?'ar':'en';
  box.setAttribute('aria-labelledby','kitten-name');
  // Keep naming keystrokes inside this dialog, away from map/sky shortcuts.
  box.addEventListener('keydown',e=>e.stopPropagation());
  box.innerHTML=`
    <header><h2 id="kitten-name"></h2><span class="purse">🪙 <b></b></span>
    <button class="dismiss" aria-label="${t('Back to the game','العودة للعبة')}" autofocus>×</button></header>
    <div class="kitten-stage">
      <canvas aria-label="${t('Pet your kitten or drag to turn her','داعبي قطتك أو اسحبي لتدوري حولها')}"></canvas>
      <button class="yarn" hidden aria-label="${t('Catch the yarn','أمسكي بكرة الصوف')}">🧶</button>
      <span class="prop" aria-hidden="true"></span><span class="reaction" aria-hidden="true"></span>
      <div class="kitten-says" role="status"></div>
    </div>
    <section class="kitten-tools">
      <p class="trial-info" hidden></p>
      <form><label for="cat-input">${t('Her name','اسمها')}</label>
        <input id="cat-input" autocomplete="off" dir="auto" required maxlength="18">
        <button class="primary"></button></form>
      <p class="adopt-tip"></p>
      <nav></nav><div class="kitten-body"></div>
      <p class="save-warning" hidden>${t('Device storage unavailable. Progress here may not survive a reload.','تعذر الحفظ على جهازك. قد يضيع التقدم عند إعادة التحميل.')}</p>
    </section>`;
  document.body.append(box);
  const el=q=>box.querySelector(q), form=el('form'), field=el('input'), body=el('.kitten-body');
  const nav=el('nav'), canvas=el('canvas'), yarn=el('.yarn'), prop=el('.prop');
  const message=el('.kitten-says'), reaction=el('.reaction');
  const names=[
    ['🍽️','Feed','طعام'],['💧','Water','ماء'],['🧶','Play','لعب'],
    ['🪮','Brush','تمشيط'],['🌙','Nap','قيلولة'],['💕','Cuddle','عناق']
  ];
  const labels=[['Food','الشبع'],['Water','الماء'],['Fun','المرح'],['Coat','النظافة'],['Rest','الراحة']];
  const scene=new T.Scene(), camera=new T.PerspectiveCamera(30,1,.02,12);
  const key=new T.DirectionalLight(0xfff5e9,1.74);
  key.position.set(-2,4,3);
  scene.add(key,new T.HemisphereLight(0xfff9ff,0xffc3d0,1.76));
  const rim=new T.DirectionalLight(0xffdeba,1.78);
  rim.position.set(2,1,-2);
  scene.add(rim);
  // Piped velvet cushion with a flat centre and a scalloped, stitched edge.
  const pillow=Art.scenery(scene);
  pillow.ball(0,-.115,0,.694,.112,.6,0xc85080);
  pillow.ball(0,-.076,0,.692,.084,.599,0xff91ae);
  const pipe=new T.Mesh(new T.TorusGeometry(.688,.014,8,80),new T.MeshStandardMaterial({color:0xffdc9f}));
  pipe.rotation.x=Math.PI/2;
  pipe.scale.y=.87;
  pipe.position.y=-.09;
  scene.add(pipe);
  for(let j=0;j<40;j++){
    const a=j*Math.PI/20, x=Math.sin(a),z=Math.cos(a);
    pillow.ball(.633*x,-.058,.547*z,.056,.034,.052,0xffadc1);
    pillow.put('ball',.577*x,-.028,.498*z,.023,.006,.006,0xfff3d9,0,a);
  }
  pillow.finish();
  const shades=new T.Group();
  scene.add(shades);
  function shadow(parent,x,z,w,d){
    const mesh=new T.Mesh(new T.PlaneGeometry(w,d),
      new T.MeshBasicMaterial({map:Art.shadeMap,transparent:true,depthWrite:false}));
    mesh.rotation.x=-Math.PI/2;
    mesh.position.set(x,.009,z);
    parent.add(mesh);
    return mesh;
  }
  shadow(shades,0,.012,1.14,.86);
  const feet=[-1,1].map(k=>shadow(shades,k*.11,.183,.345,.33));
  const dish=new T.Group();
  scene.add(dish);
  const dishShadow=shadow(dish,0,0,.49,.49);
  dishShadow.position.y=-.062;
  const china=new T.Mesh(new T.CylinderGeometry(.168,.117,.102,36),new T.MeshStandardMaterial({color:0x4eb7be}));
  const meal=new T.Mesh(new T.CylinderGeometry(.152,.15,.012,36),new T.MeshStandardMaterial());
  dish.add(china,meal);
  meal.position.y=.053;
  dish.position.set(0,.047,.502);
  const food=new T.Group();
  dish.add(food);
  const kibble=Art.scenery(food);
  for(let j=0;j<22;j++){
    const r=.025*Math.sqrt(j);
    kibble.ball(r*Math.sin(j*2.4),.063,r*Math.cos(j*2.4),.024,.017,.024,j%2?0xc37838:0x944429);
  }
  kibble.finish();
  const actor=kitten.root;
  let renderer, frame, tab, selected, action='',until=0,angle=0,drag,catchCount=0;
  let sound, lastSound=-1000, lastDraw=0, nextCheck=0, shown=-1, chase=0;
  const attention={lookX:0,lookY:0,hello:0};
  const target=new T.Vector2();
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let glanceUntil=0,petSide=1,petStart;
  function voice(happy=false) {
    if(!Town.state.sound||!window.AudioContext||performance.now()-lastSound<430)return;
    lastSound=performance.now();
    try{
      sound??=new AudioContext();
      if(sound.state==='suspended') sound.resume().catch(()=>{});
      const now=sound.currentTime, tone=sound.createOscillator(), gain=sound.createGain();
      const vibrato=sound.createOscillator(), depth=sound.createGain();
      tone.type=happy?'triangle':'sine';
      tone.frequency.setValueAtTime(happy?86:545,now);
      tone.frequency.exponentialRampToValueAtTime(happy?114:842,now+.12);
      tone.frequency.exponentialRampToValueAtTime(happy?92:476,now+.55);
      vibrato.frequency.value=happy?23:7;
      depth.gain.value=happy?18:24;
      vibrato.connect(depth);depth.connect(tone.frequency);
      gain.gain.setValueAtTime(0,now);
      gain.gain.linearRampToValueAtTime(.069,now+.07);
      gain.gain.exponentialRampToValueAtTime(.0001,now+(happy?1.1:.59));
      tone.connect(gain);gain.connect(sound.destination);
      for(const o of [tone,vibrato]){o.start(now);o.stop(now+1.2);}
    }catch { /* Silent play is available without Web Audio. */ }
  }
  function cue(what,text,icon='💗',duration=1900) {
    petStart=undefined;
    action=what; until=performance.now()+duration;
    message.textContent=text;
    reaction.textContent=icon;
    prop.textContent=what==='brush'?'🪮':'';
    if(icon){
      const still=reduced.matches;
      reaction.animate([{opacity:1,transform:still?'none':'translateY(8px) scale(.6)'},
        {opacity:0,transform:still?'none':'translateY(-39px) scale(1.2)'}],{duration:1300,fill:'forwards'});
    }
    voice(what!=='play');
  }
  function pet(x=0) {
    if(!yarn.hidden) return;
    petSide=x<0?-1:1;
    cue('pet',t('Purrr… right there!','خررر… هنا بالضبط!'));
    petStart=performance.now();
  }
  function button(parent,label,click,cls='') {
    const b=document.createElement('button');
    b.type='button'; b.textContent=label; b.className=cls; b.onclick=click;
    parent.append(b);
    return b;
  }
  const counter=document.getElementById('counter');
  const wallet=document.createElement('b');
  wallet.hidden=true;
  counter.append(wallet);
  const hunt=counter.querySelectorAll('#amount, span');
  const info=el('.trial-info');
  const deadline=new Date(CatCare.trialEnd).toLocaleString(ar?'ar':'en',
    {month:'short',day:'numeric',hour:'numeric',minute:'2-digit'});
  let displayedBonus=-1;
  function syncWallet() {
    const credit=care.bonus();
    if(displayedBonus!==credit) {
      displayedBonus=credit;
      wallet.hidden=!credit;
      for(const node of hunt)node.hidden=!!credit;
      counter.setAttribute('aria-label',credit?t('Coin balance including trial coins','الرصيد مع عملات التجربة'):
        t('Coins collected','العملات المجموعة'));
      info.hidden=!credit;
      if(credit)info.textContent=t(credit+' trial coins left until '+deadline+'. Trial coins are used first.',
        'تبقّت '+credit+' عملة تجريبية حتى '+deadline+'. تُستخدم أولًا.');
    }
    if(credit)wallet.textContent=care.balance();
  }
  function refreshTrial() {
    if(displayedBonus===care.bonus())return false;
    syncWallet();
    if(box.open) {
      const name=field.value;
      draw();
      if(tab==='name')field.value=name;
    }
    return true;
  }
  syncWallet();
  // Refresh open tabs and the paused cottage without restarting the hunt.
  function scheduleTrial() {
    refreshTrial();
    const now=Date.now();
    const next=now<CatCare.trialStart?CatCare.trialStart:CatCare.trialEnd;
    if(next>now)setTimeout(scheduleTrial,Math.min(next-now+1,2147483647));
  }
  scheduleTrial();
  document.addEventListener('visibilitychange',refreshTrial);
  function status() {
    syncWallet();
    el('h2').textContent=data.name||t('Kitten cottage','بيت القطط');
    el('.purse b').textContent=care.balance();
    el('.save-warning').hidden=care.persistent;
  }
  function finishCare(i){
    const what=CatCare.needs[i]||'hug';
    const bonus=care.care(what);
    const words=[['Delicious!','لذيذ!'],['So refreshing!','ماء منعش!'],['Three catches!','أمسكتها ثلاث مرات!'],
      ['Soft and fluffy!','فرو ناعم!'],['Sweet dreams…','أحلام سعيدة…'],['My favourite human!','أنتِ صديقتي المفضلة!']];
    angle=0;
    cue(what,bonus?t('Daily care complete! +15 coins','اكتملت العناية اليومية! ١٥ عملة إضافية'):t(...words[i]),
      bonus?'🪙':i===4?'💤':'💕',i===4?4400:2300);
    draw();
  }
  function placeYarn(){
    yarn.hidden=false;
    yarn.style.left=[15,85,36][catchCount]+'%';
    yarn.style.top=[68,61,77][catchCount]+'%';
    cue('play',t('Tap the yarn','اضغطي على بكرة الصوف')+' · '+catchCount+'/3','',600000);
  }
  yarn.onclick=()=>{
    if(++catchCount===3){yarn.hidden=true;finishCare(2);}
    else placeYarn();
  };
  function openTab(name){
    tab=name; selected=data.worn; angle=-.07;
    glanceUntil=0;
    target.set(0,0);
    attention.lookX=attention.lookY=attention.hello=0;
    kitten.dress(selected);
    action='';prop.textContent='';yarn.hidden=true;
    reaction.textContent='';
    message.textContent=tab==='outfits'?t('Try it on · drag to turn','جرّبي الزي واسحبي للدوران'):
      t('Tap to pet · drag to turn','اضغطي للمداعبة واسحبي للدوران');
    draw();
  }
  function draw(){
    status();
    form.hidden=tab!=='name';
    nav.hidden=!data.name;
    el('.adopt-tip').hidden=!!data.name;
    nav.replaceChildren();body.replaceChildren();
    if(tab==='name'){
      field.value=data.name||t('Mishmish','مشمش');
      const missing=CatCare.price-care.balance();
      form.querySelector('button').disabled=!data.name&&missing>0;
      form.querySelector('button').textContent=data.name?t('Save','حفظ'):t('Adopt · 100 🪙','تبنّي · 100 🪙');
      el('.adopt-tip').textContent=missing>0?
        t('Collect '+missing+' more coins on the map. Each treasure chest gives you 15.',
          'اجمعي '+missing+' عملة إضافية من الخريطة. كل صندوق يمنحك ١٥ عملة.') :
        t('A friend for your walks and bike rides. Your hunt score stays yours.',
          'رفيقة للمشي وركوب الدراجة. تحتفظين بنقاط جمع العملات.');
    }
    if(!data.name)return;
    for(const [id,en,arabic] of [['care','Care','العناية'],['outfits','Outfits','الأزياء'],['name','Name','الاسم']]){
      const b=button(nav,t(en,arabic),()=>openTab(id));
      b.setAttribute('aria-pressed',String(tab===id));
    }
    if(tab==='care'){
      const done=care.today(),values=care.health();
      const stats=document.createElement('div');
      stats.className='cat-stats';
      values.forEach((v,i)=>{
        const stat=document.createElement('div');
        stat.textContent=t(...labels[i])+' '+v;
        const bar=document.createElement('progress');
        bar.max=100;bar.value=v;bar.setAttribute('aria-label',t(...labels[i]));
        stat.append(bar);stats.append(stat);
      });
      body.append(stats);
      const row=document.createElement('div');
      row.className='cat-grid';body.append(row);
      names.forEach(([emoji,en,arabic],i)=>{
        const checked=done.includes(CatCare.needs[i]||'hug');
        button(row,emoji+' '+t(en,arabic)+(checked?' ✓':''),()=>{
          yarn.hidden=true;
          if(i!==2)return finishCare(i);
          catchCount=0;angle=0;placeYarn();
        },checked?'done':'');
      });
      const note=document.createElement('p');
      note.textContent=done.length>=3?t('Daily bonus earned · Care days: ','حصلتِ على المكافأة · أيام العناية: ')+data.days:
        t('Do 3 different care tasks for 15 coins today','أكملي ٣ مهام عناية مختلفة لربح ١٥ عملة اليوم')+' · '+done.length+'/3';
      body.append(note);
    }
    if(tab==='outfits'){
      const row=document.createElement('div');
      row.className='cat-grid';body.append(row);
      outfits.forEach(([en,arabic,cost,emoji],i)=>{
        const b=button(row,emoji+' '+t(en,arabic)+(data.owned.includes(i)?' ✓':' · '+cost),()=>{
          selected=i;kitten.dress(i);draw();
        });
        b.setAttribute('aria-pressed',String(i===selected));
      });
      const owned=data.owned.includes(selected), cost=outfits[selected][2];
      const label=selected===data.worn?t('Wearing','ترتديه الآن'):owned?t('Wear this','ارتدي هذا'):
        care.balance()<cost?t('Need '+(cost-care.balance())+' more coins','تحتاجين إلى '+(cost-care.balance())+' عملة إضافية'):
        t('Buy and wear','شراء وارتداء')+' · '+cost+' 🪙';
      button(body,label,()=>{
        if(refreshTrial())return;
        if(care.wear(selected)){
          cue('pet',t('A perfect fit!','مناسب تمامًا!'),'✨');
          draw();
        }
      },'primary').disabled=selected===data.worn||(!owned&&care.balance()<cost);
      const tip=document.createElement('p');
      tip.textContent=t('Your best hunt score and daily bonuses fund this purse. Purchases keep your hunt score intact.',
        'تُضاف أفضل نتيجة لجمع العملات والمكافآت اليومية إلى محفظتك. الشراء لا يغيّر نتيجتك.');
      body.append(tip);
    }
  }
  form.onsubmit=e=>{
    e.preventDefault();
    if(!field.value.trim()){field.focus();return;}
    if(refreshTrial())return;
    const first=!data.name;
    if(first?care.adopt(field.value):care.rename(field.value)){
      openTab('care');
      cue('hug',first?t('Best friends forever!','صديقتان إلى الأبد!'):data.name);
    }
  };
  // A light touch attracts her attention. A swipe still turns the model.
  function glance(e){
    const rect=canvas.getBoundingClientRect();
    target.set((e.clientX-rect.left)/rect.width-.5,(e.clientY-rect.top)/rect.height-.38);
    target.multiplyScalar(2.8).clampScalar(-1,1);
    glanceUntil=performance.now()+1600;
  }
  canvas.onpointerdown=e=>{
    if(drag)return;
    glance(e);
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,angle,moved:false};
    canvas.setPointerCapture(e.pointerId);
  };
  canvas.onpointermove=e=>{
    if(!drag&&e.pointerType==='mouse')glance(e);
    if(drag?.id!==e.pointerId)return;
    if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>7)drag.moved=true;
    if(drag.moved){
      glanceUntil=0;
      angle=drag.angle+(e.clientX-drag.x)*.016;
    }
  };
  canvas.onpointerup=e=>{
    if(drag?.id!==e.pointerId)return;
    if(!drag.moved)pet(target.x);
    drag=null;
  };
  canvas.onpointerleave=()=>{if(!drag)glanceUntil=0;};
  canvas.onpointercancel=e=>{if(drag?.id===e.pointerId)drag=null;};
  function render(ms){
    if(!box.open)return;
    frame=requestAnimationFrame(render);
    if(ms-lastDraw<30)return;
    const dt=Math.min(.08,(ms-lastDraw)/1000);
    lastDraw=ms;
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(!w||!h)return;
    if(camera.aspect!==w/h || canvas.width!==Math.floor(w*renderer.getPixelRatio())){
      renderer.setSize(w,h,false);
      camera.aspect=w/h;camera.updateProjectionMatrix();
    }
    const time=ms*.001;
    if(ms>=until&&action){
      action='';prop.textContent='';
      message.textContent=t('Tap to pet · drag to turn','اضغطي للمداعبة واسحبي للدوران');
    }
    const eating=action==='feed'||action==='water';
    dish.visible=eating;
    meal.material.color.set(action==='water'?0x80dbff:0xb66c37);
    food.visible=action==='feed';
    const playing=action==='play';
    const side=playing&&!yarn.hidden?[-1,1,-.3][catchCount]:0;
    chase=T.MathUtils.damp(chase,side,10,dt);
    const tracking=!reduced.matches&&!action&&(ms<glanceUntil||(drag&&!drag.moved));
    const stroking=!reduced.matches&&action==='pet'&&petStart!==undefined;
    const elapsed=stroking?(ms-petStart)/1000:0;
    const {smoothstep,damp}=T.MathUtils;
    // Lean into the pat first, then wink and lift the paw on that side.
    attention.hello=stroking?smoothstep(elapsed,.48,.83)*(1-smoothstep(elapsed,1.35,1.77)):0;
    const aimX=playing?side:stroking?petSide*(.71-.55*attention.hello):tracking?target.x:0;
    const aimY=playing?.71:tracking?target.y:0;
    attention.lookX=damp(attention.lookX,aimX,12,dt);
    attention.lookY=damp(attention.lookY,aimY,12,dt);
    const leap=playing?Math.min(1,Math.abs(chase-side)*1.35):0;
    actor.rotation.y=angle+(eating?-.68:chase*.37);
    actor.position.x=chase*.13;
    actor.position.y=playing?.025*Math.abs(Math.sin(6*time))+.047*leap:0;
    shades.rotation.y=actor.rotation.y;
    shades.position.x=actor.position.x;
    feet.forEach((foot,i)=>{
      foot.visible=action!=='hug'&&!playing;
      foot.material.opacity=i===(petSide<0?0:1)?1-attention.hello:1;
    });
    dish.position.set(Math.sin(actor.rotation.y)*.48,.035,Math.cos(actor.rotation.y)*.48);
    kitten.pose(time,0,0,action,tab==='outfits'||eating||playing?0:1,attention,dt);
    camera.position.set(0,.845,2.35*Math.max(1,1.12/camera.aspect));
    camera.lookAt(0,.365,0);
    renderer.render(scene,camera);
  }
  function open(fromTap=false){
    if(!Town.state.running || box.open || Town.state.tower?.phase==='air'||Town.state.tower?.phase==='glide')return;
    if(!renderer){
      renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true});
      renderer.setPixelRatio(Math.min(devicePixelRatio||1,2));
    }
    care.earn(Town.state.amount);
    pause();
    scene.add(actor);actor.scale.setScalar(1);actor.position.set(0,0,0);
    openTab(data.name?'care':'name');
    box.showModal();
    if(fromTap)pet();
    frame=requestAnimationFrame(render);
  }
  el('.dismiss').onclick=()=>box.close();
  box.onclose=()=>{
    cancelAnimationFrame(frame);drag=null;
    actor.position.set(0,0,0);
    resume();launch.blur();nextCheck=0;
  };
  launch.onclick=()=>open();
  function update(){
    const s=Town.state;
    const hide=!!s.tower&&s.tower.phase!=='stairs';
    if(launch.hidden!==hide)launch.hidden=hide;
    if(s.amount===shown&&s.time<nextCheck)return;
    nextCheck=s.time+20;shown=s.amount;
    syncWallet();
    const label=data.name||t('Adopt a kitten','تبنّي قطة');
    launch.title=label;
    launch.setAttribute('aria-label',label);
    launch.querySelector('span').textContent=data.name?(care.today().length>=3?'♥':'•'):Math.min(100,care.balance());
  }
  return {open,update};
}
