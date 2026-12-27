import {tasks,canSlide} from './study-state.mjs';
import {spots} from './layout.mjs';
export function studyPanel({p,editor,study,tr,h,line,grid,button,primary,save,draw,show,explain}){
  const label=i=>tr(...tasks[i]);
  h('My study desk','مكتب المذاكرة');
  const g=grid();
  function change(field,value,detail){
    study[field]=value;editor.detail=detail;
    save();draw();
  }
  button(study.lamp?tr('Lamp off','أطفئي المصباح'):tr('Lamp on','أضيئي المصباح'),
    ()=>change('lamp',!study.lamp,'desk'),g);
  button(study.unzipped?tr('Zip pencil case','أغلقي المقلمة'):tr('Unzip pencil case','افتحي المقلمة'),
    ()=>change('unzipped',!study.unzipped,'case'),g);
  button(editor.drawer?tr('Close drawer','أغلقي الدرج'):tr('Open drawer','افتحي الدرج'),()=>{
    if(!canSlide(p,spots.school)){editor.detail='blocked';draw();return}
    editor.drawer=!editor.drawer;editor.detail='drawer';draw();
  },g);
  button(tr('Tomorrow’s task','مهمّة الغد'),()=>{editor.detail='note';draw()},g);
  if(editor.detail==='blocked'){
    explain('Step back from the drawer handle and try again.','ابتعدي خطوة عن مقبض الدرج ثم حاولي مرة أخرى.');
  }else if(editor.detail==='note'){
    line('What will you do first?','بماذا ستبدئين؟');
    const choices=grid();
    for(const [i] of tasks.entries()){
      const b=button(label(i),()=>change('task',i,'desk'),choices,study.task===i?'chosen':'');
      b.setAttribute('aria-pressed',i===study.task);
    }
    button(tr('Clear task','امسحي المهمّة'),()=>change('task',null,'desk'),choices);
  }else if(study.task!==null)explain('First tomorrow · '+label(study.task),'غدًا أولًا · '+label(study.task));
  if(editor.drawer){
    if(study.sticker==='suite')line('Your sticker is on the suite journal.','ملصقك على دفتر الجناح.');
    else button(study.sticker==='drawer'?tr('Pocket the flower sticker','خذي ملصق الزهرة'):tr('Return sticker','أعيدي الملصق'),
      ()=>change('sticker',study.sticker==='drawer'?'pocket':'drawer','drawer'));
  }
  primary('Back to the bag','العودة إلى الحقيبة',()=>show('school'));
}
