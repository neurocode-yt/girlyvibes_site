// Run through scripts/check_maryam_connected.mjs --rain or --rainFP.
// Keep all movement in the normal valley/house controllers. Only delay the
// companion's following steps to reproduce a long queue at the bridge.
import assert from 'node:assert/strict';

export async function checkRain({page,tick,shot,walk,host,first,serve}){
  const press=async key=>{await page.keyboard.press(key);await tick(2)};
  const touch=async name=>{await host.getByRole('button',{name,exact:true}).tap();await tick(12)};
  const distance=()=>page.evaluate(()=>{
    const {p,cat}=hallTest,a=cat.root.position;
    return Math.hypot(p.x-a.x,p.y+.04-a.y,p.z-a.z);
  });
  const visit=()=>page.evaluate(()=>{
    const {avatar,friend,book,p}=hallTest;
    return [p.floor,avatar.firstPerson,friend.following,book.data.items.tray.held];
  });
  const outside=()=>page.evaluate(()=>{
    const {sky,inHouse,riding,firstPerson,sensitivity,sound}=valleyTest.state;
    return [inHouse,riding,firstPerson,sky.weather,sky.held,sky.minute,sky.day,sensitivity,sound,window.rainCount];
  });
  await tick(10);
  assert.deepEqual(await outside(),[true,false,first,'rain',true,1305,2,83,false,first?2600:650]);
  await walk([0,34.4]);await press('e');
  for(const name of ['Ring the bell','Visit the bike stand','Lower the stand','Open the saddle pouch',
    'Take the ribbon','Choose a lantern','Mint lantern'])await touch(name);
  assert.equal(await page.evaluate(()=>hallTest.book.data.gate.ribbon),'east');
  await shot('wave');await press('Escape');
  assert(await page.evaluate(()=>!hallTest.audio.enabled&&!hallTest.audio.context));
  await walk([0,12],[0,-3.6],[15.2,-3.6],[15.2,3],[18,3],[18,8.8],[15.6,8.8]);
  await press('e');await touch('Carry the tray');await shot('tray');
  assert(await page.evaluate(()=>hallTest.book.data.items.tray.held));
  if(serve){
    await walk([19,8.8],[19,13.39]);await tick(16);
    const before=await visit();
    await press('e');await tick(14);await shot('linked-arch');
    const [x,y]=await page.evaluate(()=>{
      const {home,camera}=hallTest,t=home.rooms.arch.hits.targets[2];
      const v=t.node.localToWorld(t.point.clone()).project(camera);
      return [innerWidth*(1+v.x)/2,innerHeight*(1-v.y)/2];
    });
    await page.touchscreen.tap(x,y);await tick(3);
    await host.frameLocator('iframe').locator('.mk-book').waitFor({timeout:30000});
    await shot('linked-cooking');await touch('Back to Maryam’s House');
    assert.deepEqual(await visit(),before);
    assert.deepEqual(await outside(),[true,false,first,'rain',true,1305,2,83,false,first?2600:650]);
    await walk([19,8.8]);
    console.log('Returned to the service arch with the same linked visitor, tray, kitten, camera, weather and clock.');
  }
  await walk([18,8.8],[18,3],[15.2,3],[15.2,-5.45]);
  await press('e');await touch('R · Observatory');await tick(210);
  assert(await page.evaluate(()=>!hallTest.car.active&&hallTest.p.floor===3));
  await walk([15.2,-3.6],[17.86,-3.6],[17.86,11],[12.5,11],[12.5,23.87]);
  await tick(18);await page.evaluate(()=>window.holdPet=true);
  await walk([0,23.87]);assert((await distance())>10);
  await page.evaluate(()=>window.holdPet=false);await tick(56);
  assert((await distance())<1.12);
  assert.deepEqual(await visit(),[3,first,true,true]);await shot('bridge');
  await walk([-12.5,23.87],[-12.5,11],[-17.86,11],[-17.86,-2.65]);
  for(let floor=2;floor>=0;floor--){
    if(floor===1){
      await walk([-17.86,-16.22]);
      // Aim away from the back wall, so a normal camera arm would be outside.
      await page.evaluate(()=>hallTest.p.yaw=Math.PI);await tick(5);
      assert.deepEqual(await visit(),[2,true,true,true]);
      assert(await page.evaluate(()=>hallTest.camera.position.z-valleyTest.site.z>-16.5));
      await shot('wall');
    }
    await walk([-17.86,-14.96],[-20.6,-14.96],[-20.6,-2.65],[-17.86,-2.65]);
    assert.equal(await page.evaluate(()=>hallTest.p.floor),floor);
  }
  await walk([-17.86,3.15],[-12.5,3.15],[-12.5,-3.6],[0,-3.6],[0,12]);await tick(14);
  assert.deepEqual(await visit(),[0,first,true,true]);assert((await distance())<1.12);
  await shot('home');await walk([0,37.14]);
  assert(await page.evaluate(()=>document.getElementById('house-controls').hidden));
  assert.deepEqual(await outside(),[false,false,first,'rain',true,1305,2,83,false,2600]);
  await press('b');await page.keyboard.down('w');await tick(42);await page.keyboard.up('w');
  assert.deepEqual(await outside(),[false,true,first,'rain',true,1305,2,83,false,2600]);
  assert(await page.evaluate(()=>valleyTest.state.z>valleyTest.site.gate+5));
  console.log('Rainy night, gate, tray, delayed kitten, wall recovery and return by bicycle passed in '+(first?'first':'third')+' person.');
}
