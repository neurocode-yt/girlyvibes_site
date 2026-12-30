import {friends,notes,stamps,mailAction,indexOfCard} from './friend-mail.mjs';

export function mailView(){
  return {reading:-1,shelf:false,original:false,first:false,inspect:false};
}

export function postPanel({v,step,data,tr,h,primary,line,grid,button,explain,save,draw,select,leave}){
  const {phase,card,replies}=data.post,desk=step==='post';
  const name=tr(...friends[card.friend].name);
  const count=replies.filter(Boolean).length;
  // Physical hit targets and the accessible controls follow the same steps.
  function act(action,i){
    const index=indexOfCard(card);
    if(!mailAction(data,action,i))return;
    if(action==='unfold')v.inspect=false;
    if(action==='open'){
      v.reading=index;v.first=count===0;v.original=false;
    }
    save();draw();
  }
  v.tap=null;
  function choices(values,key,columns=3){
    const row=grid();
    row.style.gridTemplateColumns='repeat('+columns+',minmax(0,1fr))';
    values.forEach((value,i)=>{
      const selected=card[key]===i;
      const b=button(tr(...value),()=>act(key,i),row,selected?'chosen':'');
      b.setAttribute('aria-pressed',String(selected));
    });
  }
  function goToBox(){
    primary('Walk to my mailbox','اذهبي إلى صندوق بريدي',()=>select('mailbox'));
  }
  function goToDesk(){
    primary('Walk to the writing desk','اذهبي إلى مكتب الكتابة',()=>select('post'));
  }
  function inbox(){
    v.first=false;v.reading=-1;v.shelf=false;draw();
  }
  if(desk){
    if(phase==='writing'){
      h('Write to a friend','اكتبي لصديق');
      line('Choose a story friend and a note.','اختاري صديقًا من القصة ورسالة قصيرة.');
      choices(friends.map(f=>f.name),'friend');
      choices(notes,'note',1);
      primary('Fold the card','اطوي البطاقة',()=>act('fold'));
      v.tap=(hit)=>{if(hit==='paper')act('fold')};
    }else if(phase==='folded'){
      h('For '+name,'إلى '+name);
      const zoom=()=>{v.inspect=!v.inspect;draw()};
      if(v.inspect){
        line(...notes[card.note]);
        primary('Back to stamps','العودة إلى الطوابع',zoom);
        v.tap=hit=>{if(hit==='paper')zoom()};
        return;
      }
      line('Pick a stamp for the envelope.','اختاري طابعًا للظرف.');
      choices(stamps,'stamp');
      if(data.roof.dial.seal){
        const b=button(card.wax?tr('Remove wax rose','أزيلي ختم الوردة'):tr('Press wax rose','اطبعي ختم الوردة'),()=>act('wax'));
        b.setAttribute('aria-pressed',String(card.wax));
      }
      if(card.stamp>=0){
        explain('Ready! Take it to the red mailbox beside the desk.','جاهزة! خذي البطاقة إلى صندوق البريد الأحمر بجانب المكتب.');
        goToBox();
      }
      const tools=grid();
      button(tr('Look closer','نظرة أقرب'),zoom,tools);
      button(tr('Unfold and edit','افتحي البطاقة وعدّليها'),()=>act('unfold'),tools);
      v.tap=(hit,i)=>{
        if(hit==='stamp')act('stamp',i);
        if(hit==='paper')zoom();
      };
    }else{
      h('Friend Post Office','بريد الأصدقاء');
      if(phase==='posted')line('Raise the red flag to send your card.','ارفعي العلم الأحمر لإرسال بطاقتك.');
      else line('A reply from '+name+' is waiting!','ينتظرك ردّ من '+name+'!');
      goToBox();
    }
    return;
  }
  if(v.reading>=0){
    const c=replies[v.reading],f=friends[c.friend];
    const [en,ar]=f.name;
    if(v.original){
      h('To '+en,'إلى '+ar);
      line(...notes[c.note]);
      explain(stamps[c.stamp][0]+' stamp'+(c.wax?' · Wax rose':''),'طابع '+stamps[c.stamp][1]+(c.wax?' · ختم الوردة':''));
    }else{
      h('From '+en,'من '+ar);
      line(...f.replies[c.note]);
      if(v.first)explain('Your Friendship petal lit up! Find this reply in Saved mail.','أضاءت بتلة الصداقة! ستجدين الردّ في البريد المحفوظ.');
    }
    const flip=()=>{v.original=!v.original;draw()};
    button(v.original?tr('Read the reply','اقرئي الردّ'):tr('See my card','شاهدي بطاقتي'),flip);
    v.tap=hit=>{if(hit==='reply')flip()};
    primary('Back to mailbox','العودة إلى الصندوق',inbox);
    return;
  }
  if(v.shelf){
    h('Saved mail · '+count+' / '+replies.length,'البريد المحفوظ · '+count+' / '+replies.length);
    for(const c of replies){
      if(!c)continue;
      button(tr(...friends[c.friend].name)+' · '+tr(...notes[c.note]),()=>{
        v.reading=indexOfCard(c);v.first=false;v.original=false;draw();
      });
    }
    primary('Back to mailbox','العودة إلى الصندوق',inbox);
    return;
  }
  h('My mailbox','صندوق بريدي');
  if(phase==='waiting'){
    explain('You have a reply from '+name+'!','وصل ردّ من '+name+'!');
    primary('Open the mailbox','افتحي صندوق البريد',()=>act('open'));
    v.tap=hit=>{if(hit==='door')act('open')};
  }else if(phase==='posted'){
    line('Lift the flag to send your card to '+name+'.','ارفعي العلم لترسلي بطاقتك إلى '+name+'.');
    primary('Raise the flag','ارفعي العلم',()=>act('raise'));
    v.tap=hit=>{if(hit==='flag')act('raise')};
  }else if(phase==='folded'&&card.stamp>=0){
    line('Your card for '+name+' is ready. Push it through the slot.','بطاقتك إلى '+name+' جاهزة. أدخليها في الفتحة.');
    primary('Post my card','أرسلي بطاقتي',()=>act('post'));
    v.tap=hit=>{if(hit==='outgoing')act('post')};
  }else{
    if(phase==='folded')line('Add a stamp at the writing desk.','أضيفي طابعًا على مكتب الكتابة.');
    else if(count===0)line('Write your first card at the desk beside me.','اكتبي بطاقتك الأولى على المكتب المجاور.');
    goToDesk();
  }
  if(count)button(tr('Saved mail','البريد المحفوظ')+' · '+count+' / '+replies.length,()=>{v.shelf=true;draw()});
  if(phase==='waiting')button(tr('Read it later','سأقرأه لاحقًا'),leave);
}
