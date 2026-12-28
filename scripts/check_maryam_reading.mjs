import assert from 'node:assert/strict';

export async function checkReading({page,tick,walk,use,shot,click,size,close,saved,ready}){
  const position=()=>page.evaluate(()=>[walkTest.p.x,walkTest.p.z,walkTest.p.floor]);
  const fit=()=>page.evaluate(()=>{
    const card=document.querySelector('#card');
    if(card.scrollWidth>card.clientWidth+1)throw Error('Horizontal scroll');
    for(const el of card.querySelectorAll('input,button,select,a')){
      if(!el.getClientRects().length)continue;
      const b=el.getBoundingClientRect();
      if(b.height<43.9||b.width<43.9)throw Error('Small target '+el.outerHTML.slice(0,100));
    }
  });
  const lang=async()=>{await page.locator('#translate').tap();await tick(2);await fit()};
  const shelf=()=>walk([0,-3.6],[-12,-3.6],[-12,-13.5],[-15.9,-13.5]);
  const tap=async index=>{
    const point=await page.evaluate(index=>{
      const {home,camera}=walkTest,file=home.rooms.library.file;
      const obj=index===-1?file.handle:file.slots[index].face;
      camera.updateMatrixWorld();
      const point=obj.localToWorld(obj.position.clone().set(0,0,0)).project(camera);
      return [(1+point.x)*innerWidth/2,(1-point.y)*innerHeight/2];
    },index);
    await page.touchscreen.tap(...point);await tick(21);
  };
  const id=()=>page.evaluate(()=>walkTest.ui.editor.reader.drawer?.selected?.id);
  const search=page.locator('.file-search'),cards=page.locator('.file-card');
  const room=page.locator('.file-filters select').first();
  await size(1160,745);await page.keyboard.press('m');await click('Find the card drawer');await shelf();
  const before=await position();
  await page.context().setOffline(true);
  await page.keyboard.press('m');await click('Ideas here · Story Library');
  assert.equal(await cards.count(),3);
  await cards.first().click();await tick();await click('Save bookmark');
  await click('Back to ideas');await click('Back to the guide');await close();
  assert.deepEqual((await saved()).reading,['house-berries']);
  await use();await tick(4);await shot('handle');
  await tap(-1);await fit();assert.equal(await cards.count(),3);await shot('first-drawer');
  await click('Bookmarks · 1');await cards.first().click();await tick();
  await click('Remove bookmark');await click('Back to cards');await click('Clear filters');
  await click('Next cards');await tick(3);
  assert.equal(await room.locator('option').count(),29);
  await click('Previous cards');await room.selectOption('suite');await tick(4);
  await tap(2);assert.equal(await id(),'house-tap');
  await tap(1);assert.equal(await id(),'house-nook');await tap(2);assert.equal(await id(),'house-tap');await shot('rosewater');
  await click('Save bookmark');await tick(6);
  assert.deepEqual((await saved()).reading,['house-tap']);
  assert(await page.evaluate(()=>walkTest.home.rooms.library.file.slots[2].tab.visible));
  await click('Back to cards');await tick(8);await size(390,810);
  await page.emulateMedia({reducedMotion:'reduce'});await lang();
  await shot('suite-ar');await tap(0);assert.equal(await id(),'house-tap');
  await click('العودة إلى البطاقات',true);await click('مسح الفلاتر',true);
  await search.fill('الحَقِيبة البنفسجية');await tick();
  assert.equal(await cards.count(),1);await shot('search-ar');
  await tap(2);assert.equal(await id(),'house-bag');await click('احفظي علامة',true);
  await size(844,390);await fit();await shot('bookmark-ar');await lang();
  await click('Back to cards');assert.equal(await search.inputValue(),'الحَقِيبة البنفسجية');
  await size(320,640);await fit();await search.fill('no match at all');await tick();assert.equal(await cards.count(),0);
  await click('Clear filters');await click('Bookmarks · 2');
  await fit();await shot('small');assert.equal(await cards.count(),2);
  await cards.first().focus();await page.keyboard.press('Enter');await tick();
  assert.equal(await id(),'house-bag');await click('Remove bookmark');await click('Back to cards');
  assert.equal(await cards.count(),1);await click('Close the drawer');await close();
  assert.deepEqual(await position(),before);
  const guest=async who=>{await page.keyboard.press('m');await click('Guest saves');await click(who);await close()};
  await guest('Moon');assert.deepEqual((await saved()).reading,[]);
  await guest('Rose');await page.context().setOffline(false);await page.reload();await ready();
  assert.deepEqual((await saved()).reading,['house-tap']);
  await size(768,1024);await shelf();await use();await click('Open card drawer');
  await room.selectOption('desk');await tick(2);await fit();await shot('hall-tablet');
  await cards.first().tap();await tick();assert.equal(await id(),'house-guestbook');
  await click('Try it · Invitation',true);await tick(3);
  assert.equal(await page.locator('#target').textContent(),'G · Invitation');
  await walk([-12,-13.5],[-12,-3.6],[0,-3.6],[0,12.2],[-3.7,12.2]);await use();
  assert.equal(await page.evaluate(()=>walkTest.ui.step),'desk');
  assert.match(await page.locator('.file-tip').textContent(),/directory/);
  await shot('arrive');await click('Unroll the directory');await tick(20);await close();
  assert.deepEqual((await saved()).reading,['house-tap']);
  console.log('Reading drawer, 28 rooms, physical selection in both directions, search, guest bookmarks, reload, on-foot invitation route and reduced motion passed.');
}
