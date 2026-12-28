import {bindBook} from './swallow-book.mjs';
import {stops,limit,addStop,perform,advanceFlight,direct} from './flight-plan.mjs';

export function directorPanel(ctx,back,bill){
  const {v,data,button,grid,h,tr,draw,primary,line,element,page,save,controls,select}=ctx;
  const s=v.program,flight=data.theatre.flight;
  const name=i=>tr(...stops[i].name);
  h('Direct a flight','أخرجي رحلة');
  const edit=()=>{s.replacing=false;direct(s,flight);draw()};
  const play=()=>{s.replacing=false;if(perform(s))draw()};
  if(s.page==='direct'){
    line('Tap 2 to 6 pins in flight order.','المسي من دبوسين إلى ستة بترتيب الرحلة.');
    const label=tr('Flight path','مسار الرحلة')+' · '+flight.length+' / '+limit;
    const path=element('p',label+(flight.length?' · '+flight.map(name).join(tr(' → ',' ← ')):''),page,'note');
    path.setAttribute('role','status');
    const pair=grid();
    button(tr('Undo last stop','تراجعي خطوة'),()=>{
      flight.pop();save();draw();
    },pair).disabled=!flight.length;
    button(tr('Play my flight','اعرضي رحلتي'),play,pair,'primary').disabled=flight.length<2;
    const options=grid();options.classList.add('flight-stops');
    for(let i=0;i<stops.length;i++){
      const b=button((i+1)+' · '+name(i),v.actions['pin'+i]=()=>{
        if(addStop(flight,i)){save();draw()}
      },options);
      b.disabled=flight.at(-1)===i||flight.length===limit;
    }
  }else{
    const i=s.leg,from=name(flight[i]),to=name(flight[i+1]),end=s.page==='finale';
    if(end){
      line('Last stop · '+to,'المحطة الأخيرة · '+to).setAttribute('role','status');
      const bind=()=>{if(bindBook(data))save();s.replacing=false;draw()};
      if(data.flightBook?.join('')===flight.join('')){
        line('One lost star is on your shelf. Each stop is a page.','كتاب «نجمة تائهة» على رفّكِ. لكلّ محطة صفحة.');
        primary('Walk to my book','اذهبي إلى كتابي',()=>select('library'));
      }else if(s.replacing){
        line('Replace One lost star and remove its pressed flower?','هل تريدين استبدال كتاب «نجمة تائهة» وإزالة زهرته؟');
        button(tr('Keep the old book','احتفظي بالكتاب السابق'),()=>{s.replacing=false;draw()});
        button(tr('Replace book','استبدلي الكتاب'),bind);
        back();return;
      }else{
        line('Turn this flight into a story for the library. The last stop decides how it ends.','حوّلي الرحلة إلى قصّة للمكتبة. المحطّة الأخيرة تحدّد نهايتها.');
        primary('Bind my story','اجمعي قصّتي في كتاب',()=>{if(data.flightBook){s.replacing=true;draw()}else bind()});
      }
      button(tr('Replay flight','أعيدي الرحلة'),play);
    }else{
      const still=controls.reduced;s.still=still;
      const count=(i+2)+' / '+flight.length;
      line(count+' · '+from+' → '+to,count+' · '+from+' ← '+to).setAttribute('role','status');
      if(still)line('Move the bird one stop at a time.','حرّكي السنونوة محطةً تلو الأخرى.');
      else button(s.paused?tr('Resume','تابعي العرض'):tr('Pause','أوقفي مؤقتًا'),()=>{s.paused=!s.paused;draw()});
      primary('Next stop','المحطة التالية',()=>{advanceFlight(s,0,still,true);draw()});
    }
    button(tr('Edit flight','عدّلي الرحلة'),edit);
  }
  button(tr('Program','البرنامج'),bill);
  back();
}
