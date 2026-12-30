// Run through scripts/check_maryam_chromium.mjs --recovery.
import assert from 'node:assert/strict';

export async function checkRecovery({page,tick,shot,walk,use,click,close,lift,size,ready,saved}){
  const pose=()=>page.evaluate(()=>{
    const {p,car}=walkTest;
    return [p.x,p.y,p.z,p.floor,car.active];
  });
  const transition=async name=>{
    await page.evaluate(name=>dispatchEvent(new PageTransitionEvent(name,{persisted:true})),name);
    await tick(6);
  };
  const guide=async()=>{await page.locator('#guide').tap();await tick()};
  const court=()=>page.evaluate(()=>{
    const c=walkTest.home.rooms.court,v=document.querySelector('#view');
    return [c.spray.visible,c.streams.visible,v.width*v.height];
  });
  const mirror=()=>page.evaluate(()=>walkTest.home.rooms.salon.surface.material.map.image.width);
  // Make the page go away with a movement key held. Neither simulation
  // time nor stale input should carry over from the background.
  await page.keyboard.down('w');await tick(5);
  const before=await pose();
  await transition('pagehide');await transition('pageshow');
  assert.deepEqual(await pose(),before);await page.keyboard.up('w');
  await size(1240,800);await walk([0,30]);
  assert.deepEqual(await court(),[true,true,992000]);
  await guide();await click('Lighter effects · Off',true);await shot('lighter');await close();
  const [spray,water,pixels]=await court();
  assert(!spray&&water&&pixels>800000&&pixels<=820000);
  assert((await saved()).lightEffects);
  await size(900,540);await walk([0,12],[0,-3.6],[15.2,-3.6],[15.2,-5.45]);
  await use();await click('R · Observatory');await tick(80);
  const moving=await pose();assert(moving[1]>0&&moving[1]<14.4&&moving[4]);
  await transition('pagehide');assert.deepEqual(await pose(),moving);
  await transition('pageshow');assert((await pose())[1]>moving[1]);
  await page.reload();await ready();assert.deepEqual(await pose(),[0,0,11.64,0,false]);
  assert(await page.evaluate(()=>walkTest.book.data.lightEffects));
  await walk([0,-3.6],[15.2,-3.6],[15.2,-5.45]);await lift('1 · Rose Bridge');
  await walk([15.2,-3.6],[11.7,-3.6],[11.7,11.69],[14.41,11.69],[16.43,12.43]);
  await use();await tick(8);await shot('mirror224');assert.equal(await mirror(),224);
  await click('Turn the frame');await tick(22);
  const atMirror=await pose();
  const step=await page.evaluate(()=>walkTest.ui.editor.salon.stage);
  await page.evaluate(()=>{
    const gl=document.getElementById('view').getContext('webgl2');
    window.loss=gl.getExtension('WEBGL_lose_context');loss.loseContext();
  });
  const notice=page.locator('#recover3d');
  await notice.waitFor();await tick(10);await shot('lost');
  assert.deepEqual(await pose(),atMirror);
  await page.evaluate(()=>loss.restoreContext());
  await notice.waitFor({state:'detached'});await tick(4);
  assert.deepEqual(await pose(),atMirror);
  assert.equal(await page.evaluate(()=>walkTest.ui.editor.salon.stage),step);
  await shot('restored');assert.equal(await mirror(),224);
  await click('It’s okay to pause and start again.');await tick(12);await close();
  await guide();await click('Lighter effects · On');await close();
  await use();await shot('mirror512');assert.equal(await mirror(),512);await close();
  // Abort one required module, exercise the real Retry button, and verify
  // we only have one working controller after the fresh load.
  await page.route('**/house/nursery.mjs',r=>r.abort(),{times:1});
  await page.reload();const retry=page.locator('#loading button');await retry.waitFor();
  await shotLoading();
  await retry.tap();await page.waitForFunction(()=>window.walkTest);await ready();
  await walk([0,10]);assert.equal(await page.locator('#view').count(),1);
  assert.equal((await saved()).lightEffects,false);
  console.log('Suspended controls and lift, reload, interrupted startup, WebGL mirror restore and both effects levels passed.');
  async function shotLoading(){
    await page.screenshot({type:'jpeg',quality:80,path:(process.env.HOUSE_PICTURES||'test-results/maryam')+'/retry.jpg'});
    console.log('Rendered retry');
  }
}
