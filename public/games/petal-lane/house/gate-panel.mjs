import {gateAction} from './gate-plan.mjs';

export function gatePanel({s,v,tr,h,line,primary,grid,button,explain,draw,save,controls,leave}){
  const actions=v.actions={};
  const go=view=>()=>{v.view=view;v.locked=false;v.wave=false;draw()};
  function act(id){
    return actions[id]=()=>{
      if(!gateAction(s,v,id))return;
      if(id==='bell')controls.bell();
      if(!['key','bell'].includes(id))save();
      draw();
    };
  }
  const back=()=>button(tr('Back to the gate','العودة إلى البوابة'),go('gate'));
  if(v.view==='castle'||v.view==='entrance'){
    const far=v.view==='castle';
    h('The castle crest','شعار القصر');
    line('Turn the bronze bow at the gate or tap the bow above the doors.','أديري الفيونكة البرونزية عند البوابة أو المسِي الفيونكة فوق البابين.');
    const turn=act('bow');actions.entry=turn;
    primary(...(s.bow?['Turn the bow back','أعيدي الفيونكة']:['Light the crest','أضيئي الشعار']),turn);
    button(far?tr('Closer to the doors','اقتربي من البابين'):tr('See the castle','شاهدي القصر'),go(far?'entrance':'castle'));
    if(s.bow)explain('The heart is lit.','أضاء القلب.');
    back();return;
  }
  if(v.view==='window'||v.view==='peek'){
    if(v.view==='window'){
      h('A wave from upstairs','تحية من النافذة');
      line('The ribbon caught Maryam’s eye. Look behind the curtain!','لاحظت مريم الشريط. انظري خلف الستارة!');
      primary('See the ribbon','شاهدي الشريط',go('lanterns'));
    }else{
      h('Through the heart','من ثقب القلب');
      line('There’s a ribbon in the saddle pouch. Pick a lantern for it.','ستجدين شريطًا في حقيبة الدراجة. اختاري له فانوسًا.');
      primary('Visit the bike stand','اذهبي إلى حامل الدراجة',go('bike'));
    }
    back();return;
  }
  if(v.view==='bike'){
    h('The bike stand','حامل الدراجة');
    primary(...(s.stand?['Fold the stand','اطوي الحامل']:['Lower the stand','أنزلي الحامل']),act('stand'));
    if(s.stand){
      button(s.pouch?tr('Close the saddle pouch','أغلقي حقيبة الدراجة'):tr('Open the saddle pouch','افتحي حقيبة الدراجة'),act('pouch'));
      if(s.pouch&&s.ribbon==='pouch')primary('Take the ribbon','خذي الشريط',act('take'));
      if(s.pouch&&s.ribbon==='hand')button(tr('Put the ribbon back','أعيدي الشريط'),act('put'));
    }else line('Lower the stand to reach the saddle pouch.','أنزلي الحامل لتفتحي حقيبة الدراجة.');
    if(s.ribbon!=='pouch')primary('Choose a lantern','اختاري فانوسًا',go('lanterns'));
    back();return;
  }
  if(v.view==='lanterns'){
    h('Lanterns at the arch','فوانيس القوس');
    if(s.ribbon==='hand'){
      line('Tap a lantern to tie your ribbon.','المسي فانوسًا لربط شريطكِ.');
      const row=grid();row.dir='ltr';
      button(tr('Rose lantern','فانوس الورد'),act('west'),row);
      button(tr('Mint lantern','فانوس النعناع'),act('east'),row);
    }else if(s.ribbon==='pouch'){
      primary('Find the ribbon','ابحثي عن الشريط',go('bike'));
    }else{
      line(...(s.ribbon==='west'?['Tied to the rose lantern.','الشريط على فانوس الورد.']:['Tied to the mint lantern.','الشريط على فانوس النعناع.']));
      primary('Untie my ribbon','فكّي الشريط',act('untie'));
      actions[s.ribbon]=actions.untie;
      button(tr('Watch the curtain again','شاهدي الستارة مجددًا'),()=>{v.view='window';v.wave=true;draw()});
    }
    back();return;
  }
  h('Rose Walk','طريق الورد');
  const row=grid();
  button(s.latch?tr('Close the latch','أغلقي المزلاج'):tr('Pull the latch','اسحبي المزلاج'),act('latch'),row);
  button(tr('Heart keyhole','ثقب القلب'),act('key'),row);
  button(s.bow?tr('Turn the bow back','أعيدي الفيونكة'):tr('Turn the bronze bow','أديري الفيونكة البرونزية'),act('bow'),row);
  button(tr('Ring the bell','اقرعي الجرس'),act('bell'),row);
  if(v.locked)explain('Pull the latch to open the peephole.','اسحبي المزلاج ليفتح ثقب القلب.');
  else if(v.ring)explain('Someone upstairs heard the bell.','سمع أحدهم الجرس في الأعلى.');
  else if(s.bow)explain('The bow points to the bike stand.','تشير الفيونكة إلى حامل الدراجة.');
  primary('Visit the bike stand','اذهبي إلى حامل الدراجة',go('bike'));
  button(tr('See the castle','شاهدي القصر'),go('castle'));
  button(tr('Choose a lantern','اختاري فانوسًا'),go('lanterns'));
  button(tr('Keep walking','تابعي السير'),leave);
}
