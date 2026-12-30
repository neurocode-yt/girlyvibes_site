import {colors,shapes,fishes,cutDot,place,editLayer,frame,hang,maxLayers,sandTime,matchFish,goals,windows,guides} from './gallery-plan.mjs';

export function welcomePanel({v,data,h,line,button,primary,draw,save,select,show,tr,adopted,clear}){
  const questions=[
    ['goal',goals,['What sounds good today?','تحبي تعملي إيه النهارده؟'],[
      ['Make something','أصنع شيئًا'],['Get organized','أنظّم أغراضي'],['Take a quiet break','أستريح قليلًا'],['Explore freely','أستكشف بنفسي']]],
    ['window',windows,['Which window would you wake up to?','تحبي تصحي على منظر إيه؟'],[
      ['Rose garden','حديقة ورد'],['Lilac sky','سماء ليلكية'],['Mint greenhouse','بيت زجاجي بلون النعناع']]],
    ['guide',guides,['Who should show you around?','مين تحبي يورّيكِ البيت؟'],[
      ['Maryam','مريم'],adopted?['My kitten','قطتي']:['Garden kitten · Free','قطة الحديقة · مجانًا'],['Quiet ribbon trail','شريط هادئ']]]
  ];
  const reset=()=>{data.welcome=null;save();select('')};
  if(v.page<3){
    const [field,values,question,options]=questions[v.page];
    h(...question);
    line('Maryam · '+(v.page+1)+' of 3','مريم · '+(v.page+1)+' من 3');
    values.forEach((id,i)=>{
      const selected=v.draft[field]===id;
      button(tr(...options[i]),()=>{v.draft[field]=id;v.page++;draw()},undefined,selected?'chosen':'')
        .setAttribute('aria-pressed',String(selected));
    });
    if(v.page)button(tr('Back','رجوع'),()=>{v.page--;draw()});
    button(tr('Skip the questions','تخطّي الأسئلة'),reset);
  }else{
    h('A note from Maryam','رسالة من مريم');
    const {goal,guide}=v.draft;
    for(const [field,values,,labels] of questions)line(...labels[values.indexOf(v.draft[field])]);
    line('You can change your answers in the guide at any time.','يمكنكِ تغيير إجاباتكِ في الدليل متى شئتِ.');
    primary(goal==='free'?'Open the map':'Start my walk',goal==='free'?'افتحي الخريطة':'ابدئي جولتي',()=>{
      data.welcome={...v.draft};save();
      if(goal==='free'){clear();show('directory')}
      else select(goal,goal==='school',null,guide);
    });
    button(tr('Edit choices','تعديل اختياراتي'),()=>{v.page=0;draw()});
  }
  if(data.welcome)button(tr('Reset welcome choices','إعادة ضبط اختيارات الترحيب'),reset);
}

export function galleryPanel(ctx){
  const {v,data,tr,h,line,button,primary,grid,save,draw,select,leave}=ctx;
  const actions=v.actions={};
  function action(id,en,ar,fn,parent,cls){
    actions[id]=()=>{fn();save();draw()};
    return button(tr(en,ar),actions[id],parent,cls);
  }
  const s=data.dream;
  if(v.id==='printWall'){
    h('Above my desk','فوق مكتبي');
    if(s.print.length)action('hang','Hang my print','علّقي لوحتي',()=>{hang(s);v.done=true},undefined,'primary');
    if(v.done)line('Your new picture is up. You can keep working on the original.','لوحتكِ معلّقة الآن. يمكنكِ مواصلة العمل على الأصل.');
    if(s.hung.length)action('take','Take it down','أنزلي اللوحة',()=>{s.hung=[];v.done=false});
    button(tr('Visit Dream Atelier','إلى مرسم الأحلام'),()=>select('dream'));
    button(tr('Leave the desk','اتركي المكتب'),leave);
    return;
  }
  if(v.id==='dream'){
    if(v.book)h('15 ideas','١٥ فكرة');
    else h('Dream Atelier','مرسم الأحلام');
    if(v.preview){
      line('A copy for your suite. Your paper layers stay on the mat.','نسخة لجناحكِ. تبقى طبقات الورق على الحصيرة.');
      primary('Find my desk upstairs','إلى مكتبي في الأعلى',()=>select('suite'));
      button(tr('Back to the mat','العودة إلى الحصيرة'),()=>{v.preview=false;draw()});
    }else if(!s.open){
      line('Pull out the brass handle to start a paper garden.','اسحبي المقبض النحاسي لبدء حديقة ورقية.');
      action('mat','Pull out the mat','اسحبي الحصيرة',()=>s.open=true,undefined,'primary');
      if(s.print.length)button(tr('See my framed copy','شاهدي النسخة المؤطرة'),()=>{v.preview=true;draw()});
    }else if(v.book){
      const g=grid();
      for(let i=0;i<15;i++){
        const flower=shapes[i%5],color=colors[Math.floor(i/5)];
        action('pattern'+i,flower[0]+' · '+color[0],flower[1]+' · '+color[1],()=>{
          s.pattern=i;v.book=false;
        },g,s.pattern===i?'chosen':'');
      }
      button(tr('Close sketchbook','أغلقي الدفتر'),()=>{v.book=false;draw()});
    }else if(s.cut===3){
      line('Place the cutout in a square.','ضعي القصاصة في أحد المربعات.');
      const g=grid();g.style.gridTemplateColumns='repeat(3,minmax(0,1fr))';
      for(let i=0;i<9;i++)action('cell'+i,'Place '+(i+1),'خانة '+(i+1),()=>place(s,i),g);
      action('cancel','Put the cutout back','أعيدي القصاصة',()=>s.cut=0);
    }else{
      if(s.draft.length<maxLayers){
        if(!s.cut)action('book','Sketchbook · 15 ideas','دفتر الرسم · ١٥ فكرة',()=>v.book=true);
        const flower=shapes[s.pattern%5],color=colors[Math.floor(s.pattern/5)];
        line(flower[0]+' · '+color[0]+' — cut along the dots.',flower[1]+' · '+color[1]+' — قصّي على طول النقاط.');
        const g=grid();g.style.gridTemplateColumns='repeat(3,minmax(0,1fr))';
        for(let i=0;i<3;i++)action('dot'+i,'Cut '+(i+1),'قصّي '+(i+1),()=>cutDot(s,i),g,s.cut===i?'chosen':'').disabled=i!==s.cut;
        if(s.cut)action('cancel','Start cut again','أعيدي القصّ',()=>s.cut=0);
      }else line('The mat is full. Frame it or remove a layer.','امتلأت الحصيرة. ضعي إطارًا أو أزيلي طبقة.');
      if(!s.cut&&s.draft.length){
        const m=s.draft[s.selected];
        line('Layer '+(s.selected+1)+' of '+s.draft.length+' · '+shapes[m.pattern%5][0],'الطبقة '+(s.selected+1)+' من '+s.draft.length+' · '+shapes[m.pattern%5][1]);
        action('frame','Frame a copy','ضعي نسخة في إطار',()=>{v.preview=frame(s)},undefined,'primary');
        const g=grid();
        for(const [key,en,ar] of [['next','Next layer','الطبقة التالية'],['turn','Rotate','تدوير'],['front','Bring to front','إلى الأمام'],['back','Send to back','إلى الخلف'],['remove','Remove layer','إزالة الطبقة']]){
          if(s.draft.length>1||key==='turn'||key==='remove')action(key,en,ar,()=>editLayer(s,key),g);
        }
        action('move','Move to next square','إلى الخانة التالية',()=>place(s,(m.cell+1)%9),g);
        for(let i=0;i<9;i++)actions['cell'+i]=()=>{place(s,i);save();draw()};
      }
      if(s.print.length&&!s.cut)button(tr('See my framed copy','شاهدي النسخة المؤطرة'),()=>{v.preview=true;draw()});
      action('mat','Roll up the mat','لفّي الحصيرة',()=>s.open=false);
    }
    button(tr('Leave the atelier','اتركي المرسم'),leave);
    return;
  }
  const a=data.calm;
  h('Calm Room','غرفة الهدوء');
  if(v.leaf){
    line('Follow the leaf as it rises and falls, or simply watch the fish.','تابعي الورقة صعودًا ونزولًا أو اكتفي بمشاهدة الأسماك.');
    action('leaf','Stop following','توقفي عن المتابعة',()=>{v.leaf=false;v.phase=0});
  }else{
    const g=grid();
    action('blinds',a.open?'Close blinds':'Open blinds',a.open?'أغلقي الستائر':'افتحي الستائر',()=>a.open=!a.open,g);
    action('sand',v.running?'Restart timer':'Turn the sand timer',v.running?'أعيدي المؤقت':'اقلبي الساعة الرملية',()=>{v.sand=sandTime;v.running=true},g);
    if(v.running!==undefined)line(v.running?'The sand runs for 20 seconds.':'The sand has settled.',v.running?'ينساب الرمل لمدة ٢٠ ثانية.':'استقرّ الرمل.');
    action('food','Feed the fish','أطعمي الأسماك',()=>{a.fed=true;v.food=4},g);
    action('leaf','Follow the leaf','تابعي الورقة',()=>{v.leaf=true;v.phase=0},g);
    line('Follow a fish, then match its lamp.','اختاري سمكة ثم طابقي لون المصباح معها.');
    const group=grid();group.style.gridTemplateColumns='repeat(3,minmax(0,1fr))';
    fishes.forEach(([en,ar],i)=>action('fish'+i,en,ar,()=>{a.fish=i;v.message=null},group,a.fish===i?'chosen':'').setAttribute('aria-pressed',String(a.fish===i)));
    const lamp=grid();lamp.style.gridTemplateColumns=group.style.gridTemplateColumns;
    [['Orange','برتقالي'],['Blue','أزرق'],['Purple','بنفسجي']].forEach(([en,ar],i)=>action('color'+i,en,ar,()=>v.message=matchFish(a,i),lamp,a.lamp===i?'chosen':'').setAttribute('aria-pressed',String(a.lamp===i)));
    actions.lamp=()=>actions['color'+(a.lamp+1)%3]();
    if(v.message!=null)line(...(v.message?['A match! Look for the pearl in the shell.','تطابق! ابحثي عن اللؤلؤة في الصدفة.']:['Try the color of the fish with the golden ring.','جرّبي لون السمكة ذات الحلقة الذهبية.']));
  }
  const rain=tr(['Off','Soft','Medium','Loud'][a.rain],['متوقف','خفيف','متوسط','عالٍ'][a.rain]);
  action('rain','Rain · '+rain,'المطر · '+rain,()=>a.rain=(a.rain+1)%4);
  if(a.rain&&!data.comfort.ambience)line('Ambience is off in Sound and motion.','أصوات المكان متوقفة في إعدادات الصوت والحركة.');
  button(tr('Leave whenever you like','غادري متى شئتِ'),leave);
}
