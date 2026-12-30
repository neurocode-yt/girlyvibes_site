import {ink} from './atelier.mjs';
import {moveTo,ease,hotSpots,plaque} from './room-tools.mjs';
import {frameCamera} from './pavilion.mjs';

const T=THREE,pi=Math.PI;
const {cream,brass,gold,oak,pink,berry,lilac,mint,blush,white}=ink;
const palette=[['#ee6173','#ffbd9d'],['#9064c9','#edc9f8'],['#219280','#8fdfbd']];
function shape(g,n,x,y,r,turn=0){
  g.save();g.translate(x,y);g.rotate(turn*pi/4);g.scale(r/50,r/50);
  const [a,b]=palette[Math.floor(n/5)];
  const oval=(x,y,w,h,c,t=0)=>{
    g.fillStyle=c;g.beginPath();g.ellipse(x,y,w,h,t,0,2*pi);g.fill();
    g.lineWidth=1;g.strokeStyle='#75364544';g.stroke();
  };
  if(n%5===0||n%5===4){
    const sun=n%5===4;
    for(let i=0;i<10;i++){
      g.rotate(pi/5);
      oval(0,-27,sun?7:12,21,i%2?a:b);
    }
    oval(0,0,sun?29:16,sun?29:16,'#ffcf58');oval(-4,-4,6,5,'#fff5a3');
  }else if(n%5===1){
    oval(0,15,4,35,'#267e65');oval(-13,31,18,7,'#78bc87',.62);
    oval(-15,-9,15,32,a,-.45);oval(15,-9,15,32,a,.45);oval(0,-13,13,32,b);
  }else if(n%5===2){
    oval(0,0,24,48,a,.68);oval(0,0,3,48,b,.68);
    for(let i=-2;i<3;i++)oval(8-i*7,-9+i*8,10,1.5,b,.24);
  }else{
    for(const s of [-1,1]){
      oval(22*s,-15,18,30,a,s*.69);oval(18*s,17,14,20,b,-s*.6);
      oval(26*s,-19,7,10,'#ffe5a0',s*.67);oval(6*s,-26,2,14,'#633449',s*.45);
    }
    oval(0,0,5,23,'#703452');
  }
  g.restore();
}
const xy=i=>[124+168*(i%3),94+132*Math.floor(i/3)];
function paint(map,parts,edit){
  const g=map.image.getContext('2d');
  g.save();g.fillStyle='#fff3cb';g.fillRect(0,0,584,452);
  const sky=g.createLinearGradient(0,0,0,400);sky.addColorStop(0,'#c9eafd');sky.addColorStop(.63,'#fff3de');sky.addColorStop(1,'#e2efcf');
  g.fillStyle=sky;g.fillRect(12,12,560,428);
  for(const [x,y,r,c] of [[95,453,164,'#93c9ac'],[465,477,228,'#a0d5b8'],[262,504,236,'#64ad95']]){
    g.beginPath();g.ellipse(x,y,r,119,0,0,2*pi);g.fillStyle=c;g.fill();
  }
  g.strokeStyle='#bc7944';g.lineWidth=4;g.strokeRect(10,10,564,432);
  if(edit){
    g.lineWidth=2;g.strokeStyle='#81595a83';g.setLineDash([6,6]);
    for(let i=0;i<9;i++){
      const [x,y]=xy(i);
      g.strokeRect(x-84,y-66,168,132);g.fillStyle='#704363';g.font='bold 23px Georgia';g.fillText(i+1,x-74,y-39);
    }
    g.setLineDash([]);
  }
  for(const [i,p] of parts.entries()){
    const [x,y]=xy(p.cell);
    g.save();g.shadowColor='#67274555';g.shadowBlur=7;g.shadowOffsetY=6;
    shape(g,p.pattern,x,y,69,p.turn);g.restore();
    if(edit?.selected===i){
      g.strokeStyle='#ac3862';g.lineWidth=4;g.strokeRect(x-81,y-63,162,126);
    }
  }
  g.restore();map.needsUpdate=true;
}
function paper(){
  return new T.MeshBasicMaterial({map:Art.texture(584,452,()=>{})});
}
export function gardenTable(kit,root,upstairs,rise){
  const {inGroup,group,mesh,box,post,beam,bloom,bow,hoop,ball}=kit;
  const hits=hotSpots(),wallHits=hotSpots();
  const mat=paper(),print=paper(),hung=paper();
  const pattern=new T.MeshBasicMaterial({map:Art.texture(280,320,()=>{})});
  let board,roll,printed,wall,blank,cutCard,blade,sign;
  const dots=[];
  function frameOn(parent,x,y,z,material){
    let frame;
    inGroup(parent,()=>{
      frame=group(x,y,z);
      inGroup(frame,()=>{
        box(0,0,0,1.97,1.57,.09,oak);box(0,0,.04,1.91,1.51,.06,brass);
        box(0,0,.073,1.84,1.44,.035,cream);
        mesh(new T.PlaneGeometry(1.74,1.34),material,0,0,.1);
        bow(0,.783,.11,.36,blush);
        for(const s of [-1,1])for(const d of [-1,1])bloom(.916*s,.718*d,.097,.082,gold);
      });
    });
    return frame;
  }
  inGroup(root,()=>{
    // An inclined work surface keeps the scraps and cutting marks visible.
    board=group(-.28,1.02,.18);board.rotation.x=-.91;
    inGroup(board,()=>{
      box(0,0,0,1.92,1.51,.08,0x38695e);
      mesh(new T.PlaneGeometry(1.83,1.42),mat,0,0,.048);
      roll=group(0,0,.104);
      inGroup(roll,()=>{
        beam(-1,0,0,1,0,0,.074,0x408778);
        for(const s of [-1,1])ball(s,0,0,.094,.088,.088,gold);
      });
      hits.add(roll,'mat',0,0,.1,.2);
      for(let i=0;i<9;i++){
        const [x,y]=xy(i);
        hits.add(board,'cell'+i,(x/584-.5)*1.83,(.5-y/452)*1.42,.09,.17);
      }
    });
    cutCard=group(1.24,1.39,.06);cutCard.rotation.x=-.91;
    inGroup(cutCard,()=>{
      box(0,0,-.027,.89,1.05,.054,berry);
      mesh(new T.PlaneGeometry(.846,.982),pattern,0,0,.01);
      for(let i=0;i<3;i++){
        const a=group((i-1)*.29,-.33,.045);dots.push(a);
        inGroup(a,()=>{ball(0,0,0,.049,.049,.018,gold);hoop(0,0,.006,.065,berry)});
        hits.add(a,'dot'+i,0,0,.03,.114);
      }
      blade=group(-.28,-.23,.072);
      inGroup(blade,()=>{
        for(const s of [-1,1]){
          hoop(.064*s,.19,0,.058,brass);
          beam(.064*s,.133,0,-.038*s,-.075,0,.016,cream);
        }
      });
    });
    const book=group(-1.51,1.41,.04);book.rotation.x=-.45;
    inGroup(book,()=>{
      box(0,0,0,.46,.75,.16,lilac);box(-.206,0,.079,.06,.75,.05,brass);
      bloom(0,.076,.104,.18,blush);bow(0,-.19,.12,.23,gold);
    });
    hits.add(book,'book',0,0,.1,.31);
    for(let i=0;i<4;i++)post(-1.48+i*.074,1.41,-.44,.026,.81,[pink,mint,lilac,gold][i]);
    sign=group();
    inGroup(sign,()=>plaque(kit,0,3.29,-.825,2.24,'Paper garden','حديقة الورق'));
    for(const s of [-1,1])kit.light(s*1.66,2.72,-.74,.73);
  });
  printed=frameOn(root,0,2.68,-.81,print);
  // The display is above the back edge of the desk, clear of the tray.
  wall=frameOn(upstairs,-6,2*rise+2.65,8.58,hung);
  for(const picture of [wall,printed])inGroup(picture,()=>{
    const top=rise-(picture===wall?2.65:2.68);
    for(const x of [-.82,.82])beam(x,.74,0,x,top,0,.012,brass);
  });
  inGroup(wall,()=>{blank=group(0,0,.115);inGroup(blank,()=>box(0,0,0,1.76,1.36,.017,cream))});
  wallHits.add(wall,'hang',0,0,.15,.73);
  hits.add(printed,'frame',0,0,.12,.72);
  let last='',progress=0,lastPrint,lastHung;
  function update(data,dt,still){
    const s=data.dream;
    if(lastPrint!==s.print){lastPrint=s.print;paint(print.map,s.print)}
    if(lastHung!==s.hung){lastHung=s.hung;paint(hung.map,s.hung)}
    printed.visible=!!s.print.length;
    sign.visible=!printed.visible;
    wall.visible=!!s.hung.length||data.welcome?.goal==='dream';
    blank.visible=!s.hung.length;
    progress=moveTo(progress,+s.open,still?1:dt*3);
    const u=ease(progress);
    board.position.z=-.31+.58*u;
    board.position.y=1.083+.45*u;
    board.rotation.x=-1.54+.63*u;
    board.scale.y=.18+.82*u;
    roll.scale.y=1/board.scale.y;
    roll.position.y=.656-1.29*u;
    blade.position.x=moveTo(blade.position.x,(s.cut-1)*.284,still?1:dt*1.9);
    blade.visible=s.open&&s.cut<3;
    dots.forEach((d,i)=>{d.visible=i>=s.cut;d.scale.setScalar(i===s.cut?1.27:.9)});
    const key=JSON.stringify([s.draft,s.selected,s.pattern,s.cut,s.open]);
    if(last===key)return;
    last=key;
    paint(mat.map,s.draft,s.open?s:null);
    const g=pattern.map.image.getContext('2d');
    g.fillStyle='#fff3da';g.fillRect(0,0,280,320);
    g.save();g.strokeStyle='#a05259';g.setLineDash([5,6]);g.lineWidth=3;
    g.beginPath();g.arc(140,132,108,-pi/2,-pi/2+2*pi*(1-s.cut/3));g.stroke();g.restore();
    shape(g,s.pattern,140,132,94);
    pattern.map.needsUpdate=true;
  }
  function focus(camera,card,v){
    if(v.id==='printWall')return frameCamera(camera,card,[-6,2*rise+2.65,11.36],[-6,2*rise+2.62,8.6],2.36,2);
    if(v.preview)return frameCamera(camera,card,[-6.5,rise+2.71,-12.83],[-6.5,rise+2.68,-16.32],2.44,2.05);
    frameCamera(camera,card,[-6.5,rise+3.95,-13.26],[-6.5,rise+1.52,-15.52],3.96,2.02);
  }
  return {update,focus,hits,wallHits,wall,printed,board,roll};
}
