// Start python3 -m http.server 4173 --bind 127.0.0.1 --directory public.
// With Playwright and Chromium installed, run node scripts/check_maryam_chromium.mjs.
// A clean, temporary context owns all saves. Accelerate movement, never set
// coordinates. Render the real WebGL scene on demand for the screenshots.
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';

const out=process.env.HOUSE_PICTURES||'test-results/maryam';
await mkdir(out,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,
  args:['--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage']});
try{
  const page=await browser.newPage({viewport:{width:900,height:540},hasTouch:true});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',e=>{if(e.type()==='error')console.error(e.text().slice(0,180))});
  page.setDefaultTimeout(20000);
  await page.route('**/house/main.mjs',async route=>{
    const src=await (await route.fetch()).text();
    const body=src.replace('}else renderer.render(scene,camera);',
      '}else if(window.paint||ui.editor.shutter)renderer.render(scene,camera);')
      .replaceAll('renderer.setAnimationLoop(now=>draw(now))','renderer.setAnimationLoop(null)')
      .replace('draw(performance.now());',`
        window.walkTest={
          p,ui,book,car,avatar,home,
          tick(n=1){for(let i=0;i<n;i++)draw(100,.05)},
          to(x,z){
            const d=Math.hypot(x-p.x,z-p.z),n=Math.ceil(d/.22);
            const a=Math.atan2(p.x-x,p.z-z);
            pressed.add('KeyW');pressed.add('ShiftLeft');
            for(let i=0;i<n;i++){p.yaw=a;draw(100,d/n/(.92*6.6))}
            pressed.clear();this.tick(2);
            if(Math.hypot(x-p.x,z-p.z)>.05)throw Error('Blocked '+[x,z]+' at '+[p.x,p.z]);
          },
          render(){window.paint=true;draw(100,.016);window.paint=false}
        };
        draw(performance.now());`);
    await route.fulfill({contentType:'text/javascript',body});
  });
  const tick=(n=1)=>page.evaluate(n=>walkTest.tick(n),n);
  const ready=async()=>{
    await page.waitForFunction(()=>window.walkTest&&document.querySelector('#loading').hidden);
    await tick(4);
  };
  const shot=async name=>{
    await page.evaluate(()=>walkTest.render());
    await page.screenshot({type:'jpeg',quality:80,path:out+'/'+name+'.jpg'});
    console.log('Rendered '+name);
  };
  const walk=(...pts)=>page.evaluate(pts=>{for(const xy of pts)walkTest.to(...xy)},pts);
  const use=async()=>{await page.keyboard.press('e');await tick()};
  const click=async(name,touch=false)=>{
    const b=page.getByRole('button',{name,exact:true});
    if(touch)await b.tap();else await b.click();
    await tick();
  };
  const close=async()=>{await page.keyboard.press('Escape');await tick()};
  const lift=async s=>{
    await use();await click(s);await tick(260);
    assert(!await page.evaluate(()=>walkTest.car.active));
  };
  const size=async(width,height)=>{await page.setViewportSize({width,height});await tick(2)};
  const saved=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('petal-lane.maryam-house.v1')));
  await page.goto('http://127.0.0.1:4173/games/petal-lane/house/');await ready();
  await page.evaluate(()=>{walkTest.book.data.charm='roof';walkTest.book.save()});
  await walk([0,13.5],[15.6,13.5],[15.6,8.2]);await use();
  await click('Examine tray');await click('Look right');await shot('tea');
  await click('Back to table');await click('Carry the tray');
  await walk([15.6,8.8],[18,8.8],[18,3],[15.2,3]);
  await page.evaluate(()=>{walkTest.p.yaw=-1.2;walkTest.tick(6)});
  await shot('carried');await page.keyboard.press('c');await shot('first');
  await walk([15.2,-5.45]);await lift('R · Observatory');
  await walk([15.2,2],[4.85,2],[4.85,10.4]);await use();
  await page.evaluate(()=>walkTest.render());
  await page.mouse.click(195,270);await tick();
  assert.notEqual(await page.evaluate(()=>walkTest.ui.draft.x),-.27);
  await click('Left');await click('Rotate');await shot('settray');
  await click('Set down the tray');await click('Done');
  await walk([4.85,2],[15.2,2],[15.2,-5.45]);await lift('G · Grand Hall');
  await walk([15.2,-2],[12,-2],[12,12.6],[3.69,12.6]);await use();
  await click('Examine roses');await click('Look left');await shot('roses');
  await click('Back to table');await click('Take the roses');
  await size(390,780);await page.locator('#lang').tap();
  await walk([12,12.6],[12,-2],[15.2,-2],[15.2,-5.45]);await lift('R · المرصد');
  await walk([15.2,2],[4.85,2],[4.85,10.4]);await page.locator('#use').tap();
  await click('ضعي الورد في المزهرية',true);await shot('both');await close();
  const before=await saved();assert.equal(before.charm,'roof');
  for(const item of Object.values(before.items))assert.equal(item.room,'pavilion');
  await page.reload();await ready();
  assert.deepEqual(await page.evaluate(()=>walkTest.book.data.items),before.items);
  await walk([0,-3.6],[15.2,-3.6],[15.2,-5.45]);await lift('R · المرصد');
  await walk([15.2,2],[4.85,2],[4.85,10.4]);await use();await size(820,380);
  await shot('reloaded');await page.locator('#translate').tap();await close();
  await size(900,540);
  await walk([4.85,6.4],[2,6.4],[2,10.15]);await use();await shot('swing');
  await click('Roll up the awning');await tick(35);assert.equal((await saved()).awning,false);
  await click('Open the awning');await click('Sit on the swing');
  await click('Swing gently');await click('Turn right');await tick(12);await shot('sit');
  await click('Turn left');await click('Stand up');
  assert(Math.abs(await page.evaluate(()=>walkTest.p.z)-10.15)<.01);
  await use();await click('Frame a postcard');await shot('postcard');
  await click('Next angle');await click('Change zoom');await shot('angle');
  await click('Take postcard');await shot('print');
  const [file]=await Promise.all([page.waitForEvent('download'),click('Save picture')]);
  await file.saveAs(out+'/fountain.png');
  await click('Retake');await size(390,780);await page.locator('#translate').tap();
  await shot('frameAR');await click('التقطي البطاقة',true);await shot('printAR');
  await click('تم',true);await use();await click('اجلسي على الأرجوحة',true);
  await shot('sitAR');await close();
  await walk([2,6],[4.85,6],[4.85,10.4]);await use();await page.locator('#translate').tap();
  await click('Carry the tray');await walk([4.85,2],[15.2,2],[15.2,-5.45]);
  await lift('2 · My Suite');await walk([15.2,2],[5.8,2],[5.8,7.7]);await use();
  await click('Set down the tray');await close();await page.locator('#guide').tap();
  await click('Tray & flowers');await page.getByRole('button',{name:'Return home'}).first().click();
  await click('Return it');assert.equal((await saved()).items.flower.room,'pavilion');
  await page.getByRole('button',{name:'Return home'}).last().click();await click('Return it');
  await page.reload();await ready();
  assert.equal((await saved()).items.tray.room,'kitchen');
  assert.equal((await saved()).items.flower.room,'flowers');
  assert.equal((await saved()).charm,'roof');assert.deepEqual(errors,[]);
  await size(900,540);
  const school=async()=>walk([0,12.1],[-6.25,12.1],[-6.25,-4.31],[-11.68,-4.31],[-11.68,4.26],[-14.6,4.26]);
  await school();await use();await click('Use the study desk');await shot('study');
  await click('Lamp off');await click('Unzip pencil case');await tick(22);await shot('pencils');
  await click('Open drawer');await tick(15);await shot('drawer');await click('Pocket the flower sticker');
  await click('Close drawer');await tick(15);await click('Tomorrow’s task');
  await click('Fill a water bottle');await shot('note');await close();
  await walk([-11.68,4.26],[-11.68,-3],[-20.6,-3],[-20.6,-14.44],[-17.86,-14.44],
    [-17.86,-12],[-1.6,-12],[-1.6,10.75],[-6,10.75]);
  await use();await click('Stick flower on journal');await close();
  await page.reload();await ready();
  assert.deepEqual(await page.evaluate(()=>walkTest.book.data.study),
    {lamp:false,unzipped:true,task:2,sticker:'suite'});
  await school();await use();await size(390,780);
  await click('Use the study desk',true);await page.locator('#translate').tap();
  await shot('studyAR');await click('أضيئي المصباح',true);await click('أغلقي المقلمة',true);
  await tick(20);await click('افتحي الدرج',true);await tick(15);await shot('drawerAR');await close();
  assert.equal((await saved()).study.unzipped,false);
  assert.equal((await saved()).study.lamp,true);
  assert.deepEqual(errors,[]);
  console.log('School tools, task, west tower, journal sticker and reload passed.');
  console.log('Chromium carry, inspection, dining, swing, postcard, reload and return passed.');
}finally{
  await browser.close();
}
