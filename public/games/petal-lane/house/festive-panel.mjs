import {partyPanel} from './party-panel.mjs';
import {stylePanel} from './style-panel.mjs';
import {names,steps,beat,nextBow,collect} from './festive-plan.mjs';
import {recipePanel} from './keepsakes.mjs';

export function festivePanel(ctx){
  const {step,data,v,tr,h,line,grid,button,primary,explain,select,leave,save,draw}=ctx;
  const s=data.ball;
  v.actions={};
  if(step==='wardrobe'||step==='braids')return stylePanel(ctx);
  if(step==='recipe')return recipePanel(ctx);
  const act=(id,fn)=>v.actions[id]=()=>{fn();save();draw()};
  const view=name=>{Object.assign(v,{view:name,count:0,miss:false,x:6.7,swing:0});draw()};
  if(step.startsWith('seal')){
    const i=Number(step.at(-1)),found=!!(s.bows&1<<i),next=nextBow(s.bows);
    const n=s.bows.toString(2).split('1').length-1;
    h('Bow stamps · '+n+'/5','أختام الفيونكة · '+n+'/5');
    if(!found)primary('Stamp my album','اختمي ألبومي',act('stamp',()=>collect(s,i)));
    else if(next===-1){
      explain('All five! Open the dollhouse in the Clock Room to turn the ballroom chair.','جمعتِ الخمسة! افتحي بيت الدمى في غرفة الساعة لتديري كرسي القاعة.');
      primary('Find the dollhouse','إلى بيت الدمى',()=>select('clock'));
    }else{
      line('One brass bow hides on each floor. Follow the arrow to the next column.','تختبئ فيونكة نحاسية في كل طابق. اتبعي السهم إلى العمود التالي.');
      primary('Find the next bow','إلى الفيونكة التالية',()=>select('seal'+next));
    }
    button(tr('Done','تم'),leave);return;
  }
  const door=()=>button(s.open?tr('Slide doors shut','أغلقي البابين'):tr('Slide doors open','افتحي البابين'),
    act('door',()=>s.open=!s.open),ctx.page,s.open?'':'primary');
  const quiet=()=>button(tr('Quiet route to the library','طريق هادئ إلى المكتبة'),()=>select('library'));
  if(step==='ballroom'){
    h(...names.ballroom);door();
    if(s.open)primary('Walk to the dance floor','إلى ساحة الرقص',()=>select('waltz'));
    line('The side arch stays open during parties.','يبقى القوس الجانبي مفتوحًا أثناء الحفلات.');
    quiet();button(tr('Done','تم'),leave);return;
  }
  if(v.view==='dance'||v.view==='seated'){
    h(...(v.view==='dance'?['Three steps','ثلاث خطوات']:['Seated rhythm','الإيقاع جلوسًا']));
    if(v.count<3){
      const n=steps[v.count]+1;
      explain((v.miss?'Try again. ':'')+'Beat '+(v.count+1)+'/3 · Tap tile '+n+'.',
        (v.miss?'جرّبي ثانية. ':'')+'النغمة '+(v.count+1)+'/3 · المسِي البلاطة '+n+'.');
      const row=grid();row.classList.add('seeds');row.dir='ltr';
      for(let i=0;i<3;i++){
        const b=button(['I','II','III'][i],act('tile'+i,()=>{if(beat(s,v,i)){v.swing=1;ctx.controls.ring(i+1)}}),row,n===i+1?'chosen':'');
        b.setAttribute('aria-label',tr('Tile ','البلاطة ')+(i+1));
      }
      line('Follow the gold diamond at your own pace.','اتبعي الماسة الذهبية على مهلكِ.');
    }else{
      explain('Your gold ribbon hangs above the chair. Both dances share this ribbon.','فيونكتكِ الذهبية فوق الكرسي. لكلا الرقصتين الفيونكة نفسها.');
      primary('Play again','العبي مجددًا',()=>view(v.view));
    }
    button(tr('Back to the ballroom','عودي إلى القاعة'),()=>view('room'));quiet();return;
  }
  if(v.view==='teaParty')return partyPanel(ctx,act,view,quiet);
  h(...names.waltz);
  if(v.view==='flowers'){
    line('Choose a vase, then a bouquet. Tap either vase to change it.','اختاري مزهرية ثم باقة. المسِي أي مزهرية لتغييرها.');
    const row=grid();row.dir='ltr';
    for(let i=0;i<2;i++)button(tr(i?'Right vase':'Left vase',i?'المزهرية اليمنى':'المزهرية اليسرى'),
      v.actions['vase'+i]=()=>{v.index=i;draw()},row,i===v.index?'chosen':'');
    const flowers=grid();
    for(const [i,[en,ar]] of [['Roses','ورد'],['Buttercups','حوذان'],['Violets','بنفسج'],['Clear vase','أفرغي المزهرية']].entries()){
      const n=i===3?-1:i;
      button(tr(en,ar),act('flower'+i,()=>s.flowers[v.index]=n),flowers,s.flowers[v.index]===n?'chosen':'');
    }
    primary('Back to the ballroom','عودي إلى القاعة',()=>view('room'));return;
  }
  const flowersButton=i=>{v.index=i;view('flowers')};
  for(let i=0;i<2;i++)v.actions['vase'+i]=()=>flowersButton(i);
  const row=grid();
  button(tr('Three steps','ثلاث خطوات'),()=>view('dance'),row,'primary');
  button(tr('Seated rhythm','الإيقاع جلوسًا'),v.actions.seated=()=>view('seated'),row);
  const decor=grid();
  button(tr('Arrange flowers','رتّبي الزهور'),()=>flowersButton(0),decor);
  button(s.curtain?tr('Draw curtains','أغلقي الستائر'):tr('Pull curtain cord','اسحبي الحبل'),act('curtain',()=>s.curtain=!s.curtain),decor);
  button(s.party?tr('End party','أنهي الحفلة'):tr('Start party','ابدئي الحفلة'),act('party',()=>s.party=!s.party),decor);
  button(tr('Find a bow stamp','ابحثي عن ختم'),()=>select(nextBow(s.bows)<0?'clock':'seal'+nextBow(s.bows)),decor);
  const place=i=>{v.table=i;view('teaParty')};
  for(let i=0;i<2;i++){
    v.actions['cup'+i]=v.actions['plate'+i]=()=>place(i);
    if(s.party)v.actions['welcome'+i]=()=>place(i);
  }
  button(tr('Set the tea tables','جهّزي طاولتَي الشاي'),()=>place(s.places[0].served?1:0));
  quiet();door();button(tr('Done','تم'),leave);
}
