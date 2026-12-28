import {ink} from './atelier.mjs';
import {inward,tableX} from './party-plan.mjs';
import {ease} from './room-tools.mjs';
import {frameCamera} from './pavilion.mjs';

const {white,cream,brass,gold,blush,pink,berry,mint,lilac,velvet}=ink;
const T=THREE,pi=Math.PI;
const porcelain=0xfffaf1,plum=0x472138;
const orb=new T.SphereGeometry(1,20,14);
const satin=new T.MeshPhongMaterial({shininess:18,specular:0x271822});

// Smooth cheeks, fringe and eyes all use the same geometry and a single
// submission per head. The table settings use the estate's shared batches.
function face(k,head,i,skin,hair,dress){
  const parts=[],o=new T.Object3D(),side=inward(i);
  const oval=(x,y,z,w,h,d,c,a=0)=>{
    o.position.set(x,y,z);o.rotation.z=a;o.scale.set(w,h,d);o.updateMatrix();
    parts.push([o.matrix.clone(),c]);
  };
  oval(0,.043,-.076,.409,.405,.345,hair);
  oval(0,-.022,.032,.357,.356,.337,skin);
  for(const s of [-1,1]){
    oval(s*.348,-.051,.048,.053,.083,.058,skin);
    oval(s*.363,-.129,.091,.032,.042,.028,gold);
    oval(s*.133,-.059,.344,.051,.076,.031,plum);
    oval(s*.133,-.078,.364,.04,.043,.015,i?0x6f423a:0x524275);
    oval(s*.134,-.047,.375,.032,.045,.012,0x2b1831);
    oval(s*.133-.014,-.028,.389,.017,.021,.008,white);
    oval(s*.133+.017,-.074,.384,.008,.009,.006,white);
    oval(s*.183,-.019,.349,.03,.009,.009,plum,s*.55);
    oval(s*.131,.051,.351,.054,.01,.008,hair,-s*.08);
    oval(s*.198,-.14,.283,.06,.032,.028,i?0xcf705d:0xff978b,s*.19);
    if(i){
      for(let j=0;j<5;j++){
        const x=s*(.344+.031*Math.sin(j*1.74));
        oval(x,.111-j*.107,.024+j*.016,.109,.155,.143,hair,s*(j%2?.45:-.26));
        oval(x,.116-j*.107,.149+j*.016,.046,.073,.023,0x5d3646,s*.32);
      }
    }else{
      oval(.344*s,.027,.098,.093,.256,.114,hair,s*.18);
      oval(.316*s,.321,-.045,.156,.169,.161,hair);
      oval(.316*s,.286,.042,.153,.031,.117,dress,-s*.27);
    }
    for(let j=0;j<3;j++)oval((.048+.102*j)*s,.268-.031*j,.267-j*j*.025,.112,.167,.105,hair,s*.44);
  }
  for(let j=-4;j<=4;j++)oval(.014*j,-.179+j*j*.00156,.34+j*j*.00023,.011,.008,.008,plum,j*.175);
  for(let j=-5;j<=5;j++){
    const a=j*.216;
    oval(.338*Math.sin(a),.29*Math.cos(a)+.039,.385-.078*a*a,.023,.026,.023,j%2?gold:cream);
  }
  const batch=new T.InstancedMesh(orb,satin,parts.length),colour=new T.Color();
  parts.forEach(([m,c],n)=>{batch.setMatrixAt(n,m);batch.setColorAt(n,colour.setHex(c))});
  batch.computeBoundingSphere();head.add(batch);
  k.inGroup(head,()=>{
    if(i)for(let j=0;j<3;j++)k.bloom(-side*(.17+.09*j),.358-.076*j,.276,.092,[white,pink,lilac][j]);
    else k.bow(-.23,.292,.377,.224,dress);
  });
}

function embroidery(g){
  g.translate(128,128);
  g.fillStyle='#ffe4cd';g.fillRect(-128,-128,256,256);
  for(const r of [74,106,112,122]){
    g.beginPath();g.arc(0,0,r,0,2*pi);
    g.lineWidth=r===112?3:1.5;g.strokeStyle=r===106?'#ba7845':'#fff9ee';g.stroke();
  }
  for(let i=0;i<32;i++){
    g.rotate(pi/16);
    g.fillStyle=i%2?'#eaa897':'#d6a471';
    g.beginPath();g.ellipse(0,91,5,12,0,0,2*pi);g.fill();
    g.fillStyle='#fff6e5';g.beginPath();g.arc(0,91,3.3,0,2*pi);g.fill();
    g.beginPath();g.arc(0,117,3.4,0,2*pi);g.fill();
  }
}

// One shared porcelain pot pivots at the tip of the spout. The stream
// stays vertical regardless of the angle of the handle.
function teaService(k){
  const {inGroup,group,ball,post,hoop,heart,pearl,beam}=k;
  const pot=group(),stream=group(),milk=[];
  inGroup(pot,()=>{
    ball(.323,-.023,0,.177,.164,.161,porcelain);
    post(.323,-.167,0,.091,.026,brass);
    hoop(.323,.083,0,.134,brass,true);
    ball(.323,.109,0,.13,.051,.13,berry);
    pearl(.323,.175,0,.038,gold);
    hoop(.493,-.005,0,.102,brass);
    beam(.232,-.062,0,.097,-.08,0,.046,porcelain);
    beam(.097,-.08,0,.002,0,0,.031,porcelain);
    heart(.323,-.044,.156,.127,berry);
    heart(.323,-.044,.174,.068,gold);
  });
  inGroup(stream,()=>{
    for(const c of [0xffa4bd,0xde852e]){
      const liquid=group();milk.push(liquid);
      inGroup(liquid,()=>post(0,-.5,0,.014,1,c));
    }
  });
  return (s,v,dt,still)=>{
    if(v?.pour)v.pour=still?0:Math.max(0,v.pour-dt*.74);
    pot.visible=Boolean(v?.pour&&v.view==='teaParty');
    stream.visible=false;
    if(!pot.visible)return;
    const i=v.table,side=inward(i),x=tableX(i)+side*.185;
    const f=ease(Math.min(v.pour,1-v.pour)*4.5),angle=Math.sin(pi*ease(v.pour));
    pot.position.set(x+side*1.26*(1-f),1.512+.23*(1-f),-13.812);
    pot.scale.x=side;pot.rotation.z=side*(.55*angle-.055);
    if(f===1){
      stream.visible=true;stream.position.set(x,1.512,-13.812);
      stream.scale.y=.246;
      milk.forEach((liquid,j)=>liquid.visible=j===s.places[i].drink);
    }
  };
}

export function partyTables(k,hits,chair){
  const {group,inGroup,ball,box,beam,bloom,post,hoop,pearl,bow,heart}=k;
  const add=(parent,...point)=>{let node;inGroup(parent,()=>node=group(...point));return node};
  const linen=new T.MeshLambertMaterial({map:Art.texture(256,256,embroidery)});
  const cupBody=new T.LatheGeometry([[0,.031],[.078,.031],[.106,.054],[.126,.098],
    [.132,.201],[.118,.202],[.112,.1],[.087,.06],[0,.06]].map(p=>new T.Vector2(...p)),30);
  const glaze=new T.MeshPhongMaterial({color:porcelain,shininess:32,side:T.DoubleSide});
  const pour=teaService(k);
  const seats=[0,1].map(i=>{
    const side=inward(i),x=tableX(i),z=-13.61;
    const skin=i?0xb66e53:0xffc293,hair=i?0x352036:0x794030;
    const dress=i?0x9764aa:0x278c87,trim=i?lilac:mint;
    k.mesh(new T.CircleGeometry(.591,48),linen,x,1.05,z,-pi/2);
    const seat=group(x,.058,-14.54);
    inGroup(seat,()=>chair(k));
    const guest=group(x+side*.078,0,-14.54);
    const head=add(guest,0,1.706,.064);
    face(k,head,i,skin,hair,dress);
    inGroup(guest,()=>{
      ball(0,.739,.118,.363,.225,.329,dress,0,0,0,'silk');
      ball(0,1.044,0,.237,.313,.189,dress,0,0,0,'silk');
      post(0,1.344,0,.105,.212,skin);
      for(const s of [-1,1]){
        post(s*.128,.378,.336,.071,.455,cream);
        ball(s*.128,.162,.38,.096,.08,.147,dress);
        bow(s*.128,.23,.465,.093,trim);
        ball(s*.22,1.211,0,.119,.133,.135,trim,0,0,0,'silk');
        ball(s*.083,1.297,.119,.109,.067,.085,porcelain,s*.29);
      }
      bow(0,1.201,.181,.165,trim);
      for(let j=0;j<3;j++)pearl(0,1.08-.058*j,.191-j*.004,.018,gold);
      // Relaxed hand on the lap and a bent arm reaching the cup handle.
      beam(-side*.235,1.195,.03,-side*.28,.948,.114,.074,dress);
      beam(-side*.28,.948,.114,-side*.154,.91,.295,.057,skin);
      ball(-side*.142,.914,.302,.064,.059,.073,skin);
      beam(side*.229,1.21,.022,side*.277,1.126,.337,.075,dress);
    });
    hits.add(guest,'welcome'+i,0,1.682,.311,.475);
    post(x+side*.185,1.063,z-.202,.166,.023,porcelain);
    hoop(x+side*.185,1.075,z-.202,.159,brass,true);
    const arm=group(x+side*.355,1.126,z-.593);
    const hand=add(arm);
    inGroup(hand,()=>{
      beam(0,0,0,0,.018,.356,.06,skin);
      ball(0,.014,.366,.069,.062,.072,skin);
      post(0,.018,.279,.074,.043,brass);
    });
    const cup=add(arm,-side*.17,-.052,.391);
    const tea=[];
    inGroup(cup,()=>{
      post(0,.019,0,.086,.035,brass);
      k.mesh(cupBody,glaze,0,0,0);
      hoop(0,.205,0,.137,brass,true);hoop(0,.142,0,.135,dress,true);
      hoop(.142*side,.116,0,.059,brass);
      heart(0,.115,.138,.077,dress);
      for(const c of [0xff9bb7,0xe5863b]){
        const drink=group();tea.push(drink);
        inGroup(drink,()=>{
          post(0,.19,0,.12,.008,c);
          for(let j=0;j<4;j++)pearl(.04*j-.06,.195,.045*Math.sin(j),.015,cream);
        });
      }
    });
    hits.add(cup,'cup'+i,0,.13,0,.193);
    const plate=group(x+side*.153,1.06,z+.326);
    inGroup(plate,()=>{
      post(0,.016,0,.189,.023,porcelain);hoop(0,.032,0,.185,brass,true);
      hoop(0,.031,0,.148,dress,true);
    });
    hits.add(plate,'plate'+i,0,.071,.018,.194);
    const biscuit=add(plate),cake=add(plate);
    inGroup(biscuit,()=>{
      for(const [y,c] of [[.063,0x62b99d],[.099,cream],[.133,0x6adabc]])ball(0,y,0,.126,.042,.126,c);
      bloom(0,.17,.034,.038,blush);
    });
    inGroup(cake,()=>{
      for(const [j,c] of [0xe2a272,cream,berry,cream,0xe2a272,pink].entries())
        box(0,.046+j*.032,0,.194,.034,.182,c);
      for(let j=-1;j<=1;j++)ball(j*.053,.237,0,.036,.043,.042,j?velvet:white);
    });
    const thanks=group(x+side*.44,1.062,z+.032);
    inGroup(thanks,()=>{
      post(0,.134,0,.012,.258,brass);post(0,.021,0,.064,.043,brass);
      heart(0,.324,0,.189,gold);heart(0,.326,.045,.115,berry);
    });
    return {guest,head,arm,hand,cup,tea,biscuit,cake,thanks};
  });
  function update(s,v,dt,still,phase){
    pour(s,v,dt,still);
    const active=v?.view==='teaParty';
    const dancing=v?.view==='dance'||v?.view==='seated';
    const sway=!still&&dancing&&v.swing?Math.sin(pi*v.swing):0;
    if(active&&v.toast)v.toast=still?0:Math.max(0,v.toast-dt*.49);
    seats.forEach((p,i)=>{
      const t=s.places[i],here=active&&i===v.table;
      const lift=here&&v.toast?Math.sin(pi*v.toast)**2:0;
      p.guest.visible=p.hand.visible=s.party;
      p.tea.forEach((drink,j)=>{
        drink.visible=j===t.drink;
        drink.position.y=here&&v.pour?-.089*ease((v.pour-.3)*2):0;
      });
      p.biscuit.visible=t.sweet===0;p.cake.visible=t.sweet===1;
      p.thanks.visible=t.served;
      p.arm.rotation.x=-1.026*lift;
      p.cup.rotation.x=.749*lift;
      p.head.rotation.y=inward(i)*(here?.132:.461);
      p.head.rotation.x=(still?0:.034*Math.sin(phase*2.6+i))+.13*lift;
      p.head.rotation.z=((t.served?.081:0)+.138*sway)*inward(i);
    });
  }
  return {seats,update};
}

export function tableView(camera,card,i){
  const x=tableX(i),s=inward(i);
  frameCamera(camera,card,[x+s*.636,2.224,-11.883],[x,1.454,-13.958],1.968,1.941);
}
