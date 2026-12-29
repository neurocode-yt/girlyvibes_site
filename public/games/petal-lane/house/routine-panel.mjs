import {moments,pickMoment,replay,advanceRoutine} from './routine.mjs';

// Only these fixed illustrations enter the miniature, never text from a save.
const pictures=[
  '<path fill="#68bb8a" d="M0 5Q-27 0-25-17Q-6-18 0 5M0-3Q0-23 23-24Q24-7 0-3"/><path d="M0 7V-30"/><path fill="#ffa883" d="M-16 8H16L11 28H-11Z"/><rect x="-19" y="3" width="38" height="8" rx="3" fill="#ffdbc0"/><path fill="#85c7f1" d="M24-8q-11 14 0 14q11 0 0-14Z"/>',
  '<rect x="-9" y="-29" width="18" height="17" rx="7" fill="#ffd485"/><rect x="-23" y="-22" width="46" height="49" rx="13" fill="#b79ce2"/><rect x="-15" y="3" width="30" height="17" rx="5" fill="#fff0e1"/><path d="M-14-7Q0-13 14-7M-6 10H6"/>',
  '<path fill="#72b98d" d="M0 27V-2M0 20Q-17 22-21 10Q-6 8 0 20M0 14Q5 3 20 5Q17 18 0 14"/><g fill="#ffb6c3">'+
    [0,72,144,216,288].map(a=>'<ellipse rx="9" ry="13" cy="-21" transform="rotate('+a+' 0 -10)"/>').join('')+
    '</g><circle cy="-10" r="7" fill="#ffdb80"/>',
  '<path fill="#ffaac3" d="M-30-16H30V22H-30Z"/><path fill="#fff2d7" d="M0-17Q-11-25-26-21V16Q-11 13 0 21Q11 13 26 16V-21Q11-25 0-17V21"/><path d="M-19-11L-8-9M-19-3L-8-1M-19 5L-8 7M8-9L19-11"/><path fill="#f9838b" d="M9-21V5L13 1L17 5V-22Z"/>',
  '<path d="M-5-29C-5-38 10-34 2-27L0-24L-20-15H20L0-24"/><path fill="#f2b6dc" d="M-8-18Q0-6 8-18L22-12L26 0L15 4L12-3L21 25Q0 32-21 25L-12-3L-15 4L-26 0L-22-12Z"/><path d="M-14 4H14M-16 19Q0 24 16 19"/>',
  '<rect x="-28" y="-18" width="56" height="38" rx="5" fill="#fff1ce"/><path d="M-27 17L-5-1M27 17L5-1M-26-15L0 5L26-15"/><path fill="#f27b9b" d="M0-3C-11-14-16 1 0 11C16 1 11-14 0-3Z"/>',
];
function scene(v,choice){
  const sky=['#ffcfb4','#9ddde2','#51417c'][v.slot];
  const icon=pictures[2*v.slot+choice];
  const dots=Array.from({length:12},(_,i)=>'<circle r="1.65" cy="-29" transform="rotate('+i*30+')"/>').join('');
  return '<svg class="little-day" viewBox="0 0 320 100" aria-hidden="true">'+
    '<rect width="320" height="100" rx="14" fill="'+sky+'"/>'+
    (v.slot===2?'<path fill="#ffebac" d="M144 9a16 16 0 1 0 20 21a18 18 0 0 1-20-21M184 13l2 6 5 2-5 2-2 6-2-6-5-2 5-2Z"/>':
      '<circle cx="154" cy="'+(v.slot===0?48:23)+'" r="18" fill="#fff3b9"/><path fill="#fff9ec" d="M94 27a8 8 0 0 1 10-8a13 13 0 0 1 24 0a10 10 0 0 1 11 8Z"/>')+
    '<path fill="#8478a1" d="M0 68Q39 32 98 65T199 56T320 53V82H0Z"/>'+
    '<path fill="#387577" d="M0 74Q44 53 99 72Q155 97 196 73T320 74V86Q320 100 306 100H14Q0 100 0 86Z"/>'+
    '<g transform="translate(50 50)" fill="#722f50"><circle r="37" fill="#fff8e6" stroke="#ae6739" stroke-width="4"/>'+dots+
    '<g stroke="#722f50" stroke-width="4" stroke-linecap="round"><path d="M0 0V-21"/><path d="M0 0V-15" transform="rotate('+moments[v.slot].minute/2+')"/></g><circle r="4" fill="#d98552"/></g>'+
    '<g transform="translate(252 50)" stroke="#66334f" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" fill="none"><circle r="41" fill="#fff8e6" stroke="#eab571"/>'+
    (choice===null?'<path d="M-10 0H10M0-10V10"/>':icon)+'</g></svg>';
}
export function routinePanel({v,data,h,tr,explain,button,grid,primary,element,save,draw,show}){
  const plan=data.routine,part=moments[v.slot],choice=plan[v.slot];
  h('My little day','يومي الصغير');
  element('div','').innerHTML=scene(v,choice);
  const name=tr(...part.name),time=(part.minute/60%12)+':00';
  if(v.replaying){
    const [, ,en,ar]=part.choices[choice];
    explain(name+' · '+time+' · '+en,name+' · '+time+' · '+ar);
    const last=v.slot===moments.length-1;
    primary(last?'Finish the day':'Next moment',last?'أنهي اليوم':'اللحظة التالية',()=>{advanceRoutine(v,0,false,true);draw()});
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches)
      button(v.paused?tr('Resume','تابعي العرض'):tr('Pause','أوقفي مؤقتًا'),()=>{v.paused=!v.paused;draw()});
    button(tr('Edit my day','عدّلي يومي'),()=>{v.replaying=false;draw()});
    return;
  }
  moments.forEach((m,i)=>{
    const text=tr(...m.name)+' · '+(plan[i]===null?tr('Choose','اختاري'):tr(...m.choices[plan[i]]));
    const b=button(text,()=>{v.slot=i;draw()},undefined,i===v.slot?'chosen':'');
    b.setAttribute('aria-pressed',String(i===v.slot));
  });
  explain(name+' · '+time+' · Pick a card',name+' · '+time+' · اختاري بطاقة');
  const choices=grid();
  part.choices.forEach(([en,ar],i)=>{
    const b=button(tr(en,ar),()=>{if(pickMoment(plan,v,i)){save();draw()}},choices,choice===i?'chosen':'');
    b.setAttribute('aria-pressed',String(choice===i));
  });
  if(!plan.includes(null))primary('Replay my day','شاهدي يومي',()=>{
    if(replay(plan,v,matchMedia('(prefers-reduced-motion: reduce)').matches))draw();
  });
  button(v.from==='bed'?tr('Back to bed','العودة إلى السرير'):tr('Back to the window','العودة إلى النافذة'),()=>show(v.from));
}
