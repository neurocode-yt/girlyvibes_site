import {near} from './journey.mjs';
import {roomAt,byRoom} from './floorplan.mjs';
import {tasks} from './playtest-plan.mjs';

const goals=[['Find the kitten','اعثري على القطة'],['Carry something upstairs','خذي شيئًا إلى طابق أعلى'],
  ['Reach the telescope','اذهبي إلى التلسكوب']];
function node(parent,tag,text='',cls=''){
  const el=document.createElement(tag);
  el.textContent=text;el.className=cls;parent.append(el);
  return el;
}
function action(parent,label,run,cls){
  const el=node(parent,'button',label,cls);el.onclick=run;return el;
}

export function firstVisit(){
  const trial=tasks();
  const flags=goals.map(()=>null);
  let frame,paused=false;
  function attach({p,car,book,ui,release}){
    const tr=ui.tr;
    const trigger=node(document.getElementById('hud'),'button','','test-tab');
    trigger.id='test-tab';trigger.setAttribute('aria-haspopup','dialog');
    const sheet=node(document.body,'dialog','','test-sheet');
    sheet.id='test-sheet';sheet.setAttribute('aria-labelledby','test-heading');
    const header=node(sheet,'header');
    const eyebrow=node(header,'small');
    const close=action(header,'×',resume);
    const body=node(sheet,'section','','test-body');
    let started=false,prev='';
    function refreshLabel(){
      const label=trial.complete.filter(Boolean).length+'/3';
      const title=tr('First visit','أول زيارة');
      if(prev===title+label)return;
      prev=title+label;trigger.textContent=label;
      trigger.setAttribute('aria-label',title+' · '+label);trigger.title=title;
    }
    function resume(){
      if(!paused)return;
      sheet.close();started=true;paused=false;release();
      document.getElementById('view').focus({preventScroll:true});
    }
    function checklist(){
      const h=node(body,'h1',tr('Three things to find','ثلاث مهمات'));h.id='test-heading';
      node(body,'p',tr('Try these in any order. Your house saves stay separate. Reloading starts this visit over.',
        'جرّبيها بأي ترتيب. تبقى ملفات بيتكِ منفصلة. إعادة التحميل تبدأ زيارة جديدة.'));
      const tasks=node(body,'ol','','test-tasks');
      goals.forEach(([en,ar],i)=>{
        const row=node(tasks,'li');
        const title=node(row,'strong',tr(en,ar));
        if(trial.complete[i]){
          title.prepend('✓ ');title.className='test-done';
        }
        if(!started)return;
        const label=node(row,'span');
        const flag=action(row,'',()=>{
          flags[i]=flags[i]?null:{floor:p.floor,room:roomAt(p)?.id||null};
          update();
        });
        function update(){
          const where=flags[i];
          flag.textContent=where?tr('Undo mark','أزيلي العلامة'):tr('I got stuck here','توقّفت هنا');
          flag.setAttribute('aria-pressed',String(!!where));
          const room=where&&roomAtLabel(where);
          label.textContent=room?tr('Marked at ','وضعتِ علامة في ')+room:'';
          label.hidden=!room;
        }
        update();
      });
      if(started)node(body,'p',tr('Marks stay on this screen only. Show them to the person watching the test.',
        'تظهر العلامات هنا فقط. اعرضيها على من يتابع التجربة.'));
    }
    function roomAtLabel({floor,room}){
      const d=byRoom[room];
      return d?d[book.data.lang]:tr('Floor ','الطابق ')+['B','G','1','2','R'][floor+1];
    }
    function open(){
      if(ui.step||paused)return;
      paused=true;release();body.replaceChildren();
      close.setAttribute('aria-label',tr('Close','إغلاق'));
      eyebrow.textContent=tr('First visit','أول زيارة');
      checklist();
      const go=action(body,started?tr('Back to the house','العودة إلى البيت'):tr('Start exploring','ابدئي الاستكشاف'),resume,'primary');
      sheet.showModal();sheet.scrollTop=0;
      (started?close:go).focus({preventScroll:true});
    }
    trigger.onclick=open;sheet.oncancel=e=>{e.preventDefault();resume()};
    frame=()=>{
      trial.observe(p,car.active,near(p),book);
      refreshLabel();
    };
    queueMicrotask(open);
  }
  return {attach,get paused(){return paused},frame(){frame()}};
}
