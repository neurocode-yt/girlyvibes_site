import {frameSample,textureSample} from './device-sample.mjs';

// One optional button, outside the normal play area. No data leaves the page.
// The user can select the text on an iPhone even when file downloads are off.
export function measure(renderer){
  const canvas=renderer.domElement,all=frameSample(),minutes=[];
  let minute=frameSample(),number=0,first=null,previous=null,losses=0,restores=0,pauses=0;
  let maps,settings,initial,changed=false;
  try{maps=textureSample(renderer.getContext())}catch{/* Report counts alone when the context is read-only. */}
  const setCounters=()=>{renderer.info.autoReset=false;renderer.info.reset()};
  setCounters();
  function pause(){
    if(previous!==null)pauses++;
    previous=null;
  }
  canvas.addEventListener('webglcontextlost',()=>{losses++;pause();maps?.reset()});
  canvas.addEventListener('webglcontextrestored',()=>{restores++;setCounters();pause()});
  document.addEventListener('visibilitychange',pause);
  addEventListener('pagehide',pause);
  const label=(en,ar)=>document.documentElement.lang==='ar'?ar:en;
  const create=(parent,tag,id)=>{
    const element=document.createElement(tag);element.id=id;parent.append(element);return element;
  };
  const show=create(document.body,'button','device-readout');
  show.style.cssText='position:fixed;right:var(--edge);top:40%;font-size:13px';
  const panel=create(document.body,'dialog','device-results');
  const heading=create(panel,'h1','device-label');
  panel.setAttribute('aria-labelledby',heading.id);
  const summary=create(panel,'p','device-summary'),detail=create(panel,'p','device-detail');
  const data=create(panel,'textarea','device-text');
  data.dir='ltr';data.readOnly=true;data.rows=7;data.spellcheck=false;
  data.style.cssText='width:100%;user-select:text;-webkit-user-select:text;resize:none';
  const buttons=create(panel,'div','device-actions');
  buttons.className='grid';
  const select=create(buttons,'button','device-select'),resume=create(buttons,'button','device-resume');
  resume.className='primary';
  select.onclick=()=>{data.focus();data.select()};
  resume.onclick=()=>panel.close();
  panel.onkeydown=event=>event.stopPropagation();
  panel.onclose=()=>{pause();canvas.focus()};
  function usage(){
    const {geometries,textures}=renderer.info.memory;
    return {geometries,textures,storage:maps?.report()??null};
  }
  show.onclick=()=>{
    pause();
    const session=all.report(),memory=usage();
    const p95=session.p95Ms===60000?'≥60000':session.p95Ms??'—';
    heading.textContent=label('Device check','فحص الجهاز');
    summary.textContent=(session.fps??'—')+label(' fps · ',' إطار/ث · ')+p95+
      label(' ms at p95 · ',' ملّي ثانية عند المئين ٩٥ · ')+session.activeSeconds+label(' s',' ث');
    detail.textContent=label('Local only. Add device model and browser when recording. Texture MiB is an estimate.',
      'النتائج على جهازكِ فقط. أضيفي طراز الجهاز والمتصفح عند التسجيل. حجم الخامات تقديري.');
    data.setAttribute('aria-label',heading.textContent);
    data.value=JSON.stringify({firstRenderSubmittedMs:first,session,memory,losses,restores,pauses,
      initialSettings:initial,lastSettings:settings,settingsChanged:changed,completedMinutes:number,
      recentMinutes:minutes,percentileCapMs:60000},null,2);
    select.textContent=label('Select report','حدّدي التقرير');
    resume.textContent=label('Resume','متابعة');
    panel.showModal();
  };
  function frame(light,still,weather,eye){
    const now=performance.now(),{calls,triangles}=renderer.info.render;
    renderer.info.reset();
    if(first===null)first=Math.round(now);
    const lang=document.documentElement.lang;
    if(!settings||settings.lang!==lang||settings.light!==light||settings.still!==still||
      settings.weather!==weather||settings.firstPerson!==eye||settings.width!==canvas.width||
      settings.height!==canvas.height||settings.dpr!==devicePixelRatio){
      show.textContent=label('Stats','الأداء');
      settings={lang,light,still,weather,firstPerson:eye,width:canvas.width,height:canvas.height,dpr:devicePixelRatio};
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
