import assert from 'node:assert/strict';

// The first two discoveries are a returning-guest fixture. Complete the final
// mark through the real telescope, then walk to the suite and operate the lamp.
export async function checkConstellation({page,tick,shot,walk,use,click,close,lift,size,ready,saved}){
  const visitSuite=async()=>{
    await walk([15.2,6.2],[-1.6,6.2],[-1.6,10.75],[-6,10.75]);
    await use();
  };
  const halo=()=>page.evaluate(()=>walkTest.home.rooms.constellation.halo.visible);
  const guide=async()=>{await page.locator('#guide').tap();await tick()};
  await page.evaluate(()=>{walkTest.book.data.court.mark=true;walkTest.book.data.archive.mark=true;walkTest.book.save()});
  assert(!await halo());
  await walk([0,-3.6],[15.2,-3.6],[15.2,-5.45]);await lift('R · Observatory');
  await walk([0,-5.45]);await use();await click('Open dome');await tick(28);await click('Aim telescope');
  for(let i=0;i<3;i++){await click('Star '+(i+1));await click('Link star · '+i+'/3')}
  await close();assert.equal((await saved()).roof.links,7);assert(await halo());
  await walk([0,-3.6],[15.2,-3.6],[15.2,-5.45]);await lift('2 · My Suite');
  await visitSuite();await click('View constellation lamp · 3/3');await shot('constellation-lit');
  await click('Switch constellation lamp off');assert(!await halo());await shot('constellation-off');
  await size(390,780);await page.emulateMedia({reducedMotion:'reduce'});
  await page.locator('#translate').tap();await tick();
  await click('أضيئي مصباح الكوكبة',true);assert(await halo());await shot('constellation-arabic');
  assert(await page.locator('#card').evaluate(c=>c.scrollWidth<=c.clientWidth+1));
  await page.locator('#translate').tap();await tick();await click('Switch constellation lamp off',true);
  await close();await guide();await click('Guest saves');await click('Moon');await close();
  assert(!await halo());await use();await click('View constellation lamp · 0/3',true);
  assert.equal(await page.getByRole('button',{name:'Switch constellation lamp on'}).count(),0);
  await close();await guide();await click('Guest saves');await click('Rose');await close();
  await use();await click('View constellation lamp · 3/3',true);assert(!await halo());await close();
  await page.reload();await ready();assert.equal((await saved()).constellationOn,false);
  assert.equal((await saved()).roof.links,7);assert(!await halo());
  console.log('Constellation final mark, real suite route, lamp switch, Arabic touch, reduced motion, guest switch and reload passed.');
}
