import assert from 'node:assert/strict';

export async function checkWinter({page,tick,shot,walk,use,click,close,lift,size,ready,saved}){
  const guest=async name=>{await page.locator('#guide').tap();await click('Guest saves');await click(name);await close()};
  const fit=async()=>assert(await page.locator('#card').evaluate(b=>b.scrollWidth<=b.clientWidth+1));
  const tap=async id=>{
    const pos=await page.evaluate(id=>{
      const {home,camera}=walkTest;
      const {node,point}=home.rooms.winter.taps.targets.find(t=>t.id===id);
      camera.updateMatrixWorld();
      const v=node.localToWorld(point.clone()).project(camera);
      return [(1+v.x)*innerWidth/2,(1-v.y)*innerHeight/2];
    },id);
    await page.touchscreen.tap(...pos);await tick(24);
  };
  const wet=()=>page.evaluate(()=>walkTest.home.rooms.winter.roof.glass.uniforms.wet.value);
  const flower=()=>page.evaluate(()=>walkTest.home.rooms.winter.sill.base.visible);
  const toBench=()=>walk([0,15],[0,29.55],[15.7,29.55],[15.7,27.6]);
  const toSill=async()=>{
    await walk([0,-3.6],[15.2,-3.6],[15.2,-5.45]);await lift((await saved()).lang==='ar'?'2 · جناحي':'2 · My Suite');
    await walk([15.2,6.2],[-1.6,6.2],[-1.6,14.23],[-6.5,14.23]);
    await use();await tick(10);
  };
  await size(1180,738);
  await page.locator('#guide').tap();await click('G · Winter Garden');
  await walk([0,15],[0,32],[10,32],[10,35.68],[15.7,35.68]);
  await page.keyboard.press('c');await page.evaluate(()=>{walkTest.p.yaw=0;walkTest.p.pitch=.19});await tick(25);await shot('winter-entry');
  await page.keyboard.press('c');await walk([15.7,30.5]);await tick(19);await shot('winter-aisle');
  await walk([15.7,27.6]);await use();await fit();await shot('winter-tools');
  await page.evaluate(()=>Object.assign(walkTest.sky,{weather:'clear',held:true,minute:620}));await tick();
  await click('Look up');await click('Pull the rain chain');await tick(35);assert.equal(await wet(),1);await shot('winter-rain');
  await tap('vent');assert((await saved()).winter.vent);await shot('winter-vents');
  await click('Stop the shower');assert.equal(await wet(),0);
  await click('Potting bench');await tap('seed2');assert.equal((await saved()).winter.seed,2);
  await tap('unhook');assert.equal((await saved()).winter.can,'empty');
  await tap('gutter');assert.equal((await saved()).winter.can,'full');
  await shot('winter-fill');await click('Water the seed tray');await tick(20);await shot('winter-pour');await tick(30);
  assert((await saved()).winter.wet);assert(!await flower());
  await size(768,1024);await fit();await shot('winter-tablet');
  await click('Slide pot into sunlight');await tick(40);assert(await flower());await shot('winter-sun');
  await click('Find my windowsill');
  await walk([15.7,29.55],[0,29.55],[0,15]);await size(1100,720);await toSill();await shot('winter-sill');
  await tap('turn');assert.equal((await saved()).winter.turn,1);
  await close();await guest('Moon');assert(!await flower());await guest('Rose');assert(await flower());
  await page.reload();await ready();assert.equal((await saved()).winter.cutting,2);assert(await flower());
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.evaluate(()=>Object.assign(walkTest.sky,{weather:'rain',minute:1380,held:true}));
  await toBench();await size(390,810);await use();assert.equal(await wet(),1);
  await page.locator('#translate').tap();await tick();await fit();await shot('winter-ar');
  await click('ازرعي زهرة أخرى',true);await click('أقحوان نجمي',true);
  await click('أنزلي المرشّة',true);await click('املئيها من البرميل',true);assert((await saved()).winter.can==='full');
  await click('اسقي صينية البذور',true);await size(844,390);await fit();await shot('winter-landscape');
  await click('انقلي الأصيص إلى الشمس',true);assert.equal((await saved()).winter.cutting,1);
  await close();await page.reload();await ready();await toSill();await fit();await shot('winter-sill-ar');
  assert(await flower());assert.equal((await saved()).winter.cutting,1);
  console.log('Winter Garden through both doors, animated roof, two water sources, cuttings, guest change and reload passed.');
}
