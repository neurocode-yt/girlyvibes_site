import {direct} from './flight-plan.mjs';
import {directorPanel} from './flight-panel.mjs';
import {readCard} from './reading-panel.mjs';
import {published} from './published-episodes.mjs';
import {runtime} from './reading-plan.mjs';
import {chooseScreenings,cinemaChoice} from './cinema.mjs';

// The paper play is an original, silent activity. No video, external script,
// account, reward or editor-supplied data is needed to finish either ending.
export function openProgram(){return {page:'bill',selected:null,confirm:false}}
export function startPlay(v){
  Object.assign(v,{page:'flight',t:0,paused:false,route:null});
}
export function chooseLight(v,route){
  if(v.page!=='choose'||!['garden','tower'].includes(route))return false;
  Object.assign(v,{page:'home',route,t:0,paused:false});return true;
}
export function advancePlay(v,dt,still){
  if(!v||v.paused||!['flight','home'].includes(v.page))return false;
  const end=v.page==='flight'?4:5;
  v.t=still?end:Math.min(end,v.t+dt);
  if(v.t<end)return false;
  v.page=v.page==='flight'?'choose':'end';return true;
}

export function playbill(ctx){
  const {v,button,tr,h,line,primary,draw,grid,explain,data}=ctx;
  const s=v.program;
  const back=()=>button(tr('Back to A03','العودة إلى A03'),()=>{v.program=null;draw()});
  const bill=()=>{v.program={...openProgram(),index:s.index,filter:s.filter,showControls:s.showControls};draw()};
  if(['direct','run','finale'].includes(s.page))return directorPanel(ctx,back,bill);
  if(s.selected){
    readCard(ctx,s,()=>{
      button(tr('Back to the program','العودة إلى البرنامج'),bill);
      back();
    },c=>ctx.select(c.target,false,c),()=>cinemaChoice(ctx,s));
    return;
  }
  h('One little light','ضوء صغير');
  const play=()=>{startPlay(s);draw()};
  if(s.page==='bill'){
    line('A paper play · A little swallow misses the last flock home. Can you light her way to the nest?','مسرحية ورقية · تخلّفت سنونوة صغيرة عن سربها. هل تضيئين لها الطريق إلى العشّ؟');
    primary('Start the paper play','ابدئي المسرحية',play);
    button(tr('Direct a flight','أخرجي رحلة'),()=>{direct(s,data.theatre.flight);draw()});
    if(published.length){
      const list=chooseScreenings(ctx,s);
      const pages=Math.ceil(list.length/3),index=s.index||0,start=3*index;
      if(pages===1)line('From the library','من المكتبة');
      else explain('From the library · Page '+(index+1)+' of '+pages,'من المكتبة · صفحة '+(index+1)+' من '+pages);
      for(const card of list.slice(start,start+3)){
        button(tr(...card.title)+' · '+runtime(card,data.lang),()=>{s.selected=card;draw()});
      }
      if(pages>1){
        const pair=grid();
        const turn=delta=>{s.index=(index+delta+pages)%pages;draw()};
        button(tr('Previous screenings','العروض السابقة'),()=>turn(-1),pair);
        button(tr('More screenings','عروض أخرى'),()=>turn(1),pair);
      }
    }
  }else if(s.page==='choose'){
    explain('Tap the flowers or the tower to light her way.','المسي الأزهار أو البرج لتضيئي لها الطريق.');
    const pair=grid();
    for(const [id,en,ar] of [['garden','Garden lights','أضواء الحديقة'],['tower','Tower beacon','فانوس البرج']]){
      button(tr(en,ar),v.actions[id]=()=>{if(chooseLight(s,id))draw()},pair);
    }
  }else if(s.page==='end'){
    if(s.route==='garden')explain('The flowers lit a path all the way to her nest.','أضاءت الزهور الطريق حتى عشّها.');
    else explain('From the tower she spotted the little nest below.','من أعلى البرج رأت العشّ الصغير تحتها.');
    primary('Play again','أعيدي العرض',play);
    button(tr('Another ending','نهاية أخرى'),()=>{s.page='choose';s.route=null;s.t=4;draw()});
  }else{
    if(s.page==='flight')line('The flock is out of sight. A little swallow crosses the valley alone.','غاب السرب عن الأنظار. تعبر سنونوة صغيرة الوادي وحدها.');
    else if(s.route==='garden')line('One flower, two flowers… she follows their glow.','زهرة ثم زهرة… تتبع السنونوة ضوءها.');
    else line('Up she goes to the bright window.','ترتفع نحو النافذة المضيئة.');
    button(s.paused?tr('Resume','تابعي العرض'):tr('Pause','أوقفي مؤقتًا'),()=>{s.paused=!s.paused;draw()});
    button(tr('Next scene','المشهد التالي'),()=>{s.paused=false;advancePlay(s,0,true);draw()});
  }
  if(s.page!=='bill')button(tr('Program','البرنامج'),bill);
  back();
}
