// The original three discovery flags are the source of truth; no second
// reward counter or new collection is needed. Each profile owns its switch.
export const constellationMarks=[
  ['fountain','Fountain Court','فناء النافورة'],
  ['archive','Lost Letters','الرسائل المفقودة'],
  ['telescope','Telescope','التلسكوب'],
];
export function constellationProgress(data){
  const marks=[data.court?.mark===true,data.archive?.mark===true,data.bow===true||data.roof?.links===7];
  const count=marks.filter(Boolean).length;
  return {marks,count,unlocked:count===3,lit:count===3&&data.constellationOn!==false};
}
export function setConstellation(data,on){
  if(!constellationProgress(data).unlocked||typeof on!=='boolean')return false;
  data.constellationOn=on;return true;
}
export function constellationPanel({data,tr,line,button,grid,explain,save,draw,select}){
  const {marks,count,unlocked,lit}=constellationProgress(data);
  line('Constellation lamp · '+count+'/3 stars','مصباح الكوكبة · '+count+'/3 نجمات');
  const g=grid();
  constellationMarks.forEach(([id,en,ar],i)=>{
    const b=button((marks[i]?'✦ ':'☆ ')+tr(en,ar),()=>select(id),g);
    b.setAttribute('aria-label',tr(en+(marks[i]?' · Found':' · Not found'),ar+(marks[i]?' · تم العثور عليها':' · لم تُكتشف بعد')));
  });
  if(!unlocked){
    explain('Find all three matching marks to light the brass lamp on your desk.','اعثري على العلامات الثلاث المتطابقة لإضاءة المصباح النحاسي على مكتبك.');
    return;
  }
  const b=button(lit?tr('Switch constellation lamp off','أطفئي مصباح الكوكبة'):tr('Switch constellation lamp on','أضيئي مصباح الكوكبة'),()=>{
    if(setConstellation(data,!lit)){save();draw()}
  });
  b.setAttribute('aria-pressed',String(lit));
}
