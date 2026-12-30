// Local, procedurally painted glazes for the grotto and the planetarium.
// The two maps of the kitten share one set of points and the same engraving.
import {kittenStars} from './grotto-plan.mjs';
const tau=Math.PI*2;
export function shine(g,x,y,r,tint){
  const a=g.createRadialGradient(x,y,0,x,y,r);
  a.addColorStop(0,'#fff9df');a.addColorStop(.14,tint);a.addColorStop(1,tint.slice(0,7)+'00');
  g.fillStyle=a;g.fillRect(x-r,y-r,2*r,2*r);
}
function circle(g,x,y,r,color,w=0){
  g.beginPath();g.arc(x,y,r,0,tau);
  if(w){g.lineWidth=w;g.strokeStyle=color;g.stroke()}
  else{g.fillStyle=color;g.fill()}
}
function sparkle(g,x,y,r,c){
  g.beginPath();g.moveTo(x,y-r*1.4);g.quadraticCurveTo(x,y,x+r,y);
  g.quadraticCurveTo(x,y,x,y+r*1.4);g.quadraticCurveTo(x,y,x-r,y);
  g.quadraticCurveTo(x,y,x,y-r*1.4);g.fillStyle=c;g.fill();
}
function scatter(g,w,h,count,seed=897){
  const rng=Art.random(seed);
  for(let i=0;i<count;i++){
    const x=w*rng(),y=h*rng(),r=.4+1.42*rng();
    if(i%33===0){shine(g,x,y,11,'#e8aaff75');sparkle(g,x,y,3+r,'#fff9d8')}
    else circle(g,x,y,r,i%4?'#a5ebffc9':'#f3b1dbb9');
  }
}
export function plaque(a,b){
  return Art.texture(768,184,(g,w,h)=>{
    g.fillStyle='#23214f';g.fillRect(0,0,w,h);
    g.strokeStyle='#f3cb90';g.lineWidth=6;g.strokeRect(5,5,w-10,h-10);
    g.textAlign='center';g.fillStyle='#fff7d4';g.font='bold 68px Georgia';
    g.fillText(a,w/2,76,w-104);g.direction='rtl';g.font='bold 58px sans-serif';g.fillText(b,w/2,149,w-104);
    for(const x of [38,w-38])sparkle(g,x,h/2,20,'#ffdc92');
  });
}
export function cosmos(){
  return Art.texture(1024,512,(g,w,h)=>{
    const bg=g.createRadialGradient(508,160,28,512,202,525);
    bg.addColorStop(0,'#365587');bg.addColorStop(.6,'#312b62');bg.addColorStop(1,'#181938');
    g.fillStyle=bg;g.fillRect(0,0,w,h);scatter(g,w,h,530);
    for(let i=0;i<4;i++){
      g.strokeStyle='#8bb3d225';g.lineWidth=2;g.beginPath();
      g.ellipse(498,230,266+i*75,150+i*45,-.26,0,tau);g.stroke();
    }
    for(const [gap,clr,line] of [[9,'#fbd79d',4],[20,'#ddb389',2],[28,'#8cc8da',1]]){
      g.beginPath();g.roundRect(gap,gap,w-2*gap,h-2*gap,62-gap);g.lineWidth=line;g.strokeStyle=clr;g.stroke();
    }
    for(const x of [65,w-65])for(const y of [65,h-65]){
      circle(g,x,y,21,'#d3af95',2);sparkle(g,x,y,17,'#fedca2');
    }
    // A crescent lamp and its garland of stars above the light source.
    const x=151,y=101;
    g.fillStyle='#f9d99e';g.beginPath();g.arc(x,y,41,-.94,Math.PI*.80,true);
    g.bezierCurveTo(x+16,y+43,x+45,y+6,x+24,y-33);g.fill();
    sparkle(g,x-4,y-5,12,'#fff7bd');
    for(let k=0;k<6;k++){
      const x=680+k*41,y=62+58*Math.sin(k*.62);
      sparkle(g,x,y,k%2?7:10,'#e6bd91');
    }
  });
}
export function dialFace(i){
  return Art.texture(256,256,(g,w)=>{
    g.translate(w/2,w/2);
    const a=g.createLinearGradient(-80,-90,90,90);
    for(const [u,c] of [[0,'#222143'],[.5,'#484570'],[1,'#121c44']])a.addColorStop(u,c);
    circle(g,0,0,128,a);circle(g,0,0,120,'#e0b681',4);
    for(let k=0;k<40;k++){
      g.rotate(tau/40);g.fillStyle=k%5?'#a89acc':'#f8daa4';
      g.fillRect(-1,97,3,k%5?7:15);
    }
    g.textAlign='center';g.fillStyle=i?'#fbbbdf':'#8aedff';g.font='bold 32px Georgia';
    g.fillText(i?'II':'I',0,-63);
  });
}
export function waterVeil(){
  return Art.texture(512,512,(g,w,h)=>{
    const rng=Art.random(57);
    for(let i=0;i<240;i++){
      const x=rng()*w,y=rng()*h,r=1+12*rng(),l=58+rng()*270;
      for(const k of [-1,0,1]){
        const a=y+k*h;
        const fall=g.createLinearGradient(0,a,0,a+l);
        fall.addColorStop(0,'#80fffc00');fall.addColorStop(.66,i%3?'#aadfff42':'#fffce686');fall.addColorStop(1,'#87eff900');
        g.fillStyle=fall;g.fillRect(x,a,r,l);
      }
    }
  });
}
export function kittenMap(numbered=true){
  return Art.texture(1024,1024,(g,w,h)=>{
    const sky=g.createRadialGradient(480,388,48,512,512,512);
    for(const [u,c] of [[0,'#5b528b'],[.47,'#393169'],[.78,'#1f2550'],[1,'#111b37']])sky.addColorStop(u,c);
    g.fillStyle=sky;g.fillRect(0,0,w,h);scatter(g,w,h,1020,293);
    for(const [r,c,s] of [[506,'#f5dc9d',7],[492,'#e0b384',2],[466,'#c49c84',2],[456,'#92baff8c',2],[365,'#89aede44',2],[302,'#dac2dc2e',2]])circle(g,512,512,r,c,s);
    g.save();g.translate(512,512);
    for(let i=0;i<120;i++){
      g.rotate(tau/120);g.fillStyle='#f4d693';g.fillRect(-1.5,471,3,i%5?7:16);
      if(i%15===0)sparkle(g,0,435,16,'#ffe2ac');
    }
    g.restore();
    // The same silhouette on the domed star finder and the ceiling medallion.
    const points=kittenStars.map(([x,y])=>[512+x*128,512-y*128]);
    g.strokeStyle='#b7cefc88';g.lineWidth=3;g.setLineDash([7,10]);g.beginPath();
    points.forEach(([x,y])=>g.lineTo(x,y));g.closePath();g.stroke();g.setLineDash([]);
    for(const [i,[x,y]] of points.entries()){
      if(!numbered){
        shine(g,x,y,75,'#ffb36490');
        sparkle(g,x,y,35,'#ffdd9266');
        continue;
      }
      circle(g,x,y,29,'#182348');circle(g,x,y,28,'#e3c597',2);
      const d=i===6?52:i===0||i===5?62:-52;
      g.fillStyle='#fff2d2';g.font='bold 35px Georgia';g.textAlign='center';g.fillText(String(i+1),x,y+d+10);
    }
    if(!numbered){
      // The ceiling replaces the puzzle labels with a gilded crescent pendant.
      g.save();g.translate(512,820);g.rotate(-.53);
      g.fillStyle='#ffe1a0';g.beginPath();g.arc(0,0,52,-2.38,-.75,true);
      g.bezierCurveTo(59,41,-60,41,-38,-36);g.closePath();g.fill();g.restore();
      sparkle(g,522,797,18,'#fff7d6');
      for(const s of [-1,1]){
        for(let i=0;i<5;i++){
          const x=512+s*(92+45*i),y=800-12*i-3*i*i;
          sparkle(g,x,y,i%2?6:13,'#f6cbd3');
        }
      }
    }
    g.lineCap='round';g.lineWidth=6;g.strokeStyle='#f9d6b9';
    for(const s of [-1,1]){
      g.save();g.translate(512,512);g.scale(s,1);
      g.beginPath();g.moveTo(52,8);g.quadraticCurveTo(91,48,127,4);
      g.moveTo(0,67);g.quadraticCurveTo(20,94,41,69);g.stroke();
      g.beginPath();g.moveTo(140,-108);g.lineTo(191,-142);g.lineTo(193,-83);g.stroke();
      for(const d of [-1,0,1]){
        g.beginPath();g.moveTo(166,73+d*14);g.lineTo(292,79+40*d);g.stroke();
      }
      g.restore();
    }
    g.beginPath();g.moveTo(512,68+512);g.lineTo(492,552);g.lineTo(532,552);g.closePath();g.fillStyle='#ffaacb';g.fill();
    sparkle(g,512,452,18,'#ffe6a6');
    for(let j=-2;j<=2;j++)sparkle(g,512+j*48,183+j*j*10,j?10:25,'#f9d6ae');
  });
}
export function ribbonMap(){
  return Art.texture(768,768,(g,w,h)=>{
    g.translate(384,384);
    const gradient=g.createRadialGradient(0,0,0,0,0,386);
    gradient.addColorStop(0,'#704880');gradient.addColorStop(.8,'#29224c');gradient.addColorStop(1,'#171b34');
    circle(g,0,0,384,gradient);
    g.save();g.translate(-384,-384);scatter(g,w,h,630,238);g.restore();
    for(const r of [381,371,339])circle(g,0,0,r,'#ffd898',r===381?6:2);
    g.strokeStyle='#f7c997';g.lineWidth=5;g.lineCap='round';
    for(const sign of [-1,1]){
      g.save();g.scale(sign,1);
      g.beginPath();g.moveTo(0,0);g.bezierCurveTo(342,-286,311,137,0,0);g.stroke();
      g.beginPath();g.moveTo(0,0);g.bezierCurveTo(60,32,12,148,155,180);g.lineTo(144,137);g.lineTo(190,120);g.bezierCurveTo(50,120,122,32,0,0);g.stroke();
      g.restore();
    }
    circle(g,0,0,29,'#da859f');sparkle(g,0,0,20,'#fff6cd');
  });
}
