import {letters,orders,fileLetter} from './letters.mjs';

export function archivePanel({v,data,passage,select,tr,h,primary,line,grid,button,explain,save,draw,leave}){
  h('Lost Letters Archive','أرشيف الرسائل المفقودة');
  const go=stage=>{v.stage=stage;draw()};
  if(v.stage==='ladder'){
    line('The ladder covers the drawer. Slide it along the rail.','السُلّم يحجب الدرج. حرّكيه على السكة.');
    const g=grid();
    for(const dir of [-1,1]){
      const label=dir<0?tr('Slide left','إلى اليسار'):tr('Slide right','إلى اليمين');
      button(label,()=>{v.rail=dir;go('rolling')},g);
    }
  }else if(v.stage==='ready'){
    line('There is a gold bow on the handle.','على المقبض فيونكة ذهبية.');
    primary('Pull the drawer','اسحبي الدرج',()=>go('opening'));
  }else if(v.stage==='drawer'){
    primary('Take the envelope','خذي الظرف',()=>go('lifting'));
  }else if(v.stage==='seal'){
    line('Look closely at the wax. How many stars can you see?','تأمّلي الشمع. كم نجمة ترين؟');
    primary('Break the wax seal','افتحي الختم الشمعي',()=>{
      data.opened=true;data.mark=true;save();go('breaking');
    });
  }else if(v.stage==='read'){
    const letter=letters[v.at];
    line(...letter.note);
    const tabs=grid();tabs.style.gridTemplateColumns='repeat(3,minmax(0,1fr))';
    for(const [key,en,ar] of [['season','Season','الفصل'],['subject','Topic','الموضوع'],['object','Object','الغرض']]){
      const b=button(tr(en,ar),()=>{v.by=data.by=key;v.hint=false;save();draw()},tabs,v.by===key?'chosen':'');
      b.setAttribute('aria-pressed',String(v.by===key));
    }
    if(v.hint)explain('Look for a clue in the letter. Try another tray.','ابحثي عن دليل في الرسالة وجرّبي صينية أخرى.');
    else line('Which tray fits this letter?','أي صينية تناسب الرسالة؟');
    const trays=grid();trays.style.gridTemplateColumns='repeat(3,minmax(0,1fr))';
    // Keep each control directly underneath its matching tray in both languages.
    trays.dir='ltr';
    orders[v.by].forEach((id,i)=>{
      const match=letters[id];
      const b=button(tr(...match[v.by]),()=>{if(fileLetter(v,data,i)){passage.found=true;save()}draw()},trays);
      b.dir=tr('ltr','rtl');
      b.style.borderBottom='5px solid #'+match.tint.toString(16);
    });
  }else if(v.stage==='filed'){
    line(data.filed+' of 3 letters filed.','وضعتِ '+data.filed+' من أصل 3 رسائل في مكانها.');
    if(data.filed<3)primary('Another letter','رسالة أخرى',()=>{
      Object.assign(v,{at:data.filed,lift:0,draw:0,file:0,flap:0,hint:false});go('ready');
    });
    else line('All three are safe. The seal matches the mark at the fountain.','الرسائل الثلاث محفوظة. الختم يطابق علامة النافورة.');
    if(passage.found){
      line('The brass stars on the west shelf have lit up.','أضاءت النجمات النحاسية على الرف الغربي.');
      button(tr('Find the secret shelf','ابحثي عن الرف السرّي'),()=>select('vaultShelf'));
    }
  }else{
    line('Follow the gold bow.','اتبعي الفيونكة الذهبية.');
  }
  button(tr('Leave the archive','مغادرة الأرشيف'),leave);
}
