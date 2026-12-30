// Run inside scripts/check_maryam_chromium.mjs --clock.
import assert from 'node:assert/strict';
export async function checkClock({page,tick,shot,walk,use,click,close,lift,size,ready,saved}){
  const world=()=>page.evaluate(()=>{
    const {p,sky,cat}=walkTest;
    return [p.x,p.y,p.z,p.floor,{...sky},cat.root.position.toArray()];
  });
  const model=()=>page.evaluate(()=>{
    const {sun,moon,gearTrain,doors}=walkTest.home.roofWalk.clock;
    return {sun:sun.visible,moon:moon.visible,gears:gearTrain.map(g=>g.rotor.rotation.z),
      doors:doors.map(d=>d.door.rotation.y)};
  });
  const guide=async()=>{await page.locator('#guide').tap();await tick()};
  await page.evaluate(()=>Object.assign(walkTest.sky,{minute:838,held:true,weather:'rain'}));
  await guide();await click('R · Clock Room');
  await walk([0,-3.6],[15.2,-3.6],[15.2,-5.45]);await lift('R · Observatory');
  await walk([15.2,-2.8],[-12.56,-2.8],[-12.56,-7.09]);await tick(35);
  await shot('arrival');const before=await world();await use();
  await shot('gears');const a=await model();
  await click('+ 1 hour');await tick(33);const b=await model();
  assert(a.gears[0]>b.gears[0]&&a.gears[1]<b.gears[1]);assert(b.sun&&!b.moon);
  await page.getByRole('slider').press('ArrowLeft');await tick();
  assert.equal((await saved()).roof.clock.minute,1005);
  const point=await page.evaluate(()=>{
    const {home,camera}=walkTest;
    const glass=home.roofWalk.clock.glass;
    const v=glass.localToWorld(glass.position.clone().set(1.42,0,0)).project(camera);
    return [innerWidth*(v.x+1)/2,innerHeight*(1-v.y)/2];
  });
  await page.touchscreen.tap(...point);await tick(5);
  assert.equal((await saved()).roof.clock.minute,900);
  await click('Morning');await tick(35);await click('See the dollhouse');await shot('closed');
  await click('Open the little house');await tick(35);await shot('opened');
  const {doors}=await model();
  assert(doors[0]<-1.84&&doors[1]>1.84);
  await click('Preview the hall');await shot('morning');
  await click('Moonlight');await tick(30);await shot('evening');
  assert.deepEqual(await world(),before);
  await size(390,810);await click('See the dollhouse',true);await tick(38);
  assert((await model()).moon);await page.locator('#translate').tap();await tick(2);
  await shot('nightAR');await page.emulateMedia({reducedMotion:'reduce'});
  await click('اقفلي البيت الصغير',true);assert((await model()).doors.every(v=>Math.abs(v)<.0001));
  await click('افتحي البيت الصغير',true);await click('ارجعي للتروس',true);
  await shot('phoneAR');await size(840,390);await click('شوفي البهو',true);await shot('landscape');
  assert.deepEqual(await world(),before);await page.locator('#translate').tap();await close();
  assert.deepEqual((await saved()).roof.clock,{minute:1290,open:true});
  // Behind the glass, both sides of the case and both exits remain accessible.
  await walk([-12.56,-6.28],[-16.67,-6.28],[-16.67,-13.48],[-12.56,-13.48],
    [-9.17,-13.48],[-9.17,-6.28],[-12.56,-6.28]);
  await page.reload();await ready();
  assert.deepEqual(await page.evaluate(()=>walkTest.book.data.roof.clock),{minute:1290,open:true});
  await guide();await click('Guest saves');await click('Moon');await close();
  assert.deepEqual((await saved()).roof.clock,{minute:960,open:false});
  await guide();await click('Guest saves');await click('Rose');await close();
  assert.deepEqual((await saved()).roof.clock,{minute:1290,open:true});
  console.log('Clock gears, sun, moon, glass passage, hinged miniature, hall, languages, reduced motion and guest saves passed.');
}
