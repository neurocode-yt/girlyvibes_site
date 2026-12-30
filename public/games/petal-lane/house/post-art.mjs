import {friends,notes} from './friend-mail.mjs';

const ink='#67314a',plum='#49263e',rose='#b83761',cream='#fff9e9',gold='#d29343';
const paper=['#ffdfda','#dcefea','#eee4ff'];
function oval(g,x,y,rx,ry,color,a=0){
  g.beginPath();g.ellipse(x,y,rx,ry,a,0,Math.PI*2);g.fillStyle=color;g.fill();
}
function path(g,d,fill,stroke,w=3){
  const p=new Path2D(d);
  if(fill){g.fillStyle=fill;g.fill(p)}
  if(stroke){g.strokeStyle=stroke;g.lineWidth=w;g.stroke(p)}
}
function heart(g,x,y,size,color){
  g.save();g.translate(x,y);g.scale(size/28,size/28);
  path(g,'M0 12 C-27 -4 -9 -20 0 -9 C9 -20 27 -4 0 12',color);g.restore();
}
function flower(g,x,y,r,c){
  for(let i=0;i<5;i++){
    const a=i*Math.PI*.4;
    oval(g,x+Math.cos(a)*r*.55,y+Math.sin(a)*r*.55,r*.6,r*.43,c,a);
  }
  oval(g,x,y,r*.36,r*.36,'#ffcc5b');
}
function face(g,id,x,y,k){
  g.save();g.translate(x,y);g.scale(k,k);
  const fur=[cream,'#6cbdd4','#ec864e'][id];
  oval(g,0,0,87,87,['#f8a6ad','#a5ddd0','#d7b8ec'][id]);
  oval(g,0,0,82,82,'#fff8df');oval(g,0,0,77,77,['#f9bac4','#ccefea','#eddafa'][id]);
  for(const s of [-1,1]){
    if(id===0){
      oval(g,s*27,-55,17,46,fur,s*.18);
      oval(g,s*27,-53,8,37,'#ffaab6',s*.18);
    }else if(id===2){
      g.save();g.scale(s,1);
      path(g,'M10 -35 Q66 -99 57 -12 L52 13Z',fur);
      path(g,'M24 -32 Q59 -76 49 -16Z','#a4483c');g.restore();
    }else oval(g,s*11,-46,9,23,fur,s*.57);
  }
  oval(g,0,4,61,53,fur);
  if(id)for(const s of [-1,1])oval(g,s*23,19,34,32,cream,-s*.25);
  for(const s of [-1,1]){
    oval(g,s*24,3,7.2,10.7,plum);
    oval(g,s*24+1,-1,3.1,3.4,'white');
    oval(g,s*24-2,7,1.7,1.7,'#ffbd87');
    oval(g,s*41,17,10,5,'#ff9a9b',s*.11);
    if(id!==1)for(let j=0;j<2;j++){
      g.strokeStyle='#9b695b';g.lineWidth=2;g.beginPath();g.moveTo(s*49,20+j*6);g.lineTo(s*67,18+j*10);g.stroke();
    }
  }
  if(id===1)path(g,'M-11 10 Q0 3 11 10 Q0 27 -11 10','#ffb03a','#da813f',2);
  else{
    path(g,'M-12 18 Q-6 25 0 17 Q6 25 12 18',null,ink,2.6);
    path(g,'M-6 9 Q0 6 6 9 Q5 16 0 17 Q-5 16 -6 9',id===0?'#e47889':ink);
  }
  for(const s of [-1,1])oval(g,s*12,56,14,9,rose,-s*.28);
  oval(g,0,56,6,6,'#ffc756');
  flower(g,34,-41,13,'#d93467');flower(g,47,-31,8,'#fff');
  g.restore();
}
export function drawStamp(g,i,x,y,k=1){
  const color=['#b33258','#574b91','#247d80'][i];
  g.save();g.translate(x,y);g.rotate(.075);g.scale(k,k);
  g.fillStyle=cream;g.fillRect(-41,-47,82,94);
  for(const s of [-1,1]){
    for(let j=-36;j<=36;j+=9)oval(g,j,46*s,4,4,cream);
    for(let j=-40;j<=40;j+=10)oval(g,40*s,j,4,4,cream);
  }
  g.fillStyle=color;g.fillRect(-37,-42,74,84);
  g.strokeStyle='#ffdb8e';g.lineWidth=2;g.strokeRect(-32,-37,64,74);
  if(i===0){
    for(const s of [-1,1])oval(g,s*9,17,12,5,'#8dc79a',-s*.61);
    flower(g,0,-5,21,'#ffadb8');flower(g,0,-5,12,'#e04d67');
  }else if(i===1){
    oval(g,-2,0,22,22,'#ffdb80');oval(g,7,-7,20,20,color);
    for(const [u,v] of [[1,-13],[17,3],[20,-20]])oval(g,u,v,3.3,3.3,cream);
  }else{
    for(const s of [-1,1]){
      oval(g,s*12,-10,12,19,'#ffb4c7',s*.6);
      oval(g,s*10,11,10,12,'#daace4',-s*.45);
      oval(g,s*15,-14,4,5,cream);
    }
    oval(g,0,0,3,17,'#ffd583');
  }
  g.restore();
}
function label(g,s,x,y,size,color=ink,max=480){
  g.font='bold '+size+'px Georgia, serif';g.fillStyle=color;g.textAlign='center';
  g.fillText(s,x,y,max);
}
function lines(g,s,width,x,y,ar){
  const size=ar?30:26;
  g.font='bold '+size+'px Georgia,serif';
  const rows=[''];
  for(const word of s.split(' ')){
    const next=(rows.at(-1)+' '+word).trim();
    if(g.measureText(next).width>width)rows.push(word);
    else rows[rows.length-1]=next;
  }
  rows.forEach((row,i)=>label(g,row,x,y+(i-(rows.length-1)/2)*35,size,ink,width));
}
export function stationery(paint){
  // Keep the same GPU resource when editing, switching language or guest.
  const map=Art.texture(640,384,()=>{}),g=map.image.getContext('2d');
  let last={};
  function update(c,lang,variant){
    if(last.friend===c.friend&&last.note===c.note&&last.stamp===c.stamp&&
        last.wax===c.wax&&last.lang===lang&&last.variant===variant)return;
    last={...c,lang,variant};g.save();g.clearRect(0,0,640,384);
    g.direction=lang==='ar'?'rtl':'ltr';
    paint(g,c,lang==='ar',variant);g.restore();map.needsUpdate=true;
  }
  return {map,update};
}
export function drawCard(g,c,ar,variant){
  const f=friends[c.friend],i=ar?1:0,bg=paper[c.note],envelope=variant==='envelope';
  const grad=g.createLinearGradient(0,0,150,390);
  grad.addColorStop(0,cream);grad.addColorStop(1,bg);g.fillStyle=grad;g.fillRect(0,0,640,384);
  g.lineJoin='round';g.lineCap='round';
  g.strokeStyle=gold;g.lineWidth=3;g.strokeRect(13,13,614,358);
  g.strokeStyle=rose;g.setLineDash([4,11]);g.lineWidth=2;g.strokeRect(22,22,596,340);g.setLineDash([]);
  if(variant==='lining'){
    for(let j=0;j<5;j++)for(let k=0;k<10;k++){
      const x=53+k*59,y=65+j*66;
      if((j+k)%2)flower(g,x,y,11,'#e69199');else heart(g,x,y,17,gold);
    }
    return;
  }
  if(envelope){
    path(g,'M24 358L310 141 Q320 131 330 141L616 358',bg,'#dca585');
    path(g,'M23 25L306 233 Q320 245 334 233L617 25',cream,'#ca865d',4);
    heart(g,320,220,36,rose);
    if(c.wax){
      for(let n=0;n<11;n++){
        const a=n*2*Math.PI/11;
        oval(g,320+32*Math.cos(a),224+32*Math.sin(a),15,15,'#a82850');
      }
      oval(g,320,221,39,39,'#de4766');oval(g,320,221,32,32,'#9b2342');
      flower(g,320,220,23,'#ffad99');flower(g,320,220,14,rose);
    }
    label(g,ar?'إلى '+f.name[i]:'To '+f.name[i],320,112,41,ink,270);
    label(g,ar?'بريد الأصدقاء':'FRIEND POST',320,329,24,rose);
    face(g,c.friend,108,277,.73);
  }else{
    const reply=variant==='reply';
    face(g,c.friend,146,191,1.22);
    for(const [x,y] of [[50,72],[61,307],[232,89],[221,306]])flower(g,x,y,12,'#ec7790');
    label(g,(ar?(reply?'من ':'إلى '):(reply?'From ':'To '))+f.name[i],390,93,39,rose,235);
    lines(g,(reply?f.replies[c.note]:notes[c.note])[i],316,433,215,ar);
    path(g,'M313 327 Q364 315 412 326 M454 326 Q507 315 557 327',null,gold);
    heart(g,434,325,26,rose);
    if(c.wax)flower(g,270,319,20,rose);
  }
  if(c.stamp>=0)drawStamp(g,c.stamp,555,80,.94);
}
export function plaque(en,ar){
  return Art.texture(640,160,g=>{
    g.fillStyle='#75344e';g.fillRect(0,0,640,160);
    g.lineWidth=4;g.strokeStyle='#eab776';g.strokeRect(7,7,626,146);
    for(const x of [46,594])flower(g,x,80,21,'#ffabc2');
    label(g,en,320,70,54,cream,470);
    g.direction='rtl';label(g,ar,320,126,43,'#ffdda0',470);
  });
}
