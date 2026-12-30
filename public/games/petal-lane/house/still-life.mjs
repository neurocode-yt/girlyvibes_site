import {ink} from './atelier.mjs';
import {moveTo} from './room-tools.mjs';
const T=THREE,pi=Math.PI;
const {pink,cream,white,oak,brass,gold,berry,velvet,blush,leaf,mint,lilac,slate}=ink;
const palettes=[
  ['#f4aac1','#ffeed7','#ae516f','#ffcf82'],
  ['#87c8c2','#fff4cd','#579d89','#fff2c4'],
  ['#453768','#de91af','#80588f','#ffe9a0'],
];
// Original continuous painted cyclorama behind the physical models.
function backdrop(i){
  const [sky,mist,hill,sun]=palettes[i];
  const map=Art.texture(768,448,(g,w,h)=>{
    const grad=g.createLinearGradient(0,0,0,h);
    grad.addColorStop(0,sky);grad.addColorStop(.83,mist);g.fillStyle=grad;g.fillRect(0,0,w,h);
    const oval=(x,y,a,b,c)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,a,b,0,0,2*pi);g.fill()};
    oval(544,144,75,75,sun);
    if(i===2)oval(575,115,64,64,sky);
    const rng=Art.random(392);
    for(let j=0;j<54;j++){
      const x=rng()*w,y=rng()*280,r=rng()*4+1;
      oval(x,y,r,1,'#fff9dc');oval(x,y,1,r*1.46,'#fff9dc');
    }
    for(let j=0;j<7;j++){
      const x=rng()*w,y=117+rng()*142;
      oval(x,y,74,13,'#fffbeb66');oval(x-9,y-9,31,22,'#fffbeb55');
    }
    for(let j=0;j<5;j++)oval(190*j,397+39*Math.sin(j*4),177,111,hill+'79');
    for(let j=0;j<7;j++)oval(133*j,441+35*Math.cos(j*2),158,96,hill);
    for(let j=0;j<35;j++){
      const x=rng()*w,y=h-rng()*64;
      for(let m=0;m<5;m++)oval(x+5*Math.sin(1.257*m),y+5*Math.cos(1.257*m),4,4,'#fff6df');
      oval(x,y,3,3,sun);
    }
  });
  return new T.MeshBasicMaterial({map});
}
export function stillLife(k,parent,materials=palettes.map((_,i)=>backdrop(i))){
  const {box,mesh,beam,ball,hoop,post,pearl,bow,heart,group,inGroup,bloom,path,shade,glow}=k;
  const items=[],stands=[];
  let sky,reflection;
  inGroup(parent,()=>{
    sky=mesh(new T.PlaneGeometry(6,3.44),materials[0],0,1.58,-1.03);
    box(0,1.56,-1.086,6.16,3.58,.084,brass);
    for(const x of [-2.76,2.76]){
      for(let j=0;j<6;j++){
        const u=x+Math.sign(x)*(.1*j-.147);
        ball(u,2.41,-.876,.11,1.01,.127,j%2?velvet:berry,0,0,Math.sign(x)*-.122,'silk');
        ball(u,.67,-.876,.106,.834,.148,j%2?velvet:pink,0,0,Math.sign(x)*.208,'silk');
      }
      bow(x,1.466,-.692,.62,gold);
    }
    for(let i=0;i<15;i++){
      const x=(i-7)*.39;
      ball(x,3.265,-.85,.311,.228,.189,velvet);
      pearl(x,3.058,-.809,.047,gold,'light');
    }
    box(0,-.089,0,5.56,.177,2.03,cream);
    box(0,-.058,1.02,5.57,.052,.063,brass);
    reflection=glow(0,.022,0,3.78);reflection.rotation.x=-pi/2;
    for(let j=-1;j<=1;j++){
      const x=1.26*j;
      post(x,.025,0,.585,.046,brass);post(x,.059,0,.545,.044,blush);
      shade(x,.076,0,1.07,.886);
      stands.push(new T.Vector3(x,.12,0));
      items.push(group(0,.088,0));
    }
  });
  inGroup(items[0],()=>{
    post(0,.245,0,.262,.457,cream);
    ball(0,.312,0,.323,.263,.33,mint,0,0,0,'silk');
    for(const y of [.051,.522])post(0,y,0,.292,.065,brass);
    for(let i=-1;i<=1;i++){
      const x=i*.259,y=1.24-.204*Math.abs(i);
      beam(0,.433,0,x,y,0,.022,leaf);
      ball(x+.137,.76,.012,.081,.201,.055,leaf,0,0,-.9);
      bloom(x,y,.053,.245,i===0?berry:pink);
    }
    bow(0,.384,.323,.435,berry);
  });
  inGroup(items[1],()=>{
    box(0,.414,0,.839,.823,.79,lilac);
    box(0,.78,0,.893,.165,.85,berry);
    for(const sign of [-1,1]){
      box(sign*.452,.431,0,.024,.837,.195,gold);
      box(0,.431,sign*.435,.184,.837,.023,gold);
    }
    box(0,.879,0,.894,.028,.195,gold);bow(0,.988,.064,.821,blush);
    heart(0,.489,.46,.286,berry);
  });
  inGroup(items[2],()=>{
    post(0,.047,0,.508,.071,gold);post(0,.105,0,.478,.054,cream);
    ball(0,.459,0,.44,.374,.424,pink,0,0,0,'silk');
    hoop(.421,.513,0,.24,brass);
    path([[-.31,.4,0],[-.51,.519,0],[-.63,.823,0]],.098,cream);
    post(0,.774,0,.288,.065,brass);ball(0,.837,0,.309,.102,.31,cream);
    pearl(0,.992,0,.088,gold);bloom(0,.463,.415,.193,cream);
  });
  let last,light=0;
  function arrange(s,dt=0,animate=false){
    if(!s){parent.visible=false;return}
    parent.visible=true;
    sky.material=materials[s.scene];
    const instant=!animate||last!==s;last=s;
    light=moveTo(light,s.light-1,instant?2:dt*3);
    reflection.position.x=light*1.5;
    for(let i=0;i<3;i++){
      const j=s.props.indexOf(i),o=items[i],newly=!o.visible;
      o.visible=j>=0;
      if(j<0)continue;
      if(newly&&!instant)o.position.y=.571;
      o.position.set(stands[j].x,moveTo(o.position.y,.088,instant?2:dt*1.24),0);
    }
  }
  return {arrange,materials,stands,items,sky};
}

// Shots have 30 samples each. The desk and the theatre print use this exact
// camera path, evaluated from a bounded save, never a device camera or file.
export function composition(s,frame){
  const pan=(s.track-1)*1.16;
  if(frame===undefined)return [[pan,1.19,3.21],[0,.981,0],4.91];
  const t=(frame%30)/29;
  if(frame<30)return [[pan,1.19,3.21-.41*t],[0,.981,0],4.91-.55*t];
  if(frame<60)return [[pan*.51,1.58,3.16],[1.26*(2*t-1),.694,0],2.11];
  return [[pan-1.07+2.14*t,2.26,3.91],[0,.884,0],4.95];
}
