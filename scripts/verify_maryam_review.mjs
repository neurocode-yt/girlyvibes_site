import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {channel} from './maryam-episodes/catalog.mjs';
import {reviewCards,publicModule} from './maryam-episodes/review.mjs';
import {published} from '../public/games/petal-lane/house/published-episodes.mjs';
import {videoLink,linkedActivity} from '../public/games/petal-lane/house/reading-plan.mjs';
import {playerURL,screenings} from '../public/games/petal-lane/house/cinema.mjs';
import {guideFilms} from '../public/games/petal-lane/house/guide-films.mjs';

// All decisions here refer to a fictitious ID. Never approve the proposals.
const id='test0000001',originalTitle='وردة من ورق',duration='PT1M13S';
const decision={reviewer:'PRIVATE_REVIEWER',date:'2026-12-28',activityId:'house-guestbook',reason:'PRIVATE_REASON'};
const checks={audience:true,source:true,viewed:true,bilingual:true,activity:true,takeaways:true,question:true};
const en={focus:'Fold the paper.',takeaways:['Fold','Press','Stamp'],captions:'checked',question:'Which color?'};
const ar={focus:'اطوي ورقة.',takeaways:['اطوي','اضغطي','اختمي'],captions:'checked',question:'أي لون؟'};
const item={id,originalTitle,duration,source:'https://www.youtube.com/watch?v='+id,
  room:{id:8,name:'Grand Hall'},object:'Stamp',tags:['PRIVATE_TAG'],labels:{en:'Paper rose',ar:'وردة ورقية'},
  availability:'available',reviewState:'approved',decision,checks,copy:{en,ar}};
const video={id,originalTitle,duration,availability:'available'};
const envelope={schemaVersion:1,channelId:channel};
const snapshot={...envelope,mode:'full',records:[video]};
const read=(patch={},inv=snapshot)=>reviewCards({...envelope,records:[{...item,...patch}]},inv);
const {cards}=read();assert.equal(cards.length,1);
assert.equal(videoLink(cards[0]),item.source);
const origin='https://example.org';
assert.equal(playerURL(cards[0],'en',origin),null);
const playable={...snapshot,records:[{...video,embeddable:true}]};
const short=read({format:'short',tags:['school']},playable).cards[0];
const episode=read({format:'episode',tags:['school']},playable).cards[0];
const external=read({playback:'external'},{...snapshot,records:[{...video,embeddable:true}]}).cards[0];
assert.equal(playerURL(external,'en',origin),null);assert.equal(videoLink(external),item.source);
assert.equal(new URL(playerURL(episode,'en',origin)).hostname,'www.youtube-nocookie.com');
assert.equal(new URL(playerURL(episode,'en',origin)).searchParams.get('controls'),'0');
assert.equal(new URL(playerURL(episode,'ar',origin,true)).searchParams.get('controls'),'1');
assert.equal(playerURL({...episode,watch:false},'en',origin),null);
assert.equal(playerURL({...episode,id:'video-invalid'},'en',origin),null);
assert.equal(playerURL(episode,'en','null'),null);
assert.equal(short.embed,false);
assert.equal(playerURL({...short,embed:true},'en',origin),null);
for(const filter of [undefined,'all','school']){
  assert.deepEqual(screenings([short,episode],filter),[episode]);
  assert.deepEqual(screenings([short],filter),[]);
}
assert.deepEqual(screenings([episode,short],'shorts'),[]);
assert.equal(cards[0].subject,null);
assert.equal(linkedActivity(cards[0]).id,decision.activityId);
assert.equal(linkedActivity({...cards[0],activity:'house-case'}),undefined);
assert.equal(linkedActivity({...cards[0],activity:'house-missing'}),undefined);
const wheel=read({room:{id:7,name:'Story Library'},decision:{...decision,activityId:'house-spring'}});
assert.equal(wheel.cards[0].target,'subjects');assert.equal(wheel.cards[0].subject,2);
assert.equal(linkedActivity(wheel.cards[0]).id,'house-spring');
assert.equal(linkedActivity({...wheel.cards[0],subject:0}),undefined);
assert.deepEqual(cards[0].takeaways,[en.takeaways,ar.takeaways]);
assert.equal(cards[0].target,'desk');assert.equal(cards[0].seconds,73);
assert.doesNotMatch(publicModule(cards),/PRIVATE_|reviewState|decision|checks|captions|channelId/);
for(const reviewState of ['withheld','pending','unreviewed']){
  const r=read({reviewState});assert.equal(r.counts[reviewState],1);assert.equal(r.cards.length,0);
}
for(const availability of ['listed','unknown','private','removed','unavailable']){
  assert.deepEqual(read({availability}).cards,[]);
}
for(const availability of ['private','duplicate','missing','unavailable','removed','unknown']){
  const r=read({},{...snapshot,records:[{...video,availability}]});
  assert.equal(r.counts.unavailable,1);assert.deepEqual(r.cards,[]);
}
for(const patch of [{duration:'PT5M'},{originalTitle:'changed'}]){
  const r=read({},{...snapshot,records:[{...video,...patch}]});assert.equal(r.counts.changed,1);assert.deepEqual(r.cards,[]);
}
for(const patch of [{decision:null},{decision:{...decision,date:'2026-02-29'}},{decision:{...decision,activityId:'house-bag'}},
  {decision:{...decision,activityId:'house-imaginary'}},{reviewState:'withheld',decision:{...decision,reason:' '}},
  {copy:{en,ar:en}},{copy:{en,ar:{...ar,question:null}}},{copy:{ar,en:{...en,captions:'missing'}}}]){
  assert.throws(()=>read(patch),TypeError);
}
for(const k of Object.keys(checks))assert.throws(()=>read({checks:{...checks,[k]:false}}));
assert.throws(()=>read({reviewState:'withheld',checks:{viewed:false}}),/Missing full viewing/);
assert.throws(()=>read({reviewState:'withheld',checks:null}),/Missing full viewing/);
assert.throws(()=>read({},{...snapshot,mode:'recent'}));
assert.throws(()=>read({},{...snapshot,records:[video,video]}));
const proposals=JSON.parse(readFileSync(new URL('./maryam-episodes/candidates.json',import.meta.url),'utf8'));
// These screenings are the owner's nine public guide videos. They are
// independent of the private activity-card review and its publication gate.
const guides=JSON.parse(readFileSync(new URL('../src/lib/guides.json',import.meta.url),'utf8'));
const guideIds=new Set(guideFilms.map(f=>f.id.slice(6)));
assert.equal(guideIds.size,9);
assert.equal(guideFilms.length,guideIds.size);
for(const film of guideFilms){
  const row=guides.find(g=>g.slug===film.guide);
  assert.equal(film.id,'video-'+row.id);
  const candidate=proposals.records.find(r=>r.id===row.id);
  assert(candidate&&candidate.format!=='short'&&!film.short);
  assert.equal(film.seconds,row.duration.split(':').reduce((total,value)=>60*total+Number(value),0));
  assert.equal(videoLink(film),candidate.source);
  assert.deepEqual(Object.keys(film).sort(),['embed','guide','id','seconds','short','title','topic','watch']);
  assert.match(film.title[1],/\p{Script=Arabic}/u);
  assert.equal(new URL(playerURL(film,'ar',origin)).pathname,'/embed/'+row.id);
}
const root=new URL('../public/games/petal-lane/house/',import.meta.url);
// Git may check the generated module out with Windows line endings.
const moduleText=readFileSync(new URL('published-episodes.mjs',root),'utf8');
assert.equal(moduleText.replaceAll('\r\n','\n'),publicModule(published));
for(const file of readdirSync(root).filter(n=>/\.(mjs|js|html)$/.test(n))){
  const code=readFileSync(new URL(file,root),'utf8');
  assert.doesNotMatch(code,/maryam-episodes|candidates\.json|YOUTUBE_API_KEY|api\/youtube|googleapis\.com\/youtube/);
  for(const {id,reviewState} of proposals.records)if(reviewState!=='approved'&&!published.some(c=>c.id==='video-'+id)){
    if(file==='guide-films.mjs'&&guideIds.has(id))continue;
    assert(!code.includes(id),'Unreviewed ID leaked into '+file);
  }
}
assert.equal(reviewCards(proposals,snapshot).cards.length,0);
for(const card of published){
  assert.deepEqual(Object.keys(card).sort(),Object.keys(cards[0]).sort());
  assert.equal(card.watch,true);assert(videoLink(card));
}
console.log('Verified separate reviewer inputs, bilingual gates, dates, real activities, hidden and changed sources, and public module contents.');
