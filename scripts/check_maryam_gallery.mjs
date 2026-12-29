import assert from 'node:assert/strict';
export async function checkGallery({page,tick,walk,lift,click,use,shot,close,saved,ready,size},firstVisit){
  const guide=async()=>{await page.keyboard.press('m');await tick()};
  const check=async()=>{
    assert(await page.locator('#card').evaluate(c=>c.scrollWidth<=c.clientWidth+1&&
      [...c.querySelectorAll('button')].every(b=>b.offsetWidth>=44&&b.offsetHeight>=44)));
  };
  const tap=async id=>{
    const [x,y]=await page.evaluate(id=>{
      const {home,camera,ui}=walkTest;
      const {node,point}=home.rooms.gallery.hits[ui.step].targets.find(t=>t.id===id);
      camera.updateMatrixWorld();
      const pos=node.localToWorld(point.clone()).project(camera);
      return [(1+pos.x)*innerWidth/2,(1-pos.y)*innerHeight/2];
    },id);
    assert(x>0&&y>0,id+' visible');
    await page.touchscreen.tap(x,y);await tick(4);
  };
  const route=(x,z)=>page.evaluate(async([x,z])=>{
    const {routeField}=await import('./directions.mjs');
    const {p,plan}=walkTest,seek=routeField(plan,p.floor,x,z,1);
    for(let i=0;i<300;i++){
      if(Math.hypot(p.x-x,p.z-z)<.36){walkTest.to(x,z);return}
      walkTest.to(...seek(p));
    }
    throw Error('No route to '+[x,z]);
  },[x,z]);
  const enter=async id=>{
    await route(id==='dream'?-6.5:6.5,-12.79);await use();
    assert.equal(await page.evaluate(()=>walkTest.ui.step),id);
    await tick(13);
  };
  const upstairs=async level=>{await route(15.2,-5.45);await lift(level)};
  const switchTo=async who=>{await guide();await click('Guest saves');await click(who);await close()};
  await size(1100,710);await walk([0,12.2],[-3.7,12.2]);await use();
  await click('Plan my visit');await click('Make something');await click('Lilac sky');
  await click(firstVisit?'Garden kitten · Free':'My kitten');
  await check();await shot('welcome');await click('Start my walk');
  const pref={goal:'dream',window:'lilac',guide:'kitten'};
  assert.deepEqual((await saved()).welcome,pref);
  assert(await page.evaluate(()=>walkTest.friend.following));
  await upstairs('1 · Rose Bridge');await enter('dream');await shot('atelier');
  assert.equal(await page.evaluate(()=>walkTest.friend.following),!firstVisit);
  await tap('mat');await tick(16);assert((await saved()).dream.open);
  await tap('book');await check();await click('Butterfly · Lilac');
  await shot('cut');await tap('dot0');await tap('dot1');
  assert.equal((await saved()).dream.cut,2);
  await close();await page.reload();await ready();await upstairs('1 · Rose Bridge');await enter('dream');
  assert.equal((await saved()).dream.cut,2);
  await tap('dot2');await tap('cell4');
  assert.deepEqual((await saved()).dream.draft,[{pattern:8,cell:4,turn:0}]);
  await click('Sketchbook · 15 ideas');await click('Daisy · Coral');
  for(const i of [1,2,3])await click('Cut '+i);
  await click('Place 7');await click('Rotate');await click('Send to back');
  const parts=(await saved()).dream.draft;
  assert.deepEqual(parts,[{pattern:0,cell:6,turn:1},{pattern:8,cell:4,turn:0}]);
  await shot('layers');await click('Frame a copy');await tick(12);await shot('framed');
  assert.deepEqual((await saved()).dream.print,parts);
  await click('Back to the mat');await click('Rotate');await close();
  await size(320,690);await enter('dream');await page.locator('#translate').tap();await tick(2);
  await check();await click('دفتر الرسم · ١٥ فكرة',true);await check();await shot('ideas-ar');
  await click('أغلقي الدفتر',true);await page.locator('#translate').tap();await close();
  await size(390,810);await enter('calm');await check();await shot('tank');
  await tap('blinds');assert((await saved()).calm.open);
  await tap('sand');assert(await page.evaluate(()=>walkTest.ui.editor.gallery.running));
  await tap('food');assert((await saved()).calm.fed);
  await tap('fish2');assert.equal((await saved()).calm.fish,2);
  await click('Blue');assert(!(await saved()).calm.matched);
  await click('Purple');await click('Rain · Off');await tick(12);await shot('pearl');
  assert(await page.evaluate(()=>walkTest.home.rooms.gallery.tank.secret.visible));
  await click('Follow the leaf');await tick(22);await shot('leaf');
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.locator('#translate').tap();await tick(3);await check();await shot('calm-ar');
  const frozen=()=>page.evaluate(()=>walkTest.home.rooms.gallery.tank.leaf.position.y);
  const y=await frozen();await tick(410);assert.equal(await frozen(),y);
  assert(!await page.evaluate(()=>walkTest.ui.editor.gallery.running));
  await click('توقفي عن المتابعة',true);await page.locator('#translate').tap();await close();
  await size(844,390);await upstairs('2 · My Suite');await route(-6,11.38);await use();
  assert(await page.evaluate(()=>{
    const {boxes,curtains,garden}=walkTest.home.rooms.gallery;
    return boxes.visible&&boxes.userData.choice===1&&curtains.userData.choice===1&&garden.wall.visible;
  }));
  await click('My paper garden');await check();await click('Hang my print');await shot('hung');
  assert.deepEqual((await saved()).dream.hung,parts);await close();
  await switchTo('Moon');assert.equal((await saved()).dream.hung.length,0);
  await guide();await click('Plan my visit');await click('Take a quiet break');await click('Mint greenhouse');await click('Quiet ribbon trail');
  await click('Start my walk');await guide();await click('Stop guiding me');
  await switchTo('Butterfly');await guide();await click('Plan my visit');await click('Skip the questions');
  assert.equal((await saved()).welcome,null);
  await guide();await click('Plan my visit');await click('Get organized');await click('Rose garden');
  await click('Maryam');await click('Start my walk');await tick(3);
  assert(await page.evaluate(()=>walkTest.home.rooms.gallery.planner.visible));
  await guide();await click('Plan my visit');await click('Edit choices');await click('Skip the questions');
  assert.equal((await saved()).welcome,null);
  assert(!await page.evaluate(()=>walkTest.home.rooms.gallery.planner.visible));
  await switchTo('Rose');await page.reload();await ready();
  const after=await saved();
  assert.deepEqual(after.welcome,pref);assert.deepEqual(after.dream.hung,parts);assert.deepEqual(after.dream.print,parts);
  assert.equal(after.dream.draft[0].turn,2);
  assert.deepEqual(after.calm,{open:true,rain:1,lamp:2,fish:2,fed:true,matched:true});
  await guide();await click('Plan my visit');await click('Edit choices');await click('Explore freely');
  await click('Rose garden');await click('Maryam');await click('Open the map');await close();
  await guide();await click('Plan my visit');await click('Reset welcome choices');
  assert.equal((await saved()).welcome,null);assert.deepEqual((await saved()).dream.hung,parts);
  console.log('North gallery, welcome, printed copies, aquarium, timer, touch, reduced motion and three guests passed.');
}
