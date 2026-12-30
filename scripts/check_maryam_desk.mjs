// Use an invented upload for all editorial decisions. No online viewing or
// real approvals are part of this offline browser test.
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {mkdtemp,writeFile,readFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {execFileSync} from 'node:child_process';
import {channel} from './maryam-episodes/catalog.mjs';
import {reviewCards} from './maryam-episodes/review.mjs';

const dir=await mkdtemp(join(tmpdir(),'house-review-'));
const file=join(dir,'worksheet.html'),scan=join(dir,'inventory.json'),output=join(dir,'check.json');
const command=(name,args)=>execFileSync(process.execPath,['scripts/maryam-episodes/'+name+'.mjs',...args],{stdio:'pipe'}).toString();
const inventory={channelId:channel,schemaVersion:1,mode:'full',records:[]};
let browser;
try{
  await writeFile(scan,JSON.stringify(inventory));
  command('desk',[scan,file]);
  assert.throws(()=>command('desk',[scan,file]));
  assert.throws(()=>command('select',['--check','scripts/maryam-episodes/candidates.json',scan]));
  const html=await readFile(file,'utf8');
  const prefix='const {proposal,list,initial}=';
  const json=html.split(prefix)[1].split(';\n')[0];
  const {proposal,list}=JSON.parse(json);
  assert(list.every(a=>!a.ok&&a.options.length>=3));
  const item=proposal.records[0];
  item.id='test0000001';item.source='https://www.youtube.com/watch?v='+item.id;
  item.originalTitle='ورد من ورق';item.labels={en:'Paper garden',ar:'ورد من ورق'};
  inventory.records.push({...item,availability:'available'});
  list[0].ok=true;list[0].captionsListed=false;
  await writeFile(scan,JSON.stringify(inventory));
  await writeFile(file,html.replace(json,()=>JSON.stringify({proposal,list})));
  browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
  const page=await browser.newPage({viewport:{width:375,height:800}});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.route(/^https?:/,r=>{errors.push('Unexpected network request');return r.abort()});
  const open=async()=>{await page.goto(pathToFileURL(file).href);await page.locator('#episode option').first().waitFor({state:'attached'})};
  const input=name=>page.locator('[name="'+name+'"]');
  const download=async id=>{
    const promise=page.waitForEvent('download',{timeout:5000});
    await page.locator('#'+id).click();
    return (await promise).path();
  };
  await open();
  const transcript=(name,raw)=>({name,mimeType:'text/plain',buffer:Buffer.from(raw)});
  await page.locator('#files').setInputFiles([
    transcript('V01.txt','٠:١٢ مثال\n99:00 invalid\n<script>unexpected</script>'),
    transcript('V02.srt','1\n00:00:09,405 --> 00:00:13,103\nPrivate sentence'),
    transcript('wrong.txt','0:10 unmatched'),transcript('V03.txt','first'),transcript('V03.vtt','second')
  ]);
  await page.locator('#reference').waitFor({state:'visible'});
  assert.match(await page.locator('#fileStatus').textContent(),/2 opened · 3 skipped/);
  assert.equal(await page.locator('#transcript script').count(),0);
  assert.equal(await page.locator('#transcript a').count(),1);
  assert.equal(await page.locator('#transcript a').getAttribute('href'),item.source+'&t=12s');
  await page.locator('#episode').selectOption('1');
  assert.equal(await page.locator('#transcript a').getAttribute('href'),proposal.records[1].source+'&t=9s');
  await page.locator('#episode').selectOption('2');
  assert(await page.locator('#reference').isHidden());
  await page.locator('#episode').selectOption('0');
  assert.match(await page.locator('#captions').textContent(),/No captions listed/);
  await input('reference').fill('٠٠:١٢ · 00:12 · 00:33–01:04 · 99:33 · 0:66');
  assert.deepEqual(await page.locator('#marks a').evaluateAll(links=>links.map(a=>a.href)),
    [12,33,64].map(s=>item.source+'&t='+s+'s'));
  await page.locator('#episode').selectOption('1');
  assert.equal(await page.locator('#marks a').count(),0);
  await page.locator('#episode').selectOption('0');
  assert.equal(await page.locator('#marks a').count(),3);
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  await input('state').selectOption('approved');
  await page.locator('#export').click();
  assert.deepEqual(errors,[]);
  assert.match(await page.locator('#status').textContent(),/full viewing/);
  await input('reviewer').fill('Example');await input('date').fill('2026-12-29');await input('viewed').check();
  await input('state').selectOption('withheld');await input('reason').fill('Fixture');
  const draft=await download('save');
  assert.doesNotMatch(await readFile(draft,'utf8'),/unexpected|Private sentence/);
  await page.reload();await page.locator('#resume').setInputFiles(draft);
  await page.waitForFunction(()=>document.querySelector('[name=reason]').value==='Fixture');
  const hold=JSON.parse(await readFile(await download('export'),'utf8'));
  assert.equal(reviewCards(hold,inventory).counts.withheld,1);
  assert.deepEqual(hold.records[0].checks,{viewed:true});
  await input('state').selectOption('approved');await input('activityId').selectOption({index:1});
  for(const lang of ['en','ar'])for(let i=1;i<=4;i++)await input(lang+i).fill(lang==='en'?'Paper rose':'وردة ورقية');
  for(const box of await page.locator('[type=checkbox]').all())await box.check();
  await page.locator('#episode').selectOption('1');await page.locator('#episode').selectOption('0');
  const checked=JSON.parse(await readFile(await download('export'),'utf8'));
  await writeFile(output,JSON.stringify(checked));
  assert.match(command('select',['--check',output,scan]),/"eligible":1/);
  assert.equal(reviewCards(checked,inventory).cards[0].id,'video-test0000001');
  // An upload after the baseline should appear only in the worksheet. It
  // needs its own activity, format, translation and decision to be playable.
  const baseline=join(dir,'baseline.json'),queue=join(dir,'incoming.html');
  await writeFile(baseline,JSON.stringify(inventory));
  const fresh={id:'test0000002',originalTitle:'نجمة ورقية',duration:'PT35S',availability:'available',embeddable:true};
  inventory.records.push(fresh,{...fresh,id:'test0000003',availability:'private'});
  await writeFile(scan,JSON.stringify(inventory));
  command('desk',[scan,queue,'-',baseline]);
  await page.goto(pathToFileURL(queue).href);
  assert.equal(await page.locator('#episode option').count(),13);
  await page.locator('#episode').selectOption('12');
  assert.equal(await input('state').inputValue(),'unreviewed');
  const decisions=async()=>JSON.parse(await readFile(await download('export'),'utf8'));
  assert.deepEqual(reviewCards(await decisions(),inventory).cards,[]);
  await input('reviewer').fill('Example');await input('date').fill('2026-12-29');
  await input('viewed').check();await input('state').selectOption('withheld');
  await input('reason').fill('Fixture');assert.equal(reviewCards(await decisions(),inventory).counts.withheld,1);
  await input('state').selectOption('approved');await input('activityId').selectOption('house-fold');
  await page.locator('#export').click();
  assert.match(await page.locator('#status').textContent(),/format and topic/);
  await input('format').selectOption('short');await input('topic').selectOption('creativity');
  for(const lang of ['en','ar'])for(let i=0;i<=4;i++)await input(lang+i).fill(lang==='en'?'Paper star':'نجمة ورقية');
  for(const box of await page.locator('[type=checkbox]').all())await box.check();
  const {cards}=reviewCards(await decisions(),inventory);
  assert.equal(cards.length,1);
  assert.deepEqual([cards[0].id,cards[0].topic,cards[0].room,cards[0].short,cards[0].embed],
    ['video-test0000002','creativity','post',true,false]);
  const resume=await download('save'),later=join(dir,'later.html');
  inventory.records.unshift({...fresh,id:'test0000004',duration:'PT37S'});
  await writeFile(scan,JSON.stringify(inventory));
  command('desk',[scan,later,resume,baseline]);
  await page.goto(pathToFileURL(later).href);
  await page.locator('#episode').selectOption('12');
  assert.equal(await input('state').inputValue(),'unreviewed');
  await page.locator('#episode').selectOption('13');
  assert.equal(await input('en0').inputValue(),'Paper star');
  assert.equal(await input('state').inputValue(),'approved');
  assert.equal(await input('activityId').inputValue(),'house-fold');
  assert.deepEqual(errors,[]);
  console.log('Private worksheet, draft recovery, full-view guard, withholding and bilingual fixture export passed.');
}finally{
  await browser?.close();
  await rm(dir,{recursive:true,force:true});
}
