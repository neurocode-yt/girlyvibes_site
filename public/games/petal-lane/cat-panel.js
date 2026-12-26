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
    <path d="M6 21 5 5Q6 2 18 12Q24 10 30 12Q42 2 43 5L42 21C53 50 -5 50 6 21Z" fill="#fff4d9" stroke="#804456" stroke-width="2.6"/>
    <path d="M8 18 8 8 17 14M40 18 40 8 31 14" fill="#ff9b98" stroke="none"/>
    <ellipse cx="15" cy="25" rx="3" ry="4" fill="#53405e" stroke="none"/>
    <ellipse cx="33" cy="25" rx="3" ry="4" fill="#53405e" stroke="none"/>
    <path d="M19 32Q22 35 24 31Q26 35 29 32M20 28H28L24 31Z" stroke="#a94c64" stroke-width="2" fill="#f7849f"/></svg><span></span>`;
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
  const key=new T.DirectionalLight(0xffeddc,1.83);
  key.position.set(-2,4,3);
  scene.add(key,new T.HemisphereLight(0xfff9ee,0xffc7c5,1.91));
  const rim=new T.DirectionalLight(0xffd5aa,1.4);
  rim.position.set(2,1,-2);
  scene.add(rim);
  const cushion=new T.Mesh(new T.SphereGeometry(1,40,16),new T.MeshStandardMaterial({color:0xf79db4}));
  cushion.scale.set(.68,.104,.56);
  cushion.position.y=-.095;
  scene.add(cushion);
  const dish=new T.Group();
  scene.add(dish);
  const china=new T.Mesh(new T.CylinderGeometry(.168,.117,.102,36),new T.MeshStandardMaterial({color:0x4eb7be}));
  const meal=new T.Mesh(new T.CylinderGeometry(.152,.15,.012,36),new T.MeshStandardMaterial());
  dish.add(china,meal);
  meal.position.y=.053;
  dish.position.set(0,.047,.502);
  const kibble=Art.scenery(dish);
  for(let j=0;j<22;j++){
    const r=.025*Math.sqrt(j);
    kibble.ball(r*Math.sin(j*2.4),.063,r*Math.cos(j*2.4),.024,.017,.024,j%2?0xc37838:0x944429);
  }
  kibble.finish();
  const actor=kitten.root;
  let renderer, frame, tab, selected, action='',until=0,angle=0,drag,catchCount=0;
  let sound, lastSound=-1000, lastDraw=0, nextCheck=0, shown=-1, chase=0;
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
    action=what; until=performance.now()+duration;
    message.textContent=text;
    reaction.textContent=icon;
    prop.textContent=what==='brush'?'🪮':what==='hug'?'🫶':'';
    if(icon)reaction.animate([{opacity:1,transform:'translateY(8px) scale(.6)'},{opacity:0,transform:'translateY(-41px) scale(1.35)'}],{duration:1300,fill:'forwards'});
    voice(what!=='play');
  }
  function pet() {
    if(!yarn.hidden) return;
    cue('pet',t('Purrr… right there!','خررر… هنا بالضبط!'));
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
    yarn.style.left=[21,78,42][catchCount]+'%';
    yarn.style.top=[49,29,61][catchCount]+'%';
    cue('play',t('Tap the yarn','اضغطي على بكرة الصوف')+' · '+catchCount+'/3','',600000);
  }
  yarn.onclick=()=>{
    if(++catchCount===3){yarn.hidden=true;finishCare(2);}
    else placeYarn();
  };
  function openTab(name){
    tab=name; selected=data.worn; angle=-.19;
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
  canvas.onpointerdown=e=>{
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,angle,moved:false};
    canvas.setPointerCapture(e.pointerId);
  };
  canvas.onpointermove=e=>{
    if(drag?.id!==e.pointerId)return;
    if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>7)drag.moved=true;
    if(drag.moved)angle=drag.angle+(e.clientX-drag.x)*.016;
  };
  canvas.onpointerup=e=>{if(drag?.id===e.pointerId&&!drag.moved)pet();drag=null;};
  canvas.onpointercancel=()=>{drag=null;};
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
    for(let i=2;i<dish.children.length;i++)dish.children[i].visible=action==='feed';
    const playing=action==='play';
    const side=playing&&!yarn.hidden?[-1,1,-.3][catchCount]:0;
    chase=T.MathUtils.damp(chase,side,10,dt);
    const leap=playing?Math.min(1,Math.abs(chase-side)*1.35):0;
    actor.rotation.y=angle+(eating?-.48:chase*.58);
    actor.position.x=chase*.205;
    actor.position.y=playing?.032*Math.abs(Math.sin(6*time))+.081*leap:0;
    dish.position.set(Math.sin(actor.rotation.y)*.50,.047,Math.cos(actor.rotation.y)*.50);
    kitten.pose(time,0,0,action,tab==='outfits'||eating||playing?0:1,side*.26);
    camera.position.set(0,.73,2.24*Math.max(1,1.23/camera.aspect));
    camera.lookAt(0,.36,0);
    renderer.render(scene,camera);
  }
  function open(fromTap=false){
    if(!Town.state.running || box.open || Town.state.tower?.phase==='air'||Town.state.tower?.phase==='glide')return;
    if(!renderer){
      renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true});
      renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.6));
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
