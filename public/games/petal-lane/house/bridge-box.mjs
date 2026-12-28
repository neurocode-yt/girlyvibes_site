import {bookmarkAlbum} from './bookmark-album.mjs';
import {albums,secretSpots,stairX} from './secret-plan.mjs';
import {ink} from './atelier.mjs';
import {frameCamera} from './pavilion.mjs';
import {sign} from './post-room.mjs';
import {plaque} from './post-art.mjs';

const T=THREE,pi=Math.PI;
const {cream,brass,gold,pink,blush,berry,white,velvet,mint,lilac,shell,oak}=ink;
const green=0x347072,inkBlue=0x303852,wood=0x663848;
const ease=t=>T.MathUtils.smoothstep(t,0,1);
function pageArt(i,left){
  return Art.texture(384,432,g=>{
    const accent=['#396e6b','#aa3f59','#534577'][i],gold='#cf964d';
    const fill=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
    const dot=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,2*pi);g.fill()};
    const draw=(path,c)=>{g.fillStyle=c;g.fill(new Path2D(path))};
    fill(0,0,384,432,'#fff1d7');
    for(const t of [12,19]){g.strokeStyle=t===12?gold:accent;g.lineWidth=3;g.strokeRect(t,t,384-t*2,432-t*2)}
    for(const x of [29,355])for(const y of [29,403])dot(x,y,8,accent);
    g.fillStyle=accent;g.textAlign='center';
    if(left){
      g.font='bold 23px Georgia';g.fillText('G I R L Y   V I B E S',192,79);
      g.font='bold 36px Georgia';g.fillText(albums[i].name[0],192,179,320);
      g.direction='rtl';g.fillText(albums[i].name[1],192,244,320);
      for(let k=0;k<3;k++)dot(160+32*k,339,k===i?12:7,k===i?accent:gold);
    }else{
      dot(192,203,148,gold);dot(192,203,142,accent);
      if(i===0){
        for(let j=0;j<5;j++){
          const x=81+j*44,h=[104,128,93,143,117][j];
          fill(x,269-h,39,h,['#f19291','#9ad2ba','#ffd9c3','#fdb177','#dda8c7'][j]);
          for(const y of [274-h,253])fill(x,y,39,7,'#fff2c1');
        }
        fill(62,270,260,15,gold);
        dot(192,235,21,gold);
        draw('M126 224Q153 203 151 170C151 102 233 102 233 170Q231 201 258 224Z','#ffe08c');
        dot(192,121,12,'#ffde81');
      }else if(i===1){
        fill(76,131,232,161,'#ffdaba');
        draw('M76 131L192 230L308 131Z','#fff4db');
        dot(192,226,41,'#d25960');
        for(const x of [169,192,215]){
          g.save();g.translate(x,x===192?240:218);
          draw('M0 -12L4 -3L13 -3L6 3L8 12L0 7L-8 12L-6 3L-13 -3L-4 -3Z','#ffe8a6');
          g.restore();
        }
      }else{
        draw('M75 221H306L248 284H133Z','#b7dd86');
        draw('M182 97V216H90Z','#ffeab3');draw('M198 111V216H279Z','#ffb597');
        for(let j=0;j<7;j++)dot(85+35*j,291+5*Math.sin(j*2),12,'#bce9e7');
      }
      g.fillStyle=accent;g.font='bold 26px Georgia';g.fillText('0'+(i+1),192,391);
    }
  });
}
export function bridgeBox(kit,part,target,parent,rise){
  const {box,beam,post,hoop,mesh,pearl,bow,light,glow,heart,inGroup,bloom,ball}=kit;
  const [,x,z]=secretSpots.musicBox,root=part(parent,x,rise,z);
  root.rotation.y=pi;
  const offset=.768;
  const spindle=part(root,offset,1.408,0),key=part(root,offset,1.191,.544);
  const album=part(root,-.788,1.342,.009),leaf=part(album,0,0,.056);
  album.rotation.x=-.85;
  // The staircase descends along its local +Z axis. At the last stop
  // this axis points at the basement threshold from the actual bridge.
  const heading=Math.atan2(x-offset-stairX,z-secretSpots.vaultShelf[2]);
  const dots=[];
  inGroup(root,()=>{
    for(const u of [-1.502,1.502]){
      for(const v of [-.433,.433]){
        post(u,.484,v,.067,.968,wood);
        for(const h of [.108,.296,.831])post(u,h,v,.097,.071,brass);
      }
      light(u,1.574,-.414,.741);glow(u,1.871,-.366,.942);
    }
    box(0,.807,0,3.179,.298,1.004,wood);
    box(0,.867,.51,3.122,.023,.028,brass);
    for(const u of [-1.236,-.631,0,.631,1.236])heart(u,.766,.526,.102,gold);
    box(0,.993,0,3.388,.096,1.193,cream);box(0,.945,0,3.395,.036,1.202,brass);
    box(0,1.282,-.487,3.261,1.522,.129,green);
    for(const y of [1.89,2.031])box(0,y,-.41,3.303,.041,.064,brass);
    sign(kit,plaque('Rose Bridge','جسر الورد'),-.091,1.967,-.35,1.289);
    for(const u of [-1.211,1.145])bow(u,1.912,-.36,.282,pink);
    for(const h of [1.068,1.313])box(offset,h,.022,1.312,.071,1.029,brass);
    box(offset,1.19,.022,1.243,.211,.974,inkBlue);
    for(let j=0;j<3;j++){
      const u=offset+(j-1)*.297;
      hoop(u,1.225,.533,.054,gold);
      const dot=part(root,u,1.225,.537);dots.push(dot);
      inGroup(dot,()=>pearl(0,0,0,.049,0xffef96,'light'));
    }
    post(offset,1.366,0,.471,.05,green);
    hoop(offset,1.399,0,.461,gold,true);
    for(let j=0;j<24;j++)pearl(offset+.437*Math.cos(j*pi/12),1.401,.437*Math.sin(j*pi/12),.014,cream);
    beam(offset,1.151,.462,offset,1.151,.636,.033,brass);
  });
  inGroup(spindle,()=>{
    post(0,0,0,.399,.037,wood);hoop(0,.021,0,.395,brass,true);
    for(let j=0;j<8;j++){
      const y=.045+(7-j)*.046,v=(j-3.5)*.07;
      box(0,y/2,v,.258,y,.073,shell);box(0,y,v,.274,.009,.076,white);
      box(0,y+.008,v,.141,.008,.075,velvet);
      for(const side of [-1,1])post(side*.128,y+.051,v,.008,.1,brass);
    }
    for(const side of [-1,1]){
      beam(side*.128,.476,-.25,side*.128,.145,.249,.013,gold);
      beam(side*.084,.05,.277,0,.047,.373,.015,gold);
    }
    bloom(0,.479,-.25,.051,blush);
  });
  inGroup(key,()=>{
    for(const side of [-1,1]){
      hoop(.108*side,0,.103,.082,gold);
      for(let j=0;j<16;j++)pearl(.108*side+.082*Math.cos(j*pi/8),.082*Math.sin(j*pi/8),.103,.014,brass);
    }
    pearl(0,0,.099,.051,gold);
  });
  const paper=map=>new T.MeshBasicMaterial({map});
  const sheets=albums.map((_,i)=>[paper(pageArt(i,true)),paper(pageArt(i,false))]);
  let left,right,turning;
  inGroup(album,()=>{
    box(0,0,-.026,1.301,.741,.041,berry);
    for(const s of [-1,1])box(s*.316,0,.012,.611,.699,.044,cream);
    left=mesh(new T.PlaneGeometry(.607,.692),sheets[0][0],-.316,0,.038);
    right=mesh(new T.PlaneGeometry(.607,.692),sheets[0][1],.316,0,.038);
    for(let i=0;i<7;i++)pearl(0,(i-3)*.091,.034,.021,gold);
  });
  inGroup(leaf,()=>{
    turning=mesh(new T.PlaneGeometry(.607,.692),sheets[0][1],.316,0,.006);
    mesh(new T.PlaneGeometry(.607,.692),new T.MeshLambertMaterial({color:cream}),.316,0,0,0,pi);
  });
  target(album,'musicBox','page',0,0,.118,1.314,.785);
  target(key,'musicBox','wind',0,0,.165,.591,.364);
  target(root,'musicBox','wind',offset,1.594,.041,1.016,.721);
  const pin=part(album,0,0,.042);
  pin.visible=false;
  inGroup(pin,()=>{
    hoop(0,0,.001,.026,brass);
    beam(0,0,0,0,0,.035,.007,gold);
    pearl(0,0,.036,.018,berry);
    pearl(-.005,.006,.05,.004,cream,'light');
  });
  const kept=bookmarkAlbum(left,right,turning,leaf,pin);
  function update(s,v,lang,dt,still){
    const turningPage=v?.action==='page',winding=v?.action==='wind';
    if(!kept.update(v?.savedList?.selected,lang,dt,still||!v)){
      left.material=sheets[turningPage?v.prior:s.page][0];right.material=sheets[s.page][1];
      leaf.visible=turningPage;
      if(turningPage){
        turning.material=sheets[v.prior][1];leaf.rotation.y=-pi*ease(v.t);
      }
    }
    const a=winding?ease(v.t):1;
    const turns=winding?s.turns-1+a:s.turns;
    key.rotation.z=-pi*2*a;
    spindle.rotation.y=heading+(winding&&v.prior===3?a*pi:(turns-3)*pi*.5);
    dots.forEach((d,i)=>d.visible=turns>=i+1);
  }
  function focus(camera,card){
    const u=kept.zoom,center=x+.788*u;
    frameCamera(camera,card,[center,rise+2.74+.11*u,z-2.031+.69*u],
      [center,rise+1.367-.025*u,z],3.646-2.15*u,2.368-1.451*u);
  }
  return {focus,update,spindle,heading,key,leaf,kept};
}
