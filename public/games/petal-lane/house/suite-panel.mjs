import {fabrics,furniture,swap} from './suite-plan.mjs';
import {themes,litIndices,petalMask} from './petals.mjs';
import {badge} from './petal-panel.mjs';

const souvenirs=[
  ['Heart charm','تعليقة القلب'],['Mirror pin','دبوس المرآة'],['Letter','رسالة'],['Print','ملصق'],
  ['Lantern','فانوس'],['Style sketch','رسمة الأناقة'],['Brass lens','عدسة نحاسية'],['Quilt square','قطعة لحاف']
];
export function suitePanel({v,data,h,tr,line,button,grid,primary,draw,save,leave,select,show}){
  const s=data.decor,a=v.actions={};
  function change(fn){return ()=>{fn();save();draw()}}
  const go=view=>()=>{v.view=view;draw()};
  if(v.view==='basin'){
    h('Rosewater vanity','مغسلة الورد');
    line('Turn the brass tap. Close the plug to fill the bowl.','أديري الصنبور النحاسي وأغلقي السدّادة لملء الحوض.');
    primary(...(v.tap?['Turn off tap','أغلقي الصنبور']:['Turn on tap','افتحي الصنبور']),a.tap=()=>{v.tap=!v.tap;draw()});
    button(v.plug?tr('Drain the bowl','افرغي الحوض'):tr('Close the plug','أغلقي السدّادة'),a.plug=()=>{v.plug=!v.plug;draw()});
    button(tr('Find my window nook','اعثري على ركن النافذة'),()=>select('alcove'));
    button(tr('Done','تم'),leave);return;
  }
  const mask=petalMask(data),count=litIndices(mask).length;
  if(v.view==='keepsakes'){
    h('My eight keepsakes','ذكرياتي الثماني');
    const row=grid();
    themes.forEach(([en,ar],i)=>{
      const earned=!!(mask&(1<<i));
      const b=button(earned?tr(...souvenirs[i]):tr(en,ar),a['gift'+i]=()=>{v.gift=i;draw()},row,i===v.gift?'chosen':'');
      b.prepend(badge(i,earned));b.setAttribute('aria-pressed',String(i===v.gift));
    });
    if(v.gift!==undefined){
      const i=v.gift,theme=tr(themes[i][0],themes[i][1]);
      line(theme+' · '+souvenirs[i][0],theme+' · '+souvenirs[i][1]);
      const id=['school','salon','post','studio','lanterns','braids','telescope','nursery'][i];
      button(tr('Visit activity','اذهبي للنشاط'),()=>select(id));
    }
    button(tr('Back to the window','العودة إلى النافذة'),go('layout'));return;
  }
  h('My window nook','ركن نافذتي');
  if(v.piece==null){
    line('Choose a piece, then tap where it should go.','اختاري قطعة ثم المسِي مكانها الجديد.');
  }else line('Move the '+furniture[v.piece][0].toLowerCase()+' to…','انقلي '+furniture[v.piece][1]+' إلى…');
  const choices=grid();
  s.order.forEach((id,i)=>{
    const pick=a['bay'+i]=()=>{
      if(v.piece==null)v.piece=id;
      else{if(swap(s,v.piece,i))save();v.piece=null}
      draw();
    };
    const b=button((i+1)+' · '+tr(...furniture[id]),pick,choices,id===v.piece?'chosen':'');
    b.setAttribute('aria-pressed',String(id===v.piece));
  });
  if(v.piece!=null)button(tr('Cancel move','ألغِي النقل'),()=>{v.piece=null;draw()},choices);
  else button(tr('Keepsakes','الذكريات')+' · '+count+'/8',go('keepsakes'),choices);
  const colors=grid();
  fabrics.forEach(([en,ar,c],i)=>{
    const b=button(tr(en,ar),change(()=>s.color=i),colors,s.color===i?'chosen':'');
    b.style.borderBottom='6px solid #'+c.toString(16);
    b.setAttribute('aria-pressed',String(s.color===i));
  });
  button(s.lamp?tr('Dim the window lights','خفّفي ضوء النافذة'):tr('Light the window','أضيئي النافذة'),a.lamp=change(()=>s.lamp=!s.lamp));
  button(tr('Bedside planner','مفكرة السرير'),()=>show('routine'));
  button(tr('Find the vanity','اعثري على المغسلة'),()=>select('vanity'));
  button(tr('Done','تم'),leave);
}
