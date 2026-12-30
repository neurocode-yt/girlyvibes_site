import assert from 'node:assert/strict';

export async function checkFestive(ctx){
  const {page,tick,shot,walk,use,click,close,lift,size,ready,saved}=ctx;
  const fits=async()=>assert(await page.locator('#card').evaluate(b=>b.scrollWidth<=b.clientWidth+1));
  const lang=async()=>{await page.locator('#translate').tap();await tick(2);await fits()};
  const guest=async name=>{await page.locator('#guide').tap();await click('Guest saves');await click(name);await close()};
  const tap=async(id,frames=18)=>{
    const pt=await page.evaluate(id=>{
      const {home,ui,camera}=walkTest;
      const {node,point}=home.rooms.festive.hits[ui.step].targets.find(t=>t.id===id);
      camera.updateMatrixWorld();
      const v=node.localToWorld(point.clone()).project(camera);
      return [(1+v.x)*innerWidth/2,(1-v.y)*innerHeight/2];
    },id);
    await page.touchscreen.tap(...pt);await tick(frames);
  };
  const ride=async name=>{await walk([15.2,-3.6],[15.2,-5.45]);await lift(name);await walk([15.2,-3.6])};
  await size(1050,640);
  if(process.argv.includes('--style')){
    const {checkStyle}=await import('./check_maryam_style.mjs');
    await checkStyle({...ctx,fits,lang,guest,tap,ride});return;
  }
  if(process.argv.includes('--bows')){
    async function stamp(n){
      await use();assert.equal(await page.evaluate(()=>walkTest.ui.step),'seal'+n);
      if(n===0)await shot('brass-bow');
      await tap('stamp');assert((await saved()).ball.bows&(1<<n));await close();
    }
    await walk([0,-3.6],[-10.3,-3.6]);await stamp(1);
    await ride('B · Garden vaults');await walk([10.3,-3.6]);await stamp(0);
    await ride('1 · Rose Bridge');await walk([11.6,-3.6],[11.6,-6.42],[10.3,-6.42]);await stamp(2);
    await walk([11.6,-6.42],[11.6,-3.6]);await ride('2 · My Suite');
    await walk([-9.03,-3.6],[-9.03,-6.47],[-10.3,-6.47]);await stamp(3);
    await walk([-9.03,-6.47],[-9.03,-3.6]);await ride('R · Observatory');
    await walk([12.45,-3.6],[12.45,-7.52],[8,-7.52]);await stamp(4);
    await walk([8,-2.8],[-12.56,-2.8],[-12.56,-7.09]);await use();
    await click('See the dollhouse');await click('Open the little house');await tick(30);
    const chair=await page.evaluate(()=>{
      const {camera,home}=walkTest;camera.updateMatrixWorld();
      const v=home.roofWalk.clock.littleChair.localToWorld(new THREE.Vector3(0,.97,0)).project(camera);
      return [(1+v.x)*innerWidth/2,(1-v.y)*innerHeight/2];
    });
    await page.touchscreen.tap(...chair);await tick(15);await shot('tiny-chair');
    assert.equal((await saved()).ball.chair,1);
    await click('Visit the ballroom');await walk([-12.56,-2.8],[15.2,-2.8]);await ride('G · Grand Hall');
    await walk([0,-3.6],[0,-9.4],[6.7,-9.4]);await use();await click('Seated rhythm');await shot('turned-chair');
    assert(await page.evaluate(()=>walkTest.home.rooms.festive.ball.seat.rotation.y===walkTest.home.roofWalk.clock.littleChair.rotation.y));
    await close();await guest('Moon');assert.equal((await saved()).ball.bows,0);
    await guest('Rose');await page.reload();await ready();assert.equal((await saved()).ball.chair,1);
    console.log('Five physical bow stamps, dollhouse chair and matching ballroom chair passed.');return;
  }
  await walk([0,-3.6],[6.7,-3.6],[6.7,-4.64]);await use();await shot('ball-doors');
  await tap('door');await tick(15);assert((await saved()).ball.open);await shot('ball-entry');
  await click('Walk to the dance floor');await walk([6.7,-9.39]);await use();await shot('ball-room');
  await click('Pull curtain cord');await tick(23);await click('Arrange flowers');await click('Roses');
  await tap('vase1');await click('Violets');assert.deepEqual((await saved()).ball.flowers,[0,2]);
  await shot('ball-garden');await click('Back to the ballroom');await click('Start party');
  const places=async()=>page.evaluate(()=>walkTest.book.data.ball.places);
  const guests=async()=>page.evaluate(()=>walkTest.home.rooms.festive.ball.tables.seats.map(p=>p.guest.visible));
  await tick(4);assert.deepEqual(await guests(),[true,true]);await shot('party-room');
  await tap('welcome0');await shot('party-noura');
  assert.equal(await page.evaluate(()=>walkTest.ui.editor.roomView.view),'teaParty');
  await tap('cup0');await shot('party-pour');await tap('plate0');assert.equal((await places())[0].drink,0);
  assert.equal((await places())[0].sweet,0);
  assert.equal(await page.getByRole('button',{name:'Serve Noura'}).count(),0);
  await tap('plate0');await tap('welcome0');await shot('party-sip');
  assert((await places())[0].served);await tick(33);
  await click('Layla',true);await size(390,810);await lang();await page.emulateMedia({reducedMotion:'reduce'});
  await tap('cup1');await tap('cup1');await tap('plate1');await fits();await shot('party-layla-ar');
  await click('قدّمي الضيافة إلى ليلى',true);await tick(3);await shot('party-hearts-ar');
  assert((await places()).every(t=>t.served));
  assert(await page.evaluate(()=>walkTest.home.rooms.festive.ball.tables.seats.every(p=>p.arm.rotation.x===0&&p.thanks.visible)));
  await lang();await click('Back to the ballroom');await click('End party');await tick(2);assert.deepEqual(await guests(),[false,false]);
  await click('Set the tea tables');await click('Set a fresh place');await click('Rose milk');
  await click('Berry cake');await click('Start party');await click('Serve Layla');await click('Back to the ballroom');
  await size(1050,640);await page.emulateMedia({reducedMotion:'no-preference'});
  await click('Three steps');await tick(7);await shot('ball-tiles');
  await click('Tile 2');assert(!(await saved()).ball.ribbon);
  await tap('tile0',5);
  const ring=()=>page.evaluate(()=>walkTest.home.rooms.festive.ball.echo.visible);
  assert(await ring());await shot('party-step');await tick(16);assert(!await ring());
  await tap('tile2');await tap('tile1');assert((await saved()).ball.ribbon);
  await shot('ball-won');await click('Quiet route to the library');
  await walk([0,-9.39],[0,-13.6],[-12,-13.6],[-15.9,-13.6]);await use();
  assert.equal(await page.evaluate(()=>walkTest.ui.step),'library');await close();
  await walk([0,-13.6],[0,-9.39],[6.7,-9.39]);await guest('Moon');
  assert(!(await saved()).ball.ribbon);assert((await places()).every(t=>!t.served&&t.drink===-1));
  await use();await size(390,810);await lang();
  await page.emulateMedia({reducedMotion:'reduce'});await click('الإيقاع جلوسًا',true);
  await shot('ball-ar');await click('البلاطة 1',true);assert(!await ring());await size(844,390);await fits();await shot('ball-wide');
  await click('البلاطة 3',true);await click('البلاطة 2',true);assert((await saved()).ball.ribbon);
  await lang();await close();await guest('Rose');await use();await size(768,1024);await fits();await shot('ball-tablet');
  await click('Slide doors shut');await close();await page.reload();await ready();
  const s=(await saved()).ball;assert(s.party&&s.ribbon&&!s.open&&s.curtain);
  assert.deepEqual(s.flowers,[0,2]);assert(s.places.every(t=>t.served));
  console.log('Dance, seated rhythm, flowers, doors, library walk, touch, guests, reload and reduced motion passed.');
}
