import {clockPages} from './clock-plan.mjs';
import {clockPanel} from './clock-panel.mjs';
import {lanternShow,showPages} from './lantern-show.mjs';
import {sundialPanel} from './sundial-panel.mjs';
import {badge} from './petal-panel.mjs';
import {themes,petalMask} from './petals.mjs';
import {stars,jewels,aim,aimedStar,linkStar,setLantern,turnLantern,earnedColors} from './roof-state.mjs';

export const roofPages=[...clockPages,...showPages,'sundial','bridge','glass','lanterns','lawn','telescope','sight','skyview'];
export function roofPanel({step,page,data,tr,button,element,h,line,grid,primary,show,leave,save,draw,controls,editor,select}){
  const r=data.roof,earned=earnedColors(data);
  function commit(){save();draw()}
  function swatches(fn,active){
    const list=element('div','',page,'swatches');
    jewels.forEach(([color,e,a],i)=>{
      const b=button(active===i?'✓':'',()=>fn(i),list);
      if(active!==i)b.append(badge(i,earned.includes(i)));
      b.setAttribute('aria-description',tr(themes[i][0],themes[i][1]));
      b.setAttribute('aria-label',tr(e,a));b.title=tr(e,a)+' · '+tr(themes[i][0],themes[i][1]);b.setAttribute('aria-pressed',active===i);
      b.style.setProperty('--tint','#'+color.toString(16).padStart(6,'0'));
    });
  }
  if(clockPages.includes(step)){
    clockPanel({step,data,select,tr,h,line,page,grid,button,element,primary,save,draw,show,leave});
  }else if(step==='sundial'){
    sundialPanel({data,editor,controls,h,tr,line,button,primary,element,page,grid,save,draw,leave});
  }else if(step==='bridge'){
    h('Light the skybridge','نوّري جسر السماء');
    line('Choose a tile or walk over the glass jewels beside the rail.','اختاري لون أو امشي على البلاط الملوّن بجانب السور.');
    swatches(i=>{controls.flash(i);commit()},r.tile);
    for(const i of earned){
      const [e,a]=themes[i];
      button(tr('✿ Echo '+e,'✿ لوّني الجسر ببتلة '+a),()=>{
        controls.flash(i);commit();
      });
    }
    primary('Look through the glass','بصّي من خلال الزجاج',()=>show('glass'));
  }else if(step==='glass'){
    h('The fountain below','النافورة تحتك');
    line('The same fountain you can turn on in the courtyard.','دي نفس النافورة اللي تقدري تشغّليها من الفناء.');
    primary('Back to the rail','ارجعي للسور',()=>show('bridge'));
  }else if(step==='lanterns'){
    h('Lantern garden','حديقة الفوانيس');
    const count=r.beds.filter(b=>b.color>=0).length;
    const status=element('p',r.pattern?tr('Calm petal lit','أضأتِ بتلة الهدوء'):
      tr('Pick a pot, then plant a color.','اختاري مكان الفانوس وبعدها لونه.'),page);
    status.append(' · '+count+' / '+r.beds.length);
    status.setAttribute('role','status');
    const row=element('div','',page,'pots');
    r.beds.forEach(({color},i)=>{
      const b=button(String(i+1),()=>{editor.pot=i;draw()},row,editor.pot===i?'chosen':'');
      b.setAttribute('aria-label',tr('Pot ','مكان ')+(i+1));
      b.setAttribute('aria-pressed',editor.pot===i);
      if(color>=0)b.style.borderBottom='6px solid #'+jewels[color][0].toString(16);
    });
    const pot=r.beds[editor.pot];
    swatches(i=>{setLantern(r,editor.pot,i);commit()},pot.color);
    const actions=element('div','',page,'lamp-actions');
    const spin=button(tr('Turn shade','لفّي الغطاء')+' · '+(pot.turn*45)+'°',()=>{
      turnLantern(r,editor.pot,1);commit();
    },actions);
    const remove=button(tr('Lift out','شيلي الفانوس'),()=>{
      setLantern(r,editor.pot,-1);commit();
    },actions);
    spin.disabled=remove.disabled=pot.color===-1;
    const showpiece=lanternShow(r,petalMask(data));
    if(showpiece){
      primary(showpiece.complete?'Celebrate eight petals':'Rehearse the light show',
        showpiece.complete?'احتفلي بالبتلات الثماني':'جرّبي عرض الأضواء',
        ()=>{editor.lights=showpiece;show('bloom')});
    }else line('Fill all eight pots to light up the dome.','املئي الأماكن الثمانية علشان تنوّري القبة.');
    primary('See from the lawn at night','شوفيها من الحديقة ليلًا',()=>show('lawn'));
  }else if(showPages.includes(step)){
    const play=editor.lights;
    h(play.complete?'Eight petals in bloom':'Lantern rehearsal',play.complete?'تفتّحت البتلات الثماني':'تجربة الفوانيس');
    if(step==='bloom'){
      if(play.complete)line('All your petals have come together on the dome.','اجتمعت بتلاتك كلها على القبة.');
      else line('Your eight lights on the dome. Earn all eight rose petals for the celebration.',
        'فوانيسك الثمانية على القبة. اجمعي البتلات الثماني للاحتفال.');
    }else if(step==='glow')line('Look up from the lawn to see your shades glow.','ارفعي عينيكِ وشوفي فوانيسك من الحديقة.');
    else line('Your lights make a flower on the garden path.','أضواء فوانيسك رسمت وردة على ممر الحديقة.');
    const row=grid();
    play.still=controls.reduced;
    if(!play.still){
      button(tr('Replay','أعيدي العرض'),()=>{play.elapsed=0;play.paused=false;draw()},row);
      button(play.paused?tr('Continue','تابعي'):tr('Hold still','أوقفي الحركة'),()=>{
        play.paused=!play.paused;draw();
      },row);
    }
    if(step!=='glow')primary('Watch from the lawn','شوفي العرض من الحديقة',()=>show('glow'));
    if(step!=='lightPath')button(tr('Look down at the path','بصّي على الممر'),()=>show('lightPath'));
    if(step!=='bloom')button(tr('Look at the dome','شوفي القبة'),()=>show('bloom'));
    button(tr('Back to the garden','ارجعي للفوانيس'),()=>show('lanterns'));
  }else if(step==='lawn'){
    h('From the lawn','من الحديقة');
    line('A night preview. Your house clock stays where you left it.','معاينة ليلية من غير ما نغيّر ساعة البيت.');
    primary('Back to the garden','ارجعي للفوانيس',()=>show('lanterns'));
  }else if(step==='telescope'){
    h('The observatory','المرصد');
    if(controls.cloudy)line('The indoor sky works through rain, snow and clouds.','تعمل السماء الداخلية في المطر والثلج والغيوم.');
    else line('Bring three stars into focus under the dome.','ركّزي على ثلاث نجوم تحت القبّة.');
    button(r.open?tr('Close dome','اقفلي القبة'):tr('Open dome','افتحي القبة'),()=>{
      r.open=!r.open;commit();
    },page,r.open?'':'primary');
    if(r.open)primary('Aim telescope','وجّهي التلسكوب',()=>{editor.indoor=controls.cloudy;show('sight')});
    button(tr('Use indoor sky','استخدمي السماء الداخلية'),()=>{editor.indoor=true;show('sight')},page,controls.cloudy?'primary':'');
    if(data.bow)button(tr('Look up','انظري للأعلى'),()=>{editor.indoor=!r.open||controls.cloudy;show('skyview')});
    if(data.grotto.star==='tile')button(tr('Find the glass star','ابحثي عن النجمة الزجاجية'),()=>select('grotto'));
    else if(data.grotto.star==='carried')primary('Inspect the brass ring','تفقّدي الحلقة النحاسية',()=>show('socket'));
    else button(tr('See the kitten stars','شاهدي نجوم القطة'),()=>show('kittenSky'));
    if(data.charm==='held'||data.charm==='roof'){
      button(data.charm==='held'?tr('Hang charm here','علّقيها هنا'):tr('Take charm back','خذي التعليقة'),()=>{
        data.charm=data.charm==='held'?'roof':'held';commit();
      });
    }
  }else if(step==='sight'){
    const covered=editor.indoor||controls.cloudy;
    if(covered)h('Indoor sky · Ribbon','السماء الداخلية · الفيونكة');
    else h('The ribbon constellation','كوكبة الفيونكة');
    const hint=element('p',tr('Touch a star or move the sight, then link it.','المسي نجمة أو حرّكي المنظار ثم اربطيها.'));
    const sky=element('div','',page,'eyepiece');
    sky.tabIndex=0;sky.dir='ltr';
    sky.setAttribute('aria-label',tr('Use arrow keys to aim','استخدمي الأسهم للتوجيه'));
    for(let i=0;i<3;i++){
      const [x,y]=stars[i],linked=!!(r.links&(1<<i));
      const b=button('★',()=>{aim(r,x,y);sync();save()},sky,linked?'lit':'');
      b.setAttribute('aria-label',tr('Star ','نجمة ')+(i+1));
      b.setAttribute('aria-pressed',linked);
      position(b,x,y);
    }
    const ring=element('div','',sky,'reticle');
    const label=element('label',tr('Focus','التركيز'),page,'focus');
    const dial=element('input','',label);
    dial.type='range';dial.min='0';dial.max='100';dial.value=String(Math.round(r.focus*100));
    dial.oninput=()=>{r.focus=dial.valueAsNumber/100;sync()};
    dial.onchange=save;
    const next=button('',()=>{
      if(r.links===7){show('skyview');return}
      if(linkStar(data,covered))commit();
    },page,'primary');
    if(r.links===7)button(tr('Link again','اربطِي من جديد'),()=>{r.links=0;commit()});
    button(tr('Back to telescope','ارجعي للتلسكوب'),()=>show('telescope'));
    function position(el,x,y){
      el.style.left=(50+x*43)+'%';el.style.top=(50-y*41)+'%';
    }
    function sync(){
      const i=aimedStar(r,covered),done=r.links===7;
      position(ring,r.az,r.alt);
      const out=Math.abs(r.focus-.55)>.18;
      sky.style.setProperty('--blur',Math.max(0,Math.abs(r.focus-.55)-.08)*8+'px');
      const count=stars.filter((_,j)=>r.links&(1<<j)).length;
      const picked=i>=0&&(r.links&(1<<i));
      next.textContent=done?tr('Look up','انظري للأعلى'):tr('Link star','اربطي النجمة')+' · '+count+'/3';
      next.disabled=!done&&(i<0||!!picked);
      hint.textContent=done?tr('Your bow is shining!','الفيونكة بتنور!'):
        out?tr('Move focus towards the middle.','حرّكي مؤشر التركيز للمنتصف.'):
        picked?tr('Find another star.','اختاري نجمة ثانية.'):
        tr('Touch a star or move the sight, then link it.','المسي نجمة أو حرّكي المنظار ثم اربطيها.');
    }
    function point(e){
      const b=sky.getBoundingClientRect();
      aim(r,((e.clientX-b.left)/b.width-.5)/.43,(.5-(e.clientY-b.top)/b.height)/.41);sync();
    }
    sky.onpointerdown=e=>{
      if(e.target!==sky)return;
      sky.setPointerCapture(e.pointerId);point(e);
    };
    sky.onpointermove=e=>{if(sky.hasPointerCapture(e.pointerId))point(e)};
    sky.onlostpointercapture=save;
    sky.onkeydown=e=>{
      if(!e.key.startsWith('Arrow'))return;
      e.preventDefault();
      aim(r,r.az+.1*((e.key==='ArrowRight')-(e.key==='ArrowLeft')),
        r.alt+.1*((e.key==='ArrowUp')-(e.key==='ArrowDown')));
      sync();save();
    };
    sync();
  }else if(step==='skyview'){
    h('A bow in the stars','فيونكة في السماء');
    line('The third mark belongs to the constellation lamp on your desk.','العلامة الثالثة تخصّ مصباح الكوكبة على مكتبك.');
    button(tr('Find the desk lamp','إلى مصباح المكتب'),()=>select('suite'));
    primary('Back to telescope','ارجعي للتلسكوب',()=>show('telescope'));
    button(tr('Keep exploring','كمّلي الاستكشاف'),leave);
  }
}
