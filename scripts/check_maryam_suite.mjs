import assert from 'node:assert/strict';

export async function checkSuite({page,tick,shot,walk,use,click,close,lift,size,ready,saved}){
  const ride=async()=>{
    await walk([0,-3.6],[15.2,-3.6],[15.2,-5.45]);await lift('2 · My Suite');
    await walk([15.2,2],[2.88,2]);
  };
  const lang=async()=>{await page.locator('#translate').tap();await tick()};
  const tap=async id=>{
    const pt=await page.evaluate(id=>{
      const {home,camera}=walkTest;
      const {node,point}=home.rooms.decor.hits.targets.find(t=>t.id===id);
      camera.updateMatrixWorld();
      const v=node.localToWorld(point.clone()).project(camera);
      return [(1+v.x)*innerWidth/2,(1-v.y)*innerHeight/2];
    },id);
    await page.touchscreen.tap(...pt);await tick(3);
  };
  const water=()=>page.evaluate(()=>{
    const {stream,knob,surface}=walkTest.home.rooms.decor;
    return [stream.visible,knob.rotation.y,surface.visible,surface.position.y];
  });
  const pose=()=>page.evaluate(()=>{
    const {p,camera,avatar}=walkTest;
    return [p.x,p.y,p.z,p.yaw,p.pitch,avatar.firstPerson,camera.fov,!!camera.view?.enabled];
  });
  const switchTo=async guest=>{await page.locator('#guide').tap();await click('Guest saves');await click(guest);await close()};
  const windowWalk=()=>walk([2.88,6.2],[8,6.2],[8,13.72],[7.12,13.72]);
  const fits=async()=>assert(await page.locator('#card').evaluate(c=>c.scrollWidth<=c.clientWidth+1));
  await ride();await tick(20);await page.keyboard.press('c');await tick(3);
  const before=await pose();assert(before[5]);await use();await shot('vanity');
  await tap('plug');await tap('tap');await tick(42);
  const full=await water();assert(full[0]&&full[1]>1.56&&full[2]&&full[3]>1.17,JSON.stringify(full));
  await shot('rosewater');await click('Turn off tap');await tick(9);assert(!(await water())[0]);
  await size(390,810);await lang();await fits();await shot('sink-ar');await click('افرغي الحوض',true);await tick(33);
  assert(!(await water())[2]);await click('افتحي الصنبور',true);await tick(10);await lang();
  await close();await tick(12);assert(!(await water())[0]);
  const after=await pose();assert.deepEqual(after.slice(0,6),before.slice(0,6));assert.deepEqual(after.slice(6),[77,false]);
  await page.locator('#eyes').tap();await page.keyboard.press('f');await tick(20);
  assert(await page.evaluate(()=>Math.abs(walkTest.p.yaw-walkTest.avatar.facing+Math.PI)<.001));
  await windowWalk();await use();await shot('window-phone');await fits();await tap('bay0');await tap('bay2');
  await tick(23);assert.deepEqual((await saved()).decor.order,[2,1,0]);
  await size(1024,768);await click('Sea glass',true);await shot('window-tablet');
  await lang();await size(844,390);await click('خفّفي ضوء النافذة',true);await fits();await shot('window-ar');
  await lang();await click('Keepsakes · 0/8');await shot('empty-shelf');await close();
  await page.emulateMedia({reducedMotion:'reduce'});await size(900,540);await use();
  await click('2 · Reading seat');await click('3 · Kitten basket');
  const decor={color:2,lamp:false,order:[2,0,1]};
  assert.deepEqual((await saved()).decor,decor);await close();
  await walk([0,13.72],[0,20.9]);
  // Look back at the house with the arm low enough to meet the parapet.
  await page.evaluate(()=>{walkTest.p.yaw=0;walkTest.p.pitch=.87});
  await tick(4);assert.equal((await pose())[5],true);
  await shot('balcony-edge');await walk([0,12]);await tick(2);
  await page.locator('#center').tap();await tick(3);await shot('balcony-return');
  await switchTo('Moon');assert.deepEqual((await saved()).decor,{color:0,lamp:true,order:[0,1,2]});
  await switchTo('Rose');await page.reload();await ready();await ride();await windowWalk();await use();
  assert.deepEqual((await saved()).decor,decor);
  assert.deepEqual(await page.evaluate(()=>walkTest.home.rooms.decor.pieces.map(g=>Math.round(g.position.x*100))),[0,176,-176]);
  await shot('window-restored');await close();
  await page.locator('#guide').tap();for(const s of ['Guest saves','Reset one room','My Suite','Reset this room'])await click(s);
  assert.deepEqual((await saved()).decor,{color:0,lamp:true,order:[0,1,2]});
  await close();await walk([8,13.72],[8,6.2],[5.8,6.2],[5.8,-3.6],[6.6,-3.6],[6.6,-11.48]);
  await use();assert.equal(await page.evaluate(()=>walkTest.ui.step),'nursery');
  console.log('3D tap and plug, draining, guest edits, décor, reload, reset, nursery, balcony, keyboard, touch and bilingual camera recovery passed.');
}
