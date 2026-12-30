import assert from 'node:assert/strict';
export async function checkGate({page,tick,shot,walk,use,click,close,size,ready,saved}){
  const tap=async id=>{
    const pt=await page.evaluate(id=>{
      const {home,camera}=walkTest;
      const {node,point}=home.rooms.gate.hits.targets.find(t=>t.id===id);
      camera.updateMatrixWorld();
      const v=node.localToWorld(point.clone()).project(camera);
      return [(1+v.x)*innerWidth/2,(1-v.y)*innerHeight/2];
    },id);
    await page.touchscreen.tap(...pt);await tick(12);
  };
  const fit=async()=>assert(await page.locator('#card').evaluate(el=>el.scrollWidth<=el.clientWidth+1));
  const gates=async()=>{await walk([0,34.4]);await use();await tick(3);await fit()};
  await gates();await shot('lock');await click('See the castle');await fit();await shot('castle');
  const architecture=await page.evaluate(()=>{
    const {castle:c,gate:g}=walkTest.home.rooms;
    return [c.ridge.material.name,c.dormers.length,c.towers.length,Math.abs(g.entry.rotation.z),g.gem.visible];
  });
  assert.deepEqual(architecture,['slate',4,2,0,false]);
  await click('Closer to the doors');await tap('entry');await shot('crest');
  assert(await page.evaluate(()=>walkTest.home.rooms.gate.gem.visible&&walkTest.home.rooms.gate.entry.rotation.z<-.35));
  assert((await saved()).gate.bow);
  await click('Turn the bow back');await tick(12);assert(!(await saved()).gate.bow);
  await size(390,810);await page.locator('#translate').tap();await click('شاهدي القصر',true);await fit();await shot('castle-ar');
  await click('العودة إلى البوابة',true);await page.locator('#translate').tap();await size(900,540);
  await click('Heart keyhole');
  await page.getByText('Pull the latch to open the peephole.').waitFor({timeout:2000});
  await tap('latch');assert((await saved()).gate.latch);await tap('bow');assert((await saved()).gate.bow);
  await click('Ring the bell');await tick(1);assert(await page.evaluate(()=>Math.abs(walkTest.home.rooms.gate.bell.rotation.z)>.2));
  await shot('bell');await tap('key');await shot('peek');
  await click('Visit the bike stand');await tap('stand');assert((await saved()).gate.stand);
  await tap('pouch');assert((await saved()).gate.pouch);await shot('pouch');
  await tap('take');assert.equal((await saved()).gate.ribbon,'hand');
  await click('Choose a lantern');await shot('lanterns');await tap('west');await tick(14);
  assert.equal((await saved()).gate.ribbon,'west');
  assert(await page.evaluate(()=>walkTest.home.rooms.gate.curtains[0].scale.x<.4));await shot('window');
  await click('See the ribbon');await shot('rose-ribbon');await tap('west');
  await size(390,810);await page.locator('#translate').tap();await page.emulateMedia({reducedMotion:'reduce'});await tick(4);
  await fit();await shot('lanternsAR');await click('فانوس النعناع',true);await shot('windowAR');
  assert.equal((await saved()).gate.ribbon,'east');
  await size(844,390);await fit();await click('شاهدي الشريط',true);await shot('mintAR');
  await page.locator('#translate').tap();await close();await page.reload();await ready();await size(768,1024);
  await gates();await click('Choose a lantern');await fit();await shot('mint-return');
  assert(await page.evaluate(()=>walkTest.home.rooms.gate.ties[1][1].visible));await close();
  await walk([0,11.64]);
  console.log('Arch, bicycle, 3D touches, both lanterns, moving window, two languages, reduced motion and return passed.');
}
