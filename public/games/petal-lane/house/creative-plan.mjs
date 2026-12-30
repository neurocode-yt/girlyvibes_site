// The radio, set, editing room and lower theatre frame use separate guest
// records. A printed poster is an immutable recipe for one frame, not a URL.
export const creativeSpots={
  talks:[0,-18.1,7.44],studio:[2,18.35,10.38],loft:[2,20.05,-.7],poster:[-1,-17.35,6.28],
};
export const creativeTitles={
  talks:['Girly Talks','جلسة بنات'],studio:['Maryam’s Studio','استوديو مريم'],
  loft:['Editing Loft','غرفة المونتاج'],poster:['Theatre poster','ملصق المسرح'],
};
export const within=(p,id)=>{
  switch(id){
    case 'talks':return p.floor===0&&p.x< -13.6&&p.z>4&&p.z<13.2;
    case 'studio':return p.floor===2&&p.x>12.4&&p.z>7.7;
    case 'loft':return p.floor===2&&p.x>16.75&&p.z> -2&&p.z<5;
    case 'poster':return p.floor===-1&&p.x< -12&&p.z>6.55&&p.z<12;
  }
  return false;
};
// [x,z,width,depth] and [x,z,rotation] in the common house frame.
export const partitions={
  talks:{segments:[[-18.7,4,10.2,.26],[-13.6,6.73,.26,5.46],[-13.6,12.68,.26,1.04],
    [-21.7,13.2,4.2,.26],[-15.24,13.2,3.28,.26]],doors:[[-13.6,10.81,Math.PI/2],[-18.24,13.2,0]]},
  loft:{segments:[[20.24,-2,7,.26],[16.75,-.48,.26,3.04],[16.75,4.36,.26,1.28],
    [18.02,5,2.54,.26],[22.86,5,1.74,.26]],doors:[[16.75,2.38,-Math.PI/2],[20.64,5,0]]},
  studio:{segments:[[12.4,8.99,.26,2.58],[12.4,14.89,.26,3.82],
    [14.7,7.7,4.6,.26],[21.75,7.7,4.1,.26]],doors:[[12.4,11.63,-Math.PI/2],[18.35,7.7,Math.PI]]},
};
export function guardCreative(block,rise){
  for(const [id,{segments}] of Object.entries(partitions)){
    for(const row of segments)block(...row,creativeSpots[id][0]*rise,rise);
  }
  block(-18.72,4.88,4.33,1.6,0,4.28);
  block(-20.25,8.12,1.74,1.85,0,1.73);
  block(-16.04,7.3,2.63,1.36,0,2);
  block(20.05,-.83,5.3,1.86,2*rise,3.24);
  block(18.35,14.42,6.92,3.18,2*rise,4.12);
  block(18.35,10.38,3.82,1.31,2*rise,2);
  for(const side of [-1,1])block(18.35+side*3.55,12.74,1.18,1.24,2*rise,3.76);
  block(22.82,9.45,1.54,2.92,2*rise,2.21);
  block(-17.35,6.07,6.3,.68,-rise,4.58);
}

const validIndex=i=>[0,1,2].includes(i);
const order=a=>Array.isArray(a)&&a.every(validIndex)&&a.length<=3&&new Set(a).size===a.length;
export const talksSave=raw=>({station:validIndex(raw?.station)?raw.station:null,
  cushion:validIndex(raw?.cushion)?raw.cushion:0,fire:raw?.fire!==false});
function setSave(raw){
  return {track:validIndex(raw?.track)?raw.track:1,light:validIndex(raw?.light)?raw.light:1,
    scene:validIndex(raw?.scene)?raw.scene:0,props:order(raw?.props)?raw.props.slice():[]};
}
const shot=raw=>order(raw?.props)&&raw.props.length===3?setSave(raw):null;
export const studioSave=raw=>({...setSave(raw),take:shot(raw?.take)});
const permutation=a=>order(a)&&a.length===3;
export function loftSave(raw){
  const printed=raw?.poster,take=shot(printed?.take);
  const poster=take&&Number.isInteger(printed.frame)&&printed.frame>=0&&printed.frame<=89?{take,frame:printed.frame}:null;
  return {clips:permutation(raw?.clips)?raw.clips.slice():[0,1,2],
    undo:permutation(raw?.undo)?raw.undo.slice():null,
    frame:Number.isInteger(raw?.frame)&&raw.frame>=0&&raw.frame<=89?raw.frame:0,
    poster,print:raw?.print===true||!!poster};
}
export const sceneFrame=s=>s.clips[Math.floor(s.frame/30)]*30+s.frame%30;
export function setAction(s,cmd,i){
  if(cmd==='prop'&&validIndex(i)&&!s.props.includes(i))s.props.push(i);
  else if(cmd==='undo'&&s.props.length)s.props.pop();
  else if(['scene','light','track'].includes(cmd)&&validIndex(i))s[cmd]=i;
  else if(cmd==='slate'&&s.props.length===3)s.take=setSave(s);
  else return false;
  return true;
}
export function edit(s,cmd,value,take){
  if(cmd==='swap'&&validIndex(value)){
    s.undo=s.clips.slice();
    // The third pair exchanges the two ends in a single drag.
    const i=value===2?0:value,j=value===2?2:i+1;
    [s.clips[i],s.clips[j]]=[s.clips[j],s.clips[i]];
  }else if(cmd==='undo'&&s.undo){s.clips=s.undo;s.undo=null}
  else if(cmd==='seek'&&Number.isInteger(value)&&value>=0&&value<=89)s.frame=value;
  else if(cmd==='print'&&shot(take)){s.poster={take:shot(take),frame:sceneFrame(s)};s.print=true}
  else if(cmd==='remove'&&s.poster)s.poster=null;
  else return false;
  return true;
}
