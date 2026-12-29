import {bookmarkAt,pointTo,moveIdea,savedSpread,spreadSize} from './reading-plan.mjs';
import {readCard} from './reading-panel.mjs';
import {byRoom} from './floorplan.mjs';
import {levels} from './layout.mjs';
import {tint} from './petals.mjs';

function contents(ctx,v,current,commands){
  const {data,tr,h,button,grid,element,page,save,draw}=ctx;
  const state=v.contents;
  const choose=row=>{
    if(row&&pointTo(data,row.index)){v.contents=null;save();draw()}
  };
  if(commands)commands.entry=i=>choose(state.spread.rows[i]);
  h('My walk','جولتي');
  const search=element('input','',page,'file-search');
  search.type='search';search.dir='auto';search.autocomplete='off';search.maxLength=90;
  search.placeholder=tr('Find a saved idea or room','ابحثي عن فكرة محفوظة أو غرفة');
  search.setAttribute('aria-label',search.placeholder);search.value=state.query;
  const status=element('small','',page,'file-status');status.setAttribute('role','status');
  const list=element('div','',page,'walk-list');
  const pair=grid();
  const prev=button(tr('Previous stops','المحطات السابقة'),()=>move(-1),pair);
  const next=button(tr('More stops','محطات أخرى'),()=>move(1),pair);
  function move(dir){
    state.offset+=dir*spreadSize;paint();
    const focus=dir>0?next:prev;
    (focus.disabled?(dir>0?prev:next):focus).focus();
  }
  function paint(){
    const spread=state.spread=savedSpread(data,state.query,state.offset);
    const {start,rows,count}=spread;
    state.offset=start;
    prev.disabled=!start;next.disabled=start+rows.length>=count;pair.hidden=count<=spreadSize;
    status.textContent=count?'\u2066'+(start+1)+'–'+(start+rows.length)+'\u2069'+tr(' of ',' من ')+count:
      tr('No matching stops. Try another word.','لا توجد محطات مطابقة. جرّبي كلمة أخرى.');
    list.replaceChildren();
    for(const row of rows){
      const {card,index}=row,room=byRoom[card.room];
      const b=button('',()=>choose(row),list,'walk-stop');
      if(index===current)b.setAttribute('aria-current','step');
      element('span',index+1,b).style.background=tint(card.theme);
      element('b',tr(...card.title),b);
      element('small',levels[room.f+1][0]+' · '+room[data.lang],b);
    }
  }
  search.oninput=()=>{state.query=search.value;state.offset=0;paint()};
  button(tr('Back to my idea','العودة إلى فكرتي'),()=>{v.contents=null;draw()});
  paint();
}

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
  if(v.contents)return contents(ctx,v,index,commands);
  const visit=c=>{
    if(data.readingAt!==c.id){pointTo(data,index);save()}
    select(c.target,false,{...c,savedWalk:true});
  };
  if(!v.confirm){
    if(commands)commands.pin=()=>visit(card);
    const count=(index+1)+tr(' of ',' من ')+total;
    const go=i=>{if(pointTo(data,i)){save();draw()}};
    if(total>1){
      button(tr('View my walk','اعرضي جولتي')+' · '+count,()=>{
        v.contents={query:'',offset:index};draw();
      },ctx.page,'local-ideas');
      const g=grid();
      button(tr('Previous idea','الفكرة السابقة'),()=>go(index-1),g).disabled=!index;
      button(tr('Next idea','الفكرة التالية'),()=>go(index+1),g).disabled=index+1===total;
      if(commands)commands.page=()=>go((index+1)%total);
    }else line('Saved ideas · '+count,'أفكاري المحفوظة · '+count).setAttribute('role','status');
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
