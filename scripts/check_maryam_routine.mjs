import assert from 'node:assert/strict';

export async function checkRoutine({page,walk,lift,use,tick,click,close,shot,ready,size,saved}){
  const bed=async()=>{
    await walk([0,-3.6],[15.2,-3.6],[15.2,-5.45]);await lift('2 · My Suite');
    await walk([15.2,6.2],[-1.6,6.2],[-1.6,4.8],[-5.75,4.8]);await use();
    await click('Bedside planner');
  };
  const fits=async()=>assert(await page.locator('#card').evaluate(c=>c.scrollWidth<=c.clientWidth+1&&
    c.querySelector('.little-day').getBoundingClientRect().width>190&&
    [...c.querySelectorAll('button')].every(b=>b.offsetWidth>=44&&b.offsetHeight>=44)));
  const view=()=>page.evaluate(()=>walkTest.ui.editor.routine);
  const clock=()=>page.evaluate(()=>walkTest.sky.minute);
  const visible=()=>page.evaluate(()=>walkTest.home.rooms.gallery.planner.visible);
  const switchTo=async name=>{await page.locator('#guide').tap();await click('Guest saves');await click(name);await close()};
  await size(1100,716);await bed();assert(!await visible());
  await click('Water a plant');assert(await visible());
  assert.deepEqual((await saved()).routine,[0,null,null]);
  await page.reload();await ready();await bed();
  assert.equal((await view()).slot,1);
  await click('Sketch a flower');await click('Lay out clothes');
  await click('Morning · Water a plant');await click('Check my bag');
  assert.deepEqual((await saved()).routine,[1,0,0]);
  const before=await clock();
  await fits();await shot('planner');
  await click('Replay my day');await click('Pause');await tick(150);
  assert.equal((await view()).slot,0);await shot('morning');
  await click('Resume');await tick(84);assert.equal((await view()).slot,1);
  await tick(80);assert.equal((await view()).slot,2);await shot('evening');
  await tick(80);assert(!(await view()).replaying);
  assert.equal(await clock(),before);
  await size(320,650);await page.emulateMedia({reducedMotion:'reduce'});
  await page.locator('#translate').tap();await fits();await shot('planner-ar');
  await click('شاهدي يومي',true);await tick(120);assert.equal((await view()).slot,0);
  await click('اللحظة التالية',true);await size(844,390);await fits();await shot('afternoon-ar');
  await click('اللحظة التالية',true);await click('أنهي اليوم',true);
  assert.equal(await clock(),before);
  await page.locator('#translate').tap();await click('Back to bed');await close();
  await size(1000,690);await switchTo('Moon');assert(!await visible());
  await switchTo('Rose');assert(await visible());
  await walk([-1.6,4.8],[-1.6,6.2],[8,6.2],[8,13.72],[7.12,13.72]);await use();
  await click('Bedside planner');await click('Replay my day');await click('Edit my day');
  await click('Back to the window');await close();
  assert.deepEqual((await saved()).routine,[1,0,0]);
  console.log('Both planner entrances, all three light cues, pause, replay, manual steps, saves and guest switches passed.');
}
