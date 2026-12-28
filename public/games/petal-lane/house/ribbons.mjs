import {ink} from './atelier.mjs';
import {swatches} from './fitting-plan.mjs';
import {frameCamera} from './pavilion.mjs';
import {moveTo,ease} from './room-tools.mjs';

const T=THREE,pi=Math.PI;
const {brass,gold,cream,blush,white,berry,pink,mint}=ink;
const thread=[0xff738d,0xffca53,0x66cac5];
const hex=n=>'#'+n.toString(16).padStart(6,'0');

// The drawing is a snapshot of garment, length, three crossings and clasp.
// Redrawing one texture leaves no images or personal photos in the save.
function drawSketch(g,d){
  const a=hex(swatches[d.dress][3]),b=hex(swatches[d.trim][4]),c=hex(swatches[d.trim][5]);
  const stroke=(color,n)=>{g.lineWidth=n;g.strokeStyle=color;g.stroke()};
  const dot=(x,y,r,h,color,angle=0)=>{
    g.beginPath();g.ellipse(x,y,r,h,angle,0,pi*2);g.fillStyle=color;g.fill();
  };
  const shape=(path,color)=>{const p=new Path2D(path);g.fillStyle=color;g.fill(p);g.strokeStyle='#703956';g.lineWidth=3;g.stroke(p)};
  g.save();g.fillStyle='#fff7ec';g.fillRect(0,0,600,760);g.lineCap='round';
  for(let i=0;i<2;i++){g.beginPath();g.roundRect(15+i*9,15+i*9,570-i*18,730-i*18,34);stroke('#dda562',3-i)}
  for(let i=0;i<17;i++){
    g.beginPath();g.moveTo(44,76+i*38);g.lineTo(558,76+i*38);stroke('#f4dfdb',2);
  }
  dot(300,369,214,278,'#ffe5dc');
  for(const x of [91,509])for(let i=0;i<3;i++)dot(x,105+44*i,14,14,hex(thread[i]));
  dot(300,626,187,17,'#efc4ba');
  shape('M246 301 Q165 326 176 395 L218 395 231 365 240 404 Q194 457 129 580 Q298 673 471 580 Q409 453 360 404 L366 365 380 395 424 395 Q432 321 354 301Z',a);
  for(let i=0;i<7;i++){
    g.beginPath();g.moveTo(258+14*i,415);g.lineTo(166+i*44,583+24*Math.sin(pi*i/6));stroke(c,6);
    dot(165+i*45,567+24*Math.sin(pi*i/6),7,7,'#fffbea');
  }
  shape('M229 390 Q300 412 370 390 L367 411 Q295 440 233 411Z',b);
  for(const s of [-1,1])dot(300+23*s,411,26,16,c,-s*.36);
  dot(300,411,11,11,'#f9c44d');
  const wrap=d.mode==='wrap',len=d.length*43;
  dot(300,211,98,110,wrap||d.scarf?b:'#693446');
  dot(300,226,76,84,'#ffcfac');
  for(const s of [-1,1]){dot(300+s*30,222,7,10,'#64364b');dot(300+s*46,245,12,6,'#f59791')}
  g.beginPath();g.arc(300,242,14,.38,pi-.38);stroke('#963954',4);
  if(d.scarf||wrap){
    dot(300,307,106,25,b,-.22);dot(300,307,97,21,c,.21);
  }else for(let i=0;i<5;i++)dot(233+i*33,164-16*Math.sin(i*pi/4),24,28,'#693446',-.25);
  if(wrap){
    dot(397,376+len/2,23,108+len/2,b,-.18);
    dot(378,361+len/2,20,87+len/2,c,-.13);
  }else{
    for(let i=0;i<9;i++)dot(381+12*(i%2),238+i*(18+len/8),13,24,hex(thread[i%3]),i%2?.74:-.74);
  }
  const x=wrap?371:390,y=wrap?304:396+len;
  if(d.clasp===0){
    for(let i=0;i<6;i++)dot(x+16*Math.sin(i*pi/3),y+16*Math.cos(i*pi/3),12,12,'#f24875');
    dot(x,y,10,10,'#ffda66');
  }else{
    g.translate(x,y);
    shape('M0 -32 L9 -10 31 -10 14 5 19 27 0 16 -19 27 -14 5 -31 -10 -9 -10Z','#ffd352');
    g.translate(-x,-y);
  }
  for(const [i,color] of [a,b,c].entries())dot(239+i*61,687,20,20,color);
  g.restore();
}

// Each crossing swaps neighboring strands. The moving strand rises over the
// other one. The unused lengths hang loose until the next crossing.
function ribbonPaths(progress){
  const order=[0,1,2],paths=order.map(()=>[]),start=[-1,0,1];
  for(let step=0;step<3;step++){
    const from=step===1?2:0,top=order[from],bottom=order[1];
    for(let j=step?1:0;j<=12;j++){
      const t=j/12,amount=Math.max(0,Math.min(1,progress-step))*t;
      order.forEach(id=>{
        const way=id===top?1:id===bottom?-1:0;
        const x=start[id]+(1-from)*way*ease(amount);
        paths[id].push(new T.Vector3(x*.122,-(step+t)/3,.075*way*Math.sin(pi*amount)));
      });
    }
    const span=(1-from)*ease(progress-step);
    start[top]+=span;start[bottom]-=span;
    if(progress>=step+1)[order[from],order[1]]=[bottom,top];
  }
  return paths;
}
export function ribbonStudio(k,hits){
  const {group,inGroup,mesh,box,pearl,light,glow,hoop,ball,bow,post,beam,bloom,shade}=k;
  const stand=group(-18.4,0,9.48);
  const colors=[new T.MeshPhongMaterial(),new T.MeshPhongMaterial(),new T.MeshPhongMaterial()];
  const sphere=new T.SphereGeometry(1,22,15);
  function oval(x,y,z,w,h,d,i,angle=0){
    const m=mesh(sphere,colors[i],x,y,z,0,0,angle);m.scale.set(w,h,d);return m;
  }
  let braid,hair,hood,fold,tail,clasp,flower,star,page,picture;
  const cords=[],ends=[];
  inGroup(stand,()=>{
    box(0,1.904,-.639,3.01,3.774,.214,0x70466b);
    ball(0,2,-.501,1.298,1.588,.108,brass);ball(0,2,-.441,1.242,1.529,.108,0xffe1cd);
    for(let i=0;i<28;i++)pearl(1.268*Math.sin(pi*i/14),2+1.55*Math.cos(pi*i/14),-.343,.036,0xffefa6,'light');
    for(const s of [-1,1]){
      k.column(1.43*s,0,-.4,3.831,.115);
      light(1.165*s,2.41,-.14,.848);glow(1.165*s,2.826,-.077,1.36);
      k.bouquet(1.115*s,.421,.084,.59);
    }
    bow(0,3.656,-.28,.655,berry);
    box(0,.233,0,3.045,.376,1.324,cream);
    box(0,.396,0,3.053,.051,1.351,brass);shade(0,.423,0,2.67,1.118);
    post(0,.5,0,.456,.114,brass);post(0,1.424,0,.068,1.874,brass);
    const skirt=mesh(new T.CylinderGeometry(.282,.724,.842,40),colors[0],0,1.246,0);
    skirt.scale.z=.72;
    for(let j=0;j<28;j++){
      const a=pi*j/14;
      oval(.704*Math.sin(a),.857,.506*Math.cos(a),.097,.064,.058,2);
      pearl(.632*Math.sin(a),.98,.461*Math.cos(a),.032,gold);
    }
    oval(0,1.84,0,.389,.382,.258,0);oval(0,1.64,0,.327,.093,.261,1);
    for(const s of [-1,1]){
      oval(.412*s,1.963,0,.177,.217,.22,0,s*.4);
      ball(.144*s,2.066,.114,.178,.096,.139,cream,0,0,-s*.38);
      oval(.089*s,1.645,.244,.108,.068,.045,2,s*.396);
    }
    pearl(0,1.64,.304,.049,brass);
    post(0,2.169,0,.113,.347,cream);
    // A smooth linen display head with stitched features.
    mesh(sphere,new T.MeshLambertMaterial({color:0xffddc1}),0,2.576,.069).scale.set(.405,.462,.414);
    for(const side of [-1,1]){
      ball(.132*side,2.545,.461,.031,.046,.016,0x613544);
      pearl(.132*side-.008,2.562,.476,.009,white);
      ball(.201*side,2.477,.414,.048,.024,.018,pink,0,.45*side);
      beam(0,2.436,.464,.055*side,2.46,.463,.011,berry);
    }
    hair=group();inGroup(hair,()=>{
      ball(0,2.715,-.092,.456,.447,.421,0x713b49);
      for(let j=-2;j<=2;j++)ball(.151*j,2.92-.029*j*j,.233,.132,.138,.141,0x713b49);
    });
    hood=group();inGroup(hood,()=>{
      oval(0,2.629,-.147,.501,.558,.475,1);
      mesh(new T.TorusGeometry(.399,.071,12,52),colors[1],0,2.571,.246);
      oval(0,2.173,.064,.47,.12,.332,1,.176);
    });
    fold=group();inGroup(fold,()=>oval(0,2.151,.082,.447,.107,.36,2,-.256));
    tail=group(.375,2.15,.308);inGroup(tail,()=>{
      oval(.048,-.491,.012,.141,.539,.089,1,.146);
      oval(-.019,-.397,.043,.104,.433,.094,2,.11);
    });
    braid=group(.372,2.71,.389);
    inGroup(braid,()=>{
      for(let i=0;i<3;i++){
        const mat=new T.MeshPhongMaterial({color:thread[i],shininess:35});
        cords.push(mesh(new T.BufferGeometry(),mat,0,0,0));
        ends.push(mesh(new T.SphereGeometry(.052,12,8),mat,0,0,0));
      }
    });
    clasp=group();inGroup(clasp,()=>{
      flower=group();inGroup(flower,()=>bloom(0,0,0,.172,0xff4473));
      const p=new T.Shape();
      for(let i=0;i<10;i++){
        const r=i%2?.091:.203;
        p[i?'lineTo':'moveTo'](Math.sin(pi*i/5)*r,Math.cos(pi*i/5)*r);
      }
      star=mesh(new T.ExtrudeGeometry(p,{depth:.045,bevelThickness:.015,bevelSize:.016,bevelSegments:2}),
        new T.MeshPhongMaterial({color:gold}),0,0,0);
      pearl(0,0,.071,.049,white);
    });
    hits.add(stand,'cross',.374,2.42,.414,.691);
    hits.add(stand,'length',0,1.305,.314,.32);
  });
  const board=group(-21.97,0,10.66);board.rotation.y=.305;
  inGroup(board,()=>{
    for(const x of [-.55,.55])beam(x,.027,.206,x*.527,2.716,-.262,.05,brass);
    beam(0,.03,-.814,0,2.502,-.241,.058,brass);
    box(0,1.766,-.115,1.533,1.921,.159,0x823948);
    box(0,1.766,-.024,1.434,1.828,.091,brass);
    box(0,1.766,.014,1.39,1.78,.055,blush);
    bow(0,2.806,.046,.536,berry);
    for(let j=-1;j<=1;j++)bloom(.382*j,1.785,.036,.133,[white,mint,pink][j+1]);
    page=group(0,1.766,.196);
    inGroup(page,()=>picture=mesh(new T.PlaneGeometry(1.37,1.736),new T.MeshBasicMaterial(),0,0,0));
    hits.add(page,'sketch',0,0,0,.73);
  });
  // Each bank of bobbins has a sample clasp at eye height.
  for(const s of [-1,1]){
    const x=-18.4+s*1.929;
    box(x,1.834,8.769,.697,2.444,.294,0x7c4f74);
    if(s<0)bloom(x,1.809,9.226,.183,0xff4473);
    else mesh(star.geometry,star.material,x,1.809,9.226);
    hits.add(stand,s<0?'rose':'star',s*1.929,1.809,-.254,.369);
    for(let j=0;j<3;j++){
      box(x,.807+.69*j,8.944,.737,.069,.583,brass);
      post(x,1.117+j*.69,8.981,.193,.412,thread[j],'silk');
      for(const end of [-1,1])post(x,1.117+j*.69+end*.22,8.981,.228,.054,cream);
    }
  }
  let progress=-1,previous=null;
  function update(s,dt,still,room){
    const d=s.favorite??s.draft,w=s.work,wrap=w.mode==='wrap';
    colors[0].color.setHex(swatches[d.dress][3]);
    colors[1].color.setHex(swatches[d.trim][4]);colors[2].color.setHex(swatches[d.trim][5]);
    const working=room==='braids'||(room!=='wardrobe'&&w.count>0);
    braid.visible=working&&!wrap;
    hood.visible=working&&wrap?w.count>0:d.scarf;hair.visible=!hood.visible;
    fold.visible=working&&wrap?w.count>1:d.scarf;
    tail.visible=working&&wrap&&w.count===3;tail.scale.y=.713+w.length*.265;
    braid.scale.y=.857+w.length*.279;
    const next=(progress<0||still||room!=='braids')?w.count:moveTo(progress,w.count,dt*3.74);
    if(!braid.visible)progress=-1;
    if(braid.visible&&next!==progress){
      progress=next;
      ribbonPaths(next).forEach((points,i)=>{
        const tube=cords[i];tube.geometry.dispose();
        tube.geometry=new T.TubeGeometry(new T.CatmullRomCurve3(points),48,.052,8,false);
        ends[i].position.copy(points.at(-1));
      });
    }
    clasp.visible=working&&w.clasp!==null;
    clasp.position.set(.376,wrap?2.193:2.75-braid.scale.y,.543);
    flower.visible=w.clasp===0;star.visible=w.clasp===1;
    page.visible=!!s.sketch;
    if(s.sketch&&previous!==s.sketch){
      const mat=picture.material;
      if(!mat.map){mat.map=Art.texture(600,760,g=>drawSketch(g,s.sketch));mat.needsUpdate=true}
      else{drawSketch(mat.map.image.getContext('2d'),s.sketch);mat.map.needsUpdate=true}
    }
    previous=s.sketch;
  }
  function focus(camera,panel,v,y){
    if(v.view==='sketch')
      frameCamera(camera,panel,[-21.262,y+1.766,12.91],[-21.922,y+1.766,10.813],1.74,2.224);
    else frameCamera(camera,panel,[-18.4,y+1.963,13.384],[-18.4,y+1.968,9.633],4.936,3.962);
    return true;
  }
  return {update,focus,stand,braid,clasp,tail,hood,page};
}
