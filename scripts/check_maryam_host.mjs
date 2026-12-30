import assert from 'node:assert/strict';

// Hold the shared clock at each visit. Move the player with ordinary inputs.
export async function checkHost({page,tick,walk,use,close,click,shot,size,lift}){
  const clock=async minute=>{
    await page.evaluate(minute=>Object.assign(walkTest.sky,{held:true,minute}),minute);
    await tick(12);
  };
  const host=()=>page.evaluate(()=>{
    const {home,sky,ui,p}=walkTest,h=home.rooms.host;
    return {near:h.near,at:h.place.id,walking:h.place.moving,shown:h.root.visible,
      step:ui.step,minute:sky.minute,position:[p.x,p.y,p.z],held:sky.held,plunger:h.clapper.position.y};
  });
  const chat=async(name,lang=false)=>{
    const before=await host();assert(before.near&&before.shown);
    if(lang)await page.locator('#talkHost').tap();
    else await page.keyboard.press('h');
    await tick(4);assert.equal((await host()).step,'maryam');
    await shot(name);await click(lang?'أخبريني بالمزيد':'Tell me more',lang);
    await click(lang?'تخطّي':'Skip',lang);
    assert.deepEqual((await host()).position,before.position);
    assert.equal((await host()).minute,before.minute);assert((await host()).held);
  };
  await clock(980);
  await walk([0,12.16],[-3.59,12.16]);await shot('welcome');await chat('hello');
  await clock(610);assert((await host()).walking);
  await clock(675);assert(!(await host()).near);await use();await click('Read Maryam’s note');
  await shot('note');
  await page.evaluate(()=>{
    const {home,camera}=walkTest;
    const t=home.rooms.host.hits.targets[0];
    const point=t.node.localToWorld(t.point.clone()).project(camera);
    document.querySelector('#card').dispatchEvent(new MouseEvent('click',{clientX:innerWidth*(1+point.x)/2,clientY:innerHeight*(1-point.y)/2}));
  });
  await tick(2);assert((await host()).plunger<.25);
  await click('Find Maryam');assert.equal((await host()).step,'');
  await walk([0,12.16],[0,-3.6],[15.2,-3.6],[15.2,-5.45]);await lift('2 · My Suite');
  await walk([15.2,6.28],[18.35,6.28],[18.35,8.71]);
  await size(390,810);await page.emulateMedia({reducedMotion:'reduce'});await page.locator('#lang').tap();
  await tick(3);await chat('studio-ar',true);
  await page.locator('#lang').tap();await tick(2);
  await walk([18.35,6.28],[15.2,6.28],[15.2,-5.45]);await lift('G · Grand Hall');
  await clock(440);await walk([15.2,-3.6],[0,-3.6],[0,13.42],[15.6,13.42],[15.6,8.42]);
  await size(1024,768);await chat('breakfast');
  await click('Talk to Maryam',true);await click('Make breakfast',true);await use();assert.equal((await host()).step,'kitchen');await close();
  console.log('Met Maryam at all three stops. Physical bell, note, guided visit, two languages, skip, held time and activity handoff passed.');
}
