import {aligned,dialTarget,openDrawer,takeSeal,validHour} from './sundial-plan.mjs';

export function sundialPanel({data,editor,controls,h,tr,line,button,primary,element,page,grid,save,draw,leave}){
  const dial=data.roof.dial,view=editor.dial;
  const goal=dialTarget(controls.hour,view.model);
  h('Sundial Court','فناء المزولة');
  if(view.open){
    if(!dial.seal){
      line('The drawer slid open. A rose in red wax is waiting inside.','انفتح الدرج! فيه وردة من الشمع الأحمر.');
      primary('Keep the wax seal','خذي الختم الشمعي',()=>{
        if(takeSeal(dial,view)){save();draw()}
      });
    }else{
      line('Your rose seal is tucked away for your next letter.','احتفظتِ بختم الوردة لرسالتك القادمة.');
      primary('Keep exploring','كمّلي الاستكشاف',leave);
    }
    button(tr('Close the drawer','أغلقي الدرج'),()=>{view.open=false;draw()});
    return;
  }
  if(goal===null){
    line('There’s no clear shadow right now. Turn on the little brass sun to make an afternoon shadow.','الظل مش واضح دلوقتي. شغّلي الشمس النحاسية الصغيرة علشان تظهري ظلّ العصر.');
    primary('Light the brass sun','شغّلي الشمس النحاسية',()=>{view.model=true;draw()});
  }else{
    line(view.model?'The brass sun shows 3 in the afternoon. Slide the ruby to the shadow’s tip.':
      'Tap the dial or slide the ruby to the hour nearest the shadow’s tip.',
      view.model?'الشمس النحاسية بتعرض الساعة ٣ العصر. حرّكي الياقوتة لنهاية الظلّ.':'المسي المزولة أو حرّكي الياقوتة لأقرب ساعة لنهاية الظلّ.');
    const row=element('label','',page,'focus');
    const title=element('span','',row);
    const slider=element('input','',row);
    slider.type='range';slider.min='6';slider.max='18';slider.step='1';slider.dir='ltr';
    slider.setAttribute('aria-label',tr('Ruby marker','مؤشر الياقوتة'));
    const buttons=grid();
    const back=button(tr('Earlier','أبكر'),()=>set(dial.marker-1),buttons);
    const next=button(tr('Later','متأخر'),()=>set(dial.marker+1),buttons);
    const note=element('p','',page,'note');
    note.setAttribute('role','status');
    const open=button(tr('Open the drawer','افتحي الدرج'),()=>{
      if(openDrawer(dial,goal,view))draw();
    },page,'primary');
    function set(n){
      if(!validHour(n))return;
      if(n!==dial.marker){dial.marker=n;save()}
      slider.value=String(n);
      title.textContent=tr('Ruby · ','الياقوتة · ')+n;
      back.disabled=n===6;next.disabled=n===18;
      open.disabled=!aligned(n,goal);
      note.textContent=!open.disabled?tr('A match! The latch is free.','المؤشر في مكانه! القفل اتفتح.'):
        n<goal?tr('Move a little later.','حرّكيها لوقت متأخر شوية.'):tr('Try an earlier hour.','جرّبي ساعة أبكر.');
    }
    slider.oninput=()=>set(slider.valueAsNumber);
    set(dial.marker);
    if(controls.hour!==null)button(view.model?tr('Use daylight','استخدمي ضوء النهار'):tr('Try the brass sun','جرّبي الشمس النحاسية'),
      ()=>{view.model=!view.model;draw()});
  }
  if(dial.seal)line('Rose seal collected','احتفظتِ بختم الوردة');
}
