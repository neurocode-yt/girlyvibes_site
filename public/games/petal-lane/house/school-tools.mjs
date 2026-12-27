import {ink} from './atelier.mjs';
import {rise,spots} from './layout.mjs';
import {studyMotion} from './study-state.mjs';
import {frameCamera} from './pavilion.mjs';

const {cream,white,oak,dark,brass,gold,pink,blush,berry,mint,lilac}=ink;
const purple=0x8353ac,pi=Math.PI;
export function schoolTools(kit,floors,bulbs){
  const {box,group,inGroup,local,beam,post,ball,pearl,hoop,heart,bow}=kit;
  const [,x,z]=spots.school,motion=studyMotion();
  let drawer,lid,pull,sticker,placed,lamp;
  const notes=[];
  function decal(){
    const g=group();
    inGroup(g,()=>{
      for(let i=0;i<8;i++){
        const a=i*pi/4;
        ball(.07*Math.cos(a),0,.07*Math.sin(a),.064,.008,.036,i%2?lilac:pink,0,-a,0,'silk');
      }
      post(0,.009,0,.038,.008,brass);
    });
    return g;
  }
  inGroup(floors[3],()=>{
    placed=decal();placed.position.set(-4.96,rise*2+1.148,.06+9.3);
  });
  inGroup(floors[2],()=>{
    const desk=group(x,rise,z);
    inGroup(desk,()=>{
      lamp=new THREE.PointLight(0xffb45c,1.2,2.85,1.45);
      lamp.position.set(-1.22,1.79,-.1);desk.add(lamp);
      // A lined drawer in an open carcass. The rails remain in the desk.
      const center=.79;
      box(center,.647,0,1.49,.033,1.15,dark);
      box(center,.793,-.57,1.49,.275,.032,dark);
      for(const s of [-1,1]){
        box(center+s*.73,.794,0,.041,.289,1.14,dark);
        box(center+s*.695,.733,0,.018,.032,1.11,brass);
      }
      drawer=group(center,0,0);
      inGroup(drawer,()=>{
        box(0,.697,.055,1.35,.04,1.04,oak);
        box(0,.721,.055,1.28,.009,.965,lilac);
        for(const side of [-1,1]){
          box(side*.661,.795,.051,.042,.196,1.041,oak);
          box(side*.661,.897,.051,.044,.013,1.041,brass);
        }
        box(0,.798,-.45,1.324,.194,.04,dark);
        box(0,.8,.59,1.409,.245,.064,oak);
        box(0,.8,.626,1.238,.168,.016,dark);
        box(0,.8,.64,1.193,.136,.014,oak);
        ball(0,.8,.682,.064,.059,.047,gold);
        for(let i=0;i<4;i++){
          box(-.348,.736+.013*i,.29,.416,.012,.29,i%2?mint:cream,0,.12-i*.05);
        }
        sticker=decal();sticker.position.set(-.347,.791,.29);
        for(let i=0;i<3;i++){
          const u=.085+i*.177;
          post(u,.76,.27,.078,.064,[pink,mint,cream][i]);
          post(u,.795,.27,.078,.016,purple);
          post(u,.807,.27,.055,.015,white);
          post(u,.814,.27,.037,.018,dark);
        }
      });
      // Piped pencil case. The slider traverses the seam before the lid opens.
      const pouch=group(.95,1.059,.435);
      inGroup(pouch,()=>{
        box(0,.025,0,.755,.05,.29,berry);
        box(0,.052,0,.726,.014,.267,purple);
        for(const side of [-1,1]){
          box(0,.084,.14*side,.762,.095,.02,blush);
          box(.37*side,.084,0,.024,.095,.28,pink);
        }
        for(let i=0;i<3;i++){
          const v=(i-1)*.076;
          beam(-.265,.09,v,.283,.09,v,.029,[gold,mint,pink][i]);
          beam(.224,.09,v,.25,.09,v,.031,brass);
          beam(-.31,.09,v,-.265,.09,v,.018,cream);
          beam(-.327,.09,v,-.31,.09,v,.01,dark);
        }
        for(let i=0;i<22;i++)box(-.345+.033*i,.132,.147,.019,.02,.015,gold);
        pull=group(-.34,.137,.155);
        inGroup(pull,()=>{box(0,0,0,.054,.042,.035,brass);hoop(0,-.035,.018,.032,gold)});
        lid=group(0,.136,-.14);
        inGroup(lid,()=>{
          box(0,.022,.14,.764,.051,.289,pink);
          box(0,-.004,.14,.701,.008,.23,lilac);
          for(const s of [-1,1])box(0,.049,.141+s*.1,.687,.006,.012,cream);
          for(let i=-2;i<=2;i++)ball(.126*i,.056,.135,.041,.009,.04,i%2?berry:cream);
        });
      });
      // A brass clip holds one illustrated note. Its symbol survives a language change.
      local(-.784,1.084,-.392,0,()=>{
        box(0,.261,0,.445,.521,.048,oak);
        box(0,.265,.028,.41,.474,.019,cream);
        box(0,.515,.052,.168,.062,.054,brass);
        bow(0,.497,.084,.12,berry);
      });
      for(let i=0;i<3;i++){
        const note=group(-.784,1.335,-.33);notes.push(note);
        inGroup(note,()=>{
          box(0,0,0,.364,.392,.014,[blush,lilac,mint][i]);
          if(i===0){
            box(0,.006,.016,.275,.258,.016,white);
            box(0,.107,.03,.273,.056,.015,berry);
            for(let j=0;j<6;j++)box((j%3-1)*.078,-.031+Math.floor(j/3)*.078,.03,.056,.05,.018,j===1?pink:mint);
          }else if(i===1){
            box(0,0,.021,.071,.257,.03,gold,0,0,-.6);
            beam(.07,.102,.02,.099,.143,.02,.021,dark);
            box(-.07,-.107,.026,.071,.044,.035,pink,0,0,-.6);
          }else{
            box(0,0,.023,.13,.216,.031,white);
            box(0,.13,.024,.086,.05,.032,berry);
            box(0,-.044,.041,.116,.11,.019,0x50babb);
            heart(0,.023,.063,.064,pink);
          }
        });
      }
    });
  });
  return {update(state,dt,open,reading,reduced){
    const v=motion(dt,open,state.unzipped,reduced||!reading);
    drawer.position.z=v.slide;
    lid.rotation.x=v.lid;pull.position.x=-.34+.68*v.slider;
    lamp.intensity=state.lamp?1.32:0;
    bulbs[1].material.color.set(state.lamp?0xffde89:0x99726b);
    notes.forEach((g,i)=>{g.visible=i===state.task});
    sticker.visible=state.sticker==='drawer';placed.visible=state.sticker==='suite';
  }};
}

export function studyCamera(camera,card,detail){
  const [,x,z]=spots.school;
  if(detail==='case')frameCamera(camera,card,[x+.981,rise+1.98,z+1.21],[x+.95,rise+1.17,z+.436],1.14,.87);
  else if(detail==='drawer')frameCamera(camera,card,[x+.83,rise+1.96,z+2.18],[x+.79,rise+.79,z+.91],1.95,1.21);
  else frameCamera(camera,card,[x,rise+2.43,z+3.1],[x,rise+1.34,z+.14],3.96,2.54);
}
