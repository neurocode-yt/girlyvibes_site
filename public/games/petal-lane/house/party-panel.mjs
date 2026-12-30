import {company,drinks,sweets,order,request,offer,clearPlace} from './party-plan.mjs';

const flowers=[['Roses','ورد'],['Buttercups','حوذان'],['Violets','بنفسج']];
export function partyPanel(ctx,act,view,quiet){
  const {data,v,h,line,tr,grid,button,primary,explain,draw,controls}=ctx;
  const s=data.ball,i=v.table,t=s.places[i],n=order(t,i),state=request(s,i);
  const [en,ar]=company[i],drink=drinks[n],sweet=sweets[1-n];
  h(en+'’s table','طاولة '+ar);
  const seats=grid();seats.dir='ltr';
  company.forEach((name,j)=>{
    const b=button(tr(...name),()=>{v.table=j;v.pour=v.toast=0;draw()},seats,i===j?'chosen':'');
    b.setAttribute('aria-pressed',String(i===j));
  });
  if(t.served){
    if(s.party)explain('“Thank you! The flowers are beautiful.”','«شكراً لكِ! الزهور جميلة.»');
    else explain('A little gold heart marks the place you set.','قلب ذهبي صغير يزيّن المكان الذي جهّزتِه.');
    if(s.party&&s.places.every(t=>t.served))line('Both guests have their treats. Two gold hearts shine on the tables.',
      'وصلت الضيافة إلى كلتا الضيفتين. يضيء قلب ذهبي على كل طاولة.');
    primary('Set a fresh place','جهّزي الطاولة من جديد',act('clear',()=>{clearPlace(s,i);v.toast=0}));
  }else{
    if(s.party)line('“May I have '+drink[0].toLowerCase()+' and a '+sweet[0].toLowerCase()+'?”',
      '«هل يمكنني الحصول على '+drink[1]+' و'+sweet[1]+'؟»');
    else line(en+'’s place card · '+drink[0]+' · '+sweet[0],'بطاقة '+ar+' · '+drink[1]+' · '+sweet[1]);
    function choices(field,names,hit){
      const row=grid();
      const set=j=>{t[field]=j;if(field==='drink')v.pour=1};
      names.forEach((name,j)=>{
        const b=button(tr(...name),act(field+j,()=>set(j)),row,t[field]===j?'chosen':'');
        b.setAttribute('aria-pressed',String(t[field]===j));
      });
      act(hit+i,()=>set((t[field]+1)%names.length));
    }
    choices('drink',drinks,'cup');choices('sweet',sweets,'plate');
    const f=s.flowers[i];
    button(f<0?tr('Add flowers','أضيفي الزهور'):
      tr('Change flowers · '+flowers[f][0],'غيّري الزهور · '+flowers[f][1]),
      act('vase'+i,()=>s.flowers[i]=(f+1)%3));
    if(state==='party')primary('Start party','ابدئي الحفلة',act('party',()=>s.party=true));
    else if(state==='ready'){
      primary('Serve '+en,'قدّمي الضيافة إلى '+ar,act('welcome'+i,()=>{
        if(offer(s,i)){v.pour=0;v.toast=1;controls.bell()}
      }));
    }else if(state==='flowers')explain('Add a bouquet for '+en+'.','أضيفي باقة من الزهور من أجل '+ar+'.');
    else if(state==='drink')explain('Fill the cup with '+drink[0].toLowerCase()+'.','املئي الفنجان بـ'+drink[1]+'.');
    else explain('Put the '+sweet[0].toLowerCase()+' on the plate.','ضعي '+sweet[1]+' على الطبق.');
  }
  button(tr('Back to the ballroom','عودي إلى القاعة'),()=>{v.pour=v.toast=0;view('room')});
  quiet();
}
