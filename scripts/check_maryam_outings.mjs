import assert from 'node:assert/strict';

export async function checkOutings({page,tick,shot,walk,use,click,close,lift,size,ready,saved},theatre){
  const at=async id=>assert.equal(await page.evaluate(()=>walkTest.ui.step),id);
  const fit=async()=>assert(await page.locator('#card').evaluate(el=>el.scrollWidth<=el.clientWidth+1));
  const lang=async()=>{await page.locator('#translate').tap();await tick();await fit()};
  const guest=async name=>{await page.locator('#guide').tap();await click('Guest saves');await click(name);await close()};
  const tap=async id=>{
    const pt=await page.evaluate(id=>{
      const {home,camera,ui}=walkTest;
      const {node,point}=home.rooms.outings.hits[ui.step].targets.find(t=>t.id===id);
      camera.updateMatrixWorld();
      const v=node.localToWorld(point.clone()).project(camera);
      return [(v.x+1)*innerWidth/2,(1-v.y)*innerHeight/2];
    },id);
    await page.touchscreen.tap(...pt);await tick(26);
  };
  const descend=async()=>{
    await walk([0,-3.6],[15.2,-3.6],[15.2,-5.45]);await lift('B · Garden vaults');
    await walk([15.2,-3.6],[0,-3.6],[0,8.69],[-17.35,8.69]);
  };
  await size(1152,720);
  if(theatre){
    await descend();await use();await at('poster');await close();
    await walk([-17.35,11.45]);await use();await at('theatre');await shot('theatre-arrive');
    await click('Find ticket booth');
    await walk([-17.35,8.69],[-20.79,8.69]);await use();await at('tickets');await shot('theatre-ticket');
    await tap('tear');assert((await saved()).theatre.torn);await shot('theatre-stub');
    await click('Find my seat');await walk([-17.35,8.69],[-17.35,11.45]);await use();await at('theatre');
    await tap('seat');assert((await saved()).theatre.down);await shot('theatre-fold');
    await click('Sit in A03');await tick(10);await shot('theatre-seat');
    await click('Look at the screen');await tap('drape');assert((await saved()).theatre.open);
    await shot('theatre-blur');await tap('dial');assert.equal((await saved()).theatre.focus,1);await click('Turn focus dial');await tick(12);
    assert(await page.evaluate(()=>walkTest.home.rooms.outings.theatre.lantern.visible));
    await shot('theatre-focused');await click('Stand up');await use();await shot('theatre-house');
    await tap('dial');assert.equal((await saved()).theatre.focus,3);await click('Turn left');await tick(10);
    await size(768,1024);await fit();await shot('theatre-tablet');await close();
    await walk([-13.48,11.45],[-13.48,13.82],[-8.88,13.82],[0,13.82]);
    await guest('Moon');assert(!(await saved()).theatre.torn);
    await guest('Rose');assert((await saved()).theatre.open);
    await page.reload();await ready();await descend();await walk([-17.35,11.44]);await use();
    assert.equal((await saved()).theatre.focus,2);await page.emulateMedia({reducedMotion:'reduce'});
    await size(390,810);await lang();await shot('theatre-ar');
    await click('أغلقي الستائر',true);await click('اطوي المقعد',true);
    assert(!(await saved()).theatre.down);await click('أنزلي المقعد',true);await click('اجلسي في A03',true);
    await size(844,390);await fit();await shot('theatre-seat-ar');await close();
    await walk([-17.35,8.69],[-20.86,8.69]);await use();await click('أعيدي التذكرة',true);
    assert(!(await saved()).theatre.torn);await lang();await close();
    await walk([0,8.69],[0,-3.6],[15.2,-3.6],[15.2,-5.45]);await lift('G · Grand Hall');
    console.log('Ticket tear and return, folding seat, curtains, dial, both aisles, poster, reload and Arabic reduced motion passed.');
    return;
  }
  const counter=()=>walk([0,15],[0,29.46],[-15.55,29.46],[-15.55,27.41]);
  await page.locator('#guide').tap();await click('G · Pookie Boba Café');await counter();
  await tick(15);await shot('cafe-approach');await use();await at('cafe');await shot('cafe-counter');
  await click('Star');await click('Taro');assert(!await page.getByText('Pour tea',{exact:true}).count());
  await tap('cup0');assert.equal((await saved()).cafe.cup,0);await tap('tea1');
  const pour=page.getByRole('button',{name:'Pour tea',exact:true});
  const b=await pour.boundingBox();await page.mouse.move(b.x+b.width/2,b.y+b.height/2);
  await page.mouse.down();await tick(9);await page.waitForTimeout(260);await shot('cafe-pour');await page.mouse.up();await tick(6);
  const level=await page.evaluate(()=>walkTest.ui.editor.roomView.fill);
  assert(level>.3&&level<.6);assert(!(await saved()).cafe.full);
  await pour.press('Enter');await tick(26);assert((await saved()).cafe.full);
  await click('Honey pearls');assert(!await page.getByText('Press the seal',{exact:true}).count());
  await tap('pearls0');assert.equal((await saved()).cafe.pearls,0);await shot('cafe-pearls');
  await click('Press the seal');await tick(6);await shot('cafe-seal');await tick(18);
  assert((await saved()).cafe.sealed);await shot('cafe-ready');await tap('carry');
  assert((await saved()).cafe.carry);await walk([-15.55,29.43]);
  await page.evaluate(()=>{walkTest.p.yaw=-1.1});await tick(25);await shot('cafe-carry');
  await walk([-19,29.43]);
  await use();await at('table1');await shot('cafe-wrong');assert((await saved()).cafe.carry);await close();
  await guest('Moon');assert(!(await saved()).cafe.carry);await guest('Rose');assert((await saved()).cafe.carry);
  await page.reload();await ready();assert((await saved()).cafe.carry);await size(768,1024);
  await walk([0,15],[0,29.52],[-12.1,29.52]);await use();await at('table2');await fit();await shot('cafe-tablet');
  await tap('serve');assert((await saved()).cafe.served);await size(1152,720);await shot('cafe-served');await close();
  await walk([-15.55,29.52],[-15.55,27.42]);await use();await click('Take another order');await page.emulateMedia({reducedMotion:'reduce'});
  await size(390,810);await lang();await shot('cafe-ar');
  for(const name of ['زهرة','فراولة','اسكبي الشاي','لؤلؤ العسل','اضغطي الختم'])await click(name,true);
  await size(844,390);await fit();await shot('cafe-ready-ar');await click('خذي الكوب',true);
  await walk([-15.55,29.5],[-19,29.5]);await use();await at('table1');await click('قدّمي الكوب على الصحن',true);
  await shot('cafe-served-ar');await lang();await close();await page.reload();await ready();
  const end=(await saved()).cafe;assert(end.served&&!end.carry&&end.order===1);
  await size(1152,720);await counter();await use();await at('cafe');
  for(const label of ['Take another order','Star','Matcha','Pour tea','Black pearls','Press the seal','Pick up cup'])await click(label);
  await walk([-15.55,32.72]);await use();await at('table3');await tap('serve');
  assert((await saved()).cafe.served);await shot('cafe-matcha');await close();
  console.log('Sleeves, teas, hold and keyboard pour, pearls, seal, carry, wrong table, service, reload, guests and Arabic touch passed.');
}
