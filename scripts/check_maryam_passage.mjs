// Run using scripts/check_maryam_chromium.mjs --passage.
import assert from 'node:assert/strict';
export async function checkPassage({page,tick,shot,walk,use,click,close,lift,size,ready,saved}){
  const x=-15.26;
  const tap=async id=>{await page.locator('#'+id).tap();await tick(2)};
  const fit=async()=>assert(await page.locator('#card').evaluate(c=>c.scrollWidth<=c.clientWidth+1));
  const pose=()=>page.evaluate(()=>{
    const {p,cat,home,ui}=walkTest,{music,hinges}=home.rooms.passage;
    return {floor:p.floor,y:p.y,pet:cat.root.position.y,step:ui.step,
      turn:music.spindle.rotation.y-music.heading,leaf:music.leaf.rotation.y,
      angle:Math.abs(hinges[0].g.rotation.y)};
  });
  const touch=async action=>{
    const xy=await page.evaluate(action=>{
      const {camera,home,ui}=walkTest;
      const target=home.rooms.passage.targets.find(t=>t.userData.action.join()===ui.step+','+action);
      camera.updateMatrixWorld();
      const p=target.getWorldPosition(target.position.clone()).project(camera);
      return [(1+p.x)*innerWidth/2,(1-p.y)*innerHeight/2];
    },action);
    await page.touchscreen.tap(...xy);await tick(2);
  };
  const west=()=>walk([0,-3.6],[-12,-3.6],[-12,-12.38],[x,-12.38]);
  const bridge=()=>walk([0,12],[-6.25,12],[-6.25,-4.31],[-6.25,-9.53],[0,-9.53]);
  const arch=()=>walk([6,3.09],[6,-13.8]);
  await west();await use();await shot('locked');assert.equal((await pose()).step,'storyShelf');
  await click('Find the music box');await walk([-12,-12.38],[-12,12],[0,12]);
  await bridge();await use();await shot('box');await fit();await touch('page');await tick(5);
  assert((await pose()).leaf<-.25);await shot('flip');await tick(14);await shot('waxAlbum');
  await page.getByRole('button',{name:'Wind the key · 0/3'}).press('Enter');await tick(22);
  await touch('wind');await tick(24);assert.equal((await saved()).passage.turns,2);
  await close();await page.reload();await ready();await size(390,810);
  await bridge();await tap('use');await tap('translate');await shot('boxAR');await fit();
  await touch('page');await tick(20);await touch('wind');await tick(20);await shot('pointAR');await fit();
  assert.equal((await pose()).turn,0);assert((await saved()).passage.found);
  await click('إلى رف المكتبة',true);
  await walk([-6.25,-9.53],[-6.25,12],[-12,12],[-12,-12.38],[x,-12.38]);
  await tap('use');await shot('shelfAR');await touch('unlock');await tick(7);await shot('swingAR');
  assert((await pose()).angle>0&&(await pose()).angle<1.53);
  await tick(16);await shot('revealedAR');await fit();await tap('translate');
  await click('Follow the stair');await size(900,540);
  await walk([x,-6.12]);await tick(22);await shot('down');assert((await pose()).y<0);
  await walk([x,-10.32],[x,3.09]);await tick(18);assert.equal((await pose()).floor,-1);
  await arch();await use();assert.equal((await pose()).step,'archive');await close();
  await walk([6,3.09],[x,3.09]);await use();await shot('lower');await click('Follow the stair');
  await walk([x,-4.5]);await tick(21);await shot('up');
  await walk([x,-12.38],[-15.9,-13.5]);await tick(18);
  assert.equal((await pose()).floor,0);assert((await pose()).pet>-.1);
  await use();await click('Find the secret shelf');await walk([x,-12.38]);await use();
  await shot('upper');await close();await page.reload();await ready();assert((await saved()).passage.open);
  await walk([0,13.5],[15.6,13.5],[15.6,8.42]);await use();await click('Carry the tray');
  await walk([15.6,13.5],[-12,13.5],[-12,-12.38],[x,-12.38],[x,-5.34]);
  await tick(18);await shot('trayDown');await walk([x,3.09],[x,-12.38],[-12,-12.38]);
  assert((await saved()).items.tray.held);
  await tap('guide');await click('Guest saves');await click('Moon');await close();await tick(25);
  assert.equal((await pose()).angle,0);
  await walk([-12,-3.6],[15.2,-3.6],[15.2,-5.45]);await lift('B · Garden vaults');
  await walk([15.2,-3.6],[6,-3.6],[6,-13.8]);await use();
  await click('Slide left');await tick(20);await click('Pull the drawer');await tick(16);
  await click('Take the envelope');await tick(30);await click('Break the wax seal');await tick(21);
  await click('Topic');await click('Nature');await tick(34);await shot('filed');
  assert((await saved()).passage.found);assert.equal((await saved()).passage.turns,0);
  await click('Find the secret shelf');await walk([6,3.09],[x,3.09]);
  await page.emulateMedia({reducedMotion:'reduce'});await size(844,390);await tap('use');
  await click('Pull the handles',true);assert.equal((await pose()).angle,Math.PI/2);
  await shot('openedWide');await fit();await close();
  await walk([x,-5]);await tap('guide');await click('Guest saves');await click('Butterfly');await close();
  assert.equal((await pose()).angle,Math.PI/2);
  await walk([x,-12.38],[-12,-12.38]);await tick(23);
  assert.equal((await pose()).angle,0);assert(!(await saved()).passage.found);
  await tap('guide');await click('Guest saves');await click('Rose');await close();await tick(2);
  assert.equal((await pose()).angle,Math.PI/2);assert((await saved()).items.tray.held);
  console.log('Bridge album and key, both shelf mechanisms, two-way stair with kitten and tray, guest change mid-flight, saved discovery and reduced motion passed.');
}
