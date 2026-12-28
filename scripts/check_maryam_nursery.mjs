import assert from 'node:assert/strict';
export async function checkNursery({page,tick,shot,walk,use,click,close,lift,size,ready,saved,shared,original}){
  const fit=async()=>assert(await page.locator('#card').evaluate(el=>el.scrollWidth<=el.clientWidth+1));
  const tap=async id=>{
    const pt=await page.evaluate(id=>{
      const {home,camera}=walkTest;
      const {node,point}=home.rooms.nursery.hits.targets.find(t=>t.id===id);
      camera.updateMatrixWorld();
      const v=node.localToWorld(point.clone()).project(camera);
      return [(1+v.x)*innerWidth/2,(1-v.y)*innerHeight/2];
    },id);
    await page.touchscreen.tap(...pt);await tick(14);
  };
  const door=async()=>{await walk([15.2,-3.6],[15.2,-5.45]);await lift('2 · My Suite');
    await walk([15.2,-3.6],[6.6,-3.6],[6.6,-11.48]);await use();await tick(2);
    assert.equal(await page.evaluate(()=>walkTest.ui.step),'nursery')};
  const guest=async name=>{await page.locator('#guide').tap();await click('Guest saves');await click(name);await close()};
  const arrival=()=>page.evaluate(()=>walkTest.ui.editor.roomView.arrived);
  const turn=()=>page.evaluate(()=>walkTest.home.rooms.nursery.mobile.rotation.y);
  await walk([0,-3.6]);await door();await shot('nursery');
  await tap('quilt2');assert.equal((await saved()).nursery.quilt,2);
  await tap('tuck');assert.equal((await saved()).nursery.square,2);
  await tap('spin');assert(await turn()>.1);
  await tap('flap');assert((await saved()).nursery.flap);
  await click('Invite Coco to bed');await tick(23);await shot('doorstep');
  await tick(75);assert(await arrival());await shot('two-kittens');
  await size(390,810);await page.locator('#translate').tap();await tick();await fit();await shot('nurseryAR');
  await click('أغلقي باب القطة',true);await tick(3);
  assert(await page.evaluate(()=>walkTest.home.rooms.nursery.open));
  await tick(90);assert(!await arrival());assert(!await page.evaluate(()=>walkTest.home.rooms.nursery.open));
  await page.locator('#translate').tap();await tick();await close();await guest('Moon');await use();
  await click('Honey stars',true);await click('Tuck Coco in',true);assert.equal((await saved()).nursery.square,3);
  await close();await guest('Rose');await use();assert.equal((await saved()).nursery.square,2);
  await close();await page.reload();await ready();
  assert.equal(await page.evaluate(()=>walkTest.book.data.nursery.quilt),2);
  assert.deepEqual(await shared(),original);
  await page.evaluate(()=>localStorage.removeItem('petal-lane.companion.v1'));
  await page.reload();await ready();await size(768,1024);await page.emulateMedia({reducedMotion:'reduce'});
  await walk([0,12.16],[-6.25,12.16],[-6.25,-4.32],[-3.4,-4.32]);await use();
  await click('Come with me');await walk([11.57,-4.32],[11.57,-3.6]);await door();
  await click('Slide door open',true);await click('Invite the kitten to bed',true);await tick(3);
  assert(await arrival());await fit();await shot('guest-cot');
  await size(844,390);await fit();await shot('wide-cot');
  await close();await tick(3);assert(!await page.evaluate(()=>walkTest.friend.visiting));
  await walk([11.66,-11.48],[6.6,-11.48],[1.2,-11.48],[6.6,-11.48],[6.6,-3.6]);
  assert.deepEqual(await shared(),[original[0],null]);
  console.log('Walked adopted and guest kittens to bed, reversed the flap, tapped the quilt, saved guests and returned through both side doors.');
}
