import {routineSave} from './routine.mjs';
import {welcomeSave,calmSave,dreamSave} from './gallery-plan.mjs';
import {restoreBook} from './swallow-book.mjs';
import {restorePaper} from './subject-plan.mjs';
import {bookmarks} from './reading-plan.mjs';
import {comfortSave} from './soundscape.mjs';
import {seasonalSave} from './season-letters.mjs';
import {suiteSave} from './suite-plan.mjs';
import {gateSave} from './gate-plan.mjs';
import {restoreStamp} from './directory-plan.mjs';
import {nurserySave} from './nursery-plan.mjs';
import {fittingSave} from './fitting-plan.mjs';
import {ballSave,recipeId} from './festive-plan.mjs';
import {theatreSave,cafeSave} from './outings-plan.mjs';
import {talksSave,studioSave,loftSave} from './creative-plan.mjs';
import {winterSave} from './winter-plan.mjs';
import {restoreGrotto} from './grotto-plan.mjs';
import {restorePassage} from './secret-plan.mjs';
import {restoreSalon} from './salon-plan.mjs';
import {restorePost,tidyPost} from './friend-mail.mjs';
import {restoreArchive} from './letters.mjs';
import {restoreCourt} from './boat-plan.mjs';
import {restoreFlowers} from './stories.mjs';
import {restorePantry} from './pantry-plan.mjs';
import {restoreDish} from './breakfast.mjs';
import {restoreStudy} from './study-state.mjs';
import {restoreItems} from './placement.mjs';
import {restoreRoof} from './roof-state.mjs';

export const guests=['rose','moon','butterfly'];
export const rooms=['hall','kitchen','school','suite','court','pavilion','library','archive','post','salon','grotto','winter','talks','studio','loft','theatre','cafe','ballroom','wardrobe','braids','nursery','gate','dream','calm'];

function profile(saved={}){
  const archive=restoreArchive(saved.archive),flightBook=restoreBook(saved.flightBook);
  const reading=bookmarks(saved.reading);
  const passage=restorePassage(saved.passage,archive.filed);
  return {
    welcome:welcomeSave(saved.welcome),dream:dreamSave(saved.dream),calm:calmSave(saved.calm),
    lightEffects:saved.lightEffects===true,comfort:comfortSave(saved.comfort),
    decor:suiteSave(saved.decor),routine:routineSave(saved.routine),season:seasonalSave(saved.season),
    gate:gateSave(saved.gate),nursery:nurserySave(saved.nursery),
    fitting:fittingSave(saved.fitting),
    ball:ballSave(saved.ball),recipe:recipeId(saved.recipe),
    theatre:theatreSave(saved.theatre),cafe:cafeSave(saved.cafe),
    talks:talksSave(saved.talks),studio:studioSave(saved.studio),loft:loftSave(saved.loft),
    winter:winterSave(saved.winter),
    stamp:restoreStamp(saved.stamp,passage.found),passage,
    salon:restoreSalon(saved.salon),
    post:restorePost(saved.post,saved.roof?.dial?.seal===true),
    archive,
    grotto:restoreGrotto(saved.grotto),
    court:restoreCourt(saved.court),
    paper:restorePaper(saved.paper),flightBook,bookmarks:restoreFlowers(saved.bookmarks,flightBook),reading,
    readingAt:reading.includes(saved.readingAt)?saved.readingAt:null,
    pantry:restorePantry(saved.pantry),
    dish:restoreDish(saved.dish),
    study:restoreStudy(saved.study),
    items:restoreItems(saved.items),
    awning:saved.awning!==false,
    constellationOn:saved.constellationOn!==false,
    roof:restoreRoof(saved.roof),
    charm:['suite','held','roof'].includes(saved.charm)?saved.charm:null,
    bedding:[0,1,2,3].includes(saved.bedding)?saved.bedding:0,
    bow:saved.bow===true, lamp:saved.lamp!==false,water:saved.water!==false,
  };
}

// Reset only the items on this table, leaving all carried objects alone.
function tidy(data,id){
  const table=({hall:'flowers',kitchen:'kitchen',suite:'tea',pavilion:'pavilion'})[id];
  const fresh=restoreItems();
  for(const item of Object.values(data.items)){
    if(item.room===table&&!item.held)Object.assign(item,fresh[item.id],{room:table});
  }
  if(id==='kitchen'){
    data.pantry.window=false;
    if(data.items.tray.room==='kitchen'&&!data.items.tray.held){
      data.pantry.linen='lilac';data.dish='pancakes';
    }
  }
  if(id==='salon')data.salon=restoreSalon({pins:data.salon.pins,courage:data.salon.courage});
  if(id==='dream')data.dream=dreamSave({hung:data.dream.hung,print:data.dream.print});
  if(id==='calm')data.calm=calmSave({matched:data.calm.matched});
  if(id==='post')tidyPost(data.post);
  if(id==='archive')data.archive={...restoreArchive(),mark:data.archive.mark};
  if(id==='library'){data.bookmarks={};data.reading=[];data.readingAt=null;data.paper=restorePaper();data.flightBook=null}
  if(id==='gate')data.gate=gateSave();
  if(id==='nursery')data.nursery=nurserySave({square:data.nursery.square});
  if(id==='theatre')data.theatre=theatreSave();
  if(id==='ballroom'){
    const {bows,chair,ribbon}=data.ball;data.ball=ballSave({bows,chair,ribbon});
  }
  if(id==='wardrobe'){
    const {favorite,work,sketch}=data.fitting;data.fitting=fittingSave({favorite,work,sketch});
  }
  if(id==='braids')data.fitting.work=fittingSave().work;
  if(id==='cafe')data.cafe=cafeSave();
  if(id==='talks')data.talks=talksSave();
  if(id==='studio')data.studio=studioSave({take:data.studio.take});
  if(id==='loft')data.loft=loftSave({poster:data.loft.poster,print:data.loft.print});
  if(id==='winter')data.winter=winterSave({cutting:data.winter.cutting,turn:data.winter.turn});
  if(id==='grotto')data.grotto.turns=restoreGrotto().turns;
  if(id==='hall'){data.lamp=true;data.stamp=null;data.season=seasonalSave()}
  if(id==='court'){
    data.water=true;
    data.court={...restoreCourt(),mark:data.court.mark};
  }
  if(id==='pavilion')data.awning=true;
  if(id==='school')data.study={...restoreStudy(),sticker:data.study.sticker};
  if(id==='suite'){
    data.routine=routineSave();
    data.decor=suiteSave();data.bedding=0;data.constellationOn=true;data.grotto.dim=false;
    if(data.study.sticker==='suite')data.study.sticker='pocket';
  }
}

// One write keeps the active guest and two parked snapshots together.
// Migrate the old single save lazily to Rose. The current house remains
// readable at the root, with language shared like the valley controls.
export function guestBook(key,store){
  let raw,source={},blocked=false;
  const storage=()=>store||localStorage;
  try{raw=storage().getItem(key)}catch{blocked=true}
  try{source=JSON.parse(raw)||{}}catch{}
  const slots=source.guests;
  if(slots?.version>2)blocked=true;
  let active=guests.includes(slots?.active)?slots.active:guests[0];
  const others={};
  for(const id of guests){
    const old=slots?.others?.[id];
    if(id!==active&&old&&typeof old==='object')others[id]=profile(old);
  }
  const data={...profile(source),lang:source.lang==='ar'?'ar':'en'};
  function save(){
    try{
      // A second tab, storage clear or newer release owns that value.
      if(blocked||storage().getItem(key)!==raw)return false;
      const next=JSON.stringify({...data,guests:{version:2,active,others}});
      storage().setItem(key,next);raw=next;
      return true;
    }catch{return false}
  }
  function choose(id){
    if(!guests.includes(id)||active===id)return false;
    others[active]=profile(data);
    Object.assign(data,profile(others[id]));
    delete others[id];active=id;
    return true;
  }
  function reset(id){
    if(!rooms.includes(id))return false;
    tidy(data,id);return true;
  }
  function clear(){Object.assign(data,profile())}
  return {data,save,choose,reset,clear,get active(){return active}};
}
