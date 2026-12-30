import {frameCamera} from './pavilion.mjs';
import {tables,pieces,heldItem,pickUp,preview,valid,putDown,resetItem} from './placement.mjs';
import {rise} from './layout.mjs';

export function serviceTitle(id,tr){
  return ({
    service:tr('Service arch','قوس التقديم'),kitchen:tr('Kitchen island','طاولة المطبخ'),flowers:tr('Hall flowers','زهور البهو'),
    tea:tr('Suite table','طاولة الجناح'),pavilion:tr('Roof picnic','نزهة السطح'),
    tray:tr('Breakfast tray','صينية الفطور'),flower:tr('Garden roses','ورد الحديقة'),
  })[id];
}

export function servingPanel({step,editor,items,page,title,tr,button,element,grid,show,leave,save,draw,select}){
  const held=heldItem(items);
  const heading=s=>{element('h1',s).id='heading'};
  if(step==='inspect'){
    heading(title(editor.piece));
    const g=grid();
    for(const side of [-1,1]){
      button(side<0?tr('Look left','انظري لليسار'):tr('Look right','انظري لليمين'),()=>{
        editor.orbit=(editor.orbit+side+8)%8;
      },g);
    }
    button(tr('Back to table','العودة إلى الطاولة'),()=>show(items[editor.piece].room),page,'primary');
  }else if(step==='belongings'){
    heading(tr('Tray & flowers','الصينية والورد'));
    for(const id of pieces){
      const {room,held}=items[id];
      element('p',title(id)+' · '+(held?tr('In hand','معي'):title(room)));
      const g=grid();
      button(held?tr('To the roof','إلى السطح'):tr('Find it','ابحثي عنها'),()=>select(held?'pavilion':room),g);
      button(tr('Return home','إعادة لمكانها'),()=>{editor.reset=id;show('returnItem')},g);
    }
    button(tr('House guide','دليل البيت'),()=>show('guide'));
  }else if(step==='returnItem'){
    heading(title(editor.reset));
    element('p',tr('Return only this item to its original table?','إعادة هذا الغرض وحده إلى طاولته الأصلية؟'));
    button(tr('Return it','أعيديه'),()=>{resetItem(items,editor.reset);save();show('belongings')},page,'primary');
    button(tr('Cancel','إلغاء'),()=>show('belongings'));
  }else if(held){
    const d=editor.draft;
    heading(title(step));
    button(held==='tray'?tr('Set down the tray','ضعي الصينية'):tr('Put roses in the vase','ضعي الورد في المزهرية'),()=>{
      if(putDown(items,step,d)){save();show(step)}
    },page,'primary');
    const g=element('div','',page,'arrange');
    const adjust=(name,label,next)=>{
      const b=button(name,()=>{Object.assign(d,next);draw()},g);
      b.setAttribute('aria-label',label);b.title=label;b.disabled=!valid({...d,...next});
    };
    if(held==='tray'){
      adjust('←',tr('Left','يسار'),{x:d.x-.1});
      adjust('↑',tr('Farther','للخلف'),{z:d.z-.1});
      adjust('↓',tr('Closer','للأمام'),{z:d.z+.1});
      adjust('→',tr('Right','يمين'),{x:d.x+.1});
    }
    adjust('↻',tr('Rotate','تدوير'),{turn:(d.turn+1)%8});
    if(held==='tray')button(tr('Center tray','وسّطي الصينية'),()=>{
      Object.assign(d,{x:-.27,z:0});draw();
    });
    if(step==='kitchen')button(tr('Find the service arch','اعثري على قوس التقديم'),()=>select('service'));
    button(tr('Keep carrying','واصلي الحمل'),leave);
  }else{
    heading(title(step));
    const here=pieces.filter(id=>items[id].room===step);
    if(!here.length)element('p',tr('There’s space for a tray and fresh roses.','هنا مكان لصينية وورد طازج.'));
    for(const id of here){
      button(id==='tray'?tr('Carry the tray','احملي الصينية'):tr('Take the roses','خذي الورد'),()=>{
        if(pickUp(items,step,id)){
          save();
          select(step==='pavilion'?(id==='tray'?'kitchen':'flowers'):'pavilion');
        }
      },page,'primary');
    }
    if(here.length){
      const g=grid();
      for(const id of here)button(id==='tray'?tr('Examine tray','تأمّلي الصينية'):tr('Examine roses','تأمّلي الورد'),()=>{
        editor.piece=id;editor.orbit=0;show('inspect');
      },g);
    }
    if(step==='kitchen'&&here.includes('tray')){
      button(tr('Pull out breakfast board','اسحبي لوح الفطور'),()=>show('breakfast'));
    }
    if(step==='kitchen')button(tr('Find the service arch','اعثري على قوس التقديم'),()=>select('service'));
    button(tr('Find or return an item','البحث عن غرض أو إعادته'),()=>show('belongings'));
    button(tr('Done','تم'),leave);
  }
}
export function startDraft(items,room){
  const id=heldItem(items);
  return id&&Object.hasOwn(tables,room)?preview(items[id],room):null;
}

// Share the world camera. Fit the whole table in the free area beside or
// above the dialog without moving the player, including in the linked valley.
export function tableCamera(camera,room,card){
  const [f,x,z]=tables[room],y=f*rise;
  const b=card.getBoundingClientRect(),w=innerWidth,h=innerHeight;
  const below=b.width>w*.52;
  const width=below?w:b.left,height=below?b.top:h;
  const distance=Math.max(3.08,1.9*width/Math.max(90,height));
  camera.fov=2*Math.atan(distance*h/(width*5.85))*180/Math.PI;
  camera.setViewOffset(w,h,(w-width)/2,(h-height)/2,w,h);
  camera.position.set(x,y+2.62,z+2.42);
  camera.lookAt(x,y+1.075,z);
}

// Project a tap onto the real tabletop. A miss leaves the preview intact.
export function positionTray(camera,origin,draft,e){
  const [f,x,z]=tables[draft.room],ray=new THREE.Raycaster();
  ray.setFromCamera({x:e.clientX*2/innerWidth-1,y:1-e.clientY*2/innerHeight},camera);
  const target=new THREE.Vector3();
  const plane=new THREE.Plane(new THREE.Vector3(0,1,0),-origin.y-f*rise-draft.y);
  if(!ray.ray.intersectPlane(plane,target))return;
  const next={...draft,x:target.x-origin.x-x,z:target.z-origin.z-z};
  if(valid(next))Object.assign(draft,next);
}

export function examine(camera,card,item,orbit){
  const [f,x,z]=tables[item.room];
  const flower=item.id==='flower',a=orbit*Math.PI/4;
  const u=x+item.x,v=z+item.z,y=f*rise+item.y;
  frameCamera(camera,card,[u+.72*Math.sin(a),y+(flower?.83:.74),v+.72*Math.cos(a)],
    [u,y+(flower?.39:.095),v],flower?.85:1.07,flower?1:.77);
}
