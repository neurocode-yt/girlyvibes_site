// Draw directly on the library's reusable leaf texture. The sky brightens
// on each spread and the star leaves the swallow's wing on the last one.
export function starPicture(g,brush,order,page,cover){
  const {oval,shape,stroke,flower}=brush;
  const sky='#292447',hill='#544477',gold='#f6bd68',lit='#fff2af',rose='#ee7793',ivory='#fff3dc';
  const spot=cover?0:order[page],last=!cover&&page===order.length-1;
  const dawn=cover?0:page/(order.length-1);
  oval(0,0,166,166,gold);oval(0,0,159,159,sky);
  g.save();g.beginPath();g.arc(0,0,155,0,Math.PI*2);g.clip();
  const fade=g.createLinearGradient(0,-155,0,121);
  fade.addColorStop(0,'#1d244e');fade.addColorStop(.54-dawn*.19,'#735392');
  fade.addColorStop(1-dawn*.25,'#ffab99');fade.addColorStop(1,'#ffe49b');
  g.fillStyle=fade;g.fillRect(-156,-156,312,312);
  for(let i=0;i<78;i++){
    const x=((i*89)%313)-156,y=((i*i*43+63*i)%227)-155;
    oval(x,y,1+i%3*.36,1+i%3*.36,lit);
    if(!(i%9))oval(x,y,1,5,lit);
  }
  for(const side of [-1,1]){
    const x=side*133,y=side*33-18;
    oval(x,y,43,9,'#ffddca80');oval(x+23,y+8,44,4,'#ffddca55');
  }
  for(let i=-2;i<=2;i++)oval(i*83,105+19*Math.sin(3*i+spot),95,72,hill);
  oval(-73,142,157,78,sky);oval(105,154,120,90,sky);
  const window=(x,y,w,h,c)=>{
    oval(x,y,w,w,c);g.fillStyle=c;g.fillRect(x-w,y,w*2,h);
  };
  const block=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
  let home;
  if(spot===0){
    for(let i=-2;i<=2;i++){
      const x=i*39,y=12+Math.abs(i)*21;
      block(x-17,y,34,124,i%2?'#984967':'#be6879');
      block(x+5,y,12,124,'#813e61');
      shape(sky,[x-23,y],[x,y-42],[x+23,y]);
      stroke(gold,3,[x-22,y],[x+22,y]);
      for(let j=0;j<2;j++)window(x,y+14+j*26,4,10,lit);
    }
    stroke(gold,3,[0,-30],[0,-56]);shape(rose,[1,-56],[27,-50],[1,-43]);
    for(let i=-3;i<=3;i++)block(i*27-10,83,20,15,'#f6ac86');
    block(-98,94,196,80,'#efa982');window(0,131,20,49,sky);
    home=[0,92];
  }else if(spot===1){
    for(let i=-4;i<=4;i++){
      const x=i*32,y=44+32*Math.sin(2*i)+Math.abs(i)*7;
      stroke('#287169',6,[x,161],[x+17,98,x,y]);
      for(const a of [-1,1])oval(x+a*11,y+36,16,7,'#59b991',-a*.61);
      if(i)flower(x,y,11);
      else{
        for(let j=0;j<7;j++)oval(19*Math.cos(j*.898),y+19*Math.sin(j*.898),18,13,ivory,j*.898);
        oval(0,y,14,14,gold);home=[0,y];
      }
    }
  }else if(spot===2){
    oval(35,17,72,72,lit);oval(12,-4,62,62,'#694f8b');
    oval(63,46,4,6,sky);oval(74,53,7,4,rose);
    stroke(sky,3,[56,59],[61,65,67,59]);home=[14,1];
    for(let i=0;i<6;i++)oval(-116+i*48,125-15*Math.cos(i*2),54,35,'#c79cb8');
  }else if(spot===3){
    shape('#743b63',[-15,40],[60,40],[86,166],[-44,166]);
    for(let i=0;i<4;i++)stroke(gold,4,[-16-i*5,48+i*26],[61+i*5,48+i*26]);
    for(let i=0;i<3;i++)window(23,62+i*26,5,10,lit);
    block(-10,-15,66,50,'#524679');
    for(const x of [-14,55])block(x,-17,5,56,gold);
    shape('#a33864',[-28,-12],[22,-57],[72,-12]);oval(22,-57,5,5,gold);
    stroke(gold,5,[-27,-12],[72,-12]);stroke(gold,7,[-22,37],[68,37]);
    home=[22,11];
  }else{
    for(const a of [-1,1]){
      stroke('#66364b',17,[a*122,135],[a*74,89],[a*150,36]);
      for(let i=0;i<4;i++)oval(a*(92+i*13),39-i*15,25,12,'#3c947e',a*(i%2?-.84:.71));
    }
    oval(0,69,95,35,'#73384b');
    for(const a of [-1,0,1]){
      const c=last&&a===-1?gold:ivory;
      oval(a*41,52+10*a,21,31,c,.19*a);
      if(last&&a===-1){
        oval(-36,36,4,4,sky);shape('#ef7736',[-22,37],[-8,44],[-22,49]);
      }else for(let j=0;j<4;j++)oval(a*41-7+j%2*11,38+10*a+j*6,2,3,'#cb9d82');
    }
    for(let i=0;i<6;i++)stroke(i%2?gold:'#b16540',10,[-95+i*7,61+i*9],[3,112+i*8,95-i*7,61+i*9]);
    home=[38,3];
  }
  // The repeated stops show the bird approaching from the other side.
  const prior=cover?0:order.slice(0,page).filter(i=>i===spot).length;
  const approach=prior%2?-1:1;
  g.save();g.scale(approach,1);g.translate(-52,prior===2?-90:-64);
  g.setLineDash([4,7]);stroke(lit,2,[-96,56],[-67,-25,-19,20]);g.setLineDash([]);
  g.rotate(prior===2?.19:-.16);
  shape(sky,[-20,-5],[-72,-24],[-46,0],[-67,23],[-17,11]);
  shape(sky,[-14,-2],[-42,-59],[-2,-34],[15,5]);
  oval(0,0,36,20,sky);oval(1,7,32,13,ivory);
  oval(27,-8,19,19,sky);oval(29,-1,13,9,rose);
  shape(gold,[43,-11],[61,-5],[44,-1]);
  oval(34,-13,5,5,ivory);oval(35,-13,3,3,sky);
  shape('#474e89',[12,-7],[-40,5],[-62,48],[-18,32]);
  stroke('#909ad6',3,[-14,9],[-44,32]);stroke('#909ad6',3,[-5,11],[-25,27]);
  g.restore();
  const [x,y]=last?home:[25*approach,-87];
  g.translate(x,y);
  const halo=g.createRadialGradient(0,0,10,0,0,48);
  halo.addColorStop(0,'#ffdf82e6');halo.addColorStop(1,'#ffde8000');
  oval(0,0,48,48,halo);
  const points=Array.from({length:10},(_,i)=>{
    const a=i*Math.PI/5,r=i%2?12:26;return [Math.sin(a)*r,-Math.cos(a)*r];
  });
  shape(lit,...points);stroke(gold,2,...points,points[0]);
  oval(-5,-2,1.7,2.6,sky);oval(5,-2,1.7,2.6,sky);stroke(sky,1.7,[-3,4],[0,7,3,4]);
  g.restore();
}
