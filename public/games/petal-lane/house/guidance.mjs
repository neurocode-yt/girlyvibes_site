import {directions} from './directions.mjs';
import {levels,spots} from './layout.mjs';
import {byRoom,roomAt} from './floorplan.mjs';

// Directions use the camera's forward axis. Language changes the words,
// never which side of the screen counts as left.
const turns=[
  ['Straight ahead','إلى الأمام'],
  ['Bear right','اتّجهي قليلًا يمينًا'],
  ['Turn right','انعطفي يمينًا'],
  ['Sharp right','انعطفي بحدّة يمينًا'],
  ['Turn around','استديري للخلف'],
  ['Sharp left','انعطفي بحدّة يسارًا'],
  ['Turn left','انعطفي يسارًا'],
  ['Bear left','اتّجهي قليلًا يسارًا']
];
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
const radians=Math.PI/180;
function sector(angle,previous){
  // Hold the instruction a few degrees across a boundary. In particular,
  // crossing +180/-180 must never make "turn around" change sides.
  const a=Math.abs(angle)/radians;
  const band=a<16?0:a<63?1:a<113?2:a<148?3:4;
  const candidate=angle<0&&band?8-band:band;
  if(previous!=null&&candidate!==previous){
    const last=Math.min(previous,8-previous),bounds=[0,16,63,113,148,180];
    if((!last||last===4||(previous>4)===(angle<0))&&a>bounds[last]-5&&a<bounds[last+1]+5)return previous;
  }
  return candidate;
}

function hint(p,id,leg,tr){
  if(p.floor===0&&!p.flight&&p.z>17&&leg!=='terrace'&&(spots[id][0]!==0||spots[id][2]<17)){
    return tr('Enter the Grand Hall','ادخلي البهو الكبير');
  }
  if(leg==='stairs')return tr('Take the stairs to Rose Bridge','اصعدي السلّم إلى جسر الورد');
  if(leg==='lift')return tr('Walk to the east lift','توجّهي إلى المصعد الشرقي');
  if(leg==='secret')return tr('Go through the open bookcase','مرّي عبر خزانة الكتب المفتوحة');
  if(leg==='terrace')return tr('Follow the garden ramp','اتبعي منحدر الحديقة');
  if(p.flight){
    const to=p.flight.level+Number(leg==='up');
    const [,en,ar]=levels[to+1];
    return leg==='up'?tr('Go up to '+en,'اصعدي إلى '+ar):tr('Go down to '+en,'انزلي إلى '+ar);
  }
  if(id==='garden')return tr('Walk through the garden gate','اخرجي من بوابة الحديقة');
  const room=byRoom[id]||byRoom[{
    pins:'salon',mailbox:'post',vaultShelf:'archive',storyShelf:'library',waltz:'ballroom',
    bed:'suite',alcove:'suite',tea:'suite',pavilion:'swing',table1:'cafe',table2:'cafe',table3:'cafe'
  }[id]];
  if(room&&roomAt(p)!==room){
    const number=String(room.number).padStart(2,'0');
    const [x,z]=room.door;
    return Math.hypot(p.x-x,p.z-z)<4&&['dream','calm','archive','kitchen','nursery'].includes(id)?
      tr('Go through doorway ','اعبري المدخل رقم ')+number:tr('Head for floor sign ','توجّهي إلى اللوحة الأرضية ')+number;
  }
  if(id==='dream')return tr('Walk to the art table','توجّهي إلى طاولة الرسم');
  if(id==='calm')return tr('Walk to the aquarium','توجّهي إلى حوض السمك');
  if(id==='school')return tr('Find the violet schoolbag','ابحثي عن الحقيبة البنفسجية');
  if(id==='desk')return tr('Walk to the writing desk','اقتربي من مكتب الكتابة');
  if(id==='guest')return tr('Approach the kitten','اقتربي من القطة');
  return tr('Tap Face path, then walk forward','اضغطي على «اتّجهي للمسار» ثم تقدّمي');
}

export function houseGuide(plan){
  const seek=directions(plan);
  let previous,key;
  return (p,id,near,tr)=>{
    const targetFloor=spots[id][0],floor=levels[targetFloor+1];
    if(near===id){
      key='';
      return {action:'open',headline:tr('You’re here','وصلتِ'),hint:tr('Tap here or press E','اضغطي هنا أو على E')};
    }
    if(near==='lift'&&p.floor!==targetFloor){
      key='';
      return {action:'lift',headline:tr('Take the lift','اركبي المصعد'),
        hint:tr('Choose ','اختاري ')+floor[0]+' · '+tr(floor[1],floor[2])};
    }
    const info={},point=seek(p,id,info);
    const dx=point[0]-p.x,dz=point[1]-p.z;
    const angle=wrap(Math.atan2(dx,-dz)+p.yaw);
    const next=id+'/'+p.floor+'/'+info.leg;
    const turn=sector(angle,next===key?previous:null);
    previous=turn;key=next;
    return {action:'face',leg:info.leg,point,angle,turn,
      headline:tr(...turns[turn]),hint:hint(p,id,info.leg,tr)};
  };
}
