import {ink} from './atelier.mjs';
import {frameCamera} from './pavilion.mjs';
import {orders} from './outings-plan.mjs';
import {bows} from './festive-plan.mjs';

const {cream,brass,berry,pink,gold}=ink;
const T=THREE;
export const flavours=[['Taro','تارو'],['Strawberry','فراولة'],['Matcha','ماتشا']];
const sleeve=[['Heart','قلب'],['Star','نجمة'],['Flower','زهرة']];
const topping=[['Black pearls','لؤلؤ أسود'],['Honey pearls','لؤلؤ العسل']];

function paintCard(g,id){
  const o=orders[id],syrup=['#ff97ac','#b195eb','#83c29a'][o.tea],accent=['#9d3968','#6a3a9c','#196a59'][o.tea];
  const boba=o.pearls?'#f6a538':'#432a47';
  const rect=(x,y,w,h,r,c)=>{g.fillStyle=c;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()};
  const dot=(x,y,r,c)=>{g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fillStyle=c;g.fill()};
  const motif=(x,y,r)=>{
    g.save();g.translate(x,y);g.scale(r/30,r/30);
    if(o.cup===0){g.fillStyle=accent;g.fill(new Path2D('M0 27C-62 -13 -18 -40 0 -18C18 -40 62 -13 0 27'))}
    else if(o.cup===1){g.fillStyle=accent;g.fill(new Path2D('M0 -32L10 -9L34 -9L15 6L21 31L0 16L-21 31L-15 6L-34 -9L-10 -9Z'))}
    else{for(let i=0;i<6;i++){g.rotate(Math.PI/3);dot(0,-19,12,accent)}dot(0,0,12,'#ffd370')}
    g.restore();
  };
  rect(0,0,600,820,0,'#ffe7d0');rect(9,9,582,802,20,'#bf8653');rect(14,14,572,792,18,'#fff9ec');
  for(let n=0;n<10;n++){rect(29+54*n,28,54,50,2,n%2?syrup:'#ffead8');dot(56+n*54,71,27,n%2?syrup:'#ffead8')}
  g.textAlign='center';g.fillStyle=accent;g.font='italic bold 56px Georgia';g.fillText('Pookie Boba',300,169);
  g.font='bold 36px Georgia';g.fillText(flavours[id][0]+'  ·  '+flavours[id][1],300,220);
  dot(300,447,187,syrup+'48');dot(300,447,159,'#fff7ec');
  g.save();g.translate(260,290);g.rotate(-.23);rect(0,-59,24,170,9,accent);rect(4,-55,6,154,2,'#fff7cf');g.restore();
  const cup=new Path2D('M174 334H426L390 607Q300 631 210 607Z');
  g.fillStyle=syrup;g.fill(cup);g.lineWidth=8;g.strokeStyle=accent;g.stroke(cup);
  for(let j=0;j<2;j++)for(let i=0;i<6;i++){
    const x=226+i*29+7*j,y=592-j*32;
    dot(x,y,14,boba);dot(x-4,y-4,4,'#fff1af');
  }
  rect(178,410,244,115,22,'#fff6df');dot(300,467,52,'#fad685');dot(300,467,45,'#fff8e8');motif(300,467,33);
  rect(158,311,284,40,15,accent);rect(174,317,248,11,6,'#fff0d6');
  rect(204,355,11,44,6,'#ffffffa0');
  for(const s of [-1,1])for(let i=0;i<3;i++)motif(300+s*(165+29*(i%2)),377+i*86,12+i*3);
  for(let n=0;n<3;n++){const x=134+166*n;dot(x,706,59,syrup+'68');dot(x,706,52,'#fff9ed')}
  motif(134,706,26);rect(277,677,46,60,14,syrup);rect(279,666,42,15,6,accent);
  for(let i=0;i<3;i++)dot(466+20*Math.sin(i*2.094),706-20*Math.cos(i*2.094),13,boba);
}
export function keepsakes(k,levels,rise,hits){
  const {group,inGroup,box,hoop,post,bow,mesh,pearl,ball}=k;
  let card,face;
  const cx=-6.66,cy=2*rise+1.44,cz=9.47;
  inGroup(levels[3],()=>{card=group(cx,cy,cz);card.rotation.x=-.17});
  inGroup(card,()=>{
    box(0,0,0,.506,.674,.033,brass);box(0,-.335,.018,.52,.036,.093,gold);
    box(0,-.16,-.129,.044,.447,.041,brass,.59);
    face=mesh(new T.PlaneGeometry(.471,.644),new T.MeshBasicMaterial({map:Art.texture(600,820,g=>paintCard(g,0))}),0,0,.018);
    bow(0,.342,.024,.147,berry);hits.recipe.add(card,'flip',0,0,.017,.32);
  });
  const seals=[];
  for(const [i,[f,x,z,s]] of bows.entries()){
    let mount,gem;
    inGroup(levels[f+1],()=>{mount=group(x,f*rise+1.39,z);mount.rotation.y=s===1?0:Math.PI});
    inGroup(mount,()=>{
      ball(0,0,0,.304,.343,.048,brass);
      ball(0,0,.03,.272,.308,.045,0x763350);
      hoop(0,0,.067,.232,gold);
      bow(0,.018,.081,.3,pink);
      for(let j=0;j<12;j++)pearl(.257*Math.sin(Math.PI*j/6),.291*Math.cos(Math.PI*j/6),.064,.015,cream);
      gem=mesh(new T.OctahedronGeometry(.075),new T.MeshBasicMaterial({color:0xffdae0}),0,-.002,.154);
      hits['seal'+i].add(mount,'stamp',0,0,.09,.34);
    });
    seals.push(gem);
  }
  let last=0;
  function update(data){
    card.visible=data.recipe!==null;
    if(card.visible&&last!==data.recipe){
      last=data.recipe;
      const texture=face.material.map;
      paintCard(texture.image.getContext('2d'),last);texture.needsUpdate=true;
    }
    seals.forEach((g,i)=>{
      const on=!!(data.ball.bows&1<<i);
      g.material.color.set(on?0x50f7db:0xffda97);g.scale.setScalar(on?1.46:.84);
    });
  }
  function focus(camera,panel,id,v){
    if(id==='recipe'){
      const z=v.zoom?.54:.81;
      frameCamera(camera,panel,[cx,cy+.14,cz+z],[cx,cy,cz],v.zoom?.52:.736,v.zoom?.75:.951);
    }else{
      const [f,x,z,s]=bows[Number(id.at(-1))],y=f*rise+1.39;
      frameCamera(camera,panel,[x,y+.06,z+s*1.24],[x,y,z],1.06,1.23);
    }
    return true;
  }
  return {update,focus,card,seals};
}
export function recipePanel({data,tr,h,line,grid,button,primary,select,show,save,draw,v}){
  const id=data.recipe,o=orders[id];
  h('My café recipe','وصفتي من المقهى');
  line(...[0,1].map(i=>[sleeve[o.cup],flavours[id],topping[o.pearls]].map(pair=>pair[i]).join(' · ')));
  line('Match the sleeve, pour the tea, then add pearls and seal.','اختاري الغلاف واسكبي الشاي ثم أضيفي اللؤلؤ وأغلقي الكوب.');
  const flip=v.actions.flip=()=>{v.zoom=!v.zoom;draw()};
  const g=grid();
  button(v.zoom?tr('Full card','البطاقة كاملة'):tr('Look closer','نظرة أقرب'),flip,g);
  button(tr('Back to my desk','العودة إلى مكتبي'),()=>show('suite'),g);
  primary('Return to the café','عودي إلى المقهى',()=>select('cafe'));
}
