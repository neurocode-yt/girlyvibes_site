import {byRoom} from './floorplan.mjs';
import {themes} from './petals.mjs';
import {activities} from './house-cards.mjs';
import {published} from './published-episodes.mjs';

export const collection=[...published,...activities];
// The guide can offer three local choices without a trip back to the desk.
const roomCards=new Map();
for(const c of collection){
  if(!roomCards.has(c.room))roomCards.set(c.room,[]);
  const list=roomCards.get(c.room);
  if(list.length<3)list.push(c);
}
export const featured=room=>roomCards.get(room)||[];
const ids=new Set(collection.map(c=>c.id));
export const bookmarks=raw=>Array.isArray(raw)?[...new Set(raw.filter(id=>ids.has(id)))]:[];
export const newDrawer=()=>({room:'',theme:'',length:'',query:'',saved:false,offset:0,selected:null});
export const videoLink=card=>card?.watch===true&&/^video-[a-zA-Z0-9_-]{11}$/.test(card.id)
  ?'https://www.youtube.com/watch?v='+card.id.slice(6):null;
export function runtime(c,lang){
  if(c.original||c.guide){
    const pad=n=>String(n).padStart(2,'0');
    const minutes=Math.floor(c.seconds/60);
    return (minutes>=60?Math.floor(minutes/60)+':'+pad(minutes%60):minutes)+':'+pad(c.seconds%60);
  }
  return lang==='ar'?['','نحو دقيقة','نحو دقيقتين','نحو ٣ دقائق'][c.seconds/60]:'~'+c.seconds/60+' min';
}
// Match either language even when a card is being read in the other one.
// Ignore vowel marks, tatweel, case and Latin accents when searching.
const fold=s=>s.normalize('NFKD').toLowerCase().replace(/[\p{Mark}ـ]/gu,'').replace(/ى/g,'ي').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const index=new Map(collection.map(c=>{
  const room=byRoom[c.room];
  return [c,fold([...c.title,...c.focus,c.original||'',room.en,room.ar,...themes[c.theme].slice(0,2)].join(' '))];
}));
export const timeGroup=c=>c.seconds<=120?'quick':c.seconds<=600?'short':'long';
export const lengths=new Set(collection.map(timeGroup));
export function matches(drawer,kept){
  const query=fold(drawer.query),words=query.split(' ');
  const found=collection.filter(c=>(!drawer.room||drawer.room===c.room)&&
    (drawer.theme===''||Number(drawer.theme)===c.theme)&&
    (!drawer.saved||kept.includes(c.id))&&
    (!drawer.length||drawer.length===timeGroup(c))&&
    words.every(w=>index.get(c).includes(w)));
  if(!query)return found;
  // A full title should lead the list even if scattered matches in other
  // titles, topics or room names share the same short words.
  const rank=c=>c.title.some(t=>fold(t)===query)?0:index.get(c).includes(query)?1:2;
  return found.sort((a,b)=>rank(a)-rank(b));
}
export function cardsOnStand(drawer,kept){
  const list=matches(drawer,kept);
  drawer.offset=Math.max(0,Math.min(drawer.offset,Math.floor((list.length-1)/3)*3));
  drawer.shown=list.slice(drawer.offset,drawer.offset+3);
  return list.length;
}

// Bookmarks are an ordered walk. Entering a destination advances the
// bookmark once. Merely walking past, browsing or stopping the arrow does not.
const byID=new Map(collection.map(c=>[c.id,c]));
// Several activities share a desk or a dial. Keep the specific instruction
// selected by the editor, even when the video itself is unavailable.
export function linkedActivity(card){
  if(!card?.activity?.startsWith('house-'))return;
  const a=byID.get(card.activity);
  if(a&&a.room===card.room&&a.target===card.target&&(a.subject??null)===(card.subject??null))return a;
}
// Three entries per leaf of the open album. Filtering never renumbers the
// walk or changes which card the guest will resume.
export const spreadSize=6;
export function savedSpread(data,query,offset){
  const found=query?new Set(matches({...newDrawer(),query},data.reading)):null;
  const rows=data.reading.map((id,index)=>({card:byID.get(id),index}))
    .filter(({card})=>card&&(!found||found.has(card)));
  const last=Math.max(0,rows.length-1);
  const start=Math.floor(Math.max(0,Math.min(offset,last))/spreadSize)*spreadSize;
  return {start,count:rows.length,rows:rows.slice(start,start+spreadSize)};
}
export function bookmarkAt(data){
  const index=Math.max(0,data.reading.indexOf(data.readingAt));
  return {index,total:data.reading.length,card:byID.get(data.reading[index])};
}
export function pointTo(data,index){
  if(!Number.isInteger(index)||!data.reading[index])return false;
  data.readingAt=data.reading[index];return true;
}
export function moveIdea(data,delta){
  const {index,card}=bookmarkAt(data),to=index+delta;
  if(!card||Math.abs(delta)!==1||!Number.isInteger(to)||!data.reading[to])return false;
  data.reading[index]=data.reading[to];data.reading[to]=card.id;
  data.readingAt=card.id;return true;
}
export function unmark(data,id){
  const index=data.reading.indexOf(id);
  if(index<0)return false;
  data.reading.splice(index,1);
  if(data.readingAt===id)data.readingAt=data.reading[index]??data.reading.at(-1)??null;
  return true;
}
export function reachedBookmark(data,suggestion,id){
  if(!suggestion?.savedWalk||suggestion.target!==id||data.reading.length<2)return false;
  const i=data.reading.indexOf(suggestion.id);
  if(i<0||data.readingAt!==suggestion.id)return false;
  return pointTo(data,(i+1)%data.reading.length);
}
