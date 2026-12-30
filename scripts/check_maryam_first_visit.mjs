// Q06 preflight only. An automated walk can detect blocked routes and
// broken prompts. It cannot establish what a first-time player notices.
import assert from 'node:assert/strict';
import {watchTray} from './check_maryam_doors.mjs';

export async function checkFirstVisit({page,tick,walk,size,shot,lift,click,close,ready,saved}){
  const at=async(id,floor)=>{
    const result=await page.evaluate(async()=>{
      const {near}=await import('./journey.mjs');
      const {p,car}=walkTest,b=document.getElementById('use'),r=b.getBoundingClientRect();
      return [near(p),p.floor,!!p.flight,car.active,b.hidden,document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)===b];
    });
    assert.deepEqual(result,[id,floor,false,false,false,true]);
    await page.locator('#use').tap();await tick(3);
    assert.equal(await page.evaluate(()=>walkTest.ui.step),id);
  };
  // Start at the default front hall. No map selections, edited profiles,
  // controller position resets or interaction shortcuts are needed.
  assert(!await page.evaluate(()=>walkTest.friend.following));
  await size(390,810);await shot('first-hall');
  await walk([0,12.16],[-6.25,12.16],[-6.25,-4.32],[-3.4,-4.32]);
  await tick(18);
  assert(await page.evaluate(()=>{
    const {p,cat}=walkTest,q=cat.root.position;
    return Math.hypot(q.x-p.x,q.z-p.z)>.75;
  }));
  await shot('first-bridge');await at('guest',1);
  await click('Come with me',true);
  assert(await page.evaluate(()=>walkTest.friend.following));
  await walk([-6.25,-4.32],[-6.25,12.16],[-6.25,13.5],[15.6,13.5],[15.6,8.42]);
  await at('kitchen',0);await click('Carry the tray',true);await close();
  assert((await saved()).items.tray.held);
  await watchTray(page);await size(844,390);
  await walk([15.6,13.5],[6.25,13.5],[6.25,-4.32]);await tick(14);await shot('first-tray');
  await walk([6.25,-3.6],[15.2,-3.6],[15.2,-5.45]);await lift('2 · My Suite');
  await walk([15.2,2],[5.8,2],[5.8,7.7]);await at('tea',2);
  const frames=await page.evaluate(()=>{window.checkRoute=null;return window.samples});
  assert(frames>120);
  await click('Set down the tray',true);await shot('first-upstairs');await close();
  const tray=(await saved()).items.tray;
  assert.equal(tray.room,'tea');assert(!tray.held);
  await walk([5.8,2],[15.2,2],[15.2,-5.45]);await lift('R · Observatory');
  await size(768,1024);await page.emulateMedia({reducedMotion:'reduce'});
  await page.locator('#lang').tap();await tick(3);
  await walk([0,-5.45]);await shot('first-dome');await at('telescope',3);
  await click('افتحي القبة',true);await tick(20);await click('وجّهي التلسكوب',true);
  assert.equal(await page.evaluate(()=>walkTest.ui.step),'sight');
  await shot('first-telescope');await close();
  await walk([15.2,-5.45]);await page.locator('#lang').tap();await tick(3);await lift('G · Grand Hall');
  await walk([15.2,-3.6],[0,-3.6],[0,11.64]);await page.reload();await ready();
  assert.deepEqual(await page.evaluate(()=>walkTest.book.data.items.tray),tray);
  assert.equal(await page.evaluate(()=>walkTest.p.floor),0);
  console.log('Clean visitor reached the kitten, tea table and telescope. Verified '+frames+' cargo frames, return and reload.');
}
