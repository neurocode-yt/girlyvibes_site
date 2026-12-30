import {voices} from './salon-plan.mjs';

const palette=[['#f5b3b0','#a72853'],['#a6dfc9','#176966'],['#d9c4f3','#71479e']];
// Fresh illustrations for a theatre, a shared desk and a spilled paint pot.
// Every message is printed directly on its moving 3D sheet.
export function slipPaper(){
  const map=Art.texture(512,608,()=>{}),g=map.image.getContext('2d');
  let last='';
  function print(friend,line,lang){
    const id=friend+':'+line+lang;
    if(last===id)return;last=id;
    const ar=lang==='ar',f=voices[friend],[tint,ink]=palette[friend];
    const path=(d,c)=>{g.fillStyle=c;g.fill(new Path2D(d))};
    const dot=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill()};
    g.save();
    const cream=g.createLinearGradient(0,0,512,500);
    cream.addColorStop(0,'#fffefa');cream.addColorStop(1,'#fff1db');
    g.fillStyle=cream;g.fillRect(0,0,512,608);
    for(const [a,c,w] of [[9,ink,8],[20,'#d7a353',3],[28,tint,4]]){
      g.strokeStyle=c;g.lineWidth=w;g.strokeRect(a,a,512-2*a,608-2*a);
    }
    for(const x of [42,470])for(const y of [42,566]){
      for(let i=0;i<5;i++)dot(x+11*Math.cos(i*1.257),y+11*Math.sin(i*1.257),10,tint);
      dot(x,y,8,ink);
    }
    g.direction=ar?'rtl':'ltr';g.textAlign='center';
    g.font='bold 37px Georgia';g.fillStyle=ink;
    g.fillText(f.friend[+ar],256,92);
    g.save();g.translate(256,204);
    dot(0,0,94,'#d8a759');dot(0,0,88,tint);
    if(friend===0){
      path('M-67 -41Q0 -78 67 -41V47H-67Z','#5a3458');
      path('M-72 -54H72V55L30 58L56 8Q9 -8 0 -40Q-7 -8 -56 8L-30 58H-72Z',ink);
      path('M0 -27L9 -5L34 -4L14 9L21 34L0 20L-21 34L-14 9L-34 -4L-9 -5Z','#ffe086');
      g.fillStyle='#da8656';g.fillRect(-76,48,152,12);
    }else if(friend===1){
      for(const x of [-43,43]){
        dot(x,-21,26,ink);g.fillStyle=ink;g.fillRect(x-26,-22,52,60);
        g.fillStyle='#ffcf82';g.fillRect(x-32,27,64,14);dot(x,-14,10,'#ffecd1');
        g.fillStyle='#743443';for(const s of [-1,1])g.fillRect(x+s*21-3,41,7,21);
      }
      path('M0 1C-61 -36 -8 -60 0 -34C8 -60 61 -36 0 1','#ce4568');
    }else{
      path('M-61 -19H12L-1 55H-49Z',ink);dot(-25,-21,37,'#fffada');
      dot(-25,-21,29,'#e85783');dot(-25,8,10,'#e85783');
      path('M28 41L55 -62L68 -59L38 46Z','#a96536');
      for(let i=0;i<6;i++)dot(31+19*Math.cos(i*1.047),38+19*Math.sin(i*1.047),15,'#e65b86');
      dot(31,38,12,'#ffdb62');
    }
    g.restore();
    const words=f.replies[line][+ar].split(' ');
    const lines=[];let str='';
    g.font='bold 40px Georgia';g.fillStyle='#54283c';
    for(const word of words){
      const next=str?str+' '+word:word;
      if(str&&g.measureText(next).width>403){lines.push(str);str=word}else str=next;
    }
    lines.push(str);
    lines.forEach((s,i)=>g.fillText(s,256,426+(i-(lines.length-1)/2)*52,410));
    g.font='bold 21px Georgia';g.fillStyle=ink;g.fillText('G I R L Y   V I B E S',256,565);
    for(let i=0;i<=line;i++)dot(256+(i-line/2)*27,525,8,ink);
    g.restore();map.needsUpdate=true;
  }
  return {map,print};
}
