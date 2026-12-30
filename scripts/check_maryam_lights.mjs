// Run as part of scripts/check_maryam_chromium.mjs --lights.
import assert from 'node:assert/strict';
export async function checkLights({page,tick,shot,walk,use,click,close,lift,size,ready,saved}){
  async function garden(){
    await walk([0,-3.6],[15.2,-3.6],[15.2,-5.45]);await lift('R · Observatory');
    await walk([15.2,-2.6],[-12.5,-2.6],[-12.5,23.86],[-9.37,23.86],[-9.37,26.6]);await use();
    assert.equal(await page.evaluate(()=>walkTest.ui.editor.pot),7);
  }
  const sky=()=>page.evaluate(()=>({...walkTest.sky}));
  const light=()=>page.evaluate(()=>{
    const w=walkTest.home.roofWalk.lights;
    return [w.dome.visible,w.leaves.map(l=>l.m.opacity),walkTest.ui.editor.lights.elapsed];
  });
  await garden();
  const original=await sky();
  const colors=['Lilac','Mint','Honey','Rose','Sky','Iris','Apricot','Peony'];
  for(const [i,color] of colors.entries()){
    await click('Pot '+(i+1));await click(color);
  }
  await click('Turn shade · 0°');
  assert.equal((await saved()).roof.lastShow[7],15);
  await click('Rehearse the light show');await tick(26);await shot('lighting');
  const first=await light();assert(first[0]&&first[1][0]>first[1][7]);
  await click('Hold still');const held=await light();await tick(70);assert.deepEqual(held,await light());
  await click('Continue');await tick(100);await shot('dome');
  assert((await light())[1].every(n=>n===1));
  // Exercise the full eight-petal variant with an isolated playback object.
  // This never writes the fixture to a guest or grants a petal.
  const before=await saved();
  await page.evaluate(async()=>{
    const {lanternShow}=await import('./lantern-show.mjs');
    const {book,ui}=walkTest;
    ui.editor.lights=lanternShow(book.data.roof,255);ui.refresh();
  });
  await tick(106);await shot('full');
  await page.getByRole('heading',{name:'Eight petals in bloom'}).waitFor();
  assert.deepEqual(before,await saved());
  await click('Watch from the lawn');await shot('glow');
  await click('Look down at the path');await shot('ground');
  await click('Replay');assert((await light())[2]<.2);
  await size(390,810);await click('Look at the dome',true);await tick(103);
  await page.locator('#translate').tap();await tick();await shot('flowerAR');
  await page.emulateMedia({reducedMotion:'reduce'});await tick();
  await page.getByRole('button',{name:'أعيدي العرض'}).waitFor({state:'detached'});
  assert.equal(await page.getByRole('button',{name:'أعيدي العرض'}).count(),0);
  assert((await light())[1].every(n=>n===1));
  await click('شوفي العرض من الحديقة',true);await shot('lightsAR');
  assert.deepEqual(await sky(),original);
  await page.locator('#translate').tap();await click('Back to the garden');
  assert(!(await light())[0]);
  await click('Lift out');await close();await page.reload();await ready();await size(940,540);
  await garden();await click('Rehearse the light show');
  assert((await light())[1].every(n=>n===1));assert.equal((await saved()).roof.beds[7].color,-1);
  await close();await page.locator('#guide').tap();await click('Guest saves');await click('Moon');await close();
  assert.equal((await saved()).roof.lastShow,null);
  await use();assert.equal(await page.getByRole('button',{name:'Rehearse the light show'}).count(),0);
  console.log('Lantern projection, pauses, lawn, night, reduced motion, Arabic, reload and guest isolation passed.');
}
