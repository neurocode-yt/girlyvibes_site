export const tasks=[
  ['Read the timetable','راجعي الجدول'],
  ['Sharpen a pencil','ابرِي قلم رصاص'],
  ['Fill a water bottle','املئي زجاجة الماء'],
];
export function restoreStudy(s){
  return {
    lamp:s?.lamp!==false,
    unzipped:s?.unzipped===true,
    task:Number.isInteger(s?.task)&&tasks[s.task]?s.task:null,
    sticker:['drawer','pocket','suite'].includes(s?.sticker)?s.sticker:'drawer',
  };
}
// Front + handle travel to 1.26 m. Allow for the avatar's 36 cm radius.
// The drawer runs only while controls are paused and closes before walking.
export function canSlide(p,[f,x,z]){
  return p.floor===f&&!p.flight&&(Math.abs(p.x-x-.79)>1.15||p.z-z>1.68||p.z<z);
}
export function studyMotion(){
  let slide=0,zip=0;
  return (dt,open,unzipped,reduce)=>{
    const toward=(v,goal,speed)=>reduce?goal:v+Math.sign(goal-v)*Math.min(Math.abs(goal-v),dt*speed);
    slide=toward(slide,Number(open),2.45);
    zip=toward(zip,Number(unzipped),1.22);
    const ease=t=>t*t*(3-2*t);
    return {slide:.54*ease(slide),slider:Math.min(1,zip*2),lid:-1.91*ease(Math.max(0,2*zip-1))};
  };
}
