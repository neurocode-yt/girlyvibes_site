// Local and deterministic. No playback, channel request or external link.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {candidates,buildCatalog,watchLink} from './maryam-episodes/catalog.mjs';

const snapshot=JSON.parse(readFileSync(new URL('./maryam-episodes/candidates.json',import.meta.url),'utf8'));
const plan=readFileSync(new URL('../maryam-house.md',import.meta.url),'utf8');
const proposals=[...plan.matchAll(/^####? \[([^\]]+)\]\(https:\/\/www\.youtube\.com\/watch\?v=([\w-]{11})\) · (\d+):(\d+)\r?\n\r?\n\*(\d+) \/ (.+?) · (.+?)\*$/gm)];
assert.equal(proposals.length,12);
const episodes=snapshot.records.filter(r=>r.format!=='short').map(r=>r.id);
const archive=snapshot.records.filter(r=>r.format==='short').map(r=>r.id);
assert.equal(episodes.length,9);assert.equal(archive.length,3);
assert.deepEqual(proposals.filter(p=>p[0].startsWith('### ')).map(p=>p[2]),episodes);
assert.deepEqual(proposals.filter(p=>p[0].startsWith('#### ')).map(p=>p[2]),archive);
const checklist=[...plan.matchAll(/^- \[[ x]\] V\d\d\. \[.+?\]\(https:\/\/www\.youtube\.com\/watch\?v=([\w-]{11})\)/gm)];
assert.deepEqual(checklist.map(m=>m[1]),episodes);
assert.equal(Object.keys(candidates).length,snapshot.records.length);
assert.equal(new Set(proposals.map(p=>p[2])).size,12);
for(const [,title,id,m,s,number,room,item] of proposals){
  const row=candidates[id];
  assert(row,id);assert.equal(row.seconds,Number(m)*60+Number(s));
  assert.match(row.originalTitle,/[\u0600-\u06ff]/);
  assert.match(row.languages.ar.label,/[\u0600-\u06ff]/);
  assert.equal(row.languages.en.label,title);
  assert.deepEqual(row.room,{id:Number(number),name:room});assert.equal(row.object,item);
  assert(Object.isFrozen(row.tags)&&Object.isFrozen(row.languages.ar));
  if(row.reviewState!=='approved'){
    assert.equal(watchLink(candidates,id),null);
  }
}
const original=snapshot.records[0],id=original.id;
const test=(...records)=>buildCatalog({...snapshot,records});
assert.throws(()=>test(original,original),/Duplicate/);
assert.throws(()=>buildCatalog({...snapshot,channelId:'unrelated'}));
for(const patch of [{id:'__proto__'},{source:'https://example.org'},{duration:'PT'},{duration:'PT0S'},
  {room:null},{labels:{en:'Untranslated'}},{tags:['same','same']},{availability:'offline'},
  {reviewState:'approved'},{reviewState:'pending',copy:{ar:{focus:'incomplete'}}}]){
  assert.throws(()=>test({...original,...patch}),TypeError);
}
const checks={viewed:true,audience:true,source:true,bilingual:true};
const sample={focus:'fixture',takeaways:['one','two','three'],question:null,captions:'checked'};
const reviewed={...original,reviewState:'approved',checks,copy:{ar:sample,en:sample}};
for(const availability of ['listed','unknown','available','private','removed','unavailable']){
  const row={...reviewed,availability},c=test(row);
  assert.equal(watchLink(c,id),availability==='available'?original.source:null);
  assert.equal(watchLink(c,'missing'),null);assert.equal(c[id].object,original.object);
  for(const state of ['pending','unreviewed','withheld']){
    assert.equal(watchLink(test({...row,reviewState:state}),id),null);
  }
}
for(const check of Object.keys(checks)){
  assert.throws(()=>test({...reviewed,checks:{...checks,[check]:false}}));
}
console.log('Nine active episodes, three archived Shorts, room mappings, durations, bilingual fields and decision gates passed.');
