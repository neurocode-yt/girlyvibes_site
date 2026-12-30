// The miniature day borrows the room lights. It never advances the valley
// clock, moves objects, spends items or changes the school timetable.
export const moments=[
  {minute:420,name:['Morning','الصباح'],choices:[
    ['Water a plant','أسقي نبتة','A fresh leaf catches the first drops.','تتلقّى ورقة جديدة أولى القطرات.'],
    ['Check my bag','أتفقّد حقيبتي','The pencil case slips into the front pocket.','تستقرّ المقلمة في الجيب الأمامي.'],
  ]},
  {minute:960,name:['Afternoon','بعد الظهر'],choices:[
    ['Sketch a flower','أرسم زهرة','One more petal and the flower is ready.','بتلة أخيرة وتكتمل الزهرة.'],
    ['Read a story','أقرأ قصة','A ribbon marks the page for tomorrow.','شريط صغير يحفظ مكان الصفحة للغد.'],
  ]},
  {minute:1200,name:['Evening','المساء'],choices:[
    ['Lay out clothes','أجهّز ملابسي','Tomorrow’s outfit hangs beside the bed.','ملابس الغد معلّقة بجوار السرير.'],
    ['Write a note','أكتب رسالة','A little heart seals a note for a friend.','قلب صغير يختم رسالة لصديقة.'],
  ]},
];
export const routineSave=raw=>moments.map((_,i)=>Array.isArray(raw)&&[0,1].includes(raw[i])?raw[i]:null);
export function openRoutine(plan,from){
  return {from,slot:Math.max(0,plan.indexOf(null)),replaying:false,paused:false,seconds:0};
}
export function pickMoment(plan,v,choice){
  if(v.replaying||![0,1].includes(choice)||!moments[v.slot])return false;
  plan[v.slot]=choice;
  const next=plan.indexOf(null);
  if(next>=0)v.slot=next;
  return true;
}
export function replay(plan,v,still){
  if(plan.length!==moments.length||!moments.every((_,i)=>[0,1].includes(plan[i])))return false;
  Object.assign(v,{slot:0,replaying:true,paused:still,seconds:0});
  return true;
}
export function advanceRoutine(v,dt,still,manual=false){
  if(!v?.replaying)return false;
  if(!manual){
    if(v.paused)return false;
    if(still){v.paused=true;return true}
    v.seconds+=dt;
    if(v.seconds<4)return false;
  }
  v.seconds=0;
  if(v.slot===moments.length-1){v.replaying=false;v.paused=false}
  else v.slot++;
  return true;
}
