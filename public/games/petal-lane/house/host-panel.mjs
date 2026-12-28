// Neither a conversation nor a missed visit changes a guest's progress.
const visits={
  desk:{
    where:['Grand Hall','البهو الكبير'],
    hello:['I drew a little violet flower on my timetable. Shall we pack for art class?', 'رسمت زهرة بنفسجية على جدول الحصص. هل نجهّز حقيبة حصة الرسم؟'],
    hint:['The sketchbook goes in first. My pencil and eraser fit in the pocket.','ضعي دفتر الرسم أولًا. يتّسع الجيب للقلم والممحاة.'],
    action:['Find the schoolbag','اعثري على الحقيبة'],goal:'school'
  },
  kitchen:{
    where:['Maryam’s Kitchen','مطبخ مريم'],
    hello:['The berries smell lovely. I saved you a bowl and a wooden spoon.','ما أطيب رائحة التوت! تركت لكِ وعاءً وملعقة خشبية.'],
    hint:['Put the tray on the island. Pull out the board and stir the fruit into the oats.','ضعي الصينية على الطاولة واسحبي اللوح. اخلطي الفاكهة بالشوفان.'],
    action:['Make breakfast','حضّري الفطور'],goal:'kitchen'
  },
  studio:{
    where:['Maryam’s Studio','استوديو مريم'],
    hello:['I’m framing the first shot. Which prop should the camera see first?', 'أجهّز اللقطة الأولى. أي قطعة نضعها أمام الكاميرا أولًا؟'],
    hint:['Set out three props, then close the slate. We can print our poster across the hall.','رتّبي ثلاث قطع ثم أغلقي لوح التصوير. نستطيع طباعة الملصق في غرفة المونتاج.'],
    action:['Visit the set','زوري موقع التصوير'],goal:'studio'
  }
};
export function hostLabel(id,tr){return tr(...visits[id].where)}
export function hostPanel({v,h,line,primary,button,tr,select,draw,leave,ring}){
  const {id,note}=v,at=visits[id];
  if(note){
    h('Maryam’s note','ملاحظة مريم');
    line('I left a little bell by my letter. Come find me in '+at.where[0]+'.','تركت جرسًا صغيرًا بجوار رسالتي. ستجدينني في '+at.where[1]+'.');
    primary('Find Maryam','اعثري على مريم',()=>select(id));
    button(tr('Ring the bell','دقّي الجرس'),v.ring=()=>{ring();v.rang=true;draw()});
    if(v.rang)line('My violet bag is ready upstairs. You can start without me.','حقيبتي البنفسجية في الطابق الأول. ابدئي من دوني.');
    button(tr('Find the schoolbag','اعثري على الحقيبة'),()=>select('school',true));
  }else{
    h('Maryam','مريم');
    line(...(v.hint?at.hint:at.hello));
    if(!v.hint)primary('Tell me more','أخبريني بالمزيد',()=>{v.hint=true;draw()});
    button(tr(...at.action),()=>select(at.goal,at.goal==='school'));
  }
  button(tr('Skip','تخطّي'),leave);
}
