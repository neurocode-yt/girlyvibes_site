import assert from 'node:assert/strict';
export async function checkSubjects({page,tick,walk,shot,click,use,close,size,ready,saved}){
  const stand=async()=>{
    await walk([0,-3.6],[-12,-3.6],[-12,-13.5],[-15.9,-13.5]);
    await use();
  };
  const fit=async()=>assert(await page.locator('#card').evaluate(el=>
    el.scrollWidth<=el.clientWidth+1&&[...el.querySelectorAll('button')].every(b=>{
      const r=b.getBoundingClientRect();return r.width>=43.9&&r.height>=43.9;
    })));
  const at=async id=>{
    const point=await page.evaluate(id=>{
      const {home,book,camera}=walkTest,cart=home.rooms.library.cart,s=book.data.paper;
      const hit=(s.open?cart.models[s.subject]:cart.menu).targets.find(t=>t.id===id);
      camera.updateMatrixWorld();const q=hit.node.localToWorld(hit.point.clone()).project(camera);
      const x=(1+q.x)*innerWidth/2,y=(1-q.y)*innerHeight/2;
      const r=document.querySelector('#card').getBoundingClientRect();
      if(q.z>1||q.z< -1||x<0||x>=innerWidth||y<0||y>=innerHeight||x>=r.left&&x<=r.right&&y>=r.top&&y<r.bottom)throw Error('Covered '+id+' '+[x,y]);
      return [x,y];
    },id);
    await page.touchscreen.tap(...point);await tick(21);await fit();
  };
  const state=()=>page.evaluate(()=>walkTest.book.data.paper);
  const guest=async who=>{await page.keyboard.press('m');await click('Guest saves');await click(who);await close()};
  await size(1160,744);await stand();await shot('shelf');
  const start=await page.evaluate(()=>[walkTest.p.x,walkTest.p.z,walkTest.p.floor]);
  await click('Bring the subject wheel');await tick(6);await shot('arriving');await tick(13);
  await fit();await shot('cart');
  await at('match2');assert(!(await state()).open);await click('Divide a circle');await tick(6);await shot('lifting');await tick(15);
  assert((await state()).open);
  await at('step2');await at('step3');await at('step0');assert.equal((await state()).quarters,13);
  await shot('quarters');
  await click('Top right');assert.match(await page.locator('#page').textContent(),/one whole/);
  await click('Top right');await click('Fold the model');await tick(20);
  await at('spin');assert.equal((await state()).subject,1);
  await at('match1');await at('step1');assert.equal((await state()).bee,0);
  await at('step0');assert.equal((await state()).bee,1);await shot('pollen');await close();
  assert.deepEqual(await page.evaluate(()=>[walkTest.p.x,walkTest.p.z,walkTest.p.floor]),start);
  const progress=(await saved()).paper;assert.equal(progress.bee,1);
  await guest('Moon');assert.equal((await state()).quarters,0);assert(!(await state()).open);
  await guest('Rose');await page.reload();await ready();await stand();
  await size(390,810);await click('Bring the subject wheel',true);await tick(20);
  assert.deepEqual(await state(),progress);
  await at('step1');assert.equal((await state()).bee,2);await shot('pollination');
  await click('Fold the model',true);await tick(22);await at('choose2');
  assert.equal((await state()).subject,2);
  await page.locator('#translate').tap();await tick(2);await fit();await shot('wheel-ar');
  await at('match2');assert((await state()).open);await shot('river');
  await at('step2');assert.equal((await state()).river,0);
  await at('step0');await shot('source');await at('step1');await shot('bridge');
  await size(844,390);await page.emulateMedia({reducedMotion:'reduce'});await tick(2);
  await at('step2');assert.equal((await state()).river,3);await shot('sea-ar');
  await click('اطوي المجسّم',true);await fit();assert.equal(await page.locator('#page button').filter({hasText:'✓'}).count(),3);
  await size(320,640);await fit();await at('choose0');await at('match0');await fit();await shot('fraction-ar');
  await page.locator('#translate').tap();await tick();
  await click('Try again');await tick();assert.equal((await state()).quarters,0);
  await page.getByRole('button',{name:'Bottom left'}).focus();await page.keyboard.press('Enter');
  await tick();assert.equal((await state()).quarters,4);
  await click('Back to the books');await tick();await click('Open card drawer');await tick();
  await click('Close the drawer');await click('Bring the subject wheel');await tick();
  assert.equal((await state()).quarters,4);
  await close();await page.keyboard.press('m');await click('Guest saves');await click('Reset one room');
  await click('Story Library');await shot('reset');
  await click('Reset this room',true);
  assert.deepEqual((await saved()).paper,{subject:0,open:false,quarters:0,bee:0,river:0});
  assert.equal((await saved()).bedding,1);
  await close();await size(768,1024);await use();await click('Open card drawer');
  await page.locator('.file-search').fill('From spring to sea');await tick();
  await page.locator('.file-card').first().tap();await tick();await click('Try it · Subject wheel',true);
  assert.equal(await page.locator('#target').textContent(),'G · Subject wheel');
  await walk([-13.68,-13.5]);await tick();
  assert.equal(await page.locator('#use').textContent(),'Subject wheel');
  await page.locator('#use').tap();await tick(4);
  assert.equal((await state()).subject,2);await at('match2');await shot('cart-trail');
  await close();
  console.log('Cart, wheel, three paper models, out-of-order actions, one-handed taps, keyboard, Arabic, guest switching, saved progress and room reset passed.');
}
