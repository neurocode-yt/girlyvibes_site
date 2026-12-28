import assert from 'node:assert/strict';

export async function checkStyle({page,walk,ride,click,close,size,shot,lang,guest,tap,tick,use,ready,saved,fits}){
  const state=async()=>(await saved()).fitting;
  const at=async id=>{await use();assert.equal(await page.evaluate(()=>walkTest.ui.step),id)};
  const upstairs=async()=>{
    await walk([0,-3.6]);await ride('2 · My Suite');await walk([-12,-3.6]);
  };
  await upstairs();await walk([-12,5.1],[-18.4,5.1]);await at('wardrobe');
  await shot('rail');await tap('rail');assert((await state()).rail);
  await click('Turn hangers');await tick(16);assert.equal((await state()).hanger,1);await shot('dresses');
  await tap('pick2');assert.equal((await state()).hanger,2);await click('Try on runway');
  await click('Lilac dream');await shot('runway');
  await click('Add headscarf');await shot('headscarf');await tap('spin');await tick(5);
  assert.equal(await page.evaluate(()=>walkTest.ui.editor.roomView.turn),1);
  await shot('side');await click('Dress the mannequin');await shot('favorite');
  const favorite={dress:2,trim:1,scarf:true};
  assert.deepEqual((await state()).favorite,favorite);
  await click('Back to hangers');await click('Hang everything back');await tick(18);
  assert(!(await state()).rail);assert.deepEqual((await state()).favorite,favorite);
  await click('Try my favorite');assert.deepEqual((await state()).draft,favorite);
  await click('Back to hangers');await click('Walk to Style & Braids');
  await walk([-15.68,5.1],[-15.68,12.7],[-18.4,12.7]);await at('braids');await size(768,1024);await fits();
  await click('Length · Short');await tap('cross');await shot('crossing');
  assert.equal((await state()).work.count,1);
  await click('Cross right strand · 2/3');await click('Undo');await tap('cross');await tap('cross');
  await tap('rose');await tick(10);await shot('braid');await click('Save sketch');await shot('sketch');
  const savedBraid={...favorite,mode:'braid',length:1,count:3,clasp:0};
  assert.deepEqual((await state()).sketch,savedBraid);
  await click('Back to the studio');await size(390,810);await lang();await page.emulateMedia({reducedMotion:'reduce'});
  for(const label of ['لفّي الوشاح','ضعي الوشاح · 1/3','لفّي الوشاح · 2/3','ثبّتي الطرف · 3/3','نجمة ذهبية'])await click(label,true);
  await fits();await shot('wrap-ar');await size(844,390);await fits();await shot('wrap-wide');await lang();
  assert.deepEqual((await state()).sketch,savedBraid);
  await close();await guest('Moon');assert(!(await state()).sketch&&!(await state()).favorite);
  await guest('Rose');await page.reload();await ready();assert.deepEqual((await state()).sketch,savedBraid);
  await size(1060,680);await upstairs();await walk([-12,13.49],[-18.4,13.49]);await at('braids');
  await click('See saved sketch');await click('Reopen this design');assert.equal((await state()).work.mode,'braid');
  assert.equal((await state()).work.clasp,0);
  await click('Drape scarf');await tap('cross');await tap('cross');await tap('cross');await tap('star');
  await click('Replace sketch');await shot('wrap-print');assert.equal((await state()).sketch.mode,'wrap');
  await close();await walk([-12,13.49],[-12,5.1],[-15.5,5.1]);await at('wardrobe');await close();
  await page.locator('#guide').tap();await click('Rose window');await click('Style · Lit');await fits();
  console.log('Both doors, rail, fitting, favorite, braid and wrap, clasps, sketch, languages, guests, petal and reload passed.');
}
