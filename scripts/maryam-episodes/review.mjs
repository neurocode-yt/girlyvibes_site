// The only boundary between the editorial files and the house. Build every
// public field from scratch. Never spread a reviewer record into the game.
import {buildCatalog,channel} from './catalog.mjs';
import {activities} from '../../public/games/petal-lane/house/house-cards.mjs';
import {byRoom} from '../../public/games/petal-lane/house/floorplan.mjs';

const valid=s=>typeof s==='string'&&s.trim().length>0;
const langs=['en','ar'];
// Explicit format matters. A short runtime alone does not identify a Short.
export function screeningInfo(input,source,playback=input.playback){
  const topic=['school','routines','creativity','kindness','channel'].find(tag=>input.tags.includes(tag))||'other';
  const short=input.format==='short';
  return {topic,short,embed:!short&&source?.embeddable===true&&playback!=='external'};
}
const hasScript=(s,i)=>valid(s)&&(i?/\p{Script=Arabic}/u:/[A-Za-z]/).test(s);
function check(ok,issue){
  if(!ok)throw new TypeError(issue);
}
export function reviewCards(review,inventory){
  check(inventory?.channelId===channel&&inventory.schemaVersion===1&&Array.isArray(inventory.records),'Expected a channel inventory');
  const uploads=new Map(),catalog=buildCatalog(review);
  for(const item of inventory.records){
    check(typeof item?.id==='string'&&/^[\w-]{11}$/.test(item.id)&&!uploads.has(item.id),'Invalid or duplicate upload');
    uploads.set(item.id,item);
  }
  const cards=[],counts={unreviewed:0,pending:0,withheld:0,approved:0,unavailable:0,changed:0};
  for(const input of review.records){
    const row=catalog[input.id],decision=input.decision;
    counts[row.reviewState]++;
    if(row.reviewState==='pending'||row.reviewState==='unreviewed')continue;
    check(valid(decision?.reviewer)&&typeof decision.date==='string'&&/^\d{4}-\d\d-\d\d$/.test(decision.date)&&
      Number.isFinite(Date.parse(decision.date))&&new Date(decision.date).toISOString().startsWith(decision.date),'Record the reviewer and date privately');
    if(row.reviewState==='withheld'){
      check(input.checks?.viewed===true,'Missing full viewing for withheld episode');
      check(valid(decision.reason),'Missing reason for withholding');continue;
    }
    check(['activity','takeaways','question'].every(k=>input.checks?.[k]===true),'Missing checks on the activity or copy');
    const action=activities.find(c=>c.id===decision.activityId);
    check(action&&byRoom[action.room].number===row.room.id,'Choose an existing activity in the reviewed room');
    const views=langs.map(lang=>row.languages[lang]);
    check(views.every((v,i)=>[v.label,v.focus,...v.takeaways,...(v.question?[v.question]:[])].every(s=>hasScript(s,i)))&&
      !!views[0].question===!!views[1].question,'Incomplete bilingual copy');
    const source=uploads.get(row.id);
    // A new full scan must corroborate every link. A rolling refresh can
    // remove links, but cannot stand in for the complete check at export.
    if(row.availability!=='available'||!source||source.availability!=='available'){
      counts.unavailable++;continue;
    }
    if(source.originalTitle!==row.originalTitle||source.duration!==row.duration){
      counts.changed++;continue;
    }
    check(inventory.mode==='full','A full inventory is needed to publish');
    cards.push({id:'video-'+row.id,activity:action.id,room:action.room,target:action.target,theme:action.theme,subject:action.subject??null,
      original:row.originalTitle,seconds:row.seconds,title:views.map(v=>v.label),focus:views.map(v=>v.focus),
      takeaways:views.map(v=>v.takeaways),question:views.map(v=>v.question),watch:true,
      ...screeningInfo(input,source)});
  }
  return {cards,counts};
}

export function publicModule(cards){
  return '// Generated from the reviewed bilingual selection. No editor records belong here.\n'+
    'export const published='+JSON.stringify(cards,null,2)+';\n';
}
