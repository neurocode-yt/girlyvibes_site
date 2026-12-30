// Serve public/ at localhost:4173. Keep native RAF, WebGL and the house
// lifecycle intact. This is a smoke test, never a physical-device result.
import {chromium} from 'playwright';
import {mkdir,readFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
const out=process.env.HOUSE_PICTURES||'test-results/maryam';
await mkdir(out,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,
  args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
try{
  const page=await browser.newPage({viewport:{width:390,height:810},hasTouch:true,reducedMotion:'reduce'});
  const errors=[],requests=[];
  page.setDefaultTimeout(120000);
  page.on('pageerror',err=>{errors.push(err.message);console.error(err.message)});
  page.on('request',req=>{if(req.url().includes('/device-'))requests.push(req.url())});
  const url='http://127.0.0.1:4173/games/petal-lane/house/';
  async function enter(query){
    await page.goto(url+query);
    await page.locator('#hud').waitFor({state:'visible'});
    await page.evaluate(()=>new Promise(resolve=>{
      let n=5;function next(){if(!--n)resolve();else requestAnimationFrame(next)}
      requestAnimationFrame(next);
    }));
  }
  async function read(name,notes){
    await page.locator('#device-readout').tap();
    const field=page.locator('#device-text');
    if(notes){
      const initial=JSON.parse(await field.inputValue());
      assert(Object.values(initial.testerNotes).every(v=>v===null));
      await page.locator('#device-setup summary').tap();
      for(const [key,value] of Object.entries(notes)){
        const el=page.locator('#device-'+key);
        if(key==='start')await el.selectOption(value);
        else await el.fill(value);
      }
      assert.deepEqual(JSON.parse(await field.inputValue()),{...initial,testerNotes:notes});
      await page.locator('#device-setup summary').tap();
    }
    const result=JSON.parse(await field.inputValue());
    assert(await field.evaluate(el=>el.closest('dialog').scrollWidth<=el.closest('dialog').clientWidth+1));
    await page.locator('#device-select').tap();
    assert(await field.evaluate(el=>el.selectionEnd-el.selectionStart===el.value.length));
    const [download]=await Promise.all([page.waitForEvent('download'),page.locator('#device-download').tap()]);
    const mode=result.initialSettings.light?'light':'standard';
    assert.equal(download.suggestedFilename(),'maryam-'+mode+'-'+result.completedMinutes+'min.json');
    assert.deepEqual(JSON.parse(await readFile(await download.path(),'utf8')),result);
    assert.equal(await page.locator('#device-history li').count(),result.recentMinutes.length);
    assert.equal(await page.locator('#device-history').isVisible(),result.completedMinutes>0);
    await page.screenshot({path:out+'/'+name+'.jpg',quality:80});
    await page.locator('#device-resume').tap();
    // HTMLDialogElement queues the close event. A completed tap can precede
    // the focus handoff on a busy frame, especially under software WebGL.
    await page.waitForFunction(()=>!document.querySelector('#device-results').open&&
      document.activeElement===document.querySelector('#view'),null,{timeout:8000});
    console.log(name,JSON.stringify(result).slice(0,650));return result;
  }
  await enter('?measure=1&detail=low&lang=ar');
  assert.equal(requests.length,2);
  const notes={model:'Desktop fixture',os:'Test OS',browser:'Test Chromium',revision:'test build',start:'warm'};
  const start=await read('phone-stats',notes);
  assert.equal(start.initialSettings.lang,'ar');assert(start.initialSettings.light&&start.initialSettings.still);
  assert(start.firstRenderSubmittedMs>0&&start.session.frames>1&&start.session.p95Ms>0);
  assert(start.session.peakCalls>0&&start.session.peakTriangles>0&&start.memory.textures>0);
  assert(start.memory.storage.texturesMeasured>0&&start.memory.storage.estimatedMiB>0);
  if(process.argv.includes('--minutes')){
    // Keep the browser clock and WebGL loop intact for the history check.
    await page.waitForTimeout(125000);
    const ongoing=await read('minute-samples');
    assert(ongoing.completedMinutes>=2);
    assert(ongoing.recentMinutes.every(m=>m.activeSeconds>=60&&m.frames>0));
    assert.deepEqual(ongoing.recentMinutes.map(m=>m.minute),
      Array.from({length:ongoing.completedMinutes},(_,i)=>i+1));
  }
  await page.locator('#lang').tap();await page.setViewportSize({width:812,height:375});
  await page.getByRole('button',{name:'Stats',exact:true}).waitFor();
  await page.evaluate(()=>{
    const gl=document.querySelector('#view').getContext('webgl2');
    window.testLoss=gl.getExtension('WEBGL_lose_context');testLoss.loseContext();
  });
  await page.locator('#recover3d').waitFor();
  await page.evaluate(()=>testLoss.restoreContext());
  await page.locator('#recover3d').waitFor({state:'detached'});
  await page.waitForFunction(()=>document.querySelector('#view').width>400);
  const end=await read('restored-stats');
  assert(end.losses===1&&end.restores===1&&end.pauses>=2);
  assert.deepEqual(end.testerNotes,notes);
  assert(end.memory.storage.peakEstimatedMiB>=start.memory.storage.peakEstimatedMiB);
  assert.equal(end.lastSettings.lang,'en');assert(end.settingsChanged&&end.memory.storage.estimatedMiB>0);
  assert(end.session.frames>start.session.frames);
  assert(!await page.evaluate(()=>Object.keys(localStorage).some(k=>/device|measure|stats/i.test(k))));
  await enter('?check=phone');
  const fresh=await read('standard-stats');
  assert(fresh.temporaryGuest&&!fresh.initialSettings.light);
  assert(Object.values(fresh.testerNotes).every(v=>v===null));
  requests.length=0;await enter('');
  assert.equal(await page.locator('#device-readout').count(),0);
  assert.deepEqual(requests,[]);assert.deepEqual(errors,[]);
  console.log('Normal startup, native frame metrics, report downloads, orientation, Arabic and graphics restoration passed.');
}finally{await browser.close()}
