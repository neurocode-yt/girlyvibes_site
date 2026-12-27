import {tend} from './winter-plan.mjs';
export const varieties=[['Rose cosmos','كوزموس وردي'],['Star daisy','أقحوان نجمي'],['Violet','بنفسج']];
export function winterPanel({step,data,v,tr,h,grid,button,primary,explain,line,save,draw,select,leave}){
  const s=data.winter;
  const change=(id,i)=>{
    if(v.busy||!tend(s,id,i))return;
    if(['pour','sun','fill','unhook','gutter'].includes(id)){
      v.animation=id;v.elapsed=0;v.busy=true;
    }
    save();draw();
  };
  v.actions={};
  if(step==='sill'){
    h('Bedroom windowsill','نافذة غرفة النوم');
    if(s.cutting===null){
      line('There’s room for a flower here. Look for the glass roof east of the fountain.','هنا مكان لزهرة. ابحثي عن السقف الزجاجي شرق النافورة.');
    }else{
      line('A cutting from your '+varieties[s.cutting][0].toLowerCase()+' is in bloom.','أزهرت عقلة من نبتتكِ في الحديقة الشتوية.');
      v.actions.turn=()=>change('turn');
      primary('Turn the pot','أديري الأصيص',v.actions.turn);
    }
    button(tr('Walk to the Winter Garden','اذهبي إلى الحديقة الشتوية'),()=>select('winter'));
    button(tr('Done','تم'),leave);return;
  }
  h('Winter Garden','الحديقة الشتوية');
  const b=(id,words,fn,parent,chosen=false)=>{
    const el=button(tr(...words),fn,parent,chosen?'chosen':'');
    if(id){el.disabled=!!v.busy;if(!v.busy)v.actions[id]=fn}
    return el;
  };
  const view=grid();
  for(const [i,words] of [['bench',['Potting bench','طاولة الزراعة']],['roof',['Look up','انظري للأعلى']]]){
    b('',words,()=>{v.view=i;draw()},view,v.view===i).setAttribute('aria-pressed',v.view===i);
  }
  const vent=s.vent?['Close roof vents','أغلقي فتحات السقف']:['Open roof vents','افتحي فتحات السقف'];
  if(v.view==='roof'){
    line('The brass chain sends water down the glass. Follow the beads to the gutter.','تُرسل السلسلة النحاسية الماء على الزجاج. تابعي القطرات حتى المزراب.');
    b('vent',vent,()=>change('vent'));
    b('shower',v.shower?['Stop the shower','أوقفي الرذاذ']:['Pull the rain chain','اسحبي سلسلة المطر'],()=>{v.shower=!v.shower;draw()});
    if(v.rain)explain('Valley rain is falling on the roof.','المطر يهطل على السقف من سماء الوادي.');
    return;
  }
  const help=s.sun?['Your flower has a twin on your bedroom sill.','لزهرتكِ توأم على حافة نافذة غرفتكِ.']
    :s.wet?(s.vent?['Move the gold-marked pot into the light.','انقلي الأصيص الذهبي إلى الضوء.']:['Open the roof to let the light in.','افتحي السقف ليدخل الضوء.'])
    :s.seed===null?['Choose a seed for the gold pot.','اختاري بذرة للأصيص الذهبي.']
    :s.can==='hook'?['Unhook the can and set it under the spout.','أنزلي المرشّة من الخطاف وضعيها تحت الصنبور.']
    :s.can==='empty'?['Fill from the barrel or turn the rain spout over the can.','املئي المرشّة من البرميل أو وجّهي المزراب إليها.']
    :['Your can is full. Give the seedlings a drink.','امتلأت المرشّة. اسقي الشتلات.'];
  explain(...help);
  if(!s.wet){
    const choices=grid();choices.classList.add('seeds');
    varieties.forEach((names,i)=>b('seed'+i,names,()=>change('plant',i),choices,s.seed===i).setAttribute('aria-pressed',s.seed===i));
  }
  const row=grid();
  b('vent',vent,()=>change('vent'),row);
  b('gutter',s.gutter?['Rain to barrel','المطر إلى البرميل']:['Rain to can','المطر إلى المرشّة'],()=>change('gutter'),row);
  if(s.sun){
    primary('Find my windowsill','أرشديني إلى نافذتي',()=>select('sill'));
    b('restart',['Grow another flower','ازرعي زهرة أخرى'],()=>change('restart'));
  }else if(s.wet){
    if(s.vent)b('sun',['Slide pot into sunlight','انقلي الأصيص إلى الشمس'],()=>change('sun'),undefined,true);
  }else if(s.can==='hook')b('unhook',['Unhook watering can','أنزلي المرشّة'],()=>change('unhook'),undefined,true);
  else if(s.can==='empty')b('fill',s.gutter?['Fill from the rain spout','املئيها من المزراب']:['Fill from the barrel','املئيها من البرميل'],()=>change('fill'),undefined,true);
  else if(s.seed!==null)b('pour',['Water the seed tray','اسقي صينية البذور'],()=>change('pour'),undefined,true);
}
