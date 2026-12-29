import {frameSample,textureSample} from './device-sample.mjs';
import {saveReport} from './local-report.mjs';

// One optional button, outside the normal play area. No data leaves the page.
// The user can select the text on an iPhone even when file downloads are off.
export function measure(renderer,release,isolated){
  const canvas=renderer.domElement,all=frameSample(),minutes=[];
  let minute=frameSample(),number=0,first=null,previous=null,losses=0,restores=0,pauses=0;
  let maps,settings,initial,changed=false,peakBeforeLoss=0;
  try{maps=textureSample(renderer.getContext())}catch{/* Report counts alone when the context is read-only. */}
  const setCounters=()=>{renderer.info.autoReset=false;renderer.info.reset()};
  setCounters();
  function pause(){
    if(previous!==null)pauses++;
    previous=null;
  }
  canvas.addEventListener('webglcontextlost',()=>{
    losses++;pause();
    peakBeforeLoss=Math.max(peakBeforeLoss,maps?.report().peakEstimatedMiB??0);
    maps?.reset();
  });
  canvas.addEventListener('webglcontextrestored',()=>{restores++;setCounters();pause()});
  document.addEventListener('visibilitychange',pause);
  addEventListener('pagehide',pause);
  const label=(en,ar)=>document.documentElement.lang==='ar'?ar:en;
  const create=(parent,tag,id)=>{
    const element=document.createElement(tag);if(id)element.id=id;parent.append(element);return element;
  };
  const show=create(document.body,'button','device-readout');
  show.className='test-tab';show.setAttribute('aria-haspopup','dialog');
  const panel=create(document.body,'dialog','device-results');
  panel.className='test-sheet';
  const header=create(panel,'header'),eyebrow=create(header,'small'),close=create(header,'button');
  close.textContent='×';close.onclick=()=>panel.close();
  const body=create(panel,'section');body.className='test-body';
  const heading=create(body,'h1','device-label');
  panel.setAttribute('aria-labelledby',heading.id);
  const summary=create(body,'p','device-summary');
  const grid=create(body,'dl');grid.className='test-readings';
  const history=create(body,'details','device-history');
  const historyLabel=create(history,'summary');
  const samples=create(history,'ol');
  const detail=create(body,'p','device-detail');
  const changedNote=create(body,'p');changedNote.className='note';
  // The tester describes the run. Do not infer hardware, actual cache state
  // or the browser build from a user agent string.
  const setup=create(body,'details','device-setup'),setupLabel=create(setup,'summary');
  const fields=[
    ['model','Device model','طراز الجهاز'],
    ['os','Operating system and version','نظام التشغيل وإصداره'],
    ['browser','Browser and version','المتصفح وإصداره'],
    ['revision','Preview commit','معرّف نسخة المعاينة'],
    ['start','First load or repeat visit','التحميل الأول أم زيارة متكررة'],
  ].map(([key,en,ar])=>{
    const group=create(setup,'label'),title=create(group,'span');
    const input=create(group,key==='start'?'select':'input','device-'+key);
    if(key==='start'){
      for(const value of ['','cold','warm'])create(input,'option').value=value;
    }else{
      input.autocomplete='off';input.maxLength=60;input.spellcheck=false;input.dir='auto';
    }
    return {key,title,input,en,ar};
  });
  const data=create(body,'textarea','device-text');
  data.dir='ltr';data.readOnly=true;data.rows=5;data.spellcheck=false;
  data.style.cssText='width:100%;user-select:text;-webkit-user-select:text;resize:none';
  const buttons=create(body,'div','device-actions');
  buttons.className='grid';
  const select=create(buttons,'button','device-select'),download=create(buttons,'button','device-download');
  const resume=create(body,'button','device-resume');
  resume.className='primary';
  select.onclick=()=>{data.focus();data.select()};
  download.onclick=()=>saveReport(data.value,'maryam-'+(initial.light?'light':'standard')+'-'+number+'min.json');
  resume.onclick=()=>panel.close();
  panel.onkeydown=event=>event.stopPropagation();
  panel.onclose=()=>{pause();canvas.focus()};
  function usage(){
    const {geometries,textures}=renderer.info.memory;
    const storage=maps?.report()??null;
    if(storage)storage.peakEstimatedMiB=Math.max(peakBeforeLoss,storage.peakEstimatedMiB);
    return {geometries,textures,storage};
  }
  show.onclick=()=>{
    release();pause();
    const session=all.report(),memory=usage();
    const p95=session.p95Ms===60000?'≥60000':session.p95Ms??'—';
    eyebrow.textContent=isolated?label('Temporary guest','ضيفة مؤقتة'):label('Device check','فحص الجهاز');
    close.setAttribute('aria-label',label('Close','إغلاق'));
    heading.textContent=label('Phone performance','أداء الهاتف');
    summary.textContent=isolated?
      label('Your saves stay separate. Reload to start a fresh run.','تبقى ملفات بيتكِ منفصلة. أعيدي التحميل لبدء تجربة جديدة.'):
      label('This run uses the current house save.','تستخدم هذه التجربة ملف البيت الحالي.');
    grid.replaceChildren();
    function row(en,ar,value){
      create(grid,'dt').textContent=label(en,ar);
      const dd=create(grid,'dd');dd.dir='ltr';dd.textContent=value;
    }
    row('First render submitted','إرسال أول إطار',first+' ms');
    row('Active time','مدة التشغيل',session.activeSeconds+' s');
    row('Average frame rate','معدل الإطارات',session.fps===null?'—':session.fps+' fps');
    row('Median / 95th percentile','الوسيط / المئين ٩٥',(session.medianMs??'—')+' / '+p95+' ms');
    row('Worst interval','أطول فترة',session.worstMs+' ms');
    row('Frames of 100 ms or more','١٠٠ مللي ثانية فأكثر',session.stallsOverOrAt100ms+' / '+session.frames);
    row('Peak draw calls','أعلى عدد لطلبات الرسم',session.peakCalls);
    row('Peak triangles','أعلى عدد للمثلثات',session.peakTriangles);
    row('Textures in use','الخامات المستخدمة',memory.textures);
    row('Estimated texture size','حجم الخامات التقديري',memory.storage?memory.storage.estimatedMiB+' MiB':'—');
    row('Losses / restores','الانقطاعات / الاستعادة',losses+' / '+restores);
    row('Drawing buffer','دقة الرسم',canvas.width+' × '+canvas.height);
    row('Lighter effects','مؤثرات أخف',settings.light?label('On','مفعّلة'):label('Off','متوقفة'));
    history.hidden=!minutes.length;
    historyLabel.textContent=label('Recent minutes · frame rate, p95 and texture size',
      'الدقائق الأخيرة · معدل الإطارات والمئين ٩٥ وحجم الخامات');
    samples.replaceChildren();
    for(const m of minutes){
      const item=create(samples,'li');item.value=m.minute;item.dir='ltr';
      const size=m.storage?.estimatedMiB??'—';
      item.textContent=m.fps+' fps · '+(m.p95Ms===60000?'≥60000':m.p95Ms)+' ms · '+size+' MiB';
    }
    detail.textContent=label('The estimate covers measured textures only. Leave out names and device IDs. Nothing is sent.',
      'يقتصر التقدير على الخامات المقاسة. لا تكتبي اسمكِ أو معرّف الجهاز. لن يُرسَل أي شيء.');
    setupLabel.textContent=label('Add test details (optional)','أضيفي تفاصيل الاختبار (اختياري)');
    for(const {key,title,input,en,ar} of fields){
      title.textContent=label(en,ar);
      if(key==='start'){
        input.options[0].textContent=label('Unknown','غير معروف');
        input.options[1].textContent=label('Cold load','تحميل أولي');
        input.options[2].textContent=label('Warm load','تحميل متكرر');
      }
    }
    changedNote.hidden=!changed;
    changedNote.textContent=label('Settings or orientation changed during this run.','تغيّرت الإعدادات أو اتجاه الشاشة أثناء الاختبار.');
    data.setAttribute('aria-label',heading.textContent);
    const snapshot={temporaryGuest:isolated,firstRenderSubmittedMs:first,session,memory,losses,restores,pauses,
      initialSettings:initial,lastSettings:settings,settingsChanged:changed,completedMinutes:number,
      recentMinutes:minutes,percentileCapMs:60000};
    function updateReport(){
      const testerNotes=Object.fromEntries(fields.map(({key,input})=>[key,input.value.trim()||null]));
      data.value=JSON.stringify({...snapshot,testerNotes},null,2);
    }
    setup.oninput=updateReport;
    updateReport();
    select.textContent=label('Select report','حدّدي التقرير');
    download.textContent=label('Save report','احفظي التقرير');
    resume.textContent=label('Resume','متابعة');
    panel.showModal();panel.scrollTop=0;close.focus({preventScroll:true});
  };
  function frame(light,still,weather,eye){
    const now=performance.now(),{calls,triangles}=renderer.info.render;
    renderer.info.reset();
    if(first===null)first=Math.round(now);
    const lang=document.documentElement.lang;
    if(!settings||settings.lang!==lang||settings.light!==light||settings.still!==still||
      settings.weather!==weather||settings.firstPerson!==eye||settings.width!==canvas.width||
      settings.height!==canvas.height||settings.viewportWidth!==innerWidth||settings.viewportHeight!==innerHeight||settings.dpr!==devicePixelRatio){
      show.textContent=label('Stats','الأداء');
      settings={lang,light,still,weather,firstPerson:eye,width:canvas.width,height:canvas.height,viewportWidth:innerWidth,viewportHeight:innerHeight,dpr:devicePixelRatio};
      if(initial)changed=true;
      else initial=settings;
    }
    if(document.hidden||panel.open){pause();return}
    if(previous!==null){
      const ms=now-previous;
      all.add(ms,calls,triangles);minute.add(ms,calls,triangles);
      if(minute.ms>=60000){
        minutes.push({minute:++number,...minute.report(),...usage(),settings});
        if(minutes.length>60)minutes.shift();
        minute=frameSample();
      }
    }
    previous=now;
  }
  return {frame,pause,get open(){return panel.open}};
}
