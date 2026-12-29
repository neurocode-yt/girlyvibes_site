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
  const prefix='const {proposal,list}=';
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
  assert.match(await page.locator('#captions').textContent(),/No captions listed/);
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  await input('state').selectOption('approved');
  await page.locator('#export').click();
  assert.deepEqual(errors,[]);
  assert.match(await page.locator('#status').textContent(),/full viewing/);
  await input('reviewer').fill('Example');await input('date').fill('2026-12-29');await input('viewed').check();
  await input('state').selectOption('withheld');await input('reason').fill('Fixture');
  const draft=await download('save');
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
  assert.deepEqual(errors,[]);
  console.log('Private worksheet, draft recovery, full-view guard, withholding and bilingual fixture export passed.');
}finally{
  await browser?.close();
  await rm(dir,{recursive:true,force:true});
}
