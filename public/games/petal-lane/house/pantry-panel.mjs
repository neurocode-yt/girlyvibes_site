import {hasSpace,linens} from './pantry-plan.mjs';

export function pantryPanel({p,data,editor,h,line,grid,tr,button,primary,explain,save,draw,leave}){
  h('The china cupboard','خزانة الأواني');
  const g=grid(),room=data.pantry;
  function move(id,on,off){
    const obj=id==='window'?room:editor;
    const b=button(tr(...(obj[id]?off:on)),()=>{
      editor.blocked=!obj[id]&&!hasSpace(p,id);
      if(!editor.blocked){
        obj[id]=!obj[id];editor.detail=id;
        if(id==='window')save();
      }
      draw();
    },g);
    b.setAttribute('aria-expanded',String(!!obj[id]));
  }
  move('door',['Open cupboard','افتحي الخزانة'],['Close cupboard','أغلقي الخزانة']);
  move('drawer',['Slide out drawer','اسحبي الدرج'],['Shut drawer','أغلقي الدرج']);
  move('window',['Open window','افتحي النافذة'],['Close window','أغلقي النافذة']);
  button(tr('See the whole bay','شاهدي الركن كاملًا'),()=>{editor.detail='bay';editor.blocked=false;draw()},g);
  if(editor.blocked)explain('Step back from the handles before opening them.','ابتعدي عن المقابض قبل الفتح.');
  else if(editor.drawer){
    const tray=data.items.tray;
    if(tray.held||tray.room!=='kitchen'){
      line('Bring the tray back to the island to change the napkin.','أعيدي الصينية لطاولة المطبخ لتغيير المنديل.');
    }else{
      line('Choose a napkin for the breakfast tray.','اختاري منديلًا لصينية الفطور.');
      const cloths=grid();
      cloths.style.gridTemplateColumns='repeat(3,minmax(0,1fr))';
      const names=tr(['Lilac','Rose','Mint'],['ليلكي','وردي','نعناعي']);
      linens.forEach((id,i)=>{
        const active=room.linen===id;
        const b=button(names[i],()=>{room.linen=id;editor.detail='drawer';save();draw()},cloths,active?'chosen':'');
        b.style.borderBottom='5px solid '+['#b79ae6','#ed87aa','#61bba9'][i];
        b.setAttribute('aria-pressed',String(active));
      });
    }
  }else if(editor.door)line('The cups are tucked behind the little brass rails.','الأكواب محفوظة خلف الحواجز النحاسية الصغيرة.');
  primary('Done','تم',leave);
}
