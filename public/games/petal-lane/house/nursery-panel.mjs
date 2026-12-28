import {quilts,tuck} from './nursery-plan.mjs';

export function nurseryPanel({v,s,controls,h,tr,line,button,primary,grid,select,explain,save,draw}){
  const actions=v.actions={};
  const change=(id,apply)=>actions[id]=()=>{apply();save();draw()};
  h('Coco’s Nursery','غرفة كوكو');
  const options=grid();
  quilts.forEach(([en,ar],i)=>{
    const b=button(tr(en,ar),change('quilt'+i,()=>s.quilt=i),options,i===s.quilt?'chosen':'');
    b.setAttribute('aria-pressed',String(i===s.quilt));
  });
  primary(...(s.tucked?['Fold back the quilt','اطوي اللحاف']:['Tuck Coco in','غطّي كوكو']),change('tuck',()=>tuck(s)));
  const pair=grid();
  button(tr('Spin the mobile','أديري الزينة المعلّقة'),actions.spin=()=>{v.spin=(v.spin||0)+1},pair);
  button(s.flap?tr('Slide door shut','أغلقي باب القطة'):tr('Slide door open','افتحي باب القطة'),change('flap',()=>{
    s.flap=!s.flap;if(!s.flap)v.invite=false;
  }),pair);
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
