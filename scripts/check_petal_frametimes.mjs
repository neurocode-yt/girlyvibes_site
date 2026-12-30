// Start the public site on 127.0.0.1:4173. These runs use real frame times,
// all graphics passes, an isolated save and no external requests.
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {writeFile} from 'node:fs/promises';
const browser=await chromium.launch({executablePath:process.env.GPU_CHROME||process.env.CHROMIUM_PATH,
  args:process.platform==='win32'?['--enable-gpu','--use-angle=d3d11']:['--enable-gpu']});
const results=[];
try{
  const page=await browser.newPage({viewport:{width:1280,height:720}});
  const errors=[];
  page.on('pageerror',e=>{console.error(e.message);errors.push(e.message)});
  page.on('console',m=>{if(/WebGLProgram|Shader Error|GL_INVALID|CONTEXT_LOST/.test(m.text()))errors.push(m.text().slice(0,140))});
  await page.route(/^https:/,r=>r.abort());
  await page.route(/\/house\/visit\.mjs(?:\?.*)?$/,async route=>{
    const response=await route.fetch();
    const body=(await response.text()).replace('const syncLamps=reserveLamps(stage);','metrics.player=game.p;const syncLamps=reserveLamps(stage);');
    await route.fulfill({response,body});
  });
  await page.route(/\/petal-lane\/main\.js(?:\?.*)?$/,async route=>{
    const response=await route.fetch();
    const body=(await response.text()).replace('const ui = createUI','window.metrics={renderer,scene,camera,s:Town.state};const ui = createUI');
    await route.fulfill({response,body});
  });
  await page.addInitScript(()=>{
    localStorage.setItem('petal-lane.street.v1',JSON.stringify({sound:false,music:false,sky:{minute:720,day:1,weather:'clear',held:true}}));
    // A map click can block the first frame before the movement sample starts.
    // Measure it separately so a slow first visit is visible in the report.
    document.addEventListener('click',event=>{
      const place=event.target.closest('[data-place]')?.dataset.place;
      if(!place)return;
      const start=performance.now();
      requestAnimationFrame(()=>requestAnimationFrame(()=>{
        metrics.trip={place,ms:Math.round(performance.now()-start)};
      }));
    },true);
  });
  page.setDefaultTimeout(90000);
  await page.goto('http://127.0.0.1:4173/games/petal-lane/?house=1&start=path');
  await page.waitForSelector('#hud:not([hidden])');
  const context=await page.evaluate(()=>{
    const gl=metrics.renderer.getContext(),ext=gl.getExtension('WEBGL_debug_renderer_info');
    return {gpu:ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):'unknown',loadMs:Math.round(performance.now())};
  });
  console.log(context);
  async function sample(name,ms,walk=false){
    if(walk){await page.keyboard.down('Shift');await page.keyboard.down('w')}
    const r=await page.evaluate(ms=>new Promise(resolve=>{
      const frames=[],counts=[],faces=[],slow=[];
      const start=performance.now(),{renderer,s}=metrics;
      let last=null;
      const tick=now=>{
        if(last!==null){
          if(now-last>100)slow.push([Math.round(now-last),+s.z.toFixed(1),renderer.info.programs.length,renderer.info.memory.textures]);
          frames.push(now-last);counts.push(renderer.info.render.calls);faces.push(renderer.info.render.triangles);
        }
        last=now;
        if(now-start<ms||frames.length<5)return requestAnimationFrame(tick);
        const elapsed=frames.reduce((a,b)=>a+b,0);
        const percentile=(a,p)=>Math.round(a.sort((a,b)=>a-b)[Math.floor((a.length-1)*p)]*10)/10;
        resolve({z:+(s.inHouse?metrics.player.z:s.z).toFixed(2),fps:Math.round(frames.length*10000/elapsed)/10,p50:percentile(frames,.5),p95:percentile(frames,.95),
          worst:percentile(frames,1),over100:frames.filter(f=>f>100).length,calls:percentile(counts,.5),triangles:percentile(faces,.5),
          buffer:renderer.domElement.width,textures:renderer.info.memory.textures,programs:renderer.info.programs.length,
          inHouse:!!s.inHouse,slow});
      };
      requestAnimationFrame(tick);
    }),ms);
    if(walk){await page.keyboard.up('w');await page.keyboard.up('Shift')}
    const trip=await page.evaluate(()=>metrics.trip);
    if(trip?.place===name)r.mapMs=trip.ms;
    console.log(name,JSON.stringify(r));results.push({name,...r});
    assert(r.calls>0&&Number.isFinite(r.z)&&r.fps>0,'Stalled renderer or invalid position in '+name);
  }
  await sample('Rose Walk',3200);
  if(process.argv.includes('--profile')){
    const diff=await page.evaluate(()=>{
      const {scene,camera,renderer}=metrics,gl=renderer.getContext(),w=gl.drawingBufferWidth,h=gl.drawingBufferHeight;
      function frame(){
        renderer.render(scene,camera.view);
        const pixels=new Uint8Array(w*h*4);
        gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,pixels);
        return {pixels,calls:renderer.info.render.calls};
      }
      const hidden=[];
      scene.getObjectByName('Maryam House').traverse(o=>{if(o.isMesh&&!o.layers.mask)hidden.push(o)});
      const before=frame();
      hidden.forEach(o=>o.layers.mask=1);
      const after=frame();
      hidden.forEach(o=>o.layers.mask=0);
      let changed=0;
      for(let i=0;i<before.pixels.length;i++)if(Math.abs(before.pixels[i]-after.pixels[i])>2)changed++;
      return {changed,skipped:after.calls-before.calls};
    });
    console.log('Closed wall comparison',diff);assert.equal(diff.changed,0);
  }
  await sample('gate and entrance',10400,true);
  await page.keyboard.down('w');
  await page.waitForFunction(()=>metrics.s.inHouse&&metrics.player.z<14,null,{timeout:15000});
  await page.keyboard.up('w');
  await sample('inside',3000);
  await page.keyboard.press('m');
  const host=page.locator('#house-controls');
  await host.getByRole('button',{name:'Walk back to the valley',exact:true}).click();
  await host.locator('#route').click();
  await page.waitForFunction(()=>document.querySelector('#house-controls').shadowRoot.querySelector('#nextStep').textContent==='Straight ahead');
  await page.waitForTimeout(280);
  await page.keyboard.down('Shift');await page.keyboard.down('w');
  await page.waitForFunction(()=>!metrics.s.inHouse,null,{timeout:14000}).catch(async error=>{
    console.error('Exit failed',await page.evaluate(()=>[metrics.player.x,metrics.player.z,metrics.player.yaw,
      document.querySelector('#house-controls').shadowRoot.querySelector('#route').innerText]));
    throw error;
  });
  await page.keyboard.up('w');await page.keyboard.up('Shift');
  const all=process.argv.includes('--all');
  const places=['home','garden','cavern','waterpark','pearl','road'];
  if(all)places.splice(4,0,'pines','orchard','lavender','lakes','sun','meadow','race','tower','park');
  for(const place of places){
    console.log('Travel to',place);
    await page.keyboard.press('m');
    if(await page.locator('#trips').isHidden())await page.locator('#zoom').click();
    await page.locator('#trips [data-place="'+place+'"]').click({timeout:7000});
    if(place==='pearl')await page.keyboard.press('f');
    await sample(place,2500,true);
    if(place==='park')await page.keyboard.press('b');
    if(place==='pearl')assert(await page.evaluate(()=>!!metrics.s.swim));
    if(place==='road')assert(await page.locator('#drive-hud').isVisible());
    if(place==='waterpark'&&all){
      const ids=await page.evaluate(()=>WavePark.rides.map(r=>r.id));
      for(const id of ids){
        await page.keyboard.press('e');
        await page.locator('[data-ride="'+id+'"]').click({timeout:7000});
        assert.equal(await page.evaluate(()=>metrics.s.ride?.spec.id),id);
        await sample('ride '+id,1800);
        await page.keyboard.press('e');
        assert(await page.evaluate(()=>!metrics.s.ride));
      }
    }
    assert.deepEqual(errors,[]);
  }
  assert.deepEqual(errors,[]);
  const path=process.argv[2];
  if(path&&!path.startsWith('--'))await writeFile(path,JSON.stringify({context,results},null,2)+'\n',{flag:'wx'});
}finally{await browser.close()}
