import assert from 'node:assert/strict';
export async function checkBookmarks({page,tick,shot,walk,use,click,close,size,saved,ready}){
  const guide=async()=>{await page.keyboard.press('m');await tick()};
  const album=async()=>{
    const loc=await page.evaluate(()=>{
      const {camera,home}=walkTest;
      const obj=home.rooms.passage.targets.find(t=>t.userData.action.join()==='musicBox,page');
      camera.updateMatrixWorld();
      const p=obj.getWorldPosition(new THREE.Vector3()).project(camera);
      return [(1+p.x)*innerWidth/2,(1-p.y)*innerHeight/2];
    });
    await page.touchscreen.tap(...loc);await tick(3);
  };
  const pressPin=async()=>{
    const [x,y]=await page.evaluate(()=>{
      const {home,camera}=walkTest,kept=home.rooms.passage.music.kept;
      if(!kept.pin.visible||kept.zoom<1)throw Error('Cannot see album pin');
      const p=kept.pin.localToWorld(new THREE.Vector3(0,0,.033)).project(camera);
      return [(1+p.x)*innerWidth/2,(1-p.y)*innerHeight/2];
    });
    await page.touchscreen.tap(x,y);await tick(3);
  };
  const entry=async(side,row)=>{
    const [x,y]=await page.evaluate(([side,row])=>{
      const {camera,home}=walkTest,music=home.rooms.passage.music;
      if(music.kept.pin.visible||music.leaf.visible)throw Error('Index not settled');
      const album=music.leaf.parent;
      const p=album.localToWorld(new THREE.Vector3(side*.316,(.5-(137+124*row)/504)*.692,.038)).project(camera);
      return [(1+p.x)*innerWidth/2,(1-p.y)*innerHeight/2];
    },[side,row]);
    await page.touchscreen.tap(x,y);await tick(12);
  };
  const state=()=>page.evaluate(()=>{
    const {home,ui,book}=walkTest,m=home.rooms.passage.music;
    return [book.data.readingAt,m.kept.count,m.leaf.visible,ui.editor.passage?.savedList?.selected?.id];
  });
  const fit=()=>page.locator('#card').evaluate(c=>{
    if(c.scrollWidth>c.clientWidth+1)throw Error('Bookmark card overflow');
    for(const b of c.querySelectorAll('button')){
      if(b.closest('[hidden]'))continue;
      if(b.offsetWidth<44||b.offsetHeight<44)throw Error('Small bookmark control: '+b.textContent);
    }
  });
  const search=page.locator('.file-search');
  const cards=['A wax impression','Bridge album','A light in the sky','A bee on a mission'];
  const initial=['house-guestbook','house-album','house-focus','house-pollen'];
  const order=[initial[1],initial[0],initial[2],initial[3]];
  await size(1120,720);
  await walk([0,-3.6],[-12,-3.6],[-12,-13.5],[-15.9,-13.5]);await use();await click('Open card drawer');
  await page.context().setOffline(true);
  for(const title of cards){
    await search.fill(title);await page.locator('.file-card').first().click();await tick();
    await click('Save bookmark');await click('Back to cards');
  }
  assert.deepEqual((await saved()).reading,initial);await close();
  await guide();await click('Saved ideas · 4');await fit();
  await click('Next idea');await click('Move earlier');
  assert.deepEqual((await saved()).reading,order);await shot('list');
  await click('View my walk · 1 of 4');await fit();
  await search.fill('ضوء في السماء');assert.equal(await page.locator('.walk-stop').count(),1);
  assert.equal(await page.locator('.walk-stop span').innerText(),'3');
  await page.keyboard.press('Tab');await page.keyboard.press('Enter');await tick();
  assert.equal((await saved()).readingAt,order[2]);
  await click('View my walk · 3 of 4');await page.locator('.walk-stop').first().click();await tick();
  await click('Try it · Bridge music box');await walk([-12,-13.5],[-12,-3.6],[0,-3.6],[0,12]);
  await walk([-6.25,12],[-6.25,-4.31],[-6.25,-9.53],[0,-9.53]);
  assert.equal((await saved()).readingAt,order[0]);await use();assert.equal((await saved()).readingAt,order[1]);
  const original=(await saved()).passage;
  await click('Saved ideas · 4');await tick(13);await fit();await shot('guestbook');
  assert.equal(await page.locator('.file-tip').count(),1);
  assert.deepEqual(await state(),[order[1],1,false,order[1]]);
  await click('View my walk · 2 of 4');await tick(12);await shot('walk-index');await fit();
  await entry(1,2);assert.equal((await saved()).readingAt,order[1]); // blank margin
  await entry(1,0);assert.equal((await saved()).readingAt,order[3]);
  await click('View my walk · 4 of 4');await tick(12);await entry(-1,1);
  assert.equal((await saved()).readingAt,order[1]);
  await album();assert.deepEqual(await state(),[order[2],2,true,order[2]]);await shot('turn');
  await tick(12);await shot('theatre');await album();await tick(10);
  assert.equal((await state())[3],order[3]);
  await size(390,810);await page.locator('#translate').tap();await tick(11);await fit();await shot('bee-ar');
  await click('اعرضي جولتي · 4 من 4',true);await tick(12);await fit();await shot('walk-index-ar');
  await entry(1,1);assert.equal((await saved()).readingAt,order[1]);
  await click('اعرضي جولتي · 2 من 4',true);await tick(12);await entry(-1,0);
  assert.equal((await saved()).readingAt,order[3]);
  await page.emulateMedia({reducedMotion:'reduce'});await tick(3);
  await album();assert.deepEqual(await state(),[order[0],2,false,order[0]]);
  await size(844,390);await fit();await shot('bridge-ar');await click('الفكرة التالية',true);
  await page.locator('#translate').tap();await tick(2);await click('Back to the album');await tick(3);
  assert.deepEqual((await saved()).passage,original);
  await album();await tick(20);await click('Wind the key · 0/3');await tick(22);
  const turned=(await saved()).passage;assert.equal(turned.turns,1);assert.equal(turned.page,1);
  await click('Saved ideas · 4');await tick(16);await pressPin();
  assert.equal(await page.locator('#target').textContent(),'G · Invitation');
  await walk([-6.25,-9.53],[-6.25,-4.31],[-6.25,12],[0,12],[0,12.2],[-3.7,12.2]);await use();
  assert.equal((await saved()).readingAt,order[2]);await close();
  await page.context().setOffline(false);await page.reload();await ready();await size(320,640);
  await guide();await click('Saved ideas · 4',true);await fit();await shot('resume');
  assert.match(await page.locator('#page').innerText(),/A light in the sky/);
  await click('Try it · Lantern Theatre',true);await guide();await click('Stop guiding me');
  assert.equal((await saved()).readingAt,order[2]);await guide();await click('Guest saves');await click('Moon');await close();
  await guide();assert.equal(await page.getByRole('button',{name:/Saved ideas/}).count(),0);
  await click('Guest saves');await click('Rose');await close();await guide();await click('Saved ideas · 4');
  await click('Move later');await click('Previous idea');
  assert.equal((await saved()).readingAt,order[3]);await click('Remove bookmark');
  assert.equal((await saved()).readingAt,order[2]);
  for(let i=0;i<3;i++)await click('Remove bookmark');
  await fit();await shot('empty');assert.deepEqual((await saved()).reading,[]);
  assert.equal((await saved()).readingAt,null);assert.deepEqual((await saved()).passage,turned);
  await click('Back to the guide');await close();
  // A full shelf in this temporary guest exercises paging and keyboard focus.
  await page.evaluate(async()=>{
    const {collection}=await import('./reading-plan.mjs');
    const {book}=walkTest;
    book.data.reading=collection.map(c=>c.id).reverse();book.save();
  });
  const all=(await saved()).reading;
  await guide();await click('Saved ideas · '+all.length);await click('View my walk · 1 of '+all.length);
  await fit();await shot('walk-phone');await click('More stops',true);
  assert.equal(await page.locator('.walk-stop span').first().innerText(),'7');
  await search.fill('no matches zzzz');assert.equal(await page.locator('.walk-stop').count(),0);
  await search.fill('');await page.locator('.walk-stop').last().click();await tick();
  assert.equal((await saved()).readingAt,all[5]);await click('View my walk · 6 of '+all.length);
  await click('More stops');await click('Back to my idea');
  assert.equal((await saved()).readingAt,all[5]);assert.deepEqual((await saved()).reading,all);
  await close();
  console.log('Four ordered bookmarks, map, physical pages, route advance, return, reload, Arabic, guest isolation, key and original album passed.');
}
