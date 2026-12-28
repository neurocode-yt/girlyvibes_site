import {chooseStop,directoryRows,pressStamp,stopName,stopNumber} from './directory-plan.mjs';
import {petalMask,litIndices,themes} from './petals.mjs';
import {badge} from './petal-panel.mjs';
import {levels} from './layout.mjs';

export function directoryPanel({v,data,title,h,tr,line,grid,primary,button,element,page,draw,select,leave}){
  v.actions={};
  const name=id=>stopName(id,data.lang,title);
  const found=data.passage.found,mask=petalMask(data),rows=directoryRows(v.floor,found);
  const [f,en,ar]=levels[v.floor+1];
  h('House directory','دليل الطوابق');
  const command=(id,run)=>v.actions[id]=()=>{run();draw()};
  if(v.stage==='roll')line('Unrolling the map…','نفتح الخريطة…');
  else if(v.stage==='press')line('Pressing the seal…','نطبع الختم…');
  else{
    for(let i=0;i<8;i++)command('petal'+i,()=>{v.petal=i});
    if(v.petal>=0){
      const row=element('div','',page,'petal-picker');
      themes.forEach(([en,ar],i)=>{
        const earned=!!(mask&(1<<i));
        const b=button(tr(en,ar),v.actions['petal'+i],row);
        b.prepend(badge(i,earned));
        if(earned)element('strong','✓',b);
        b.setAttribute('aria-pressed',String(v.petal===i));
      });
      const [e,a]=themes[v.petal];
      line(...(mask&(1<<v.petal)?[e+' is lit.','بتلة '+a+' مضيئة.']:[e+' is unlit.','بتلة '+a+' غير مضيئة.']));
      primary('See the whole map','الخريطة كاملة',()=>{v.petal=-1;draw()});
    }else{
      const tabs=grid();tabs.style.gridTemplateColumns='repeat(5,minmax(0,1fr))';tabs.dir='ltr';
      levels.forEach(([key,e,a],i)=>{
        const b=button(key,command('level'+i,()=>chooseStop(v,i-1,null,found)),tabs,i===v.floor+1?'chosen':'');
        b.setAttribute('aria-label',key+' · '+tr(e,a));b.setAttribute('aria-pressed',String(i===v.floor+1));
      });
      const stamped=data.stamp===v.selected;
      line(f+' · '+en+' · '+name(v.selected),f+' · '+ar+' · '+name(v.selected));
      if(v.stage==='stamped'||stamped){
        primary('Follow my stamp','اتبعي ختم الوجهة',()=>select(v.selected));
      }else{
        primary('Stamp destination','اختمي الوجهة',command('press',()=>pressStamp(v,data)));
      }
      const list=grid();list.classList.add('map-choices');
      rows.forEach((id,i)=>{
        const label=stopNumber(id)+' · '+name(id);
        const b=button(stopNumber(id),command('stop'+i,()=>chooseStop(v,v.floor,id,found)),list,v.selected===id?'chosen':'');
        element('span',' · '+name(id),b);b.setAttribute('aria-label',label);b.title=label;
        b.setAttribute('aria-pressed',String(v.selected===id));
      });
      button(tr('Inspect petals','تأمّلي البتلات')+' · '+litIndices(mask).length+'/8',v.actions.petal0);
    }
  }
  if(v.stage==='roll'||v.stage==='press')button(tr('Leave the map','اتركي الخريطة'),leave);
}
