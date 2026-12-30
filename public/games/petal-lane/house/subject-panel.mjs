import {subjects,taskOrder,turnSubject,matchTask,pieces,finished,movePaper,repeatPaper} from './subject-plan.mjs';

export function subjectPanel(ctx){
  const {reader:r,data,tr,h,line,button,primary,grid,save,draw}=ctx;
  const v=r.lesson,s=data.paper,id=s.subject,subject=subjects[id];
  const actions=v.actions={};
  function apply(fn,error=''){
    return ()=>{
      const ok=fn();
      v.error=ok?'':error;
      if(ok)save();
      draw();
    };
  }
  const status=(en,ar)=>{
    const p=line(en,ar);p.setAttribute('role','status');p.className='note';
  };
  if(!s.open){
    h('Subject wheel','عجلة المواد');
    line('Tap a picture on the wheel or choose a subject. Pick a task to open its paper model.',
      'المسي صورة على العجلة أو اختاري مادة. اختاري نشاطًا لفتح مجسّمها الورقي.');
    const topics=grid();topics.style.gridTemplateColumns='repeat(3,minmax(0,1fr))';
    for(const [i,item] of subjects.entries()){
      const choose=apply(()=>turnSubject(s,i));
      actions['choose'+i]=choose;
      const b=button((finished(s,i)?'✓ ':'')+tr(...item.title),choose,topics,i===id?'chosen':'');
      b.setAttribute('aria-pressed',String(i===id));
    }
    actions.spin=apply(()=>turnSubject(s,(s.subject+1)%3));
    status(...subject.aim);
    const choices=grid();choices.classList.add('paper-tasks');
    for(const i of taskOrder){
      const match=apply(()=>matchTask(s,i),'match');
      actions['match'+i]=match;
      button(tr(...subjects[i].task),match,choices);
    }
    if(v.error)line('Try another card. The wheel shows the subject at the top.','جرّبي بطاقة أخرى. المادة المختارة في أعلى العجلة.').setAttribute('role','status');
  }else{
    h(...subject.title);
    const moves=grid();
    if(id===2)moves.classList.add('paper-tasks');
    function step(i,en,ar,pressed){
      const move=apply(()=>movePaper(s,i),'move');
      actions['step'+i]=move;
      const b=button(tr(en,ar),move,moves,pressed?'chosen':'');
      if(pressed!==undefined)b.setAttribute('aria-pressed',String(pressed));
    }
    if(id===0){
      // Preserve the physical order of the sectors when the controls are RTL.
      moves.dir='ltr';
      step(0,'Top left','أعلى اليسار',!!(s.quarters&1));
      step(1,'Top right','أعلى اليمين',!!(s.quarters&2));
      step(2,'Bottom left','أسفل اليسار',!!(s.quarters&4));
      step(3,'Bottom right','أسفل اليمين',!!(s.quarters&8));
      const n=pieces(s);
      status(n===3?'Three quarters are pink. One quarter is still cream.':n===4?'Four quarters make one whole. Tap one to clear it.':n+' / 4 · Turn three equal pieces pink.',
        n===3?'ثلاثة أرباع وردية. بقي ربع واحد بلون الكريمة.':n===4?'أربعة أرباع تكوّن دائرة كاملة. المسي ربعًا لإزالة اللون.':n+' / 4 · لوّني ثلاثة أجزاء متساوية بالوردي.');
    }else if(id===1){
      step(0,'Pink flower','الزهرة الوردية');step(1,'Blue flower','الزهرة الزرقاء');
      status(...[
        ['Guide the bee to the pink flower to pick up pollen.','وجّهي النحلة إلى الزهرة الوردية لتجمع حبوب اللقاح.'],
        ['See the gold specks? Carry them to the blue flower.','هل ترين النقاط الذهبية؟ انقليها إلى الزهرة الزرقاء.'],
        ['Pollen has reached the second flower. That is pollination.','وصلت حبوب اللقاح إلى الزهرة الثانية. هذا هو التلقيح.'],
      ][s.bee]);
    }else{
      step(2,'Sea','البحر');step(0,'Mountain spring','النبع الجبلي');step(1,'Bridge','الجسر');
      status(...[
        ['Start at the highest point on the river.','ابدئي من أعلى نقطة في مجرى النهر.'],
        ['The boat has left the spring. Pass under the bridge.','غادر القارب النبع. اعْبري تحت الجسر.'],
        ['Where does the river meet the waves?','أين يلتقي النهر بالأمواج؟'],
        ['From a mountain spring, past the bridge and out to sea.','من النبع الجبلي مرورًا بالجسر وصولًا إلى البحر.'],
      ][s.river]);
    }
    if(v.error&&!finished(s,id))line('Try a different spot on the model.','جرّبي مكانًا آخر على المجسّم.').setAttribute('role','status');
    button(tr('Try again','جرّبي من جديد'),apply(()=>{repeatPaper(s);return true}));
    primary('Fold the model','اطوي المجسّم',apply(()=>turnSubject(s,id)));
  }
  button(tr('Back to the books','العودة إلى الكتب'),()=>{r.lesson=null;draw()});
}
