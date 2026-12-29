// Local draft presentation test. No request leaves the browser and no
// transcript, private field or frame is written to the project.
import {readFileSync,realpathSync} from 'node:fs';
import {relative,sep,isAbsolute} from 'node:path';
import {fileURLToPath} from 'node:url';
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {candidates} from './maryam-episodes/catalog.mjs';
import {runtime} from '../public/games/petal-lane/house/reading-plan.mjs';

const root=realpathSync(fileURLToPath(new URL('../',import.meta.url)));
function read(file){
  const path=realpathSync(file),rel=relative(root,path);
  if(!rel.startsWith('..'+sep)&&!isAbsolute(rel))throw Error('Use a private path');
  return readFileSync(path,'utf8');
}
const [html,draft,worksheet]=process.argv.slice(2);
const raw=read(html),{drafts,version}=JSON.parse(read(draft));
const episodeIds=Object.keys(candidates);
assert.equal(drafts.length,episodeIds.length);
assert.equal(drafts.length,12);
for(const [i,d] of drafts.entries()){
  assert.equal(version[i][0],episodeIds[i]);
  for(const key of ['reason','reviewer','reference'])if(d[key]?.length>6)assert(!raw.includes(d[key]),'Private field in game');
}
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,
  args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']});
try{
  const page=await browser.newPage({viewport:{width:1060,height:720},hasTouch:true,reducedMotion:'reduce'});
  const errors=[],requests=[];
  const app='http://127.0.0.1/preview.html';
  page.on('pageerror',e=>errors.push(e.name));
  await page.context().route('**/*',route=>{
    const url=route.request().url();
    if(url===app)return route.fulfill({contentType:'text/html',
      body:raw.replaceAll('renderer.setAnimationLoop((now) => draw(now));','renderer.setAnimationLoop(null);')});
    if(url===app+'?worksheet')return route.fulfill({contentType:'text/html',body:read(worksheet)});
    requests.push({url,ref:route.request().headers().referer});
    return route.fulfill({contentType:'text/html',body:'<title>External link intercepted</title>'});
  });
  await page.goto(app+'?worksheet');
  const field=name=>page.locator('[name="'+name+'"]');
  for(const [i,d] of drafts.entries()){
    await page.locator('#episode').selectOption(String(i));
    for(const k of ['en0','ar0','en1','ar1','activityId','reference','state'])
      assert.equal(await field(k).inputValue(),d[k]);
    assert(!await field('viewed').isChecked());
  }
  await page.goto(app);
  const press=name=>page.getByRole('button',{name,exact:true}).click();
  const fit=async()=>assert(await page.locator('#card').evaluate(c=>c.scrollWidth<=c.clientWidth+1));
  await page.getByRole('button',{name:'More screenings'}).waitFor({timeout:60000});
  const status=()=>page.locator('#page [role=status]').first().textContent();
  await press('Previous screenings');
  assert.match(await status(),/Page 4 of 4/);
  await page.locator('#translate').tap();
  assert.match(await status(),/صفحة 4 من 4/);
  await press('العروض السابقة');
  assert.match(await status(),/صفحة 3 من 4/);
  await press('عروض أخرى');
  await press('عروض أخرى');
  assert.match(await status(),/صفحة 1 من 4/);
  await page.locator('#translate').tap();
  for(const [i,d] of drafts.entries()){
    if(i===3)await page.setViewportSize({width:320,height:690});
    if(i===9)await page.setViewportSize({width:844,height:390});
    if(i&&i%3===0)await press('More screenings');
    assert((await status()).endsWith('Page '+(1+Math.floor(i/3))+' of 4'));
    await fit();
    const c=candidates[episodeIds[i]];
    await press(d.en0+' · '+runtime({original:true,seconds:c.seconds}));
    for(const lang of ['en','ar']){
      assert.equal(await page.locator('#heading').textContent(),d[lang+'0']);
      assert.equal(await page.locator('.file-tip').textContent(),d[lang+'1']);
      assert.deepEqual(await page.locator('.file-notes li').allTextContents(),[2,3,4].map(j=>d[lang+j]));
      assert((await page.locator('#page').textContent()).includes(d[lang+'5']));
      await fit();
      await press(lang==='en'?'Save bookmark':'أزيلي العلامة');
      await press(lang==='en'?'Watch on YouTube':'شاهدي على يوتيوب');
      const a=page.locator('.watch-link');
      assert.equal(await a.getAttribute('href'),c.source);
      assert.equal(await a.getAttribute('rel'),'noopener noreferrer');
      if(lang==='ar'){
        const [tab]=await Promise.all([page.context().waitForEvent('page'),a.tap()]);
        await tab.waitForLoadState();assert.equal(await tab.title(),'External link intercepted');
        assert(await tab.evaluate(()=>window.opener===null));
        await tab.close();await page.bringToFront();
        await page.locator('.file-notes').waitFor();
      }else await press('Back to the card');
      assert.equal(await page.locator('#heading').textContent(),d[lang+'0']);
      await page.locator('#translate').tap();
    }
    await press('Back to the program');
    console.log('V'+String(i+1).padStart(2,'0')+' · English, Arabic, decline and intercepted return passed.');
  }
  await press('Back to A03');
  await page.getByRole('button',{name:'Tonight’s program',exact:true}).waitFor();
  assert.deepEqual(requests,episodeIds.map(id=>({url:candidates[id].source,ref:undefined})));
  assert.equal(await page.evaluate(()=>localStorage.length),0);
  assert.deepEqual(errors,[]);
  console.log('All 12 draft cards returned to the same theatre session. No external requests sent or approvals recorded.');
}finally{await browser.close()}
