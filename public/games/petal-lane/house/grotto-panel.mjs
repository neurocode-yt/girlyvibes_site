import {aligned,beamPath,rotateGlass,takeGlass,fitGlass,traceStar,stops,complete,kittenStars} from './grotto-plan.mjs';

export const grottoPages=['grotto','glassStar','socket','kittenSky','ceiling'];
export function grottoPanel({step,data,editor,tr,h,line,button,primary,grid,explain,save,draw,show,select,leave}){
  const s=data.grotto;
  const commit=()=>{save();draw()};
  const sky=()=>show('kittenSky');
  const roof=()=>select('telescope');
  const back=()=>show('telescope');
  if(step==='grotto'){
    h('Moonlit Grotto','مغارة القمر');
    const on=aligned(s),linked=beamPath(s.turns).length===4;
    if(on&&s.star==='tile'){
      explain('The paw tile slid up. A glass star is inside!','ارتفعت بلاطة الكفّ. بداخلها نجمة زجاجية!');
      primary('Look inside','انظري في الداخل',()=>show('glassStar'));
    }else if(s.star!=='tile'){
      if(s.star==='carried')line('You have the glass star. It fits the brass ring on the telescope.','النجمة الزجاجية معك. ضعيها في الحلقة النحاسية على التلسكوب.');
      else line('Your star is in the observatory. You can still play with the mirrors.','نجمتك في المرصد. يمكنك اللعب بالمرآتين مجددًا.');
      primary('Find the telescope','ابحثي عن التلسكوب',roof);
    }else if(linked)explain('The blue beam reached II. Aim the pink beam at the paw.','وصل الشعاع الأزرق إلى المرآة الثانية. وجّهي الشعاع الوردي نحو الكفّ.');
    else explain('Turn mirror I until the blue beam reaches II.','أديري المرآة الأولى حتى يصل الشعاع الأزرق إلى الثانية.');
    function turn(i,dir){if(rotateGlass(s,i,dir))commit()}
    editor.aimGlass=hit=>{
      if(hit==='take'&&on&&s.star==='tile')show('glassStar');
      else if(hit===0||hit===1)turn(hit,1);
    };
    for(const i of [0,1]){
      const row=grid();row.className='mirror-row';row.dir='ltr';
      const label=tr('Mirror '+(i?'II':'I'),i?'المرآة الثانية':'المرآة الأولى');
      for(const dir of [-1,1]){
        const b=button(dir===-1?'↻':'↺',()=>turn(i,dir),row);
        b.setAttribute('aria-label',label+tr(dir===-1?' clockwise':' anticlockwise',dir===-1?' مع الساعة':' عكس الساعة'));
        if(dir===-1){
          const text=document.createElement('span');text.dir='auto';
          text.textContent=label+' · '+(s.turns[i]+1)+'/5';row.append(text);
        }
      }
    }
    const g=grid();
    if(!on)button(tr('Guide one mirror','اضبطي مرآة لي'),()=>{
      const i=linked?1:0;s.turns[i]=stops[i];commit();
    },g);
    button(tr('Reset mirrors','أعيدي ضبط المرآتين'),()=>{s.turns=[0,3];commit()},g);
    button(tr('Leave the mirrors','اتركي المرآتين'),leave);
  }else if(step==='glassStar'){
    h('The missing star','النجمة المفقودة');
    line('Carry it to the observatory on the roof. The east lift is beyond the waterfall.','خذيها إلى المرصد على السطح. المصعد الشرقي خلف الشلّال.');
    const take=()=>{if(takeGlass(s)){save();roof()}};
    editor.aimGlass=hit=>{if(hit==='take')take()};
    primary('Take the glass star','خذي النجمة الزجاجية',take);
    button(tr('Back to the mirrors','عودة إلى المرآتين'),()=>show('grotto'));
  }else if(step==='socket'){
    h('The brass ring','الحلقة النحاسية');
    if(s.star==='carried'){
      line('Set your glass star into the empty ring.','ضعي نجمتك الزجاجية في الحلقة الفارغة.');
      primary('Fit the glass star','ثبّتي النجمة الزجاجية',()=>{if(fitGlass(s))commit()});
    }else if(s.star==='fitted'){
      line('A second constellation has appeared inside the dome.','ظهرت كوكبة ثانية داخل القبّة.');
      primary('See the kitten stars','شاهدي نجوم القطة',sky);
    }else primary('Find the glass star','ابحثي عن النجمة الزجاجية',()=>select('grotto'));
    button(tr('Back to telescope','ارجعي للتلسكوب'),back);
  }else if(step==='kittenSky'){
    h('The moon kitten','قطّة القمر');
    if(!complete(s)){
      const pick=i=>{
        if(traceStar(s,i)){editor.wrongStar=false;commit()}
        else{editor.wrongStar=true;draw()}
      };
      editor.pickStar=pick;
      const n=s.traced+1;
      if(editor.wrongStar)explain('Keep your line. Try star '+n+'.','ما زال خطّك مكانه. جرّبي النجمة '+n+'.');
      else explain('Trace the ears and chin. Tap star '+n+' on the dome or below.','ارسمي الأذنين والذقن. اختاري النجمة '+n+' على القبة أو بالأسفل.');
      const row=grid();row.className='moon-numbers';row.dir='ltr';
      kittenStars.forEach((_,i)=>{
        const b=button((s.traced>i?'✓ ':'')+(i+1),()=>pick(i),row,i===s.traced?'chosen':'');
        b.setAttribute('aria-label',tr('Kitten star ','نجمة القطة ')+(i+1));
        b.setAttribute('aria-pressed',String(i<s.traced));
      });
      const g=grid();
      button(tr('Undo','تراجعي'),()=>{if(s.traced>0){s.traced--;editor.wrongStar=false;commit()}},g).disabled=!s.traced;
      button(tr('Trace with me','ارسمي معي'),()=>pick(s.traced),g);
    }else{
      editor.pickStar=null;
      explain('All seven stars are linked. Turn off the bedside lights in your suite to see the kitten again.','اتصلت النجوم السبعة. أطفئي مصابيح السرير في جناحك لتري القطة مجددًا.');
      primary('Find my bed','إلى سريري',()=>select('bed'));
      button(tr('Find the desk lamp','إلى مصباح المكتب'),()=>select('suite'));
    }
    button(tr('Back to telescope','ارجعي للتلسكوب'),back);
  }else if(step==='ceiling'){
    h('Stars above my bed','نجوم فوق سريري');
    line('The kitten you traced is glowing on the ceiling.','تتوهّج القطة التي رسمتِها على السقف.');
    primary('Leave the stars on','اتركي النجوم مضيئة',leave);
    button(tr('Turn bedside lights on','أضيئي مصابيح السرير'),()=>{s.dim=false;save();show('bed')});
  }
}

export function bedside({s,tr,line,button,show,save,draw}){
  const ready=complete(s);
  if(!ready)return;
  button(s.dim?tr('Turn bedside lights on','أضيئي مصابيح السرير'):tr('Turn bedside lights off','أطفئي مصابيح السرير'),()=>{
    s.dim=!s.dim;save();if(s.dim)show('ceiling');else draw();
  });
  if(s.dim)button(tr('Look at the ceiling','انظري إلى السقف'),()=>show('ceiling'));
}
