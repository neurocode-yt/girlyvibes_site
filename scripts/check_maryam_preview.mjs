// Local draft presentation test. No request leaves the browser and no
// transcript, private field or frame is written to the project.
import {readFileSync,realpathSync} from 'node:fs';
import {relative,sep,isAbsolute} from 'node:path';
import {fileURLToPath} from 'node:url';
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {candidates} from './maryam-episodes/catalog.mjs';
import {runtime} from '../public/games/petal-lane/house/reading-plan.mjs';
import {activities} from '../public/games/petal-lane/house/house-cards.mjs';

const root=realpathSync(fileURLToPath(new URL('../',import.meta.url)));
function read(file){
  const path=realpathSync(file),rel=relative(root,path);
  if(!rel.startsWith('..'+sep)&&!isAbsolute(rel))throw Error('Use a private path');
  return readFileSync(path,'utf8');
}
const [html,draft,worksheet]=process.argv.slice(2);
const raw=read(html),{drafts,version}=JSON.parse(read(draft));
const ids=Object.keys(candidates),episodeIds=ids.slice(0,9);
assert.equal(drafts.length,ids.length);
assert.equal(drafts.length,12);
for(const [i,d] of drafts.entries()){
  assert.equal(version[i][0],ids[i]);
  if(i>=episodeIds.length)assert(!raw.includes(ids[i]),'Short in the theatre bundle');
  for(const key of ['reason','reviewer','reference'])if(d[key]?.length>6)assert(!raw.includes(d[key]),'Private field in game');
}
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,
  args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']});
try{
  const page=await browser.newPage({viewport:{width:1060,height:720},hasTouch:true,reducedMotion:'reduce'});
  const errors=[],requests=[],embeds=[];
  const app='http://127.0.0.1/preview.html';
  page.on('pageerror',e=>errors.push(e.name));
  await page.context().route('**/*',route=>{
    const url=route.request().url();
    if(url===app)return route.fulfill({contentType:'text/html',
      body:raw.replaceAll('renderer.setAnimationLoop((now) => draw(now));','renderer.setAnimationLoop(null);')});
    if(url===app+'?worksheet')return route.fulfill({contentType:'text/html',body:read(worksheet)});
    if(url.startsWith('https://www.youtube-nocookie.com/embed/')){
      embeds.push({url,ref:route.request().headers().referer});
      return route.fulfill({contentType:'text/html',body:'<button>Player stand-in</button>'});
    }
    requests.push({url,ref:route.request().headers().referer});
    return route.fulfill({contentType:'text/html',body:'<title>External link intercepted</title>'});
  });
  await page.goto(app+'?worksheet');
  const field=name=>page.locator('[name="'+name+'"]');
  for(const [i,d] of drafts.entries()){
    await page.locator('#episode').selectOption(String(i));
    for(const k of ['en0','ar0','en1','ar1','activityId','reference','state'])
      assert.equal(await field(k).inputValue(),d[k]);
    for(const key of ['viewed','source','activity','bilingual','takeaways','question','audience','en6','ar6']){
      assert.equal(await field(key).isChecked(),d[key]===true);
    }
    assert(!await field('viewed').isChecked());
  }
  await page.goto(app);
  const press=name=>page.getByRole('button',{name,exact:true}).click();
  const fit=async()=>assert(await page.locator('#card').evaluate(c=>c.scrollWidth<=c.clientWidth+1));
  await page.getByRole('button',{name:'More screenings'}).waitFor({timeout:60000});
  const status=()=>page.locator('#page [role=status]').first().textContent();
  const menu=page.locator('#cinema-topic');
  assert.equal(await menu.locator('option[value="shorts"]').count(),0);
  await menu.selectOption('school');
  assert.match(await status(),/Page 1 of 2/);
  await press('More screenings');
  await press(drafts[3].en0+' · 13:21');
  await press('Back to the program');
  assert.equal(await menu.inputValue(),'school');
  assert.match(await status(),/Page 2 of 2/);
  await menu.selectOption('all');
  assert.deepEqual(embeds,[]);
  await press('Previous screenings');
  assert.match(await status(),/Page 3 of 3/);
  await page.locator('#translate').tap();
  assert.match(await status(),/صفحة 3 من 3/);
  await press('العروض السابقة');
  assert.match(await status(),/صفحة 2 من 3/);
  await press('عروض أخرى');
  await press('عروض أخرى');
  assert.match(await status(),/صفحة 1 من 3/);
  await page.locator('#translate').tap();
  let shown=0;
  for(const [i,d] of drafts.slice(0,episodeIds.length).entries()){
    if(i===3)await page.setViewportSize({width:320,height:690});
    if(i===6)await page.setViewportSize({width:844,height:390});
    if(i===7)await page.setViewportSize({width:375,height:740});
    if(i&&i%3===0)await press('More screenings');
    assert((await status()).endsWith('Page '+(1+Math.floor(i/3))+' of 3'));
    await fit();
    const c=candidates[episodeIds[i]];
    const activity=activities.find(a=>a.id===d.activityId);
    assert(activity);
    await press(d.en0+' · '+runtime({original:true,seconds:c.seconds}));
    for(const lang of ['en','ar']){
      assert.equal(await page.locator('#heading').textContent(),d[lang+'0']);
      assert.equal(await page.locator('.file-tip').textContent(),d[lang+'1']);
      const n=lang==='ar'?1:0;
      assert.equal(await page.locator('.file-activity strong').textContent(),activity.title[n]);
      assert.equal(await page.locator('.file-activity span').textContent(),activity.focus[n]);
      assert.deepEqual(await page.locator('.file-notes li').allTextContents(),[2,3,4].map(j=>d[lang+j]));
      assert((await page.locator('#page').textContent()).includes(d[lang+'5']));
      await fit();
      await press(lang==='en'?'Save bookmark':'أزيلي العلامة');
      if((d.playback??c.playback)==='external'){
        assert.equal(await page.locator('.cinema-start').count(),0);
      }else if(lang==='ar'){
        assert.equal(embeds.length,shown);
        const start=page.locator('.cinema-start');
        await start.tap();
        const box=page.locator('.cinema-screen');
        await page.frameLocator('.cinema-screen iframe').getByText('Player stand-in').waitFor();
        const frame=box.locator('iframe');
        assert.equal(embeds.length,++shown);
        const url=new URL(embeds.at(-1).url);
        assert.equal(url.pathname,'/embed/'+episodeIds[i]);
        assert.equal(url.searchParams.get('hl'),'ar');
        assert.equal(url.searchParams.get('controls'),'0');
        assert.equal(await box.locator('.cinema-bar, strong').count(),0);
        assert(!(await box.innerText()).includes(d.ar0));
        assert((await frame.getAttribute('title')).includes(d.ar0));
        assert.equal(embeds.at(-1).ref,'http://127.0.0.1/');
        assert.equal(await box.locator('a').getAttribute('href'),c.source);
        assert.equal(await box.evaluate(el=>el.classList.contains('vertical')),false);
        const bounds=await frame.boundingBox();
        assert(bounds.width>=200&&bounds.height>=200);
        assert(await box.evaluate(el=>el.scrollWidth<=el.clientWidth+1&&el.scrollHeight<=el.clientHeight+1));
        if(i%2)await page.keyboard.press('Escape');
        else await press('أغلقي المشغّل');
        assert.equal(await frame.count(),0);
        assert(await start.evaluate(el=>el===document.activeElement));
      }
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
  // A bad file gets a local error without falling back to a network request.
  await menu.selectOption('school');
  await press(drafts[0].en0+' · 11:09');
  const chooser=page.waitForEvent('filechooser');
  await press('Use original video file');
  await (await chooser).setFiles({name:'broken.webm',mimeType:'video/webm',buffer:Buffer.from('broken')});
  const start=page.locator('.cinema-start');
  await start.tap();
  const film=page.locator('.cinema-screen video');
  await page.locator('.cinema-screen [role=alert]').waitFor();
  assert.equal(await page.locator('iframe').count(),0);
  assert.equal(await film.evaluate(v=>v.controls),false);
  assert.match(await film.getAttribute('src'),/^blob:/);
  await press('Close player');
  assert.equal(await film.count(),0);
  await press('Detach local video');
  assert.equal(await page.locator('input[type=file]').first().evaluate(el=>el.files.length),0);
  await press('Back to the program');
  await press('Back to A03');
  await page.getByRole('button',{name:'Tonight’s program',exact:true}).waitFor();
  assert.deepEqual(requests,episodeIds.map(id=>({url:candidates[id].source,ref:undefined})));
  assert.equal(embeds.length,shown);
  console.log(shown+' in-theatre players and '+(episodeIds.length-shown)+' external-only cards checked.');
  assert.equal(await page.evaluate(()=>localStorage.length),0);
  assert.deepEqual(errors,[]);
  console.log('All nine episodes returned to the same theatre session. No Shorts, external requests or approvals.');
}finally{await browser.close()}
