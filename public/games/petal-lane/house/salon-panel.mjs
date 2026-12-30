import {drawerSafe,voices,keepReply,pinReply} from './salon-plan.mjs';

export function salonPanel({p,v,s,atBoard,h,line,grid,tr,button,primary,explain,save,draw,leave,select}){
  // Bound to the same commands as direct taps on the 3D objects.
  v.actions={};
  const act=(name,label,fn,g,cls)=>{v.actions[name]=fn;return button(label,fn,g,cls)};
  const again=()=>{v.stage='glass';v.turn=0;v.selected=-1;draw()};
  const change=id=>()=>{v.friend=id;again()};
  if(atBoard){
    h('The courage board','لوحة الشجاعة');
    if(v.stage==='pin'){
      line('Pressing the little mirror pin into the cork…','نثبّت الدبوس الصغير في اللوحة…');
    }else if(v.selected!==-1){
      const i=v.selected,f=voices[i];
      line(...f.replies[s.pins[i]]);
      explain(f.friend[0]+' · '+f.answer[0],f.friend[1]+' · '+f.answer[1]);
      line('Maryam · '+f.echo[0],'مريم · '+f.echo[1]);
      if(v.stage==='kept')line('Courage is lit. Look in the vanity drawer for your mirror pin.','أضأتِ بتلة الشجاعة. ابحثي عن دبوس المرآة في درج التسريحة.');
      primary('See all pins','كل الدبابيس',()=>{v.selected=-1;v.stage='glass';v.fly=0;draw()});
    }else{
      if(s.draft){
        const {friend:i,line:n}=s.draft;
        line(...voices[i].replies[n]);
        if(s.pins[i]!==-1)line('This replaces your note for '+voices[i].friend[0]+'.','ستحلّ محل رسالتك إلى '+voices[i].friend[1]+'.');
        act('pin',tr('Pin my message','ثبّتي رسالتي'),()=>{
          if(!pinReply(s))return;
          v.selected=i;v.stage='pin';v.fly=0;save();draw();
        },undefined,'primary');
      }else if(!s.pins.some(n=>n>=0)){
        line('A place for three messages. Start at the gold mirror.','هنا مكان لثلاث رسائل. ابدئي عند المرآة الذهبية.');
      }else line('Tap a pinned message to read it again.','المسي رسالة مثبّتة لقراءتها مجدّدًا.');
      const g=grid();
      voices.forEach((f,i)=>{
        if(s.pins[i]!==-1)act('read'+i,tr(...f.friend),()=>{v.selected=i;draw()},g);
      });
      button(tr('Walk to the mirror','إلى المرآة'),()=>select('salon'));
    }
    button(tr('Leave the board','اتركي اللوحة'),leave);
    return;
  }
  h('Confidence Salon','صالون الثقة');
  const f=voices[v.friend];
  if(v.stage==='glass'){
    const friends=grid();friends.style.gridTemplateColumns='repeat(3,minmax(0,1fr))';
    voices.forEach((person,i)=>{
      const b=button(tr(...person.friend),change(i),friends,i===v.friend?'chosen':'');
      b.setAttribute('aria-pressed',String(i===v.friend));
    });
    line(...f.worry);
    const g=grid();
    act('pose',tr('Turn a little','استديري قليلًا'),()=>{v.pose=(v.pose+1)%3;draw()},g);
    act('light',s.lights?tr('Dim the lamps','خفّفي الإضاءة'):tr('Light the lamps','أضيئي المصابيح'),
      ()=>{s.lights=!s.lights;v.lightChange=s.lights;save();draw()},g);
    act('frame',tr('Turn the frame','أديري الإطار'),()=>{v.stage='turn';draw()},undefined,'primary');
    const open=act('drawer',tr('Open vanity drawer','افتحي درج التسريحة'),()=>{
      if(drawerSafe(p)){v.stage='pull';draw()}
    });
    if(!drawerSafe(p)){
      open.disabled=true;
      line('Step back a little to give the drawer room.','ارجعي خطوة ليفتح الدرج بسهولة.');
    }
    if(s.draft)button(tr('Walk to pinboard','إلى لوحة الشجاعة'),()=>select('pins'));
  }else if(['pull','push','drawer'].includes(v.stage)){
    if(s.courage){
      line('Your Courage pin','دبوس الشجاعة الخاص بكِ');
      explain('A little mirror for the kind words you can give yourself.','مرآة صغيرة تذكّركِ بأن تُخاطبي نفسكِ بلطف.');
      line('Maryam · '+f.echo[0],'مريم · '+f.echo[1]);
    }else line('Pin a note on the courage board to find a little hand mirror here.','ثبّتي رسالة على لوحة الشجاعة لتجدي هنا مرآة يد صغيرة.');
    if(v.stage==='drawer')act('shut',tr('Close the drawer','أغلقي الدرج'),()=>{v.stage='push';draw()},undefined,'primary');
  }else if(v.stage==='turn'){
    line('Three notes are unfolding…','تتفتّح ثلاث رسائل…');
  }else if(v.stage==='choose'){
    line(...f.worry);
    f.replies.forEach((reply,i)=>act('slip'+i,tr(...reply),()=>{
      if(!keepReply(s,v.friend,i))return;
      v.stage='reply';v.selected=i;save();draw();
    }));
    button(tr('Back to mirror','العودة للمرآة'),again);
  }else{
    line(...f.replies[v.selected]);
    explain(f.friend[0]+' · '+f.answer[0],f.friend[1]+' · '+f.answer[1]);
    line('Maryam · '+f.echo[0],'مريم · '+f.echo[1]);
    primary('Walk to pinboard','إلى لوحة الشجاعة',()=>select('pins'));
    button(tr('Try another reply','جرّبي ردًّا آخر'),()=>{v.stage='choose';v.selected=-1;draw()});
  }
  button(tr('Leave the mirror','اتركي المرآة'),leave);
}
