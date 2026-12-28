import {moveChair,nextBow} from './festive-plan.mjs';
import {setClock} from './clock-plan.mjs';

export function clockPanel({step,data,tr,h,line,page,grid,button,element,primary,save,draw,show,leave,select}){
  const model=data.roof.clock;
  if(step==='clock'){
    h('Clock Room','غرفة الساعة');
    line('Tap an hour on the glass or turn the gears with the slider. Watch the little sun move.',
      'المسي ساعة على الزجاج أو حرّكي المؤشر لتدوير التروس. تابعي حركة الشمس الصغيرة.');
  }else if(step==='model'){
    h('Oak dollhouse','بيت الدمى الخشبي');
    line('Follow the sun over the tiny roof. After sunset, look for the moon.',
      'تابعي الشمس فوق السقف الصغير. بعد الغروب دوّري على القمر.');
  }else{
    h('Light in the Grand Hall','النور في البهو الكبير');
    line('Watch the rose on the floor change as the sun moves. Your valley clock stays put.',
      'شوفي الوردة على الأرض مع حركة الشمس. ساعة الوادي مش هتتغيّر.');
  }
  const row=element('label','',page,'focus'),time=element('span','',row);
  const slider=element('input','',row);
  slider.type='range';slider.min='0';slider.max='95';slider.step='1';slider.dir='ltr';
  slider.setAttribute('aria-label',tr('Model time','وقت المجسّم'));
  function sync(){
    const t=model.minute;
    time.textContent=String(Math.floor(t/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0');
    time.dir='ltr';slider.value=String(t/15);
    slider.setAttribute('aria-valuetext',time.textContent);
  }
  function turn(t){
    setClock(model,t);sync();save();
  }
  slider.oninput=()=>turn(15*slider.valueAsNumber);
  sync();
  const crank=grid();
  button(tr('− 1 hour','ساعة للخلف'),()=>turn(model.minute-60),crank);
  button(tr('+ 1 hour','ساعة للأمام'),()=>turn(model.minute+60),crank);
  const quick=grid();
  button(tr('Morning','الصباح'),()=>turn(465),quick);
  button(tr('Moonlight','ضوء القمر'),()=>turn(1290),quick);
  if(step==='model'){
    button(model.open?tr('Close the little house','اقفلي البيت الصغير'):tr('Open the little house','افتحي البيت الصغير'),
      ()=>{model.open=!model.open;save();draw()},page,'primary');
    if(model.open){
      const i=nextBow(data.ball.bows);
      if(i<0){
        button(tr('Turn the little chair','أديري الكرسي الصغير'),()=>{moveChair(data.ball,true);save();draw()});
        button(tr('Visit the ballroom','إلى قاعة الورد'),()=>select('ballroom'));
      }else button(tr('Find a bow stamp','ابحثي عن ختم'),()=>select('seal'+i));
    }
  }else button(tr('See the dollhouse','شوفي بيت الدمى'),()=>show('model'),page,'primary');
  if(step!=='hallPreview')button(tr('Preview the hall','شوفي البهو'),()=>show('hallPreview'));
  if(step!=='clock')button(tr('Back to the gears','ارجعي للتروس'),()=>show('clock'));
  else button(tr('Keep exploring','كمّلي الاستكشاف'),leave);
}
