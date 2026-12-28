import {bookmarkAt,pointTo,moveIdea} from './reading-plan.mjs';
import {readCard} from './reading-panel.mjs';

// The pocket guide and the bridge album share a place in each guest's list.
// A choice of page has no effect on the three original spreads or the key.
export function bookmarkPanel(ctx,v,close,commands){
  const {data,tr,h,button,grid,save,draw,select,line}=ctx;
  const {card,index,total}=bookmarkAt(data);
  v.selected=card;
  const back=()=>button(commands?tr('Back to the album','إلى الألبوم'):tr('Back to the guide','العودة إلى الدليل'),close);
  if(!card){
    h('Saved ideas','أفكاري المحفوظة');
    line('Save a card from Ideas here or the library.','احفظي بطاقة من «أفكار هنا» أو من المكتبة.');
    button(tr('Find the card drawer','ابحثي عن درج البطاقات'),()=>select('library'));
    back();return;
  }
  const visit=c=>{
    if(data.readingAt!==c.id){pointTo(data,index);save()}
    select(c.target,false,{...c,savedWalk:true});
  };
  if(!v.confirm){
    if(commands)commands.pin=()=>visit(card);
    const count=(index+1)+' / '+total;
    line('Saved ideas · '+count,'أفكاري المحفوظة · '+count).setAttribute('role','status');
    const go=i=>{if(pointTo(data,i)){save();draw()}};
    if(total>1){
      const g=grid();
      button(tr('Previous idea','الفكرة السابقة'),()=>go(index-1),g).disabled=!index;
      button(tr('Next idea','الفكرة التالية'),()=>go(index+1),g).disabled=index+1===total;
      if(commands)commands.page=()=>go((index+1)%total);
    }
  }
  readCard(ctx,v,()=>{
    if(total>1){
      const g=grid();
      const move=d=>{if(moveIdea(data,d)){save();draw()}};
      button(tr('Move earlier','قدّمي الفكرة'),()=>move(-1),g).disabled=!index;
      button(tr('Move later','أخّري الفكرة'),()=>move(1),g).disabled=index+1===total;
    }
    back();
  },visit);
}
