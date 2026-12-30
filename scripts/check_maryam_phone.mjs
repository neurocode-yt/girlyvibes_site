// Use the unmodified standalone application. Software WebGL verifies the
// report, save isolation and pause behaviour. It cannot benchmark a phone.
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {mkdir} from 'node:fs/promises';

const out=process.env.HOUSE_PICTURES||'test-results/maryam-phone';
await mkdir(out,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,
  args:['--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage']});
try{
  const page=await browser.newPage({viewport:{width:390,height:810},hasTouch:true});
  const errors=[],requests=[];
  page.setDefaultTimeout(90000);
  page.on('pageerror',e=>errors.push(e.message));
  page.on('request',r=>requests.push(new URL(r.url()).hostname));
  await page.addInitScript(()=>{
    localStorage.setItem('petal-lane.maryam-house.v1','{"bedding":3}');
    localStorage.setItem('petal-lane.companion.v1','{"name":"Prior"}');
  });
  await page.goto('http://127.0.0.1:4173/games/petal-lane/house/?check=phone&detail=low');
  const btn=page.locator('#device-readout'),sheet=page.locator('#device-results');
  const shot=async name=>{
    await page.screenshot({type:'jpeg',quality:82,path:out+'/'+name+'.jpg'});
    console.log('Rendered '+name);
  };
  const record=async()=>{
    assert(await sheet.evaluate(el=>el.scrollWidth<=el.clientWidth+1));
    return JSON.parse(await sheet.locator('textarea').inputValue());
  };
  const frames=n=>page.evaluate(async n=>{
    for(let i=0;i<n;i++)await new Promise(r=>requestAnimationFrame(r));
  },n);
  await btn.waitFor();await frames(4);await btn.tap();
  const first=await record();await shot('report');
  assert(first.firstRenderSubmittedMs>0&&first.session.frames>0&&first.session.fps>0);
  assert(first.lastSettings.light&&!first.settingsChanged);
  assert(first.temporaryGuest&&first.session.peakCalls>0&&first.session.peakTriangles>0);
  assert(first.memory.textures>0&&first.memory.geometries>0&&first.memory.storage.estimatedMiB>0);
  await page.keyboard.press('m');assert.equal(await page.locator('#card').isVisible(),false);
  await sheet.getByText('Select report').tap();
  assert(await sheet.locator('textarea').evaluate(el=>el.selectionEnd===el.value.length&&el.selectionStart===0));
  await page.keyboard.press('Escape');await page.locator('#lang').tap();
  await page.setViewportSize({width:844,height:390});
  await page.evaluate(()=>dispatchEvent(new PageTransitionEvent('pagehide',{persisted:true})));
  await page.evaluate(()=>dispatchEvent(new PageTransitionEvent('pageshow',{persisted:true})));
  await frames(3);
  await btn.tap();
  const after=await record();assert(after.settingsChanged);assert.deepEqual([after.lastSettings.viewportWidth,after.lastSettings.viewportHeight],[844,390]);
  assert.equal(after.firstRenderSubmittedMs,first.firstRenderSubmittedMs);assert(after.session.frames>first.session.frames);
  assert.equal(await sheet.locator('h1').textContent(),'أداء الهاتف');
  await shot('report-ar');
  await sheet.locator('header button').tap();await page.setViewportSize({width:320,height:640});
  await frames(2);await btn.tap();await record();
  await sheet.locator('button.primary').tap();
  assert.equal(await page.evaluate(()=>localStorage.getItem('petal-lane.maryam-house.v1')),'{"bedding":3}');
  assert.equal(await page.evaluate(()=>localStorage.getItem('petal-lane.companion.v1')),'{"name":"Prior"}');
  assert.deepEqual(errors,[]);assert(requests.every(host=>host==='127.0.0.1'));
  console.log('Real render loop, frame counters, texture estimate, pause, orientation, bilingual report and untouched guest passed.');
}finally{await browser.close()}
