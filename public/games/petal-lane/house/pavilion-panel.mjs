import {heldItem} from './placement.mjs';

export function pavilionPanel({step,editor,page,data,tr,button,element,h,grid,primary,show,leave,save,draw,controls,select}){
  if(step==='swing'){
    h('Sunset Pavilion','جناح الغروب');
    if(heldItem(data.items))primary('Set the table first','جهّزي الطاولة أولًا',()=>select('pavilion'));
    else primary('Sit on the swing','اجلسي على الأرجوحة',()=>{editor.turn=0;show('sit')});
    button(data.awning?tr('Roll up the awning','اطوي المظلّة'):tr('Open the awning','افتحي المظلّة'),()=>{
      data.awning=!data.awning;save();draw();
    });
    if(controls.powder)button(tr('Brush off the snow','أزيلي الثلج'),()=>{controls.brush();draw()});
    button(tr('Frame a postcard','صمّمي بطاقة بريدية'),()=>{
      editor.zoom=1;editor.angle=0;show('postcard');
    });
    button(tr('Back to the terrace','العودة إلى الشرفة'),leave);
  }else if(step==='sit'){
    h('Rose swing','أرجوحة الورد');
    if(!controls.reduced)primary('Swing gently','تأرجحي برفق',controls.push);
    const g=grid();
    for(const side of [-1,1]){
      const b=button(side<0?tr('Turn left','لليسار'):tr('Turn right','لليمين'),()=>{
        editor.turn+=side;draw();
      },g);
      b.disabled=editor.turn===side;
    }
    button(tr('Stand up','قفي'),leave);
  }else if(step==='postcard'){
    h('Fountain Court','فناء النافورة');
    const g=grid();
    for(const side of [-1,1]){
      button(side<0?tr('Previous angle','الزاوية السابقة'):tr('Next angle','الزاوية التالية'),()=>{
        editor.angle=(editor.angle+1+side+3)%3-1;draw();
      },g);
    }
    button(tr('Change zoom','غيّري التكبير'),()=>{editor.zoom=(editor.zoom+1)%3;draw()});
    primary('Take postcard','التقطي البطاقة',()=>{editor.shutter=true});
    if(editor.failed)element('p',tr('Could not take a picture here. Try again.','تعذّر التقاط البطاقة. حاولي مرة أخرى.'));
    button(tr('Back to pavilion','العودة إلى الجناح'),()=>show('swing'));
  }else{
    h('Your postcard','بطاقتك البريدية');
    element('p',tr('Only the game view is included. No camera or upload.','البطاقة تعرض مشهد اللعبة فقط. لا نستخدم الكاميرا ولا نرفع صورًا.'));
    primary('Save picture','احفظي الصورة',()=>{
      const a=document.createElement('a');a.href=editor.photo;a.download='Girly-Vibes-Fountain.png';a.click();
    });
    button(tr('Retake','التقطي من جديد'),()=>show('postcard'));
    button(tr('Done','تم'),leave);
  }
}

// Only the 3D canvas is copied. No document chrome, HUD, player or pet.
// Read immediately after rendering, before the drawing buffer is released.
export function postcard(canvas,bounds,editor,tr){
  const [w,h]=bounds;
  const width=Math.min(w,h*1.28)*.94,height=width/1.28;
  const frame=editor.frame;
  Object.assign(frame.style,{width:width+'px',height:height+'px',left:(w-width)/2+'px',top:(h-height)/2+'px'});
  if(!editor.shutter)return;
  editor.shutter=false;
  const card=document.createElement('canvas');
  card.width=1024;card.height=884;
  const ctx=card.getContext('2d'),sx=canvas.width/innerWidth,sy=canvas.height/innerHeight;
  ctx.fillStyle='#fff6e6';ctx.fillRect(0,0,1024,884);
  ctx.drawImage(canvas,(w-width)*sx/2,(h-height)*sy/2,width*sx,height*sy,24,24,976,762.5);
  ctx.strokeStyle='#c19457';ctx.lineWidth=4;ctx.strokeRect(15,15,994,854);
  ctx.fillStyle='#8d3257';ctx.font='bold 32px Georgia,serif';ctx.textAlign='center';
  ctx.fillText(tr('Girly Vibes   ✿   Fountain Court','جيرلي فايبز   ✿   فناء النافورة'),512,837);
  return card.toDataURL('image/png');
}
