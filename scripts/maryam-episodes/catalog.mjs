// Offline editorial inputs only. Do not import this folder into a client
// bundle. The public game has no fetch path to the candidate list.
import {readFileSync} from 'node:fs';

export const channel='UCH8YtfoeO4rZuvkH3B4X2hg';
const text=value=>typeof value==='string'&&value.trim().length>0;
const statuses=['listed','available','unknown','private','removed','unavailable'];
const reviews=['unreviewed','pending','withheld','approved'];
const languages=['ar','en'];
function invalid(id,reason){
  throw new TypeError('Episode '+String(id)+' · '+reason);
}
function durationSeconds(source){
  const match=typeof source==='string'&&/^PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/.exec(source);
  if(!match)return 0;
  const [,h=0,m=0,s=0]=match;
  return Number(h)*3600+Number(m)*60+Number(s);
}
function localize(row,lang){
  const label=row.labels?.[lang];
  if(!text(label))invalid(row.id,'Missing '+lang+' label');
  const copy=row.copy?.[lang];
  if(copy==null)return {label,focus:null,takeaways:[],question:null,captions:'unchecked'};
  if(!text(copy.focus)||!Array.isArray(copy.takeaways)||copy.takeaways.length!==3||
    !copy.takeaways.every(text)||copy.question!=null&&!text(copy.question)||
    !['unchecked','checked','missing'].includes(copy.captions))invalid(row.id,'Incomplete '+lang+' view');
  return {label,focus:copy.focus,takeaways:[...copy.takeaways],question:copy.question??null,captions:copy.captions};
}
function freeze(value){
  if(value&&typeof value==='object'){for(const item of Object.values(value))freeze(item);Object.freeze(value)}
  return value;
}
export function buildCatalog(snapshot){
  if(snapshot?.schemaVersion!==1||snapshot.channelId!==channel||!Array.isArray(snapshot.records)){
    throw new TypeError('Expected Girly Vibes episode metadata version 1');
  }
  // Read an array first. A duplicate key in an object literal would silently
  // discard the first record before validation could run.
  const catalog=Object.create(null);
  for(const row of snapshot.records){
    const id=row?.id;
    if(typeof id!=='string'||!/^[a-zA-Z0-9_-]{11}$/.test(id))invalid(id,'Invalid video ID');
    if(Object.hasOwn(catalog,id))invalid(id,'Duplicate video ID');
    if(row.source!=='https://www.youtube.com/watch?v='+id)invalid(id,'Source mismatch');
    const seconds=durationSeconds(row.duration);
    if(!Number.isSafeInteger(seconds)||seconds<1)invalid(id,'Missing or invalid runtime');
    // New arrivals can be declined before they have an activity. An approved
    // item must always point at a real room, including after draft recovery.
    const unassigned=row.reviewState!=='approved'&&row.tags?.[0]==='incoming'&&row.room===null&&row.object===null;
    if(!text(row.originalTitle)||!unassigned&&(!text(row.room?.name)||!text(row.object)||
      !Number.isInteger(row.room.id)||row.room.id<1||row.room.id>30))invalid(id,'Missing room or source metadata');
    if(!Array.isArray(row.tags)||!row.tags.length||!row.tags.every(text)||
      new Set(row.tags).size!==row.tags.length)invalid(id,'Invalid tags');
    if(!reviews.includes(row.reviewState)||!statuses.includes(row.availability))invalid(id,'Unknown review or availability state');
    const copy=Object.fromEntries(languages.map(lang=>[lang,localize(row,lang)]));
    // A title in the rotating feed is evidence of listing only. Viewing,
    // age suitability, caption checks and translation need separate review.
    if(row.reviewState==='approved'&&(!languages.every(lang=>copy[lang].captions==='checked')||
      !['viewed','audience','source','bilingual'].every(key=>row.checks?.[key]===true))){
      invalid(id,'Missing editorial checks');
    }
    catalog[id]={id,channelId:channel,source:row.source,originalTitle:row.originalTitle,
      playback:row.playback==='external'?'external':'auto',
      duration:row.duration,seconds,room:unassigned?null:{id:row.room.id,name:row.room.name},object:row.object,
      languages:copy,tags:[...row.tags],reviewState:row.reviewState,availability:row.availability,
      unavailable:['private','removed','unavailable'].includes(row.availability)};
  }
  return freeze(catalog);
}
// Return only the optional external destination. No private editorial data,
// user progress, saved activities or rewards participate in this decision.
export function watchLink(catalog,id){
  if(!Object.hasOwn(catalog,id))return null;
  const row=catalog[id];
  return row.reviewState==='approved'&&row.availability==='available'&&!row.unavailable?row.source:null;
}
export const candidates=buildCatalog(JSON.parse(readFileSync(new URL('./candidates.json',import.meta.url),'utf8')));
