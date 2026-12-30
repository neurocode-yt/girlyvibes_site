import {ink} from './atelier.mjs';
import {ease,moveTo,hotSpots} from './room-tools.mjs';
import {cart,cartX,taskOrder} from './subject-plan.mjs';
import {paperModels} from './paper-models.mjs';

const T=THREE,pi=Math.PI,turn=2*pi/3;
const {brass,gold,cream,berry,slate,iron,oak,blush,mint}=ink;
const jade=0x28676c;
const colors=['#c14464','#298371','#4b5893'];
function circle(g,x,y,r,c){
  g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,2*pi);g.fill();
}
function picture(g,i,x,y,r){
  g.save();g.translate(x,y);g.scale(r/64,r/64);
  circle(g,0,0,66,'#a26b38');circle(g,0,0,62,'#fff7d9');
  if(i===0){
    for(let j=0;j<4;j++){
      g.fillStyle=j===3?'#ecd19b':'#dc5379';
      g.beginPath();g.moveTo(2,2);g.arc(2,2,45,0,pi/2);g.closePath();g.fill();g.rotate(pi/2);
    }
  }else if(i===1){
    for(let j=0;j<8;j++){
      g.rotate(pi/4);g.fillStyle=j%2?'#e2567b':'#f7a4b6';g.beginPath();g.ellipse(0,-26,13,23,0,0,pi*2);g.fill();
    }
    circle(g,0,0,20,'#86514b');circle(g,0,0,16,'#ffcc4e');
  }else{
    circle(g,22,-28,12,'#ffa734');
    g.fillStyle='#3b666e';g.beginPath();g.moveTo(-52,18);g.lineTo(-14,-47);g.lineTo(6,-12);
    g.lineTo(18,-21);g.lineTo(49,18);g.fill();
    g.fillStyle='#3687c9';g.beginPath();g.moveTo(-14,5);g.bezierCurveTo(29,20,-25,16,31,39);
    g.lineTo(-4,47);g.bezierCurveTo(-31,26,8,19,-14,5);g.fill();
  }
  g.restore();
}
function dialArt(g){
  g.translate(256,256);
  circle(g,0,0,255,'#603746');
  for(let i=0;i<3;i++){
    g.fillStyle=colors[i];g.beginPath();g.moveTo(0,0);g.arc(0,0,246,-5*pi/6+.024,-pi/6-.024);g.fill();
    for(let j=-4;j<=4;j++)circle(g,225*Math.sin(j*.211),-225*Math.cos(j*.211),5,'#fbd796');
    picture(g,i,0,-138,85);
    g.rotate(turn);
  }
  circle(g,0,0,53,'#653552');circle(g,0,0,46,'#ffde91');
}
function cardArt(g,i){
  g.fillStyle='#ffefd5';g.fillRect(0,0,216,168);
  g.lineWidth=5;g.strokeStyle=colors[i];g.strokeRect(6,6,204,156);
  for(const x of [20,196])for(const y of [20,148])circle(g,x,y,6,'#b27851');
  picture(g,i,108,84,67);
}

export function bookCart(k,root){
  const {inGroup,box,group,mesh,beam,pearl,ball,hoop}=k;
  const menu=hotSpots(),models=[hotSpots(),hotSpots(),hotSpots()];
  let rail,base,dial,face,page,showcase,cover;
  const wheels=[];
  inGroup(root,()=>{
    rail=group(0,0,cart.depth);
    inGroup(rail,()=>{
      base=group(cart.rest,0,0);
      for(const a of [-1,1])box(2.22,.021,a*.327,1.858,.031,.03,brass);
    });
  });
  inGroup(base,()=>{
    k.shade(0,.01,0,1.98,1.14);
    for(const a of [-1,1]){
      for(const b of [-1,1]){
        const x=a*.548,z=b*.327;
        const wheel=group(x,.138,z);
        inGroup(wheel,()=>{
          hoop(0,0,0,cart.wheel,iron);hoop(0,0,0,.091,brass);
          for(let j=0;j<4;j++)box(0,0,0,.182,.012,.016,brass,0,0,j*pi/4);
          ball(0,0,0,.032,.032,.031,gold);
        });
        wheels.push(wheel);
        beam(x,.138,z-b*.047,x,.264,z-b*.047,.018,iron);
        beam(a*.621,.255,b*.376,a*.621,1.023,b*.376,.028,brass);
        pearl(a*.621,1.023,b*.376,.036,gold);
      }
      beam(.65,.85,a*.32,.689,1.09,a*.32,.017,brass);
    }
    beam(.689,1.09,-.32,.689,1.09,.32,.018,brass);
    for(const y of [.268,.593,.96]){
      box(0,y,0,1.342,.063,.855,jade);
      box(0,y+.032,0,1.36,.014,.866,brass);
    }
    for(let i=0;i<15;i++){
      const h=.195+.044*Math.sin(i*1.23),x=(i-7)*.074;
      box(x,.308+h/2,.083,.067,h,.566,[berry,slate,mint,oak,blush][i%5]);
      for(const a of [-1,1])box(x,.308+h/2+a*.059,.37,.06,.009,.01,gold);
    }
    box(0,.779,.34,1.16,.305,.063,iron);
    for(const [i,id] of taskOrder.entries()){
      const x=(i-1)*.383;
      box(x,.78,.387,.367,.28,.038,brass);
      const map=Art.texture(216,168,g=>cardArt(g,id));
      const panel=mesh(new T.PlaneGeometry(.343,.265),new T.MeshBasicMaterial({map}),x,.78,.408);
      menu.add(panel,'match'+id,0,0,0,.159);
    }
    beam(-.319,.99,-.078,-.319,1.4,-.17,.042,iron);
    dial=group(-.319,1.354,-.026);dial.rotation.x=-.152;
    inGroup(dial,()=>{
      k.use('post',0,0,-.032,.317,.052,.317,iron,pi/2);
      hoop(0,0,0,.312,brass);
      const map=Art.texture(512,512,dialArt);
      face=mesh(new T.CircleGeometry(.31,72),new T.MeshBasicMaterial({map}),0,0,.003);
      ball(0,0,.027,.056,.056,.05,brass);pearl(0,0,.074,.027,berry);
      k.use('cone',0,.33,.042,.04,.09,.04,gold,0,0,pi);
      box(0,.379,.012,.09,.032,.059,iron);
      menu.add(dial,'spin',0,0,.051,.071);
      for(let i=0;i<3;i++)menu.add(face,'choose'+i,Math.sin(turn*i)*.168,Math.cos(turn*i)*.168,.004,.104);
    });
    showcase=group(.303,1.037,.303);
    inGroup(showcase,()=>{
      box(0,-.021,-.327,.658,.04,.669,berry);
      box(0,-.002,-.327,.638,.017,.646,cream);
      for(let j=0;j<5;j++)k.use('ring',-.26+j*.13,0,-.009,.033,.033,.033,brass,0,pi/2);
      page=group(0,.015,0);
      inGroup(page,()=>{
        box(0,.33,-.013,.669,.663,.025,jade);
        box(0,.33,.001,.647,.642,.006,0xffeac0);
        const sky=new T.PlaneGeometry(.624,.622);
        const high=new T.Color(0x93ceed),low=new T.Color(0xffefd3);
        sky.setAttribute('color',new T.Float32BufferAttribute([high,high,low,low].flatMap(c=>c.toArray()),3));
        mesh(sky,new T.MeshBasicMaterial({vertexColors:true}),0,.33,.01);
      });
      // The lid has its own hinge on the far edge. It clears the pop-up
      // before the paper lifts from the binding nearest the reader.
      cover=group(0,.046,-.665);
      let binding;
      inGroup(cover,()=>binding=group(0,0,.331));
      inGroup(binding,()=>{
        box(0,0,0,.672,.027,.679,0x934264);
        for(const a of [-1,1]){
          box(a*.293,.016,0,.009,.005,.597,gold);
          box(0,.016,a*.293,.598,.005,.01,gold);
        }
        hoop(0,.02,0,.16,brass,true);
        for(let j=0;j<8;j++){
          const a=j*pi/4;
          ball(.074*Math.sin(a),.024,.074*Math.cos(a),.032,.009,.057,blush,0,a,0);
        }
        ball(0,.025,0,.047,.017,.047,gold);
      });
    });
  });
  const pose=paperModels(k,page,models);
  page.visible=false;
  let arrive=0,open=0;
  function update(dt,v,s,still){
    if(!v&&!arrive)return;
    arrive=moveTo(arrive,+!!v,still?1:dt*1.42);
    const trip=ease(arrive);
    base.position.x=cartX(trip);
    for(const w of wheels)w.rotation.z=(cart.rest-base.position.x)/cart.wheel;
    const delta=turn*s.subject-face.rotation.z;
    const angle=Math.atan2(Math.sin(delta),Math.cos(delta));
    face.rotation.z+=moveTo(0,angle,still?pi:dt*5.8);
    open=moveTo(open,+(!!v&&s.open),still?1:dt*1.3);
    const lift=ease((open-.32)/.68);
    cover.rotation.x=-(pi/2+.11)*ease(open/.58);
    page.rotation.x=-pi/2+lift*(pi/2-.196);
    page.visible=open>.08;
    if(page.visible)pose(s,dt,still,lift);
  }
  // Even where two models share an action name, only the active one's
  // physical buttons participate in projection and hit testing.
  function touch(camera,e,v,s){
    const hits=s.open?models[s.subject]:menu;
    const id=hits.touch(camera,e,v.actions);
    if(id)v.actions[id]();
  }
  return {base,face,wheels,page,cover,menu,models,update,touch,get arrival(){return ease(arrive)},get open(){return ease(open)}};
}
