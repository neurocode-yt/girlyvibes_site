import {destinations,byRoom} from './floorplan.mjs';
import {themes,tint} from './petals.mjs';
import {unmark,collection,featured,lengths,videoLink,runtime,cardsOnStand,linkedActivity} from './reading-plan.mjs';

const rooms=destinations.filter(d=>collection.some(c=>c.room===d.id));
const number=d=>String(d.number).padStart(2,'0');
const name=(c,lang)=>number(byRoom[c.room])+' · '+byRoom[c.room][lang];

// Both the projectionist and the library use the same reader. Never change
// rooms, start playback, grant a petal or record viewing on opening a card.
export function readCard(ctx,v,back,go,watchHere){
  const {data,tr,h,line,button,primary,element,page,save,draw}=ctx;
  const c=v.selected,link=videoLink(c),i=data.lang==='ar'?1:0;
  h(...c.title);
  const meta=element('p',name(c,data.lang)+' · '+runtime(c,data.lang),page,'file-meta');
  meta.style.borderInlineStartColor=tint(c.theme);
  if(c.original)element('bdi',c.original,page,'file-source');
  if(v.confirm&&link){
    line('YouTube opens in a separate tab. Close that tab to come back here.','يفتح يوتيوب في علامة تبويب أخرى. أغلقيها للعودة إلى هنا.');
    const a=element('a',tr('Open YouTube','افتحي يوتيوب'),page,'watch-link');
    a.target='_blank';a.rel='noopener noreferrer';a.referrerPolicy='no-referrer';a.href=link;
    // After the browser follows the link, leave the original tab on the
    // exact card. A language change or exit may have replaced the panel.
    a.onclick=()=>setTimeout(()=>{if(a.isConnected&&v.confirm){v.confirm=false;draw()}},0);
    button(tr('Back to the card','العودة إلى البطاقة'),()=>{v.confirm=false;draw()});
    return;
  }
  element('p',c.focus[i],page,'file-tip');
  if(c.takeaways){
    const list=element('ul','',page,'file-notes');
    c.takeaways[i].forEach(t=>element('li',t,list));
    if(c.question?.[i])element('p',c.question[i]);
  }
  if(link)watchHere?.();
  const activity=linkedActivity(c);
  if(activity&&go){
    const idea=element('div','',page,'file-activity');
    element('strong',activity.title[i],idea);
    element('span',activity.focus[i],idea);
  }
  if(go)primary('Try it · '+ctx.title(c.target),'جرّبي · '+ctx.title(c.target),()=>go(c));
  const kept=data.reading.includes(c.id);
  const mark=button(kept?tr('Remove bookmark','أزيلي العلامة'):tr('Save bookmark','احفظي علامة'),()=>{
    if(kept)unmark(data,c.id);
    else data.reading.push(c.id);
    save();draw();
  });
  mark.setAttribute('aria-pressed',String(kept));
  if(link)button(tr('Watch on YouTube','شاهدي على يوتيوب'),()=>{v.confirm=true;draw()});
  else if(c.original)line('The video is unavailable. You can still read and play.','الفيديو غير متاح. يمكنكِ القراءة واللعب.');
  back();
}

function cardButton(ctx,card,parent,open){
  const {data,tr,button,element}=ctx;
  const b=button('',open,parent,'file-card');
  b.style.borderInlineStartColor=tint(card.theme);
  element('b',tr(...card.title),b);
  const pin=data.reading.includes(card.id)?'✿ ':'';
  element('small',pin+name(card,data.lang)+' · '+runtime(card,data.lang),b);
}

export function ideasPanel(ctx,v){
  const {h,tr,button,element,page,draw,select,show}=ctx;
  const back=()=>button(tr('Back to ideas','العودة إلى الأفكار'),()=>{v.selected=null;draw()});
  if(v.selected)return readCard(ctx,v,back,c=>select(c.target,false,c));
  const room=byRoom[v.room];
  h('Ideas in '+room.en,'أفكار في '+room.ar);
  const list=element('div','',page,'file-results');
  for(const card of featured(room.id))cardButton(ctx,card,list,()=>{v.selected=card;draw()});
  button(tr('Find the card drawer','ابحثي عن درج البطاقات'),()=>select('library'));
  button(tr('Back to the guide','العودة إلى الدليل'),()=>show('guide'));
}

export function drawerPanel(ctx,r){
  const {data,tr,h,button,primary,element,page,grid,draw,select}=ctx;
  const v=r.drawer;
  if(v.selected){
    readCard(ctx,v,()=>button(tr('Back to cards','العودة إلى البطاقات'),()=>{
      v.selected=null;draw();
    }),c=>select(c.target,false,c));
    return;
  }
  h('Activity cards','بطاقات الأنشطة');
  const query=element('input','',page,'file-search');
  query.type='search';query.maxLength=90;query.dir='auto';query.autocomplete='off';
  query.placeholder=tr('Search by title, room or theme','ابحثي بالعنوان أو الغرفة أو الموضوع');
  query.setAttribute('aria-label',query.placeholder);query.value=v.query;
  const filters=element('div','',page,'file-filters');
  function choice(key,title,rows){
    const field=element('select','',filters);
    field.setAttribute('aria-label',title);
    for(const [id,label] of [['',title],...rows])element('option',label,field).value=id;
    field.value=v[key];
    field.onchange=()=>{v[key]=field.value;v.offset=0;show()};
  }
  choice('room',tr('All rooms','كلّ الغرف'),rooms.map(d=>[d.id,number(d)+' · '+d[data.lang]]));
  choice('theme',tr('All themes','كلّ المواضيع'),themes.map(([en,ar],i)=>[i,tr(en,ar)]));
  choice('length',tr('Any length','كلّ المدد'),[
    ['quick',tr('Up to 2 min','حتى دقيقتين')],['short',tr('Over 2 to 10 min','أكثر من دقيقتين حتى ١٠ دقائق')],['long',tr('Over 10 min','أكثر من ١٠ دقائق')],
  ].filter(([key])=>lengths.has(key)));
  const switches=grid();
  const saved=button(tr('Bookmarks','العلامات')+' · '+data.reading.length,()=>{
    v.saved=!v.saved;v.offset=0;show();
  },switches);
  button(tr('Clear filters','مسح الفلاتر'),()=>{
    v.query=v.length=v.theme=v.room='';v.saved=false;v.offset=0;draw();
  },switches);
  const status=element('small','',page,'file-status');status.setAttribute('role','status');
  const results=element('div','',page,'file-results');
  const pair=grid();
  const prev=button(tr('Previous cards','البطاقات السابقة'),()=>move(-3),pair);
  const next=button(tr('Next cards','البطاقات التالية'),()=>move(3),pair);
  function move(n){
    v.offset+=n;show();
    (n>0&&next.disabled?prev:n<0&&prev.disabled?next:n>0?next:prev).focus();
  }
  function show(){
    const count=cardsOnStand(v,data.reading);
    saved.classList.toggle('chosen',v.saved);
    saved.setAttribute('aria-pressed',String(v.saved));
    pair.hidden=count<=3;prev.disabled=v.offset===0;next.disabled=v.offset+3>=count;
    status.textContent=count?'\u2066'+(v.offset+1)+'–'+Math.min(v.offset+3,count)+'\u2069'+tr(' of ',' من ')+count:
      tr('No cards match. Try clearing the filters.','لا توجد بطاقات مطابقة. جرّبي مسح الفلاتر.');
    results.replaceChildren();
    for(const card of v.shown){
      cardButton(ctx,card,results,()=>{v.selected=card;draw()});
    }
  }
  query.oninput=()=>{v.query=query.value;v.offset=0;show()};
  primary('Close the drawer','أغلقي الدرج',()=>{r.drawer=null;draw()});
  show();
}
