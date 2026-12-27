// The north wall is the back of the post office. Both doorways lead to
// the public gallery and are usable without completing either activity.
export const salonSpots={salon:[1,16.43,10.06],pins:[1,21.24,10.01]};
export const gateX=12.94,doors=[11.69,14.76],opening=2.22;
export const returns=[[9.52,doors[0]-opening/2],[doors[0]+opening/2,doors[1]-opening/2],[doors[1]+opening/2,16.89]];
export const inSalon=p=>p.floor===1&&!p.flight&&p.x>gateX&&p.z>9.52&&p.z<16.89;
export function guardSalon(block,rise){
  for(const [a,b] of returns)block(gateX,(a+b)/2,.32,b-a,rise,rise);
  block(16.43,10.16,3.89,.916,rise,3.81);
  block(21.24,10.15,3.94,.89,rise,3.57);
  block(21.91,15.76,2.72,1.27,rise,1.24,false);
  block(23.1,13.13,1.13,1.41,rise,2.21);
}
export function bySalon(p,id){
  const [,x,z]=salonSpots[id];
  return inSalon(p)&&p.z>=11.12&&p.z-z<=3.06&&Math.abs(p.x-x)<(id==='salon'?1.39:1.81);
}

export const voices=[
  {friend:['Lina','لينا'],worry:['“What if I forget my lines on stage?”','«ماذا لو نسيت كلامي على المسرح؟»'],
    replies:[
      ['We can rehearse the first line together.','ممكن نتمرّن معًا على أول جملة.'],
      ['I’ll smile at you from the front row.','سأبتسم لك من الصف الأول.'],
      ['It’s okay to pause and start again.','عادي تتوقّفي لحظة وتبدئي من جديد.']],
    answer:['I’ll look for you when the curtains open!','سأبحث عنك عندما تُفتح الستارة!'],
    echo:['You can take your time, too.','وأنتِ أيضًا خذي وقتكِ.']},
  {friend:['Noor','نور'],worry:['“I’m new here. Who will I sit with?”','«أنا جديدة هنا. مع من سأجلس؟»'],
    replies:[
      ['I saved you a seat beside me.','تركت لك مقعدًا بجانبي.'],
      ['Shall we meet the others together?','هل نتعرّف على الباقين معًا؟'],
      ['We can just draw quietly if you like.','نقدر نرسم بهدوء لو تحبّي.']],
    answer:['Thanks for making room for me.','شكرًا لأنكِ وجدتِ لي مكانًا.'],
    echo:['There’s a place for you here, too.','ولكِ أنتِ أيضًا مكان هنا.']},
  {friend:['Hana','هنا'],worry:['“I spilled paint on my picture.”','«سكبت ألوانًا على رسمتي.»'],
    replies:[
      ['I can help you clean up.','ممكن أساعدك في التنظيف.'],
      ['Could that splash become a flower?','ممكن نحوّل البقعة إلى زهرة؟'],
      ['I’ll stay while you decide what to do.','سأبقى معكِ حتى تختاري ماذا تفعلين.']],
    answer:['I think I’ll try one more brushstroke.','أظن أنني سأجرّب لمسة أخرى بالفرشاة.'],
    echo:['Your next try can be different, too.','وأنتِ أيضًا تقدرين أن تجرّبي بطريقة أخرى.']},
];
const valid=i=>Number.isInteger(i)&&i>=0&&i<3;
export function restoreSalon(raw){
  const pins=voices.map((_,i)=>valid(raw?.pins?.[i])?raw.pins[i]:-1);
  const draft=raw?.draft;
  return {pins,lights:raw?.lights!==false,courage:raw?.courage===true||pins.some(valid),
    draft:valid(draft?.friend)&&valid(draft?.line)?{friend:draft.friend,line:draft.line}:null};
}
export function keepReply(salon,friend,line){
  if(!valid(friend)||!valid(line))return false;
  salon.draft={friend,line};
  return true;
}
export function pinReply(salon){
  const note=salon.draft;
  if(!valid(note?.friend)||!valid(note?.line))return false;
  salon.pins[note.friend]=note.line;
  salon.courage=true;salon.draft=null;return true;
}
export function salonView(){
  return {friend:0,stage:'glass',selected:-1,pose:0,turn:0,fly:0,slide:0};
}
export function drawerSafe(p){
  const [,x,z]=salonSpots.salon;
  return Math.abs(p.x-x)>1.38||p.z-z>=1.59;
}
// Alternate the directions of the drawer while the player stays at the vanity.
export function stepSalon(v,dt,reduced){
  if(v.stage==='pull'||v.stage==='push'){
    const opening=v.stage==='pull',end=+opening;
    v.slide=reduced?end:Math.max(0,Math.min(1,v.slide+(opening?1:-1)*dt*1.61));
    if(v.slide!==end)return false;
    v.stage=opening?'drawer':'glass';return true;
  }
  const key=v.stage==='turn'?'turn':v.stage==='pin'?'fly':null;
  if(!key)return false;
  v[key]=reduced?1:Math.min(1,v[key]+dt*(key==='turn'?.91:1.15));
  if(v[key]<1)return false;
  v.stage=key==='turn'?'choose':'kept';return true;
}
