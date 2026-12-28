import {swatches,fit} from './fitting-plan.mjs';
import {names} from './festive-plan.mjs';

export function stylePanel({step,data,v,tr,h,line,grid,button,primary,explain,select,leave,save,draw}){
  const s=data.fitting,w=s.work;
  const view=name=>{v.view=name;draw()};
  const action=(id,fn)=>v.actions[id]=()=>{fn();save();draw()};
  const change=(id,n,after)=>action(id,()=>{if(fit(s,id,n)&&after)v.view=after});
  const color=i=>tr(...swatches[i].slice(0,2));
  const look=d=>[color(d.dress),color(d.trim),d.scarf?tr('Headscarf','حجاب'):null].filter(Boolean).join(' · ');
  const goBraids=()=>select('braids');
  if(step==='wardrobe'){
    if(v.view==='runway'){
      h('Fitting mirror','مرآة القياس');
      line('Dress and trim · '+look(s.draft),'الفستان والزينة · '+look(s.draft));
      const row=grid();
      for(let i=0;i<3;i++){
        button(color(i),action('trim'+i,()=>fit(s,'trim',i)),row,s.draft.trim===i?'chosen':'');
      }
      button(s.draft.scarf?tr('Remove headscarf','انزعي الحجاب'):tr('Add headscarf','أضيفي الحجاب'),change('scarf'),row);
      button(tr('Turn on runway','استديري على المنصّة'),action('spin',()=>v.turn=(v.turn||0)+1));
      primary('Dress the mannequin','ألبسي الدمية',change('display',null,'display'));
      button(tr('Back to hangers','العودة إلى العلّاقات'),()=>view('room'));return;
    }
    if(v.view==='display'){
      h('My favorite','إطلالتي المفضّلة');
      explain(look(s.favorite),look(s.favorite));
      primary('Walk to Style & Braids','إلى استوديو الضفائر',goBraids);
      button(tr('Back to hangers','العودة إلى العلّاقات'),()=>view('room'));return;
    }
    h(...names.wardrobe);
    if(s.rail){
      const group=grid();
      for(let i=0;i<3;i++)button(color(i),action('pick'+i,()=>fit(s,'turn',i)),group,i===s.hanger?'chosen':'');
      button(tr('Turn hangers','أديري العلّاقات'),change('turn'),group);
      primary('Try on runway','جرّبي على المنصّة',change('wear',null,'runway'));
      button(tr('Hang everything back','أعيدي الملابس'),change('return'));
    }else{
      line('Pull the rail, turn a hanger and mix colors at the mirror.','اسحبي القضيب وأديري علّاقة ونسّقي الألوان عند المرآة.');
      primary('Pull out rail','اسحبي القضيب',change('rail'));
    }
    if(s.favorite)button(tr('Try my favorite','جرّبي إطلالتي المفضّلة'),change('favorite',null,'runway'));
    button(tr('Walk to Style & Braids','إلى استوديو الضفائر'),goBraids);
    button(tr('Done','تم'),leave);return;
  }
  if(v.view==='sketch'){
    const d=s.sketch;
    h('My style sketch','رسمتي');
    line(look(d),look(d));
    const detail=d.mode==='wrap'?['Draped scarf','وشاح ملفوف']:['Three-strand braid','ضفيرة ثلاثية'];
    line(detail[0]+(d.clasp?' · Gold star':' · Rose clasp'),detail[1]+(d.clasp?' · نجمة ذهبية':' · مشبك وردة'));
    primary('Reopen this design','أعيدي هذا التصميم',change('reopen',null,'room'));
    button(tr('Back to the studio','العودة إلى الاستوديو'),()=>view('room'));return;
  }
  h(...names.braids);
  const braid=w.mode==='braid',length=[['Short','قصير'],['Medium','متوسّط'],['Long','طويل']][w.length];
  const options=grid();
  for(const [id,en,ar] of [['braid','Braid','ضفيرة'],['wrap','Drape scarf','لفّي الوشاح']]){
    button(tr(en,ar),action(id,()=>fit(s,'mode',id)),options,id===w.mode?'chosen':'');
  }
  button(tr('Length · '+length[0],'الطول · '+length[1]),change('length'),options);
  if(w.count)button(tr('Undo','تراجعي'),change('undo'),options);
  if(w.count<3){
    const side=w.count===1?['right','الأيمن']:['left','الأيسر'];
    const step=' · '+(w.count+1)+'/3';
    if(braid)primary('Cross '+side[0]+' strand'+step,'مرّري الخيط '+side[1]+step,change('cross'));
    else primary(['Lay scarf','Wrap scarf','Tuck the end'][w.count]+step,
      ['ضعي الوشاح','لفّي الوشاح','ثبّتي الطرف'][w.count]+step,change('cross'));
  }else{
    const row=grid();
    button(tr('Rose clasp','مشبك وردة'),action('rose',()=>fit(s,'clasp',0)),row,w.clasp===0?'chosen':'');
    button(tr('Gold star','نجمة ذهبية'),action('star',()=>fit(s,'clasp',1)),row,w.clasp===1?'chosen':'');
    if(w.clasp!==null)primary(s.sketch?'Replace sketch':'Save sketch',s.sketch?'استبدلي الرسمة':'احفظي الرسمة',change('print',null,'sketch'));
  }
  if(s.sketch)button(tr('See saved sketch','شاهدي الرسمة المحفوظة'),v.actions.sketch=()=>view('sketch'));
  button(tr('Visit the wardrobe','إلى خزانة الملابس'),()=>select('wardrobe'));
  button(tr('Done','تم'),leave);
}
