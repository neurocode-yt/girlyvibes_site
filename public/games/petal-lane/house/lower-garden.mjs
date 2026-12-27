import {terrace,terraceHeight} from './terrace.mjs';
import {rise} from './layout.mjs';
import {ink} from './atelier.mjs';

export function lowerGarden(kit,floor){
  const {box,beam,rail,arch,light,ball,bloom,spindle,mesh,local,post,bow,group,inGroup}=kit;
  const {sand,cream,gold,brass,white,leaf,moss,blush,pink,lilac}=ink;
  const {front,back,end}=terrace;
  const middle=(front+back)/2;
  const y=x=>terraceHeight(x,rise);
  const tilt=-Math.atan(rise/(2*end)),length=Math.hypot(2*end,rise);
  const garden=group();
  inGroup(garden,()=>{
    for(const h of [-rise,0]){
      floor(0,-20,h,48,6);
      box(0,h-.12,-20,48,.22,6,cream);
      for(const side of [-1,1])rail(side*24,-17,side*24,front,h);
    }
    rail(-end,front,24,front,0);
    rail(-24,front,end,front,-rise);
    // The actual sloping deck, with thin brass seams and a central runner.
    box(0,-rise/2-.146,middle,length,.28,6,sand,0,0,tilt);
    box(0,-rise/2-.012,middle,length,.03,3.42,0xf9dccb,0,0,tilt);
    for(const z of [middle-1.64,middle+1.64]){
      box(0,-rise/2+.008,z,length,.014,.045,brass,0,0,tilt);
    }
    for(let x=-19;x<20;x++){
      box(x,y(x)+.005,middle,.019,.014,5.89,cream,0,0,tilt);
    }
    for(const z of [front,back]){
      for(const [offset,r,c] of [[.08,.081,sand],[.99,.089,cream],[1.08,.035,brass]])
        beam(-end,offset,z,end,-rise+offset,z,r,c);
      for(let x=-20;x<=20;x+=.5)spindle(x,y(x),z);
    }
    // Openings and landing rails line up with terraceWalls.
    for(const side of [-1,1]){
      const x=side*22,h=y(x);
      floor(x,middle,h,4,6);
      box(x,h-.16,middle,4,.3,6,sand);
      rail(side*20,back,side*24,back,h);
      rail(side*24,back,side*24,front,h);
      local(x,h,front,0,()=>{
        arch(0,0,0,3.83,3.61,cream,.2);
        for(const k of [-1,1])light(k*1.86,1.45,.26,.79);
        bow(0,3.64,.1,.61);
      });
      // Retaining walls keep the cut in the real terrain closed on all sides.
      box(side*24.04,-rise/2-1,-23,.19,rise,12,cream);
    }
    box(0,-rise-.38,-23,48,.63,12,sand);
    box(0,-rise/2-1.01,-31.9,48,rise,.24,cream);
    for(let j=0;j<=12;j++){
      const x=-22.8+j*3.8,h=y(x);
      post(x,h+.65,back,.124,1.32,cream);
      light(x,h+1.55,back,.83);
      for(let i=-2;i<=2;i++){
        const a=x+i*.74;
        const top=y(a)+.7+.25*Math.sin(a*1.68);
        ball(a,top-1.05,back-1.17,.85,1.27,1.07,i%2?moss:leaf);
        bloom(a,top,back-.55,.23,[lilac,white,blush,pink,white][i+2]);
      }
    }
    // Two-sided signs at the rear doors match the room labels in the HUD.
    function sign(h,upper){
      const tex=Art.texture(768,192,g=>{
        g.fillStyle='#773050';g.fillRect(0,0,768,192);
        g.strokeStyle='#ffe6b5';g.lineWidth=7;g.strokeRect(8,8,752,176);
        g.textAlign='center';g.fillStyle='#fff8e1';g.font='bold 69px Georgia';
        g.fillText(upper?'Garden walk · Archive':'Garden walk · Hall',384,81,680);
        g.direction='rtl';g.font='bold 63px sans-serif';
        g.fillText(upper?'ممشى الحديقة إلى الأرشيف':'ممشى الحديقة إلى البهو',384,157);
        g.beginPath();g.translate(upper?53:715,95);g.scale(upper?1:-1,1);
        g.moveTo(19,-26);g.lineTo(-13,0);g.lineTo(19,26);g.stroke();
      });
      mesh(new THREE.PlaneGeometry(4.75,1.17),new THREE.MeshBasicMaterial({map:tex}),0,h+2.47,-22.85);
      for(const side of [-1,1])post(side*2.25,h+1.25,-23,.069,2.5,gold);
    }
    sign(0,true);sign(-rise,false);
  });
  return garden;
}
