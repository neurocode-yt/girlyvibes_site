// Serve the full site (including the /games route) at the test origin.
// This is a real recipe-book visit, including iframe focus and reloads.
import assert from 'node:assert/strict';
export async function checkService({page,walk,shot,use,tick,click,close,size,saved,ready}){
  const place=()=>page.evaluate(()=>{
    const {p,friend,book,avatar,sky}=walkTest;
    return {spot:[p.x,p.y,p.z,p.yaw,p.pitch],eyes:avatar.firstPerson,
      tray:book.data.items.tray.held,dish:book.data.dish,kitten:friend.following,
      minute:sky.minute,guest:book.active};
  });
  const book=page.frameLocator('#card iframe');
  const recipes=async rtl=>{
    await book.locator('.mk-book').waitFor({timeout:30000});
    assert.equal(await book.locator('[data-recipe]').count(),9);
    assert.equal(await book.locator('.mk-game').getAttribute('dir'),rtl?'rtl':'ltr');
    assert(await page.locator('dialog.cookbook #heading').isVisible());
    await page.locator('dialog.cookbook p[role=status]').waitFor({state:'hidden'});
  };
  await page.evaluate(()=>walkTest.sky.held=true);
  await page.locator('#guide').tap();await click('Guest saves');await click('Moon');await close();
  await walk([0,13.5],[15.6,13.5],[15.6,8.42]);await use();
  await click('Pull out breakfast board');await tick(16);
  await click('Berries');await click('Add the oats');await click('Stir');await tick(6);
  await click('Stir');await click('Stir');await tick(45);await click('3 seconds');
  await tick(66);await click('Serve on the tray');await tick(23);
  await click('Carry the tray');await use();await click('Find the service arch');
  await walk([15.6,9.22],[19,9.22],[19,13.42]);await tick(24);
  assert(await page.evaluate(()=>walkTest.cat.root.position.z>11.9&&walkTest.home.rooms.service.models.tray.position.z>11.9));
  const before=await place();
  assert(before.kitten&&before.tray&&before.dish==='berry'&&before.guest==='moon');
  await use();await tick(14);await shot('hatch');
  const [x,y]=await page.evaluate(()=>{
    const {home,camera}=walkTest,t=home.rooms.arch.hits.targets[2];
    const p=t.node.localToWorld(t.point.clone()).project(camera);
    return [innerWidth*(1+p.x)/2,innerHeight*(1-p.y)/2];
  });
  await page.touchscreen.tap(x,y);await tick();await recipes(false);await shot('recipes');
  await book.locator('[data-recipe=cake]').click();await book.locator('.mk-play').waitFor();
  await shot('cake');await page.keyboard.press('Escape');await tick(3);
  assert.equal(await page.locator('#card iframe').count(),0);
  assert.deepEqual(await place(),before);
  await shot('returned');
  await walk([19,10.49]);await size(390,810);await page.emulateMedia({reducedMotion:'reduce'});
  await page.keyboard.press('c');await page.locator('#lang').tap();await tick(4);
  const inside=await place();assert(inside.eyes);
  await use();await shot('hatch-ar');await click('افتحي لعبة الطبخ',true);await recipes(true);
  await shot('recipes-ar');await click('العودة إلى بيت مريم',true);await tick(3);
  assert.deepEqual(await place(),inside);await page.locator('#lang').tap();await tick();
  await page.route('**/games?lang=en',r=>r.fulfill({status:503,contentType:'text/plain',body:'offline'}),{times:1});
  await use();await click('Open cooking game');
  await page.getByRole('button',{name:'Try again'}).waitFor();await shot('retry');
  await click('Try again');await recipes(false);await click('Back to Maryam’s House');await tick(2);
  assert.deepEqual(await place(),inside);
  await page.reload();await ready();const end=await saved();
  assert.equal(end.guests.active,'moon');assert(end.items.tray.held);assert.equal(end.dish,'berry');
  console.log('Crossed the service arch with breakfast and kitten. Nine recipes, cake, two languages, both cameras, Escape, return, failed load, retry and held tray reload passed.');
}
