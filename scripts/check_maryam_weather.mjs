import assert from 'node:assert/strict';
export async function checkWeather({page,tick,shot,walk,use,click,close,lift,ready}){
  const inspect=()=>page.evaluate(()=>{
    const {home,sky}=walkTest,w=home.rooms.weather;
    return {covered:w.covered,beads:w.wet.visible,exposed:w.air.visible,volume:w.air.geometry.instanceCount,
      snow:w.snow.visible,paws:w.paws.mesh.count,t:w.wet.uniforms.clock.value,sky:[sky.held,sky.minute,sky.weather]};
  });
  await page.evaluate(()=>Object.assign(walkTest.sky,{held:true,minute:610,weather:'clear'}));await tick(3);
  const before=await inspect();
  await page.locator('#guide').tap();
  await click('Weather · Valley sky',true);await click('Weather · Sunshine',true);
  assert(!(await inspect()).beads);await close();await shot('clouds');
  await page.locator('#guide').tap();await click('Weather · Clouds',true);await close();
  const rain=await inspect();
  assert(rain.covered&&rain.beads&&!rain.exposed&&!rain.snow);
  await walk([0,13.5],[19,13.5],[19,0],[21.4,0]);await use();
  await shot('window');await click('Open window');await tick(20);
  assert(await page.evaluate(()=>Math.abs(walkTest.home.rooms.pantry.windows[0].sash.rotation.y)>1));
  await shot('sash');await close();
  await walk([19,0],[19,13.5],[0,13.5],[0,29.7]);await tick(8);
  assert((await inspect()).exposed);await shot('rain');
  await page.locator('#guide').tap();await click('Weather · Rain',true);await close();
  await walk([0,35.64]);await tick(12);
  const snow=await inspect();
  assert(snow.exposed&&snow.snow&&!snow.beads&&snow.paws>3);
  await page.keyboard.press('c');
  await page.evaluate(()=>Object.assign(walkTest.p,{yaw:0,pitch:-.62}));await tick(5);
  await shot('pawprint');await page.evaluate(()=>walkTest.p.pitch=.05);await shot('snow');
  await page.keyboard.press('c');await page.emulateMedia({reducedMotion:'reduce'});
  await page.locator('#guide').tap();await click('Lighter effects · Off');await close();
  const still=await inspect();await tick(10);
  assert.equal(still.t,(await inspect()).t);assert.equal(still.volume,284);
  await walk([0,29.7],[-6.9,29.7],[-6.9,23.6]);await tick(6);
  assert(!(await inspect()).exposed);await shot('canopy');
  await walk([-6.9,18.65],[0,18.65],[0,-3.6],[15.2,-3.6],[15.2,-5.45]);
  await lift('R · Observatory');
  await walk([15.2,2],[4.85,2],[4.85,6.4],[2,6.4],[2,10.15]);await use();
  assert((await inspect()).covered);
  await click('Roll up the awning');await tick(15);
  assert((await inspect()).exposed);await shot('powder');
  await click('Brush off the snow');assert(await page.evaluate(()=>walkTest.home.rooms.pavilion.brushed));
  await click('Sit on the swing');await shot('brushed');await click('Stand up');
  assert.deepEqual((await inspect()).sky,before.sky);
  await page.reload();await ready();
  assert(!(await inspect()).snow);
  console.log('Weather changes, opening window, tracks, ramp, brush, sitting, reduced motion, lighter mode and clock isolation passed.');
}
