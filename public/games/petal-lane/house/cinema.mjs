import {videoLink} from './reading-plan.mjs';
import {published} from './published-episodes.mjs';

const topics=[
  ['all','All videos','كل الفيديوهات'],
  ['episodes','Episodes','الحلقات'],
  ['shorts','Shorts','المقاطع القصيرة'],
  ['school','School','الدراسة'],
  ['routines','Daily routines','الروتين اليومي'],
  ['creativity','Creative ideas','أفكار إبداعية'],
  ['kindness','Encouragement','التشجيع'],
  ['channel','Behind the channel','خلف الكواليس'],
];
export function screenings(list,filter){
  if(filter==='episodes')return list.filter(c=>!c.short);
  if(filter==='shorts')return list.filter(c=>c.short);
  return filter&&filter!=='all'?list.filter(c=>c.topic===filter):list;
}
export function chooseScreenings(ctx,s){
  const {element,page,tr,draw}=ctx;
  const choices=topics.filter(([key])=>screenings(published,key).length);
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
  return screenings(published,s.filter);
}

// Never build a player from arbitrary URL text. A working external link
// alone does not establish permission to embed it.
export function playerURL(c,lang,origin){
  if(c?.embed!==true||!videoLink(c)||!/^https?:\/\//.test(origin))return null;
  const url=new URL('https://www.youtube-nocookie.com/embed/'+c.id.slice(6));
  url.search=new URLSearchParams({playsinline:'1',rel:'0',hl:lang==='ar'?'ar':'en',origin,autoplay:'1'});
  return url.href;
}
export function cinemaChoice(ctx,s){
  const {button,page,element,tr,data}=ctx;
  const c=s.selected;
  if(!videoLink(c))return;
  const src=playerURL(c,data.lang,location.origin);
  if(!src||!published.includes(c)){
    element('small',c.embed&&location.protocol==='file:'?
      tr('Open the web preview to play inside the theatre.','افتحي معاينة الويب للمشاهدة داخل المسرح.'):
      tr('This video can only open on YouTube.','يمكن فتح هذا الفيديو على يوتيوب فقط.'),page,'cinema-notice');
    return;
  }
  const start=button(tr('Watch in theatre','شاهدي في المسرح'),()=>screen(ctx,s,src,start),page,'cinema-start');
  start.setAttribute('aria-label',start.textContent);
  start.setAttribute('aria-haspopup','dialog');
  element('small',tr('Plays here using YouTube. Your progress stays the same.',
    'يُعرض هنا عبر يوتيوب. لن يتغيّر تقدّمكِ.'),page,'cinema-notice');
}

function screen(ctx,s,src,start){
  const {page,tr,element,controls,data,v}=ctx;
  const card=page.closest('dialog'),c=s.selected;
  if(!start.isConnected||!card?.open||s!==v.program||!v.sitting||s.stopScreen||!published.includes(c))return;
  // A second modal keeps the real seat, focus, scroll and program intact.
  const box=element('dialog','',card.parentNode,'cinema-screen'+(c.short?' vertical':''));
  const name=c.title[data.lang==='ar'?1:0];
  box.setAttribute('aria-label',name);
  const bar=element('div','',box,'cinema-bar');
  const info=element('div','',bar);
  element('small','GIRLY VIBES   ✦   A03',info).dir='ltr';
  element('strong',name,info);
  const close=element('button',tr('Close player','أغلقي المشغّل'),bar);
  close.type='button';close.autofocus=true;
  const frame=element('iframe','',box);
  frame.title=tr('YouTube video · ','فيديو يوتيوب · ')+name;
  frame.referrerPolicy='strict-origin-when-cross-origin';
  frame.allow='autoplay; encrypted-media; fullscreen; picture-in-picture';
  frame.allowFullscreen=true;
  const foot=element('div','',box,'cinema-foot');
  element('span',tr('Can’t play here?','تعذّر العرض؟'),foot);
  const link=element('a',tr('Open YouTube ↗','افتحي يوتيوب ↗'),foot);
  link.href=videoLink(c);link.target='_blank';link.rel='noopener noreferrer';
  function stop(){
    if(s.stopScreen!==stop)return;
    delete s.stopScreen;
    frame.remove();
    card.classList.remove('screen-behind');
    box.close();box.remove();
    if(!document.hidden)controls.audio.start();
    if(start.isConnected&&card.open)start.focus({preventScroll:true});
  }
  close.onclick=stop;
  box.oncancel=e=>{e.preventDefault();stop()};
  box.onclose=stop;
  link.onclick=()=>setTimeout(stop,0);
  box.showModal();
  card.classList.add('screen-behind');
  s.stopScreen=stop;
  controls.audio.pause();
  // The explicit play button above is the first contact with YouTube.
  frame.src=src;
}
