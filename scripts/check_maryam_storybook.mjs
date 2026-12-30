import assert from 'node:assert/strict';
export async function checkStorybook({page,tick,shot,walk,use,click,close,lift,size,saved,ready,tap,fit,lang}){
  const order=[0,1,2,3,1,4];
  const shelf=()=>walk([0,-3.6],[-12,-3.6],[-12,-13.5],[-15.9,-13.5]);
  const volume=()=>page.evaluate(()=>{
    const {home,ui,book}=walkTest,s=home.rooms.library,r=ui.editor.reader;
    return [s.books.at(-1).binding.visible,r?.book?.id,r?.page,s.flower.visible,book.data.flightBook];
  });
  const cover=async()=>{
    const pos=await page.evaluate(()=>{
      const {camera,home}=walkTest;
      const cover=home.rooms.library.books.at(-1).cover.m;
      camera.updateMatrixWorld();
      const p=cover.localToWorld(new THREE.Vector3()).project(camera);
      return [(p.x+1)*innerWidth/2,(1-p.y)*innerHeight/2];
    });
    await page.touchscreen.tap(...pos);await tick(25);
  };
  await click('Direct a flight');await tick(15);
  for(const i of order)await tap('pin'+i);
  await click('Play my flight');await tick(280);
  assert.equal((await saved()).flightBook,null);
  await click('Bind my story');assert.deepEqual((await saved()).flightBook,order);
  await shot('bound');await click('Walk to my book');
  assert.match(await page.locator('#target').innerText(),/Story Library/);
  await walk([-17.35,8.69],[0,8.69],[0,-3.6],[15.2,-3.6],[15.2,-5.45]);
  await lift('G · Grand Hall');await walk([15.2,-3.6]);await shelf();await use();await tick(6);
  assert((await volume())[0]);await shot('shelf');await cover();
  assert.deepEqual(await volume(),[true,'star',0,false,order]);
  const images=['castle','garden','moon','tower','return','nest'];
  await page.context().setOffline(true);
  for(const [n,title] of images.entries()){
    if(n){await click('Next page');await tick(11)}
    assert.equal((await volume())[2],n);await fit();await shot(title);
  }
  await click('Mark with flower');assert.equal((await saved()).bookmarks.star,5);
  await click('Back to shelf · 6 / 6');await tick(24);await close();
  await page.context().setOffline(false);await page.reload();await ready();await shelf();await size(390,800);
  await use();await lang();await shot('shelf-ar');
  await click('نجمة تائهة · ✿ ص 6',true);await tick(22);await fit();
  assert.deepEqual(await volume(),[true,'star',5,true,order]);await shot('nest-ar');
  await click('السابقة',true);await tick(11);assert(!(await volume())[3]);
  await size(844,390);await fit();await shot('petal-ar');await lang();await click('Pull ribbon');
  await click('Walk to Lantern Theatre');assert.match(await page.locator('#target').innerText(),/Lantern Theatre/);
  await walk([-12,-13.5],[-12,-3.6],[15.2,-3.6],[15.2,-5.45]);await lift('B · Garden vaults');
  await walk([15.2,-3.6],[0,-3.6],[0,8.69],[-17.35,8.69],[-17.35,11.45]);
  await use();await click('Sit in A03');await click('Look at the screen');await click('Tonight’s program');
  await click('Direct a flight');await click('Undo last stop');await click('1 · Castle');
  assert.deepEqual((await saved()).flightBook,order);
  await page.emulateMedia({reducedMotion:'reduce'});await tick(3);
  await click('Play my flight');for(let i=0;i<5;i++)await click('Next stop');
  await click('Bind my story');await click('Keep the old book');
  assert.deepEqual((await saved()).flightBook,order);assert.equal((await saved()).bookmarks.star,5);
  await click('Bind my story');await click('Replace book');await close();
  const second=[0,1,2,3,1,0];
  assert.deepEqual((await saved()).flightBook,second);assert.equal((await saved()).bookmarks.star,undefined);
  const guest=async name=>{
    await page.keyboard.press('m');await click('Guest saves');await click(name);await close();
  };
  const reset=async room=>{
    await page.keyboard.press('m');await click('Guest saves');await click('Reset one room');
    await click(room);await click('Reset this room');await close();
  };
  await guest('Moon');assert(!(await volume())[0]);assert.equal((await saved()).flightBook,null);
  await guest('Rose');assert((await volume())[0]);
  await reset('Lantern Theatre');assert.deepEqual((await saved()).flightBook,second);
  await page.reload();await ready();await shelf();await size(320,640);await use();
  await click('One lost star · 2 min',true);await tick(2);
  for(let i=0;i<5;i++)await click('Next page',true);
  await fit();await shot('replacement');assert.match(await page.locator('#page').innerText(),/castle gate/);
  await click('Pull ribbon');await click('Walk to the ticket booth');assert.match(await page.locator('#target').innerText(),/Ticket booth/);
  await reset('Story Library');assert(!(await volume())[0]);assert.equal((await saved()).flightBook,null);
  console.log('Flight to bound book, real shelf, six pages offline, guest flower, reload, RTL, return walk, replacement, ticket route and both resets passed.');
}
