// Run through scripts/check_maryam_chromium.mjs --salon.
import assert from 'node:assert/strict';
export async function checkSalon({page,tick,shot,walk,use,click,close,lift,size,ready,saved}){
  const tap=async id=>{await page.locator('#'+id).tap();await tick(2)};
  const stairs=()=>walk([0,12],[6.25,12],[6.25,-4.36],[11.7,-4.36],[11.7,11.69]);
  const toMirror=()=>walk([14.41,11.69],[16.43,12.43]);
  const toBoard=()=>walk([21.24,12.43]);
  const fit=async()=>assert(await page.locator('#card').evaluate(c=>c.scrollWidth<=c.clientWidth+1));
  const state=async()=>(await saved()).salon;
  const pose=()=>page.evaluate(()=>{
    const {home,ui,p,sky}=walkTest,m=home.rooms.salon;
    return {slide:m.drawer.position.z,keepsake:m.keepsake.visible,angle:m.bezel.rotation.z,slips:m.slips.filter(x=>x.g.visible).length,
      pins:m.cards.filter(x=>x.g.visible&&x.pin.visible).length,lit:m.lamp.visible,
      stage:ui.editor.salon?.stage,where:[p.x,p.y,p.z,p.floor,sky.minute,sky.weather]};
  });
  const touch=async name=>{
    const xy=await page.evaluate(name=>{
      const {home,camera}=walkTest;
      const m=home.rooms.salon.targets.find(t=>t.userData.command===name);
      m.updateWorldMatrix(true,false);camera.updateMatrixWorld();
      const v=m.getWorldPosition(m.position.clone()).project(camera);
      return [innerWidth*(1+v.x)/2,innerHeight*(1-v.y)/2];
    },name);
    await page.touchscreen.tap(...xy);await tick(2);
  };
  await tap('guide');await click('Rose window');await click('Courage · Unlit');await click('Show the way');
  await stairs();await tick(25);await shot('gallery');await toMirror();await tick(21);
  const where=(await pose()).where;
  await use();await shot('mirror');await fit();assert((await pose()).lit);
  const closed=await pose();assert(!closed.keepsake);
  await touch('drawer');await tick(4);
  const halfOpen=await pose();assert(halfOpen.slide>closed.slide&&halfOpen.slide<closed.slide+.541);
  await tick(11);await shot('emptyDrawer');await click('Close the drawer');await tick(18);
  assert.equal((await pose()).slide,closed.slide);
  await click('Turn a little');await click('Dim the lamps');await shot('angle');
  assert(!(await pose()).lit);await touch('light');assert((await pose()).lit);
  await page.getByRole('button',{name:'Turn the frame',exact:true}).press('Enter');await tick(9);
  const mid=await pose();assert(mid.angle>0&&mid.angle<2&&mid.slips>0&&mid.slips<3);
  await shot('turn');await tick(16);assert.equal((await pose()).slips,3);await shot('slips');
  await touch('slip1');await shot('reply');
  assert.deepEqual((await state()).draft,{friend:0,line:1});assert.deepEqual((await pose()).where,where);
  await click('Walk to pinboard');await toBoard();await use();await shot('board');
  await touch('pin');await tick(6);assert.equal((await pose()).stage,'pin');await shot('pin');
  await tick(17);assert.equal((await pose()).stage,'kept');await shot('kept');
  assert.deepEqual((await state()).pins,[1,-1,-1]);assert((await state()).courage);
  await click('See all pins');await tick(3);await shot('savedBoard');await touch('read0');
  await click('See all pins');await click('Walk to the mirror');
  await walk([16.43,12.43]);await size(390,810);await tap('use');await click('Noor',true);
  // Use a second real wardrobe combination in the temporary guest context.
  await page.evaluate(()=>{walkTest.avatar.style={...walkTest.avatar.style,look:'lilac',hat:'crown'}});
  await tap('translate');await tick(4);await shot('newLook');await fit();
  await click('افتحي درج التسريحة',true);await tick(18);await fit();await shot('pinDrawerAR');
  assert((await pose()).keepsake);await touch('shut');await tick(14);assert.equal((await pose()).stage,'glass');
  await touch('frame');await tick(24);await fit();await shot('slipsAR');
  await touch('slip2');await fit();await shot('replyAR');await close();
  await walk([16.43,14.76],[11.7,14.76],[11.7,-4.36]);
  await page.reload();await ready();assert.deepEqual((await state()).draft,{friend:1,line:2});
  await tap('lang');
  await walk([0,-3.6],[15.2,-3.6],[15.2,-5.45]);await lift('1 · Rose Bridge');
  await walk([15.2,-4.36],[11.7,-4.36],[11.7,14.76],[19.46,14.76],[21.24,12.43]);
  await tap('use');await tap('translate');await shot('boardAR');await fit();assert.equal((await pose()).pins,1);
  await page.emulateMedia({reducedMotion:'reduce'});await click('ثبّتي رسالتي',true);
  assert.equal((await pose()).stage,'kept');assert.equal((await pose()).pins,2);
  await click('كل الدبابيس',true);await touch('read0');await shot('savedAR');await fit();
  await tap('translate');await close();
  await size(844,390);await tap('guide');await click('Rose window');await click('Courage · Lit');await shot('roseSalon');await close();
  await tap('guide');await click('Guest saves');await click('Moon');await close();
  await use();assert.equal((await pose()).pins,0);await close();
  await tap('guide');await click('Guest saves');await click('Rose');await close();
  await use();assert.equal((await pose()).pins,2);await close();
  await walk([16.43,12.43]);await use();await click('Open vanity drawer');
  assert.equal((await pose()).stage,'drawer');await shot('pinDrawer');await click('Close the drawer');
  assert.equal((await pose()).stage,'glass');await click('Hana');await click('Turn the frame',true);
  assert.equal((await pose()).slips,3);await fit();await shot('wideSlips');await touch('slip1');
  await click('Walk to pinboard');await toBoard();await use();await click('Pin my message');
  await click('See all pins');await shot('complete');await fit();await close();
  await page.reload();await ready();assert.deepEqual((await state()).pins,[1,2,1]);assert.equal((await state()).draft,null);
  await stairs();await toMirror();await toBoard();await use();await touch('read2');
  await size(320,650);await tick(3);await shot('later');await fit();await click('See all pins');
  assert.equal((await pose()).pins,3);
  console.log('Confidence Salon passed stairs, lift, two doors, keyboard, 3D touch, pinning, Arabic, guest isolation, reduced motion and reload.');
}
