import {push,aligned,docked,restoreCourt} from './boat-plan.mjs';

export function courtPanel({editor,data,tr,h,line,grid,button,primary,save,draw,select}){
  const c=data.court,v=editor.court;
  h('Fountain Court','فناء النافورة');
  if(v.detail==='mark'){
    line('Three stars under the spray. Look for the same shape on the archive seal and at the telescope.',
      'ثلاث نجمات تحت الرذاذ. ابحثي عن نفس الشكل على ختم الأرشيف وعند التلسكوب.');
    primary('Back to the basin','العودة إلى النافورة',()=>{v.detail='pool';draw()});return;
  }
  const ready=data.water&&v.ready&&docked(c)&&aligned(c);
  if(v.detail==='pool'){
    if(!data.water)line('Open the valve to power the side jets.','افتحي الصمام لتشغيل النفاثات الجانبية.');
    else if(!docked(c))line('Use a side jet to land the leaf at the gold heart.',
      'وجّهي الورقة بالنفاثات الجانبية إلى القلب الذهبي.');
    else if(!aligned(c))line('Turn the wheel until the streams land on all eight petals.',
      'أديري العجلة حتى يصل الماء إلى البتلات الثماني.');
    else line(ready?'The heart opened. Look under the spray.':'The leaf is gliding into place.',
      ready?'انفتح القلب. انظري تحت الرذاذ.':'تنزلق الورقة إلى مكانها.');
    const g=grid();
    function pulse(part,dir,en,ar){
      const b=button(tr(en,ar),()=>{
        if(push(c,part,dir,data.water)){v.ready=false;save();draw()}
      },g);
      b.disabled=!data.water;
    }
    pulse('leaf',-1,'Jet · clockwise','نفاثة مع الساعة');
    pulse('leaf',1,'Jet · anticlockwise','نفاثة عكس الساعة');
    pulse('wheel',-1,'Wheel · clockwise','العجلة مع الساعة');
    pulse('wheel',1,'Wheel · anticlockwise','العجلة عكس الساعة');
    if(ready||c.mark)primary('Inspect three stars','تأمّلي النجمات الثلاث',()=>{
      c.mark=true;v.detail='mark';save();draw();
    });
    const actions=grid();
    button(data.water?tr('Close the valve','أغلقي الصمام'):tr('Open the valve','افتحي الصمام'),()=>{
      data.water=!data.water;save();draw();
    },actions);
    button(tr('Back to court','العودة للفناء'),()=>{v.detail='court';draw()},actions);
    return;
  }
  line('A leaf boat is waiting by the rose petals. Can you open the gold heart?',
    'قارب من ورقة شجر ينتظرك عند بتلات الورد. هل تفتحين القلب الذهبي؟');
  primary('Steer the leaf boat','قودي قارب الورقة',()=>{v.detail='pool';draw()});
  button(data.water?tr('Close the valve','أغلقي الصمام'):tr('Open the valve','افتحي الصمام'),()=>{
    data.water=!data.water;save();draw();
  });
  if(c.mark)button(tr('Replay the crossing','أعيدي الرحلة'),()=>{
    Object.assign(c,restoreCourt(),{mark:true});v.ready=false;data.water=true;v.detail='pool';save();draw();
  });
  button(tr('Find the letter','ابحثي عن الرسالة'),()=>select('desk'));
}
