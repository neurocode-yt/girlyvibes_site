// Only the temporary browser profile is used. Serve public/ at 127.0.0.1:4173.
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
const root='http://127.0.0.1:4173/games/petal-lane/';
const browser=await chromium.launch({executablePath:process.env.GPU_CHROME||process.env.CHROMIUM_PATH,
  args:process.env.GPU_CHROME?['--enable-gpu']:['--enable-unsafe-swiftshader','--use-angle=swiftshader']});
try{
  const page=await browser.newPage({viewport:{width:844,height:390},hasTouch:true});
  const errors=[],external=[],textures=[];
  page.setDefaultTimeout(80000);
  page.on('pageerror',e=>errors.push(e.message));
  page.on('request',r=>{if(r.url().includes('/petal-lane/textures/'))textures.push(r.url())});
  await page.route(/^https?:/,r=>{
    if(r.request().url().startsWith('http://127.0.0.1:4173/'))return r.fallback();
    external.push(r.request().url());return r.abort();
  });
  await page.goto(root+'?drive=1&lite=1');
  const road=page.locator('#drive-hud');
  await road.waitFor();
  await page.keyboard.down('w');
  await page.waitForFunction(()=>Number(document.querySelector('#drive-hud b').textContent)>0);
  await page.keyboard.up('w');
  await road.locator('[data-cmd=pause]').tap();
  await road.locator('[data-cmd=resume]').tap();
  assert.deepEqual(textures,[]);
  console.log('Lite driving, acceleration, pause and resume passed without valley texture downloads.');
  await page.route('**/textures/*.webp',r=>r.abort(),{times:1});
  await page.setViewportSize({width:960,height:540});
  await page.goto(root);
  const retry=page.locator('#loading button').first();
  await retry.waitFor();
  await retry.click();
  await page.waitForSelector('#hud:not([hidden])');
  console.log('Missing texture and retry passed.');
  await page.keyboard.down('w');
  await page.waitForFunction(()=>Town.state.speed>1);
  await page.evaluate(()=>{
    const gl=document.querySelector('#street').getContext('webgl2');
    window.loss=gl.getExtension('WEBGL_lose_context');
    window.loss.loseContext();
  });
  await page.locator('#loading').waitFor();
  await page.keyboard.up('w');
  await page.evaluate(()=>window.loss.restoreContext());
  await page.waitForSelector('#loading[hidden]',{state:'attached'});
  await page.waitForFunction(()=>Town.state.speed<.1);
  await page.keyboard.down('d');
  await page.waitForFunction(()=>Town.state.speed>1);
  await page.keyboard.up('d');
  assert.equal(await page.locator('#street').count(),1);
  console.log('Graphics recovery, key release and fresh movement passed.');
  await page.addInitScript(()=>{
    for(const key of ['getItem','setItem'])Storage.prototype[key]=()=>{throw new DOMException('Unavailable','SecurityError')};
  });
  await page.reload();
  await page.waitForSelector('#hud:not([hidden])');
  await page.keyboard.press('Escape');
  await page.locator('#menu').waitFor();
  assert.match(await page.locator('#summary').textContent(),/Progress not saved/);
  await page.keyboard.press('Escape');
  await page.waitForFunction(()=>Town.state.running);
  assert.deepEqual(errors,[]);
  assert.deepEqual(external,[]);
  console.log('Blocked storage warning and offline play passed without external requests.');
}finally{await browser.close()}
