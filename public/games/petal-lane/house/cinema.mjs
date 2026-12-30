import {videoLink} from './reading-plan.mjs';
import {published} from './published-episodes.mjs';
import {guideFilms} from './guide-films.mjs';

const topics=[
  ['all','All episodes','كل الحلقات'],
  ['school','School','الدراسة'],
  ['routines','Daily routines','الروتين اليومي'],
  ['creativity','Creative ideas','أفكار إبداعية'],
  ['kindness','Encouragement','التشجيع'],
  ['channel','Behind the channel','خلف الكواليس'],
];
export function screenings(list,filter){
  return list.filter(c=>!c.short&&(!filter||filter==='all'||c.topic===filter));
}
// A reviewed activity card replaces its corresponding guide listing. The
// private rehearsal keeps its own isolated selection and local file picker.
const library=screenings(published);
const episodes=[...library,...guideFilms.filter(f=>!published.some(c=>c.id===f.id))];
export const guideFilm=slug=>episodes.find(c=>c.guide&&c.guide===slug);
export function chooseScreenings(ctx,s){
  const {element,page,tr,draw}=ctx;
  const list=ctx.controls.originals?library:episodes;
  if(!list.length)return [];
  const choices=topics.filter(([key])=>screenings(list,key).length);
  const group=element('div','',page,'cinema-filter');
  const label=element('label','Girly Vibes',group);
  if(choices.length>1){
    const menu=element('select','',group);
    label.htmlFor=menu.id='cinema-topic';
    menu.setAttribute('aria-label',tr('Browse Girly Vibes','تصفّحي فيديوهات جيرلي فايبز'));
    for(const [key,en,ar] of choices)element('option',tr(en,ar),menu).value=key;
    menu.value=s.filter||'all';
    menu.onchange=()=>{s.filter=menu.value;s.index=0;draw()};
  }
  return screenings(list,s.filter);
}

// Never build a player from arbitrary URL text. A working external link
// alone does not establish permission to embed it.
export function playerURL(c,lang,origin,showControls=false){
  if(c?.short||c?.embed!==true||!videoLink(c)||!/^https?:\/\//.test(origin))return null;
  const url=new URL('https://www.youtube-nocookie.com/embed/'+c.id.slice(6));
  // YouTube owns the title, avatar and branding. Its retired showinfo and
  // modestbranding flags have no effect. Keep the full frame unobstructed.
  url.search=new URLSearchParams({playsinline:'1',rel:'0',hl:lang==='ar'?'ar':'en',origin,autoplay:'1',
    controls:showControls?'1':'0'});
  return url.href;
}
export function cinemaChoice(ctx,s){
  const {button,page,element,tr,data,controls,draw}=ctx;
  const c=s.selected,files=controls.originals;
  if(!videoLink(c)||!episodes.includes(c))return;
  const file=files?.get(c.id);
  const canEmbed=playerURL(c,data.lang,location.origin);
  if(file||canEmbed){
    const start=button(tr('Watch in theatre','شاهدي في المسرح'),()=>{
      const src=file?null:playerURL(c,data.lang,location.origin,s.showControls);
      screen(ctx,s,src,start,file);
    },page,'cinema-start');
    start.setAttribute('aria-label',start.textContent);
    start.setAttribute('aria-haspopup','dialog');
    if(!file){
      const label=element('label','',page,'cinema-options');
      const toggle=element('input','',label);
      toggle.type='checkbox';toggle.checked=!!s.showControls;
      toggle.onchange=()=>{s.showControls=toggle.checked};
      label.append(tr('Show YouTube controls','إظهار أدوات يوتيوب'));
    }
  }else{
    element('small',c.embed&&location.protocol==='file:'?
      tr('Open the web preview to play inside the theatre.','افتحي معاينة الويب للمشاهدة داخل المسرح.'):
      tr('This video can only open on YouTube.','يمكن فتح هذا الفيديو على يوتيوب فقط.'),page,'cinema-notice');
  }
  // Only the private rehearsal supplies this in-memory collection. The
  // files are never placed in a guest save, posted or sent to YouTube.
  if(!files)return;
  if(file){
    element('small',file.name,page,'cinema-notice');
    button(tr('Detach local video','إلغاء اختيار الفيديو المحلي'),()=>{files.delete(c.id);draw()});
  }else{
    const pick=element('input','',page);
    pick.type='file';pick.hidden=true;pick.accept='video/mp4,video/webm,video/quicktime';
    pick.onchange=()=>{
      const chosen=pick.files[0];
      if(!chosen||!pick.isConnected)return;
      files.set(c.id,chosen);draw();
    };
    button(tr('Use original video file','اختاري ملف الفيديو الأصلي'),()=>pick.click(),page,'cinema-file');
  }
}

function screen(ctx,s,src,start,file){
  const {page,tr,element,controls,data,v}=ctx;
  const card=page.closest('dialog'),c=s.selected;
  if(!start.isConnected||!card?.open||s!==v.program||!v.sitting||s.stopScreen||!episodes.includes(c))return;
  // A second modal keeps the real seat, focus, scroll and program intact.
  const box=element('dialog','',card.parentNode,'cinema-screen');
  const name=c.title[data.lang==='ar'?1:0];
  box.setAttribute('aria-label',name);
  const frame=element(file?'video':'iframe','',box,'cinema-film');
  const foot=element('div','',box,'cinema-foot');
  function icon(tag,symbol,title){
    const el=element(tag,symbol,foot);
    el.title=title;el.setAttribute('aria-label',title);
    if(tag==='button')el.type='button';
    return el;
  }
  let objectURL;
  if(file){
    frame.setAttribute('aria-label',name);frame.playsInline=true;
    const toggle=icon('button','▶',tr('Play','تشغيل'));
    const time=element('input','',foot);
    Object.assign(time,{type:'range',min:0,step:.1,value:0,disabled:true,dir:'ltr'});
    time.setAttribute('aria-label',tr('Video position','موضع الفيديو'));
    frame.ondurationchange=()=>{
      if(Number.isFinite(frame.duration)){time.max=frame.duration;time.disabled=false}
    };
    frame.ontimeupdate=()=>{time.value=frame.currentTime};
    time.oninput=()=>{frame.currentTime=Number(time.value)};
    frame.onplay=frame.onpause=()=>{
      toggle.textContent=frame.paused?'▶':'Ⅱ';
      toggle.title=frame.paused?tr('Play','تشغيل'):tr('Pause','إيقاف مؤقت');
      toggle.setAttribute('aria-label',toggle.title);
    };
    frame.onerror=()=>{
      toggle.hidden=time.hidden=true;
      element('span',tr('Try an MP4 or WebM file.','جرّبي ملف MP4 أو WebM.'),foot).setAttribute('role','alert');
    };
    toggle.onclick=frame.onclick=()=>frame.paused?frame.play().catch(()=>{}):frame.pause();
  }else{
    frame.title=tr('YouTube video · ','فيديو يوتيوب · ')+name;
    frame.referrerPolicy='strict-origin-when-cross-origin';
    frame.allow='autoplay; encrypted-media; fullscreen; picture-in-picture';
    frame.allowFullscreen=true;
    const link=icon('a','↗',tr('Open YouTube','افتحي يوتيوب'));
    link.href=videoLink(c);link.target='_blank';link.rel='noopener noreferrer';
    link.onclick=()=>setTimeout(stop,0);
  }
  const close=icon('button','×',tr('Close player','أغلقي المشغّل'));
  close.autofocus=true;
  function stop(){
    if(s.stopScreen!==stop)return;
    delete s.stopScreen;
    delete s.projection;
    if(objectURL){
      frame.pause();frame.removeAttribute('src');frame.load();
      URL.revokeObjectURL(objectURL);
    }
    frame.remove();
    card.classList.remove('screen-behind');
    box.close();box.remove();
    if(!document.hidden)controls.audio.start();
    if(start.isConnected&&card.open)start.focus({preventScroll:true});
  }
  close.onclick=stop;
  box.oncancel=e=>{e.preventDefault();stop()};
  box.onclose=stop;
  box.showModal();
  card.classList.add('screen-behind');
  s.stopScreen=stop;
  s.projection=frame;
  controls.audio.pause();
  // The explicit play button above is the first contact with YouTube.
  if(file){
    objectURL=URL.createObjectURL(file);
    frame.src=objectURL;
    frame.play().catch(()=>{});
  }else frame.src=src;
}
