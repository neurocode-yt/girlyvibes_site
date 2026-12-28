import {openProgram,playbill} from './playbill.mjs';
import {visitors,guestAt,tableGreeting} from './cafe-friends.mjs';
import {keepRecipe} from './festive-plan.mjs';
import {theatreAction,mix,orders,delivery,mismatch,labels} from './outings-plan.mjs';
import {heldItem} from './placement.mjs';

export function outingsPanel(ctx){
  const {step,data,v,tr,h,line,grid,button,primary,explain,save,draw,select,leave,page,element,controls}=ctx;
  v.actions={};
  if(step==='theatre'&&v.program)return playbill(ctx);
  const held=heldItem(data.items);
  const action=(id,fn)=>v.actions[id]=()=>{fn();save();draw()};
  const go=id=>select(id);
  h(...labels[step]);
  if(step==='tickets'||step==='theatre'){
    const s=data.theatre;
    const change=(id,after)=>action(id,()=>{if(theatreAction(s,id))after?.()});
    if(step==='tickets'){
      if(!s.torn){
        line('One seat in the front row. Tear off the little star on the right.','لكِ مقعد في الصف الأمامي. اقطعي الجزء الذي يحمل النجمة على اليمين.');
        primary('Tear ticket','اقطعي التذكرة',change('tear'));
      }else{
        explain('A03 · Your stub is in the brass tray. Step through the arch beside the poster.','A03 · قصاصة التذكرة في الدرج النحاسي. ادخلي من القوس بجانب الملصق.');
        primary('Find my seat','أرشديني إلى مقعدي',()=>go('theatre'));
        button(tr('Return ticket','أعيدي التذكرة'),change('return'));
      }
      button(tr('See theatre poster','شاهدي ملصق المسرح'),()=>go('poster'));
      return;
    }
    if(!s.torn){
      line('Pick up your ticket at the striped booth by the poster.','خذي تذكرتكِ من الشبّاك المخطّط قرب الملصق.');
      primary('Find ticket booth','أرشديني إلى الشبّاك',()=>go('tickets'));return;
    }
    if(held||data.cafe.carry){
      line('Set down what you’re carrying before sitting down.','ضعي ما تحملينه أولاً ثم اجلسي.');
      if(held)primary('Find a serving table','ابحثي عن طاولة',()=>go('flowers'));
      else primary('Deliver the cup','وصّلي الكوب',()=>go(delivery(data.cafe)));
      return;
    }
    if(v.view==='seat'){
      if(v.sitting){
        line('A03 · Pull back the curtains and bring the lantern into focus.','A03 · افتحي الستائر واضبطي العدسة حتى يضيء الفانوس.');
        primary('Look at the screen','انظري إلى الشاشة',()=>{v.view='screen';draw()});
        button(tr('Stand up','قفي'),()=>{v.sitting=false;v.view='room';draw()});
      }else{
        line('The pink seat folds down.','يمكنكِ إنزال المقعد الوردي.');
        if(s.down)primary('Sit in A03','اجلسي في A03',()=>{v.sitting=true;draw()});
        button(s.down?tr('Fold seat up','اطوي المقعد'):tr('Fold seat down','أنزلي المقعد'),change('seat'),page,s.down?'':'primary');
        button(tr('See the stage','شاهدي المنصة'),()=>{v.view='room';draw()});
      }
      return;
    }
    if(!s.down){
      line('Your seat is the pink one in the middle.','مقعدكِ هو الوردي في الوسط.');
      primary('Fold seat down','أنزلي المقعد',change('seat',()=>v.view='seat'));
    }else if(!v.sitting){
      primary('Sit in A03','اجلسي في A03',v.actions.seat=()=>{v.sitting=true;v.view='seat';draw()});
      button(tr('Fold seat up','اطوي المقعد'),change('seat'));
    }
    button(s.open?tr('Close curtains','أغلقي الستائر'):tr('Open curtains','افتحي الستائر'),change('drape'),page,s.down&&!s.open?'primary':'');
    if(s.open){
      if(s.focus===2){
        explain('In focus · A lantern floats above the rooftops.','الصورة واضحة · فانوس يطفو فوق الأسطح.');
        if(v.sitting)primary('Tonight’s program','برنامج الليلة',v.actions.program=()=>{v.program=openProgram();draw()});
        else line('Sit in A03 for tonight’s paper play.','اجلسي في A03 لمشاهدة مسرحية الليلة الورقية.');
      }
      else line('Turn the brass dial until the lantern appears.','أديري القرص النحاسي حتى يظهر الفانوس.');
      const g=grid();
      button(tr('Turn left','أديري لليسار'),change('back'),g);
      button(tr('Turn focus dial','أديري قرص التركيز'),change('dial'),g,'primary');
      line('Focus · '+(s.focus+1)+' of 5','التركيز · '+(s.focus+1)+' من 5');
    }
    const setting=tr(['Bright','Warm','Night'],['ساطعة','دافئة','ليلية'])[s.lights];
    button(tr('House lights · ','إضاءة المسرح · ')+setting,change('lights'));
    if(v.sitting){
      button(tr('See my seat','شاهدي مقعدي'),()=>{v.view='seat';draw()});
      button(tr('Stand up','قفي'),leave);
    }else button(tr('Done','تم'),leave);
    return;
  }
  const s=data.cafe,o=orders[s.order],target=delivery(s);
  const cups=tr(['Heart','Star','Flower'],['قلب','نجمة','زهرة']);
  const teas=tr(['Strawberry','Taro','Matcha'],['فراولة','تارو','ماتشا']);
  const pearls=tr(['Black pearls','Honey pearls'],['لؤلؤ أسود','لؤلؤ العسل']);
  const stop=tr(...labels[target]);
  const guide=()=>primary('Walk to '+labels[target][0],'اذهبي إلى '+labels[target][1],()=>go(target));
  const change=(id,i,after)=>action(id+(i??''),()=>{if(mix(s,id,i))after?.()});
  const card=()=>element('p',[tr(...visitors[s.order].name),stop,cups[o.cup],teas[o.tea],pearls[o.pearls]].join(' · '),page,'order-slip');
  function recipe(){
    if(data.recipe===s.order){
      primary('Find my desk','إلى مكتبي',()=>go('suite'));
    }else{
      const old=data.recipe!==null;
      primary(old?'Replace desk recipe':'Save recipe to my desk',old?'استبدلي وصفة المكتب':'احفظي الوصفة على مكتبي',action('recipe',()=>keepRecipe(data)));
    }
  }
  if(step!=='cafe'){
    const i=guestAt(Number(step.at(-1))),guest=visitors[i];
    const name=tr(...guest.name);
    if(s.served&&step===target){
      recipe();
      explain(...tableGreeting(i));
    }else if(s.carry){
      card();
      if(step===target)primary('Serve on the saucer','قدّمي الكوب على الصحن',v.actions.serve=()=>{mix(s,'serve',o.table);save();draw()});
      else{
        explain('Check the table number. You still have your drink.','تحقّقي من رقم الطاولة. لا يزال الكوب معكِ.');
        guide();
      }
    }else line('The striped awning marks the boba counter.','اتّجهي إلى المظلّة المخطّطة لتحضير مشروب البوبا.');
    const wave=v.actions.wave=()=>{v.wave=1;v.greeted=true;draw()};
    button(tr('Wave to '+name,'لوّحي ل'+name),wave);
    if(v.greeted)line(...guest.hello).setAttribute('role','status');
    button(tr('Find the café','أرشديني إلى المقهى'),()=>go('cafe'));
    button(tr('Done','تم'),leave);return;
  }
  if(s.served){
    explain('The drink reached table '+o.table+'. Your next guest is ready.','وصل المشروب إلى الطاولة '+o.table+'. الضيفة التالية بانتظاركِ.');
    recipe();
    primary('Take another order','خذي طلبًا آخر',change('next',undefined,()=>v.fill=0));
    button(tr('Done','تم'),leave);return;
  }
  card();
  if(s.carry){
    line('Carry the cup to the glowing saucer.','احملي الكوب إلى الصحن المضيء.');
    guide();
    button(tr('Put cup back','أعيدي الكوب'),change('carry'));return;
  }
  if(s.sealed){
    if(held){
      line('Set your other item down before picking up the cup.','ضعي ما تحملينه قبل أخذ الكوب.');
      primary('Find a serving table','ابحثي عن طاولة',()=>go('flowers'));
    }else primary('Pick up cup','خذي الكوب',v.actions.carry=()=>{mix(s,'carry');save();go(target)});
    return;
  }
  const choices=(key,words)=>{
    const g=grid();if(words.length===3)g.classList.add('seeds');
    words.forEach((w,i)=>{
      const chosen=s[key]===i;
      const b=button(w,change(key,i,()=>{v.fill=0;v.pouring=false}),g,chosen?'chosen':'');
      b.setAttribute('aria-pressed',chosen);
    });
  };
  if(!s.full){
    line('Match the sleeve and tea to the order.','اختاري غلاف الكوب ونكهة الشاي حسب الطلب.');
    choices('cup',cups);
    if(s.cup!==null)choices('tea',teas);
    if(s.tea!==null){
      if(s.cup!==o.cup||s.tea!==o.tea){
        explain('Check the sleeve and flavour on the card.','راجعي الغلاف والنكهة على البطاقة.');
      }else{
        const bar=element('progress','',page,'boba-fill');bar.max=1;
        bar.setAttribute('aria-label',tr('Tea level','مستوى الشاي'));
        v.progress=value=>bar.value=value;v.progress(v.fill||0);
        v.complete=()=>{if(mix(s,'pour')){save();draw()}};
        const start=v.actions.pour=()=>{
          if(controls.reduced){v.fill=1;v.complete()}else v.pouring=true;
        };
        const pour=button(tr('Pour tea','اسكبي الشاي'),start,page,'primary');
        // Tap or use Enter to auto-stop at the rim. A longer hold lets the
        // player pause mid-pour and top up, with no timeout or wasted drink.
        let press,ignore=false;
        pour.onpointerdown=e=>{
          if(e.button!==0||!e.isPrimary||controls.reduced)return;
          press=e.timeStamp;ignore=false;pour.setPointerCapture(e.pointerId);start();
        };
        pour.onpointerup=e=>{
          if(press!==undefined&&e.timeStamp-press>240){v.pouring=false;ignore=true}
          press=undefined;
        };
        pour.onpointercancel=()=>{press=undefined;v.pouring=false};
        pour.onclick=e=>{if(!ignore||e.detail===0)start();ignore=false};
        line('Tap to fill or hold and release to pause.','المسي للملء أو اضغطي مطولاً ثم ارفعي إصبعكِ للتوقف.');
      }
    }
  }else{
    line('Choose the pearls, then press the seal.','اختاري اللؤلؤ ثم اضغطي الختم.');
    choices('pearls',pearls);
    if(s.pearls!==null){
      if(mismatch(s))explain('Try the other topping.','جرّبي الإضافة الأخرى.');
      else primary('Press the seal','اضغطي الختم',change('seal'));
    }
  }
  if(s.cup!==null)button(tr('Start cup over','ابدئي الكوب من جديد'),change('reset',undefined,()=>{v.pouring=false;v.fill=0}));
}
