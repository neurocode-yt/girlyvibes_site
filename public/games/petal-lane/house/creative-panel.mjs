import {setAction,edit} from './creative-plan.mjs';
import {talksPanel} from './talks-panel.mjs';

export function creativePanel(ctx){
  const {step,data,v,tr,h,line,explain,grid,button,primary,save,draw,leave,select,page,element,controls}=ctx;
  v.actions={};
  if(step==='talks')return talksPanel(ctx);
  const s=data.studio,l=data.loft;
  function act(id,fn){
    return v.actions[id]=()=>{fn();save();draw()};
  }
  const room=()=>{v.view='room';draw()};
  const back=()=>button(tr('Back to the set','العودة إلى الموقع'),room);
  const remove=()=>{
    if(!l.poster)return;
    if(v.confirm){
      explain('Take down the theatre poster? Your set and clips stay.','هل تريدين إزالة الملصق؟ ستبقى اللقطات وموقع التصوير.');
      const g=grid();
      button(tr('Keep poster','احتفظي بالملصق'),()=>{v.confirm=false;draw()},g,'primary');
      button(tr('Take it down','أزيليه'),act('takeDown',()=>{edit(l,'remove');v.confirm=false}),g);
    }else button(tr('Remove poster','أزيلي الملصق'),act('remove',()=>v.confirm=true));
  };
  if(step==='poster'){
    h('Lantern Theatre','مسرح الفوانيس');
    if(l.poster)line('This still keeps its original framing, even after another take.','تحتفظ اللقطة بإطارها الأصلي حتى بعد تصوير لقطة جديدة.');
    else line('Send a still here from the monitor upstairs.','أرسلي صورة من شاشة المونتاج في الطابق الثاني.');
    primary('Walk to the Editing Loft','اذهبي إلى غرفة المونتاج',()=>select('loft'));
    remove();button(tr('Done','تم'),leave);return;
  }
  if(step==='studio'){
    const names=tr(['Rose sunset','Mint morning','Lilac moon'],['غروب وردي','صباح نعناعي','قمر بنفسجي']);
    const props=tr(['Flowers','Gift','Teapot'],['الزهور','الهدية','إبريق الشاي']);
    const view=()=>{v.view='frame';draw()};
    const compare=()=>{v.view='compare';draw()};
    const shoot=act('slate',()=>{
      if(setAction(s,'slate')){
        v.snap=controls.reduced?0:.75;
        v.view='room';v.newTake=true;
        controls.clap();
      }
    });
    if(v.view==='compare'){
      h('Miniature set','المجسّم المصغّر');
      line('Your last take · '+names[s.take.scene], 'آخر لقطة · '+names[s.take.scene]);
      primary('Compare with the live set','قارني بالمشهد الحالي',view);
      button(tr('Walk to the Editing Loft','اذهبي إلى غرفة المونتاج'),()=>select('loft'));
      back();return;
    }
    h(v.view==='frame'?'Viewfinder':'Maryam’s Studio',v.view==='frame'?'عدسة التصوير':'استوديو مريم');
    function cycle(id,label,index){
      return button(label,act(id,()=>{setAction(s,id,(index+1)%3);v.newTake=false}),g);
    }
    if(v.view==='frame')line('Only the game set is in the frame.','تظهر مجسّمات اللعبة وحدها في الإطار.');
    else if(v.newTake)explain('The slate snapped. Your miniature and three clips are ready.','أُغلقت لوحة التصوير. المجسّم واللقطات الثلاث جاهزة.');
    else line('Place props from left to right. Move the camera and try a different light.','ضعي المجسّمات من اليسار إلى اليمين وحرّكي الكاميرا وجرّبي الإضاءة.');
    const g=grid();
    const track=tr(['Left','Centre','Right'],['يسار','وسط','يمين']);
    cycle('track',tr('Tripod · ','الحامل · ')+track[s.track],s.track);
    cycle('light',tr('Softbox · ','الإضاءة · ')+track[s.light],s.light);
    cycle('scene',names[s.scene],s.scene);
    if(v.view==='frame')button(tr('Back to the set','العودة إلى الموقع'),room,g);
    else button(tr('Frame the shot','اضبطي الإطار'),v.actions.frame=view,g);
    for(let i=0;i<3;i++)v.actions['track'+i]=()=>{setAction(s,'track',i);v.newTake=false;save();draw()};
    if(v.view!=='frame'){
      const row=grid();row.classList.add('seeds');
      for(let i=0;i<3;i++){
        const n=s.props.indexOf(i);
        const add=()=>{if(setAction(s,'prop',i)){v.newTake=false;save();draw()}};
        const b=button((n>=0?(n+1)+' · ':'')+props[i],add,row,n>=0?'chosen':'');
        b.disabled=n>=0;
        if(n<0)v.actions['place'+i]=add;
      }
      if(s.props.length)button(tr('Lift last prop','ارفعي آخر مجسّم'),act('undo',()=>{setAction(s,'undo');v.newTake=false}));
    }
    if(s.props.length===3)primary('Snap the slate','أغلقي لوحة التصوير',shoot);
    else delete v.actions.slate;
    if(s.take){
      const row=grid();
      button(tr('See miniature','شاهدي المجسّم'),v.actions.compare=compare,row);
      button(tr('Find Editing Loft','أرشديني إلى المونتاج'),()=>select('loft'),row);
    }
    return;
  }
  h('Editing Loft','غرفة المونتاج');
  if(!s.take){
    line('Place all three props and snap the slate across the hall.','ضعي المجسّمات الثلاثة ثم أغلقي لوحة التصوير في الاستوديو المقابل.');
    primary('Find the studio','أرشديني إلى الاستوديو',()=>select('studio'));
    if(l.poster)button(tr('See theatre poster','شاهدي ملصق المسرح'),()=>select('poster'));
    return;
  }
  const clips=tr(['Wide','Close-up','Pan'],['واسعة','قريبة','متحرّكة']);
  const halt=()=>{v.playing=false;v.confirm=false};
  line('Drag two shots to swap them. Tap one to cue it.','اسحبي لقطة فوق أخرى لتبديلهما، أو المسِيها لعرضها.');
  const row=grid();row.classList.add('seeds','clips');row.dir='ltr';
  const markers=v.markers=l.clips.map((id,i)=>button(clips[id],act('clip'+id,()=>{
    halt();edit(l,'seek',30*i);
  }),row));
  // A drag on either the console or a larger touch control lifts the same
  // film card. Commit on release only. Keyboard swaps use the same history.
  v.dragClip=(e,id,spacing)=>{
    if(!e.isPrimary||e.button!==0||spacing<1||v.drag)return;
    const el=e.currentTarget,start=l.clips.indexOf(id),token=e.pointerId;
    const tile=markers[start],handle=e.clientX;
    el.setPointerCapture(token);
    function move(event){
      if(event.pointerId!==token||(!v.drag&&Math.abs(event.clientX-handle)<6))return;
      halt();play.textContent=playName();
      const to=Math.max(0,Math.min(2,start+(event.clientX-handle)/spacing));
      v.drag={id,to};
      tile.classList.add('lifting');
      const dx=markers[1].offsetLeft-markers[0].offsetLeft;
      tile.style.transform='translateX('+((to-start)*dx)+'px)';
    }
    function finish(event){
      if(event.pointerId!==token)return;
      el.removeEventListener('pointermove',move);
      for(const kind of ['pointerup','pointercancel','lostpointercapture'])el.removeEventListener(kind,finish);
      if(!v.drag)return;
      tile.classList.remove('lifting');tile.style.transform='';
      const end=Math.round(v.drag.to);v.drag=null;
      if(event.type!=='pointerup'||!row.isConnected)return;
      v.drop=true;
      if(start!==end)edit(l,'swap',Math.abs(end-start)===2?2:Math.min(start,end));
      save();draw();
    }
    el.addEventListener('pointermove',move);
    for(const kind of ['pointerup','pointercancel','lostpointercapture'])el.addEventListener(kind,finish);
  };
  markers.forEach((b,i)=>b.onpointerdown=e=>v.dragClip(e,l.clips[i],markers[1].offsetLeft-markers[0].offsetLeft));
  const slider=element('input','',page,'film-strip');
  slider.type='range';slider.min=0;slider.max=89;slider.step=1;slider.dir='ltr';
  slider.setAttribute('aria-label',tr('Scrub film','تصفّحي اللقطات'));
  const label=element('p','',page,'film-count');
  v.progress=()=>{
    const n=Math.floor(l.frame/30);
    slider.value=l.frame;
    markers.forEach((m,j)=>{m.classList.toggle('chosen',j===n);m.setAttribute('aria-pressed',j===n)});
    label.textContent=clips[l.clips[n]]+' · '+tr((l.frame+1)+' / 90','الإطار '+(l.frame+1)+' من 90');
  };
  v.progress();
  slider.oninput=()=>{
    if(v.playing){halt();play.textContent=playName()}
    edit(l,'seek',Number(slider.value));v.progress();
  };
  slider.onchange=save;
  const g=grid();
  button(tr('Swap 1 and 2','بدّلي ١ و٢'),act('swap1',()=>{halt();edit(l,'swap',0)}),g);
  button(tr('Swap 2 and 3','بدّلي ٢ و٣'),act('swap2',()=>{halt();edit(l,'swap',1)}),g);
  button(tr('Undo swap','تراجعي عن التبديل'),act('undo',()=>{halt();edit(l,'undo')}),g).disabled=!l.undo;
  const playName=()=>controls.reduced?tr('Next frame','الإطار التالي'):v.playing?tr('Pause','إيقاف مؤقت'):tr('Play silently','شغّلي بصمت');
  const play=button(playName(),act('play',()=>{
    if(controls.reduced){halt();edit(l,'seek',(l.frame+1)%90)}
    else{v.playing=!v.playing;v.cursor=l.frame===89?0:l.frame}
  }),g,'primary');
  button(l.poster?tr('Replace poster','استبدلي الملصق'):tr('Print theatre poster','اطبعي ملصق المسرح'),act('print',()=>{
    halt();edit(l,'print',null,s.take);v.printed=true;
  }));
  if(l.poster){
    if(v.printed)explain('Your still is in the brass frame downstairs.','صورتكِ في الإطار النحاسي في الطابق السفلي.');
    button(tr('See theatre poster','شاهدي ملصق المسرح'),()=>select('poster'));
    remove();
  }
  button(tr('Find the studio','أرشديني إلى الاستوديو'),()=>select('studio'));
}
