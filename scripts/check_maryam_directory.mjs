// Run using scripts/check_maryam_chromium.mjs --directory.
import assert from 'node:assert/strict';
export async function checkDirectory({page,tick,shot,walk,use,click,close,lift,size,ready,saved}){
  const tap=async id=>{await page.locator('#'+id).tap();await tick(2)};
  const fit=async()=>assert(await page.locator('#card').evaluate(c=>c.scrollWidth<=c.clientWidth+1));
  const desk=()=>walk([0,12.16],[-3.69,12.16]);
  const pose=()=>page.evaluate(()=>{
    const {home,p,ui}=walkTest,{surface,stamp,lens}=home.rooms.directory;
    const v=ui.editor.directory;
    return {width:surface.scale.x,stamp:stamp.position.y,lens:lens.visible,where:[p.x,p.y,p.z],
      selected:v?.selected,floor:v?.floor,stage:v?.stage,petal:v?.petal};
  });
  const touch=async action=>{
    const xy=await page.evaluate(action=>{
      const {home,camera}=walkTest;
      const t=home.rooms.directory.targets.find(t=>t.userData.action===action);
      camera.updateMatrixWorld();const v=t.getWorldPosition(t.position.clone()).project(camera);
      return [(1+v.x)*innerWidth/2,(1-v.y)*innerHeight/2];
    },action);
    await page.touchscreen.tap(...xy);await tick(2);
  };
  await desk();await tick(15);await shot('deskMap');await use();
  const before=(await pose()).where;
  await page.getByRole('button',{name:'Unroll the directory',exact:true}).press('Enter');await tick(7);
  assert((await pose()).width>0&&(await pose()).width<1);await shot('roll');
  await tick(14);assert.equal((await pose()).width,1);await shot('groundMap');
  await touch('level2');assert.equal((await pose()).floor,1);
  await touch('stop1');assert.equal((await pose()).selected,'salon');await shot('firstMap');
  await touch('press');await tick(2);assert((await pose()).stamp>.2);await shot('pressing');await close();
  assert(!(await saved()).stamp);
  await use();await click('Unroll the directory');await tick(18);
  await click('1 · Rose Bridge');await click('15 · Confidence Salon');
  await page.getByRole('button',{name:'Stamp destination',exact:true}).press('Enter');await tick(9);
  await shot('waxMap');await tick(12);assert.equal((await saved()).stamp,'salon');
  assert.deepEqual((await pose()).where,before);await shot('markedMap');
  await click('Follow my stamp');await tick(3);assert.deepEqual((await pose()).where,before);
  await walk([-6.25,12.16],[-6.25,-4.31],[11.7,-4.31],[11.7,11.69],[14.41,11.69],[16.43,12.43]);
  await use();assert.equal(await page.evaluate(()=>walkTest.ui.step),'salon');await close();
  await page.reload();await ready();await size(390,810);await desk();await tap('use');await tap('translate');
  await click('افتحي خريطة الطوابق',true);await tick(20);await shot('mapAR');await fit();
  assert.equal((await pose()).selected,'salon');await touch('petal1');
  assert.equal((await pose()).petal,1);await shot('unlitAR');await fit();
  const data=await saved();const previous=await page.evaluate(()=>{
    const s=walkTest.book.data,prev=structuredClone(s);
    // A transient guest fixture exercises all actual badge conditions, without saving.
    s.charm='suite';s.salon.courage=true;s.post.replies=[true];s.loft.print=true;
    s.roof.pattern=true;s.fitting.sketch={dress:2,trim:1,scarf:true,mode:'braid',length:1,count:3,clasp:0};s.bow=true;s.nursery.square=1;
    walkTest.ui.refresh();return prev;
  });
  await shot('lens');await fit();
  assert.equal(await page.locator('.petal-picker .earned').count(),8);
  await page.evaluate(s=>{Object.assign(walkTest.book.data,s);walkTest.ui.refresh()},previous);
  await tap('translate');
  for(const [i,label] of ['School','Courage','Friendship','Making','Calm','Style','Curiosity','Care'].entries()){
    await page.locator('.petal-picker button').filter({hasText:label}).tap();await tick(2);
    assert.equal((await pose()).petal,i);assert((await pose()).lens);
  }
  await click('See the whole map',true);await shot('allPetals');
  await tick();
  assert.deepEqual((await saved()).salon,data.salon);
  await page.emulateMedia({reducedMotion:'reduce'});await touch('level4');
  assert.equal((await pose()).floor,3);await touch('stop4');
  assert.equal((await pose()).selected,'lanterns');await tap('translate');
  await click('اختمي الوجهة',true);assert.equal((await pose()).stage,'stamped');
  await shot('roofMapAR');await fit();await size(844,390);await shot('wideMap');await fit();
  await tap('translate');await close();await tap('guide');await click('Guest saves');await click('Moon');await close();
  await use();await click('Unroll the directory');assert.equal((await pose()).floor,0);
  await click('B · Garden vaults');await click('Stamp destination');await shot('vaultMap');await close();
  await tap('guide');await click('Guest saves');await click('Rose');await close();
  assert.equal((await saved()).stamp,'lanterns');await size(768,1024);await use();await click('Unroll the directory',true);
  await click('2 · My Suite',true);await touch('stop1');assert.equal((await pose()).selected,'bed');await fit();await shot('suiteMap');
  await close();assert.equal((await saved()).stamp,'lanterns');
  console.log('Grand Hall paper directory, 3D taps, keyboard, interrupted stamp, guided Salon walk, guest stamps, tablet, phone, Arabic and isolated eight-petal display passed.');
}
