import {subjectPanel} from './subject-panel.mjs';
import {newDrawer} from './reading-plan.mjs';
import {drawerPanel} from './reading-panel.mjs';
import {onShelf,catalogue} from './stories.mjs';

export function libraryPanel(ctx){
  const {data,reader:r,flowers,passage,tr,h,line,button,grid,primary,save,draw,select}=ctx;
  if(r.lesson)return subjectPanel(ctx);
  if(r.drawer)return drawerPanel(ctx,r);
  const s=r.book;
  if(!s){
    const stories=onShelf(data.flightBook);
    h('Story Library','مكتبة القصص');
    button(tr('Open card drawer','افتحي درج البطاقات'),()=>{r.drawer=newDrawer();draw()});
    button(tr('Bring the subject wheel','أحضري عجلة المواد'),()=>{r.lesson={};draw()});
    const filters=grid();
    filters.style.gridTemplateColumns='repeat(3,minmax(0,1fr))';
    function cycle(key,label,options){
      const i=Math.max(0,options.findIndex(([value])=>r[key]===value));
      const b=button(tr(...options[i][1]),()=>{
        r[key]=options[(i+1)%options.length][0];draw();
      },filters,i?'chosen':'');
      if(i)b.setAttribute('aria-label',tr(...label)+' · '+b.textContent);
    }
    for(const [key,label] of [['topic',['Topic','الموضوع']],['mood',['Mood','المزاج']]]){
      cycle(key,label,[[null,label],...stories.map(b=>[b[key][0],b[key]])]);
    }
    cycle('minutes',['Length','المدّة'],[[null,['Length','المدّة']],[1,['1 min','دقيقة']],[2,['2 min','دقيقتان']]]);
    const list=catalogue(r,data.flightBook);
    for(const story of list){
      const mark=flowers[story.id];
      const suffix=mark==null?tr(story.minutes+' min',story.minutes===1?'دقيقة':'دقيقتان'):tr('✿ p. ','✿ ص ')+(mark+1);
      const b=button(tr(...story.title)+' · '+suffix,()=>{
        r.book=story;r.page=mark??0;r.ribbon=false;draw();
      });
      b.style.borderInlineStart='9px solid #'+story.colour.toString(16);
    }
    if(!list.length){
      line('No books match these choices.','لا توجد قصص بهذه المواصفات.');
      button(tr('Show all stories','كلّ القصص'),()=>{r.topic=r.minutes=r.mood=null;draw()});
    }
    primary('Ring the map bell','دقّي جرس الخريطة',()=>{r.ringing=true});
    button(passage.found?tr('Find the secret shelf','ابحثي عن الرف السرّي'):tr('Three stars opposite the desk','ثلاث نجمات قبالة المكتب'),()=>select('storyShelf'));
    return;
  }
  h(...s.title);
  const count=(r.page+1)+tr(' / ',' من ')+s.pages.length;
  const text=line(...s.pages[r.page]);
  text.setAttribute('aria-live','polite');
  const nav=grid();
  for(const forward of [false,true]){
    const to=r.page+(forward?1:-1);
    const b=button(forward?tr('Next page','الصفحة التالية'):tr('Previous','السابقة'),()=>{
      r.page=to;draw();
    },nav);
    b.disabled=to<0||to>=s.pages.length;
  }
  const here=flowers[s.id]===r.page;
  const actions=grid();
  const flower=button(here?tr('Lift flower','ارفعي الزهرة'):tr('Mark with flower','ضعي زهرة'),()=>{
    if(here)delete flowers[s.id];else flowers[s.id]=r.page;
    save();draw();
  },actions,here?'chosen':'');
  flower.setAttribute('aria-pressed',String(here));
  button(tr('Pull ribbon','اسحبي الشريط'),()=>{r.ribbon=!r.ribbon;draw()},actions)
    .setAttribute('aria-expanded',String(r.ribbon));
  if(r.ribbon){
    line(s.topic[0]+' · '+s.mood[0],s.topic[1]+' · '+s.mood[1]);
    if(s.id==='star'&&!data.theatre.torn){
      button(tr('Walk to the ticket booth','إلى شبّاك التذاكر'),()=>select('tickets'));
    }else button(tr('Walk to ','إلى ')+tr(...s.link),()=>select(s.room));
  }
  primary('Back to shelf · '+count,'إلى الرف · '+count,()=>{r.book=null;draw()});
}
