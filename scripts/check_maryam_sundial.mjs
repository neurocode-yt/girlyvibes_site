// Run as part of scripts/check_maryam_chromium.mjs --sundial.
import assert from 'node:assert/strict';

export async function checkSun({page,tick,shot,walk,use,click,close,lift,size,ready,saved}){
  const sky=()=>page.evaluate(()=>({...walkTest.sky}));
  const clock=async (minute,weather)=>page.evaluate(([minute,weather])=>{
    Object.assign(walkTest.sky,{held:true,minute,weather});
  },[minute,weather]);
  const guide=async()=>{await page.locator('#guide').tap();await tick()};
  const fits=async()=>assert(await page.locator('#card').evaluate(c=>c.scrollWidth<=c.clientWidth+1));
  const pose=()=>page.evaluate(()=>{
    const {sun,hand,shadeArm,drawer,wax}=walkTest.home.roofWalk.dial;
    return [sun.visible,hand.rotation.y,shadeArm.visible,shadeArm.rotation.y,drawer.position.z,wax.visible];
  });
  await clock(905,'clear');
  await guide();await click('R · Sundial Court');
  await walk([0,-3.6],[15.2,-3.6],[15.2,-5.45]);await lift('R · Observatory');
  await walk([15.2,-2],[-1.46,-2],[-1.46,12.7],[-4.35,12.7],[-4.35,11.29]);
  await shot('arrival');await use();await shot('sunny');
  assert(await page.getByRole('button',{name:'Open the drawer'}).isDisabled());
  // Tap the actual hour engraving using its projected world coordinate.
  const touch=await page.evaluate(()=>{
    const {home,camera}=walkTest;
    const face=home.roofWalk.dial.face;
    const point=face.localToWorld(face.position.clone().set(.645,.645,0)).project(camera);
    return [innerWidth*(point.x+1)/2,innerHeight*(1-point.y)/2];
  });
  await page.touchscreen.tap(...touch);await tick();
  assert.equal((await saved()).roof.dial.marker,15);
  await page.getByRole('slider').press('ArrowLeft');await tick();
  assert.equal((await saved()).roof.dial.marker,14);
  await click('Later');await click('Open the drawer');await tick(26);await shot('seal');
  assert((await pose())[4]>1.41);await close();await tick(23);
  assert((await pose())[4]<.492);assert(!(await saved()).roof.dial.seal);
  await clock(1100,'rain');const rain=await sky();
  await size(390,810);await use();await shot('rain');
  assert(!(await pose())[2]);await click('Light the brass sun',true);await tick(16);
  assert((await pose())[0]);await click('Earlier',true);
  await page.locator('#translate').tap();await tick();await fits();await shot('modelAR');
  await click('متأخر',true);await page.emulateMedia({reducedMotion:'reduce'});
  await click('افتحي الدرج',true);await fits();await shot('drawerAR');
  assert.equal((await pose())[4],.491+.93);
  await size(840,390);await click('خذي الختم الشمعي',true);await fits();await shot('collectedAR');
  assert(!(await pose())[5]);assert((await saved()).roof.dial.seal);assert.deepEqual(await sky(),rain);
  await page.locator('#translate').tap();await close();await page.reload();await ready();
  assert(await page.evaluate(()=>walkTest.book.data.roof.dial.seal));
  await guide();await click('Guest saves');await click('Moon');await close();
  assert(!(await saved()).roof.dial.seal);
  await guide();await click('Guest saves');await click('Rose');await close();
  assert((await saved()).roof.dial.seal);
  await size(930,580);await page.emulateMedia({reducedMotion:'no-preference'});
  // Climb all three flights in the west tower. Take the east stairs back.
  // The bookcase stair occupies the old straight crossing at z = -3.
  await walk([0,12],[-12,12],[-12,3.2],[-20.6,3.2],[-20.6,-3]);
  for(let i=0;i<3;i++){
    await walk([-20.6,-14.9],[-17.86,-14.9],[-17.86,-3]);
    if(i<2)await walk([-20.6,-3]);
  }
  await walk([-12.5,-3],[-12.5,11.4],[-4.35,11.4]);await clock(1300,'clear');
  await use();await click('Light the brass sun');await click('Open the drawer');await tick(21);
  assert(!(await pose())[5]);await click('Close the drawer');await close();
  await walk([-12.5,11.4],[-12.5,23.9],[12.5,23.9],[12.5,-2.7],[17.86,-2.7],[17.86,-14.9]);
  for(let i=0;i<3;i++){
    await walk([20.6,-14.9],[20.6,-3]);
    if(i<2)await walk([17.86,-3],[17.86,-14.9]);
  }
  assert.equal(await page.evaluate(()=>walkTest.p.floor),0);
  console.log('Sundial, two towers, touch, rain, night, Arabic, drawer, guests and reload passed.');
}
