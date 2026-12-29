import {near} from './journey.mjs';
import {roomAt,byRoom} from './floorplan.mjs';
import {saveReport} from './local-report.mjs';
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
      const label=!trial.current?tr('Results','النتائج'):trial.current.reached?tr('Done ✓','تمّ ✓'):(trial.index+1)+'/3';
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
    function mark(row,task,key,title){
      const label=node(row,'span');
      const button=action(row,'',()=>{
        task[key]=task[key]?null:{floor:p.floor,room:roomAt(p)?.id||null};
        update();
      });
      function update(){
        const where=task[key];
        button.textContent=where?tr('Undo mark','أزيلي العلامة'):title;
        button.setAttribute('aria-pressed',String(!!where));
        label.textContent=where?title+' · '+roomAtLabel(where):'';
        label.hidden=!where;
      }
      update();
    }
    function report(){
      const h=node(body,'h1',tr('Visit results','نتائج الزيارة'));h.id='test-heading';
      const list=node(body,'ol','','test-tasks');
      for(const [i,t] of trial.results.entries()){
        const row=node(list,'li'),title=node(row,'strong',tr(...goals[i]));
        if(t.reached)title.className='test-done';
        const outcome=t.outcome==='alone'?tr('On my own','بمفردي'):t.outcome==='helped'?
          tr('With help','بمساعدة'):tr('Unfinished','لم تكتمل');
        node(row,'span',outcome+' · '+(t.guideOpened?tr('Guide opened','فُتح الدليل'):tr('Guide not opened','لم يُفتح الدليل')));
        if(t.stuck)node(row,'span',tr('Stuck at ','توقّفت في ')+roomAtLabel(t.stuck));
        if(t.wrongTurn)node(row,'span',tr('Wrong turn at ','اتجهت خطأً في ')+roomAtLabel(t.wrongTurn));
      }
      node(body,'p',tr('Save a copy before reloading. Nothing is sent.','احفظي نسخة قبل إعادة التحميل. لن يُرسَل أي شيء.'));
      const text=node(body,'textarea');
      text.dir='ltr';text.readOnly=true;text.rows=4;
      text.setAttribute('aria-label',h.textContent);
      text.value=JSON.stringify({test:'first-visit',version:1,goals:trial.results},null,2);
      const pair=node(body,'div','','grid');
      action(pair,tr('Select report','حدّدي التقرير'),()=>{text.focus();text.select()});
      action(pair,tr('Save report','احفظي التقرير'),()=>saveReport(text.value,'maryam-first-visit.json'));
    }
    function checklist(){
      body.replaceChildren();sheet.scrollTop=0;
      const task=trial.current;
      if(!task){report();return}
      const title=node(body,'h1',tr(...goals[trial.index]));
      title.id='test-heading';title.tabIndex=-1;
      if(!started){
        node(body,'p',tr('Explore on your own. Tap the counter to record a wrong turn or move to the next task. This visit uses a temporary guest.',
          'استكشفي البيت بنفسكِ. اضغطي على العدّاد لتسجيل طريق خاطئ أو للانتقال إلى المهمّة التالية. هذه الزيارة لضيفة مؤقتة.'));
        return;
      }
      const advance=outcome=>{
        if(!trial.finish(outcome))return;
        refreshLabel();checklist();
        if(trial.current)action(body,tr('Start task','ابدئي المهمّة'),resume,'primary');
        else action(body,tr('Back to the house','العودة إلى البيت'),resume,'primary');
        const next=body.querySelector('h1');next.tabIndex=-1;next.focus();
      };
      if(task.reached){
        node(body,'p',tr('Did another person help you? Using the house guide counts as exploring on your own.',
          'هل ساعدكِ شخص آخر؟ استخدام دليل البيت يُعدّ استكشافًا بمفردكِ.'));
        action(body,tr('On my own','بمفردي'),()=>advance('alone'),'primary');
        action(body,tr('With help','بمساعدة'),()=>advance('helped'));
      }else{
        const row=node(node(body,'ul','','test-tasks'),'li');
        mark(row,task,'stuck',tr('I got stuck here','توقّفت هنا'));
        mark(row,task,'wrongTurn',tr('Wrong turn here','اتجهت خطأً هنا'));
        const skip=action(body,tr('I couldn’t finish','لم أستطع الإكمال'),()=>{
          skip.textContent=tr('End this task unfinished','إنهاء المهمّة دون إكمالها');
          skip.onclick=()=>advance('unfinished');
        });
      }
    }
    function roomAtLabel({floor,room}){
      const d=byRoom[room];
      return d?d[book.data.lang]:tr('Floor ','الطابق ')+['B','G','1','2','R'][floor+1];
    }
    function open(){
      if(ui.step||paused)return;
      paused=true;release();
      close.setAttribute('aria-label',tr('Close','إغلاق'));
      eyebrow.textContent=tr('First visit','أول زيارة');
      checklist();
      const go=action(body,started?tr('Back to the house','العودة إلى البيت'):tr('Start exploring','ابدئي الاستكشاف'),resume,'primary');
      sheet.showModal();sheet.scrollTop=0;
      (started?close:go).focus({preventScroll:true});
    }
    trigger.onclick=open;sheet.oncancel=e=>{e.preventDefault();resume()};
    frame=()=>{
      if(started&&!paused&&trial.current)trial.observe(p,car.active,near(p),book,ui.step);
      refreshLabel();
    };
    queueMicrotask(open);
  }
  return {attach,get paused(){return paused},frame(){frame()}};
}
