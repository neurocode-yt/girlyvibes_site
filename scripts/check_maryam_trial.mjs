// The rehearsal checks the three predicates. It is not a human playtest.
import {readFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
export async function rehearseTrial({page,walk,tick,shot,click,use,close,lift,size,ready,saved}){
  const before=await saved(),base=page.url();
  assert.equal(await page.locator('#test-tab').count(),0);
  assert(!await page.evaluate(()=>performance.getEntriesByType('resource').some(e=>e.name.includes('playtest'))));
  await size(390,810);
  await page.goto(base+'?check=walk');await ready();
  const trigger=page.locator('#test-tab'),sheet=page.locator('#test-sheet');
  const tally=async label=>assert.equal(await trigger.textContent(),label);
  const fit=async()=>assert(await sheet.evaluate(el=>
    el.scrollWidth<=el.clientWidth+1&&[...el.querySelectorAll('button')].every(b=>{
      const r=b.getBoundingClientRect();return r.width>=44&&r.height>=44;
    })));
  await fit();await shot('first-goal');await tally('1/3');
  assert.doesNotMatch(await sheet.textContent(),/upstairs|telescope/);
  assert.deepEqual(await page.evaluate(()=>[walkTest.book.data.bedding,walkTest.friend.following]),[0,false]);
  const z=await page.evaluate(()=>walkTest.p.z);
  await page.keyboard.down('w');await tick(12);await page.keyboard.up('w');
  assert.equal(await page.evaluate(()=>walkTest.p.z),z);
  await click('Start exploring',true);
  await trigger.tap();await fit();
  const marks=sheet.locator('.test-tasks button');
  await marks.first().tap();assert.match(await sheet.textContent(),/Grand Hall/);
  await marks.first().tap();assert.doesNotMatch(await sheet.textContent(),/Grand Hall/);
  await marks.last().tap();await close();
  await page.keyboard.press('m');await tick();await close();
  await walk([0,13.5],[15.6,13.5],[15.6,8.42]);await use();await click('Carry the tray');await close();
  await walk([15.6,13.5],[0,13.5],[0,-3.6],[15.2,-3.6],[15.2,-5.45]);
  await lift('1 · Rose Bridge');await tally('1/3');
  await walk([15.2,-3.6],[11.57,-3.6],[11.57,-4.32],[-3.4,-4.32]);await tally('Done ✓');
  await trigger.tap();await click('On my own');await tally('2/3');
  assert.match(await sheet.textContent(),/upstairs/);assert.doesNotMatch(await sheet.textContent(),/telescope/);
  await click('Start task');await use();await click('Come with me');
  await walk([11.57,-4.32],[11.57,-3.6],[15.2,-3.6],[15.2,-5.45]);
  await lift('R · Observatory');await tally('Done ✓');
  await trigger.tap();await click('With help');await tally('3/3');await click('Start task');
  await walk([0,-5.45]);await tally('Done ✓');
  await page.locator('#lang').tap();await tick(3);await size(320,640);await trigger.tap();await fit();
  await click('بمفردي',true);await fit();
  assert.equal(await sheet.locator('.test-done').count(),3);
  assert.match(await sheet.textContent(),/البهو الكبير/);
  const text=sheet.locator('textarea'),report=JSON.parse(await text.inputValue());
  assert.deepEqual(report.goals.map(t=>[t.goal,t.outcome,t.guideOpened]),[
    ['kitten','alone',true],['carry','helped',false],['telescope','alone',false]]);
  assert.equal(report.goals[0].wrongTurn.floor,0);assert.equal(report.goals[0].stuck,null);
  await click('حدّدي التقرير',true);
  assert(await text.evaluate(e=>e.selectionEnd===e.value.length));
  const [file]=await Promise.all([page.waitForEvent('download'),click('احفظي التقرير',true)]);
  assert.equal(file.suggestedFilename(),'maryam-first-visit.json');
  assert.deepEqual(JSON.parse(await readFile(await file.path(),'utf8')),report);
  await shot('goals-ar');await size(844,390);await fit();await close();
  await size(1024,768);await page.locator('#lang').tap();await tick(2);await trigger.tap();
  assert.deepEqual(JSON.parse(await text.inputValue()),report);
  await shot('goals-complete');await close();
  await page.reload();await ready();await tally('1/3');await fit();await close();
  await trigger.tap();await click('I couldn’t finish');await close();await tally('1/3');
  for(let i=0;i<3;i++){
    await trigger.tap();await click('I couldn’t finish');await click('End this task unfinished');
    if(i<2)await click('Start task');
  }
  assert(JSON.parse(await text.inputValue()).goals.every(t=>!t.reached&&t.outcome==='unfinished'));
  await close();
  assert.deepEqual(await saved(),before);
  await page.goto(base);await ready();
  assert.equal(await page.locator('#test-tab').count(),0);
  assert.deepEqual(await page.evaluate(()=>[walkTest.book.data.bedding,walkTest.friend.following]),[1,true]);
  assert.deepEqual(await saved(),before);
  console.log('Three tasks in a fresh house, carrying by lift, kitten, telescope, manual room marks, controls, Arabic and prior guest restore passed.');
}
