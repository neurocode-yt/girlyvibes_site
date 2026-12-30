import {themes,tint,litIndices,petalMask} from './petals.mjs';
const ns='http://www.w3.org/2000/svg';

export function badge(i,lit){
  const icon=document.createElementNS(ns,'svg');
  icon.setAttribute('viewBox','-5 -5 34 34');
  icon.setAttribute('aria-hidden','true');
  icon.classList.add('petal-icon');
  icon.style.setProperty('--jewel',tint(i));
  const path=document.createElementNS(ns,'path');
  path.setAttribute('d',themes[i][3]);icon.append(path);
  if(lit)icon.classList.add('earned');
  return icon;
}

export function roseStrip({page,data,tr,button,element,show}){
  const mask=petalMask(data);
  const b=button('',()=>show('rose'),page,'rose-strip');
  const s=element('span',tr('Rose window','نافذة الورد'),b);
  element('b',litIndices(mask).length+' / 8',s);
  const row=element('span','',b);
  for(let i=0;i<8;i++)row.append(badge(i,mask&(1<<i)));
  b.setAttribute('aria-label',tr('Rose window','نافذة الورد'));
  b.setAttribute('aria-description',s.lastElementChild.textContent);
}

export function rosePanel({data,tr,h,element,page,button,show,select,editor,draw}){
  const mask=petalMask(data),choice=editor.petal??0;
  const notes=[
    ['Pack the violet bag to earn the heart charm.','جهّزي الحقيبة البنفسجية لتحصلي على تعليقة القلب.','school'],
    ['Choose a kind reply at the mirror and pin your message.','اختاري ردًّا لطيفًا عند المرآة وثبّتي رسالتك.',data.salon?.draft?'pins':'salon'],
    ['Read a reply to a card you sent.','اقرئي ردًّا على بطاقة أرسلتِها.',data.post?.phase==='writing'?'post':'mailbox'],
    ['Print a frame in the Editing Loft.','اطبعي لقطة من فيلمكِ في غرفة المونتاج.',data.studio?.take?'loft':'studio'],
    ['Plant all eight lanterns to light this petal.','ضعي الفوانيس الثمانية لتضيئي هذه البتلة.','lanterns'],
    ['Save a sketch after fastening a braid or scarf.','احفظي رسمة بعد تثبيت ضفيرة أو وشاح.','braids'],
    ['Find a star in the court or archive, or link three at the telescope.','اكتشفي نجمة في الفناء أو الأرشيف، أو اربطي ثلاث نجمات عند التلسكوب.','telescope'],
    ['Tuck Coco in to keep a quilt square.','غطّي كوكو لتحصلي على قطعة لحاف.','nursery'],
  ];
  h('Rose window','نافذة الورد');
  const row=element('div','',page,'petal-picker');
  themes.forEach(([e,a],i)=>{
    const lit=!!(mask&(1<<i)),name=tr(e,a);
    const b=button(name,()=>{editor.petal=i;draw()},row);
    b.prepend(badge(i,lit));
    if(lit)element('strong','✓',b);
    b.setAttribute('aria-label',name+' · '+(lit?tr('Lit','مضيئة'):tr('Unlit','غير مضيئة')));
    b.setAttribute('aria-pressed',String(choice===i));
  });
  const [e,a,dest]=notes[choice];
  const hint=dest?'':tr('Coming later · ','قريبًا · ');
  const msg=element('p',hint+tr(e,a),page,'note');msg.setAttribute('role','status');
  if(dest)button(tr('Show the way','ورّيني الطريق'),()=>select(dest),page,'primary');
  button(tr('Back to guide','العودة للدليل'),()=>show('guide'));
}
