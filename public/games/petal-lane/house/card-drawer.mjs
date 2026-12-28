import {ink} from './atelier.mjs';
import {byRoom} from './floorplan.mjs';
import {themes,tint} from './petals.mjs';
import {newDrawer,runtime} from './reading-plan.mjs';
import {ease,moveTo} from './room-tools.mjs';

const {dark,brass,gold,cream,berry}=ink;
const T=THREE,pi=Math.PI;

// These little letterpress cards share their symbols with the rose window.
// Only the three sheets on display have textures, however long the catalog.
export function printCard(map,c,lang){
  const g=map.image.getContext('2d'),i=+(lang==='ar'),d=byRoom[c.room];
  g.save();
  const paper=g.createLinearGradient(0,0,384,504);
  paper.addColorStop(0,'#fff2d4');paper.addColorStop(.55,'#fffaf2');paper.addColorStop(1,'#f7d7bd');
  g.fillStyle=paper;g.fillRect(0,0,384,504);
  g.strokeStyle='#aa6046';g.lineWidth=4;g.strokeRect(12,12,360,480);
  g.lineWidth=1;g.strokeRect(19,19,346,466);
  const dot=(x,y,r,color)=>{g.fillStyle=color;g.beginPath();g.arc(x,y,r,0,2*pi);g.fill()};
  const accent=tint(c.theme);
  for(const y of [19,485])for(const x of [19,365]){
    dot(x,y,9,'#ba7650');dot(x,y,5,'#ffdd91');
  }
  g.direction=i?'rtl':'ltr';g.textAlign='center';
  const label=(text,y,size,width=314)=>{g.fillStyle='#582339';g.font='bold '+size+'px '+(i?'sans-serif':'Georgia,serif');g.fillText(text,192,y,width)};
  label(String(d.number).padStart(2,'0')+' · '+d[lang],63,26);
  g.save();g.translate(192,194);
  for(let k=0;k<8;k++){
    g.rotate(pi/4);g.fillStyle=accent;g.lineWidth=2;g.strokeStyle='#a66d41';
    g.beginPath();g.ellipse(0,-66,31,42,0,0,2*pi);g.fill();g.stroke();
    dot(0,-94,6,'#fff9dc');
  }
  dot(0,0,69,'#b77947');dot(0,0,65,'#fff6da');
  g.scale(4.4,4.4);g.translate(-12,-12);g.strokeStyle='#672642';g.lineWidth=1.5;
  g.lineCap=g.lineJoin='round';g.stroke(new Path2D(themes[c.theme][3]));
  g.restore();
  label(c.title[i],359,34);label(themes[c.theme][i],409,25);
  label(runtime(c,lang),456,25);
  g.restore();map.needsUpdate=true;
}

export function cardDrawer(k,root){
  const {inGroup,group,box,ball,pearl,mesh,beam}=k;
  let drawer,handle;
  inGroup(root,()=>{
    drawer=group(0,.633,1.401);
    inGroup(drawer,()=>{
      box(0,-.064,-.362,1.52,.033,.724,dark);
      for(const side of [-1,1]){
        box(side*.749,0,-.349,.026,.15,.693,dark);
        box(side*.749,.076,-.349,.031,.008,.696,brass);
      }
      box(0,0,0,1.594,.227,.062,dark);
      box(0,0,.033,1.514,.179,.018,brass);
      box(0,0,.045,1.49,.156,.014,0x753d49);
      for(let j=-3;j<=3;j++)if(j)pearl(j*.209,0,.059,.019,gold);
      handle=group(0,0,.056);
      inGroup(handle,()=>{
        for(const s of [-1,1])beam(s*.127,0,0,s*.127,.009,.064,.021,brass);
        beam(-.129,.009,.064,.129,.009,.064,.024,gold);
        ball(0,.009,.068,.049,.06,.026,brass);
        ball(0,.009,.086,.036,.043,.02,berry);
      });
    });
  });
  // The rack slides clear of the desk before its three brass leaves rise.
  const slots=[];
  inGroup(drawer,()=>{
    for(let i=0;i<3;i++){
      const hinge=group((i-1)*.435,-.029,-.092);
      const card=group(0,0,0),map=Art.texture(384,504,()=>{});
      let face,tab;
      inGroup(hinge,()=>{
        box(0,.162,0,.346,.33,.016,brass);
        box(0,.167,.013,.33,.305,.016,0x4a3149);
        box(0,.012,.047,.36,.036,.095,brass);
      });
      inGroup(card,()=>{
        box(0,0,0,.356,.465,.011,cream);
        face=mesh(new T.PlaneGeometry(.354,.463),new T.MeshBasicMaterial({map}),0,0,.0065);
        tab=group(.146,.216,.012);
        inGroup(tab,()=>{
          box(0,0,0,.04,.115,.006,berry);pearl(0,-.045,.005,.011,gold);
        });
      });
      hinge.rotation.x=-pi/2;
      card.visible=false;
      slots.push({hinge,card,face,tab,map,height:0,offset:0});
    }
  });
  let slide=0;
  function update(dt,v,data,still){
    if(!v&&!slide)return;
    slide=moveTo(slide,+!!v,still?1:dt*1.64);
    drawer.position.z=1.401+.54*ease(slide/.52);
    const lift=ease((slide-.52)/.48);
    const selected=v?.selected;
    const others=slots.filter((_,i)=>{
      const item=v?.shown[data.lang==='ar'?2-i:i];
      return item&&item!==selected;
    });
    for(const [i,s] of slots.entries()){
      const item=v?.shown[data.lang==='ar'?2-i:i];
      if(v){
        s.item=item;s.card.visible=!!item;
        if(item){
          const key=item.id+data.lang;
          if(s.key!==key){printCard(s.map,item,data.lang);s.key=key}
          s.tab.visible=data.reading.includes(item.id);
        }
      }
      s.hinge.rotation.x=-pi/2+lift*(pi/2-.275);
      s.height=moveTo(s.height,+(!!item&&item===v.selected),still?1:dt*3.6);
      const a=ease(s.height)*lift;
      s.card.visible=s.card.visible&&slide>0;
      // Make space for the lifted card without putting a neighbour behind it.
      const place=others.indexOf(s);
      const target=selected&&place>=0?(place?1:-1)*.485-s.hinge.position.x:0;
      s.offset=moveTo(s.offset,target,still?1:dt*3.6);
      s.card.position.set((s.hinge.position.x+s.offset)*(1-a),-.029,-.092);
      s.card.rotation.x=s.hinge.rotation.x;
      s.card.translateY(.249+lift*.121+a*.091);
      s.card.translateZ(.036+a*.235);
      s.card.scale.setScalar(1+a*.29);
    }
  }
  function touch(ray,r){
    if(!r.drawer){
      if(!ray.intersectObject(handle,true).length)return false;
      r.drawer=newDrawer();return true;
    }
    const v=r.drawer;
    if(slide<1||v.confirm)return false;
    const hit=ray.intersectObjects(slots.filter(s=>s.card.visible).map(s=>s.face),false)[0];
    if(!hit)return false;
    const s=slots.find(s=>s.face===hit.object);
    const card=s.item;
    if(!v.shown.includes(card))return false;
    v.selected=v.selected===card?null:card;
    return true;
  }
  return {drawer,handle,slots,update,touch,get zoom(){return ease(slide)}};
}
