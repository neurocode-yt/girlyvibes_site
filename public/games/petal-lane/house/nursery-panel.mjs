import {quilts,tuck,bells,lullabies,chime} from './nursery-plan.mjs';

export function nurseryPanel({v,s,controls,h,tr,line,button,grid,select,explain,save,draw}){
  const actions=v.actions={};
  const change=(id,apply)=>actions[id]=()=>{apply();save();draw()};
  const ring=i=>{
    v.view='bells';
    const before=s.skies;
    chime(s,v,i);
    controls.ring(i+1);
    if(before!==s.skies)save();
    draw();
  };
  if(v.view!=='detail')bells.forEach((_,i)=>actions['bell'+i]=()=>ring(i));
  if(v.view==='bells'){
    const song=lullabies[s.quilt],n=v.notes||0;
    const count=quilts.filter((_,i)=>s.skies&(1<<i)).length;
    h('Bedtime bells','أجراس النوم');
    line('Play the three bells for '+quilts[s.quilt][0]+'.','اعزفي لحن لحاف «'+quilts[s.quilt][1]+'» بالأجراس الثلاثة.');
    line(song.map(i=>bells[i][0]).join(' · '),song.map(i=>bells[i][1]).join(' · '));
    bells.forEach(([en,ar],i)=>{
      const b=button(tr(en,ar),actions['bell'+i],undefined,song[n]===i?'chosen':'');
      if(song[n]===i)b.setAttribute('aria-current','step');
    });
    if(n===song.length){
      explain('The sky matches your quilt! '+count+' of 4 skies lit.','السماء تشبه لحافكِ! أضأتِ '+count+' من ٤ سماوات.');
    }else{
      const [en,ar]=bells[song[n]];
      explain((v.miss?'Try again. ':'')+'Bell '+(n+1)+' of 3 · '+en,(v.miss?'حاولي مجدداً. ':'')+'الجرس '+(n+1)+' من ٣ · '+ar);
    }
    button(tr('Back to the cot','العودة إلى السرير'),()=>{v.view='crib';v.notes=0;v.miss=false;draw()});
    return;
  }
  h('Coco’s Nursery','غرفة كوكو');
  const options=grid();
  quilts.forEach(([en,ar],i)=>{
    const choose=()=>{s.quilt=i;save();draw()};
    if(v.view==='crib')actions['quilt'+i]=choose;
    const b=button(tr(en,ar),choose,options,i===s.quilt?'chosen':'');
    b.setAttribute('aria-pressed',String(i===s.quilt));
  });
  const bed=grid();
  button(s.tucked?tr('Fold back the quilt','اطوي اللحاف'):tr('Tuck Coco in','غطّي كوكو'),
    change('tuck',()=>{v.pet=0;tuck(s)}),bed,'primary');
  if(v.view==='detail'){
    button(tr('Stroke Coco','داعبي كوكو'),actions.pet=()=>{v.pet=1.45;draw()},bed);
    if(v.pet)explain('Coco liked that.','أحبّت كوكو هذه المداعبة.');
    button(tr('Back to the nursery','العودة إلى غرفة كوكو'),()=>{v.view='crib';draw()});
    return;
  }
  button(tr('Look closer','اقتربي'),actions.detail=()=>{v.view='detail';draw()},bed);
  const pair=grid();
  button(tr('Spin the mobile','أديري الزينة المعلّقة'),actions.spin=()=>{v.spin=(v.spin||0)+1},pair);
  button(s.flap?tr('Slide door shut','أغلقي باب القطة'):tr('Slide door open','افتحي باب القطة'),change('flap',()=>{
    s.flap=!s.flap;if(!s.flap)v.invite=false;
  }),pair);
  button(tr('Bedtime bells','أجراس النوم'),actions.sky=()=>{v.view='bells';draw()},pair);
  button(s.moon?tr('Dim the moon','خفّفي ضوء القمر'):tr('Light the moon','أضيئي القمر'),
    change('moon',()=>s.moon=!s.moon),pair);
  if(controls.friend.following){
    if(s.flap){
      const name=controls.adopted?controls.petName:tr('the kitten','القطة');
      const invite=actions.invite=()=>{v.invite=!v.invite;draw()};
      if(!v.invite)button(tr('Invite '+name+' to bed','ادعي '+name+' للنوم'),invite);
      else{
        button(tr('Call back','نادي القطة لتعود'),invite);
        line(...(v.arrived?['Two sleepy kittens.','قِطّتان نعساوان.']:['Watch the little door.','راقبي الباب الصغير.']));
      }
    }else line('Open the little door to invite your kitten.','افتحي الباب الصغير لتدعي قطتكِ للنوم.');
  }else{
    line('Choose “Come with me” by the kitten, then bring her back here.','اختاري «تعالي معايا» عند القطة، ثم عودي بها إلى هنا.');
    button(tr('Find the kitten','ابحثي عن القطة'),()=>select('guest'));
  }
  if(s.square!=null)explain('Care petal · '+quilts[s.square][0]+' square','بتلة الرعاية · رقعة '+quilts[s.square][1]);
}
