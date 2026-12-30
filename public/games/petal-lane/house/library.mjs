import {boundStory,jacket} from './swallow-book.mjs';
import {bookCart} from './book-cart.mjs';
import {cardDrawer} from './card-drawer.mjs';
import {ink} from './atelier.mjs';
import {spots} from './layout.mjs';
import {stories,catalogue} from './stories.mjs';
import {paintBook} from './book-art.mjs';
import {frameCamera} from './pavilion.mjs';

const {brass,gold,dark,oak,berry,cream,pink,leaf,mint,white}=ink;
const T=THREE,pi=Math.PI,w=.395,h=.505;
const smooth=x=>T.MathUtils.smoothstep(x,0,1);
const move=(a,b,t)=>a+(b-a)*t;
// Each leaf reuses its own canvas and material as the reader turns pages.
function sheet(width,height,back=false){
  const map=Art.texture(420,540,()=>{});
  const geometry=new T.PlaneGeometry(width,height,24,1);
  const m=new T.Mesh(geometry,new T.MeshBasicMaterial({map,side:back?T.BackSide:T.FrontSide}));
  if(back){
    const uv=geometry.attributes.uv;
    for(let i=0;i<uv.count;i++)uv.setX(i,1-uv.getX(i));
  }
  let last='';
  function paint(s,n,side,ar){
    const key=s.id+(s.edition||'')+'-'+n+side+ar;
    if(key===last)return;
    paintBook(map.image.getContext('2d'),s,n,side,ar);
    map.needsUpdate=true;last=key;
  }
  return {m,paint};
}

// Integrate the direction along the paper so the outside edge keeps its
// length even midway through a turn. Both sides share the same binding.
export function curl(position,t){
  const n=position.count/2,angle=pi*t,bend=Math.sin(angle)*.65;
  let x=0,z=.005;
  for(let i=0;i<n;i++){
    position.setX(i,x);position.setZ(i,z);
    position.setX(i+n,x);position.setZ(i+n,z);
    const a=angle+bend*(.5-(i+.5)/(n-1)),ds=(w-.014)/(n-1);
    x+=Math.cos(a)*ds;z+=Math.sin(a)*ds;
  }
  position.needsUpdate=true;
}
export function storyLibrary(kit,floor){
  const {group,inGroup,box,ball,post,beam,bloom,pearl,shade,hoop,glow,local}=kit;
  const [,x,z]=spots.library;
  function child(parent,...coords){
    let result;inGroup(parent,()=>{result=group(...coords)});return result;
  }
  const root=child(floor,x,0,z);
  const file=cardDrawer(kit,root),cart=bookCart(kit,root);
  const stand=child(root,0,1.119,1.046);stand.rotation.x=-.78;
  const bell=child(root,.87,1.026,1.115);
  inGroup(root,()=>{
    shade(0,0,.976,3.66,1.89);
    for(const a of [-1,1]){
      for(const b of [.63,1.312]){
        post(a*1.026,.46,b,.057,.9,dark);
        for(const y of [.094,.684,.824])post(a*1.026,y,b,.078,.057,brass);
        ball(a*1.026,.065,b,.09,.072,.09,dark);
      }
      box(a*.39,.975,.986,.053,.264,.124,dark);
      box(a*.39,1.027,.844,.043,.36,.05,brass);
    }
    box(0,.828,.96,2.27,.136,.889,dark);
    box(0,.891,.96,2.36,.075,.944,oak);
    box(0,.866,.96,2.397,.022,.964,brass);
    box(0,.933,.96,2.202,.01,.807,0x274e53);
    for(const a of [-1,1])box(0,.942,.96+a*.367,2.174,.009,.016,brass);
    for(let j=-3;j<=3;j++)pearl(j*.292,.81,1.415,.019,gold);
    // The lamps leave room for one extra book from the theatre.
    for(const a of [-1,1]){
      const u=a*1.066;
      beam(u,1.74,.327,u,1.74,.622,.024,brass);
      post(u,1.91,.622,.02,.4,brass);
      ball(u,2.03,.622,.087,.114,.087,0xffe59c,0,0,0,'light');
      post(u,2.118,.622,.11,.023,brass);
      post(u,1.94,.622,.08,.023,brass);
      pearl(u,2.15,.622,.028,gold);glow(u,2.025,.688,.66);
      box(a*.891,1.93,.191,.103,.503,.241,brass);
    }
    box(0,1.93,-.117,2.077,.529,.089,0x542839);
    local(-.855,.945,1.051,0,()=>{
      post(0,.084,0,.108,.166,mint);hoop(0,.17,0,.105,gold,true);
      for(let i=-2;i<=2;i++){
        const u=.057*i,v=.386-.031*Math.abs(i);
        beam(0,.158,0,u,v,.03,.009,leaf);
        ball(u,.274,0,.061,.028,.026,leaf,0,0,i*.41);
        bloom(u,v,.049,.065,i%2?pink:white);
      }
    });
    post(.87,.97,1.115,.166,.051,dark);
    post(.87,1.005,1.115,.156,.029,brass);
  });
  inGroup(stand,()=>{
    box(0,0,0,.945,.614,.057,dark);
    box(0,0,.031,.899,.579,.012,brass);
    box(0,0,.039,.879,.559,.01,0x67394b);
    box(0,-.28,.076,.936,.037,.098,brass);
    for(const a of [-1,1])for(const b of [-1,1])pearl(a*.444,b*.284,.029,.017,gold);
  });
  inGroup(bell,()=>{
    ball(0,.039,0,.144,.116,.144,brass,0,0,0,'gold');
    post(0,.017,0,.146,.043,gold);post(0,.162,0,.019,.07,dark);
    ball(0,.204,0,.051,.029,.051,brass);
  });
  const books=[...stories,jacket].map((story,i)=>{
    const binding=child(root,(i-1)*.553-w/2,1.929,.256);
    const hinge=child(binding,0,0,0),cover=sheet(w,h);
    inGroup(binding,()=>{
      box(w/2,0,-.039,w+.012,h+.009,.012,story.colour);
      box(w/2,0,-.02,w-.012,h-.014,.031,cream);
      box(.004,0,-.014,.022,h+.009,.059,story.colour);
      for(const y of [-.216,-.19,.19,.216])box(.004,y,-.014,.024,.011,.061,brass);
      for(const y of [-1,1])box(w/2,y*(h/2-.006),-.02,w-.012,.003,.004,gold);
    });
    inGroup(hinge,()=>box(w/2,0,.007,w+.006,h+.006,.013,story.colour));
    hinge.add(cover.m);cover.m.position.set(w/2,0,.014);
    const ribbon=child(binding,.069,0,0);
    inGroup(ribbon,()=>{
      box(0,-.233,0,.028,.15,.003,berry);
      box(0,-.233,.002,.005,.15,.002,gold);pearl(0,-.307,.002,.017,gold);
    });
    const mark=child(binding,w-.073,.202,.025);
    inGroup(mark,()=>{
      beam(-.017,-.092,0,.007,0,0,.003,leaf);
      ball(.003,-.053,0,.023,.009,.003,leaf,0,0,.48);
      bloom(0,0,.003,.035,pink);
    });
    binding.visible=story!==jacket;
    return {story,home:binding.position.clone(),binding,hinge,mark,cover,ribbon};
  });
  const spread=child(root,0,0,0);
  const left=sheet(w-.014,h-.014),right=sheet(w-.014,h-.014);
  const front=sheet(w-.014,h-.014),back=sheet(w-.014,h-.014,true);
  for(const a of [left,right,front,back])spread.add(a.m);
  left.m.position.set(-(w-.014)/2,0,.002);
  right.m.position.set((w-.014)/2,0,.002);
  // A curled sheet may lie on either side of the book.
  front.m.frustumCulled=back.m.frustumCulled=false;
  const flower=child(spread,-w+.065,-.18,.009);
  inGroup(flower,()=>{
    beam(0,-.017,0,.041,.095,0,.003,leaf);
    ball(.009,.038,0,.023,.009,.003,leaf,0,0,-.57);
    bloom(.04,.093,.002,.043,berry);pearl(.041,.095,.018,.013,gold);
  });
  const rest=new T.Vector3(0,0,.092).applyQuaternion(stand.quaternion).add(stand.position);
  let active=null,travel=0,page=0,ring=0,zoom=0,lang,filters,marks,edition;
  function update(dt,r,state,reduced){
    cart.update(dt,r?.lesson,state.paper,reduced||!r);
    file.update(dt,r?.drawer,state,reduced||!r);
    const ar=state.lang==='ar',next=r?.book;
    const filter=r?[r.topic,r.minutes,r.mood].join('/'):'';
    const changed=edition!==state.flightBook;
    if(!changed&&!active&&!r&&lang===state.lang&&filters===''&&!ring&&marks===state.bookmarks)return false;
    marks=state.bookmarks;
    if(changed||lang!==state.lang||filters!==filter){
      edition=state.flightBook;
      const copy=books.at(-1);
      copy.binding.visible=!!edition;
      copy.story=boundStory(edition)||jacket;
      const matches=catalogue(r||{},edition);
      for(const [i,b] of books.entries()){
        if(!b.binding.visible)continue;
        b.home.x=(edition?(i-1.5)*.42:(i-1)*.553)-w/2;
        b.cover.paint(b.story,0,'cover',ar);
        b.home.z=matches.includes(b.story)?.256:.074;
      }
      filters=filter;lang=state.lang;
    }
    if(!r||reduced||(next&&active?.story!==next)){
      active=books.find(b=>b.story===next);travel=r&&next&&reduced?1:0;page=r?.page??0;
    }
    const speed=dt*1.04;
    travel=next?Math.min(1,travel+speed):Math.max(0,travel-speed);
    if(!travel)active=null;
    const pull=smooth((travel-.22)/.43),open=smooth((travel-.65)/.35);
    zoom=smooth((travel-.23)/.77);
    for(const b of books){
      b.binding.position.copy(b.home);b.binding.rotation.x=0;b.hinge.rotation.y=0;
      b.ribbon.position.y=b===active&&r?.ribbon?-.072:0;
      b.ribbon.position.z=b===active?.008:0;
      b.mark.visible=state.bookmarks[b.story.id]!=null&&active!==b;
    }
    spread.visible=!!active&&open>0;
    if(active){
      const {binding,hinge,story:s}=active;
      binding.position.z+=.474*smooth(travel/.22);
      binding.position.lerp(rest,pull);
      binding.position.y+=.083*Math.sin(pull*pi);
      binding.rotation.x=stand.rotation.x*pull;
      hinge.rotation.y=-pi*open;
      spread.position.copy(binding.position);spread.quaternion.copy(binding.quaternion);
      if(next){
        const change=r.page-page;
        page+=Math.sign(change)*Math.min(Math.abs(change),reduced||open<1?Infinity:dt*2.15);
      }
      const l=ar?Math.ceil(page):Math.floor(page),j=ar?Math.floor(page):Math.ceil(page);
      left.m.visible=open>.995;
      left.paint(s,l,'left',ar);right.paint(s,j,'right',ar);
      front.m.visible=back.m.visible=l!==j;
      if(l!==j){
        front.paint(s,l,'right',ar);back.paint(s,j,'left',ar);
        const t=smooth(Math.abs(page-l));
        for(const a of [front,back])curl(a.m.geometry.attributes.position,t);
      }
      flower.visible=open===1&&state.bookmarks[s.id]===page;
      flower.position.x=ar?w-.14:-w+.085;
      flower.position.y=ar?-.188:-.19;
    }
    ring=r?.ringing?(reduced?1:Math.min(1,ring+dt*2.6)):0;
    bell.position.y=1.026-.048*Math.sin(pi*ring);
    return ring===1;
  }
  function focus(camera,card){
    const at=[x,move(2.12,2.57,zoom),z+move(3.48,2.57,zoom)];
    const target=[x,move(1.385,rest.y,zoom),z+move(.56,rest.z,zoom)];
    const t=file.zoom;
    at[1]=move(at[1],1.56,t);at[2]=move(at[2],z+3.63,t);
    target[1]=move(target[1],.997,t);target[2]=move(target[2],z+1.81,t);
    const trip=cart.arrival,lift=cart.open;
    const center=x+cart.base.position.x+lift*.303;
    at[0]=target[0]=move(x,center,trip);
    at[1]=move(at[1],move(1.89,1.834,lift),trip);
    at[2]=move(at[2],z+move(3.25,2.51,lift),trip);
    target[1]=move(target[1],move(1.118,1.383,lift),trip);
    target[2]=move(target[2],z+move(1.071,1.227,lift),trip);
    const width=move(move(2.86,.998,zoom),1.615,t),height=move(move(1.98,.691,zoom),1.14,t);
    frameCamera(camera,card,at,target,move(width,move(1.654,.892,lift),trip),move(height,move(1.507,.863,lift),trip));
  }
  // Use the real offset camera, including the connected valley translation.
  function touch(camera,e,r,state){
    if(r.lesson){cart.touch(camera,e,r.lesson,state.paper);return true}
    const ray=new T.Raycaster();
    camera.updateMatrixWorld();root.updateWorldMatrix(true,true);
    ray.setFromCamera({x:2*e.clientX/innerWidth-1,y:1-2*e.clientY/innerHeight},camera);
    if(!r.book&&file.touch(ray,r))return true;
    if(r.drawer)return false;
    if(!r.book){
      if(ray.intersectObject(bell,true).length){r.ringing=true;return true}
      const visible=catalogue(r,state.flightBook);
      for(const b of books){
        if(!visible.includes(b.story)||!ray.intersectObject(b.cover.m,false).length)continue;
        r.book=b.story;r.page=state.bookmarks[b.story.id]??0;r.ribbon=false;
        return true;
      }
    }else if(travel===1){
      const hit=ray.intersectObjects([left.m,right.m],false)[0];
      if(hit){
        const next=(hit.object===right.m)!==(state.lang==='ar');
        r.page=T.MathUtils.clamp(r.page+(next?1:-1),0,r.book.pages.length-1);
        return true;
      }
    }
    return false;
  }
  return {update,focus,cart,file,books,spread,flower,bell,front,touch};
}
