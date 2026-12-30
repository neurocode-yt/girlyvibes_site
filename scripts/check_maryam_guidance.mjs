import assert from 'node:assert/strict';

// Reproduce the kitten walk to Dream Atelier. Test the actual sign, key
// bindings and lift choices in the house UI, including narrow RTL screens.
export async function checkGuidance({page,tick,size,walk,use,click,shot,close}){
  const card=page.locator('#route');
  const read=id=>page.locator('#'+id).textContent();
  const tap=async id=>{await page.locator('#'+id).tap();await tick(2)};
  async function fits(){
    const issues=await card.evaluate(el=>{
      const b=el.getBoundingClientRect(),bad=[];
      if(b.left<0||b.right>innerWidth||b.top<0||b.bottom>innerHeight||el.scrollWidth>el.clientWidth+1)bad.push('outside');
      for(const o of document.querySelectorAll('#place,nav button,#use,#stick')){
        const r=o.getBoundingClientRect();
        if(r.width&&b.bottom>r.top&&b.top<r.bottom&&b.right>r.left&&b.left<r.right)bad.push(o.id);
      }
      return bad;
    });
    assert.deepEqual(issues,[]);
  }
  await walk([0,12.2],[-3.7,12.2]);await use();
  for(const name of ['Plan my visit','Make something','Lilac sky','My kitten','Start my walk'])await click(name);
  assert.equal(await read('target'),'1 · Dream Atelier');
  assert.match(await read('waypoint'),/stairs.*Rose Bridge/);
  await walk([-6.25,12.2]);
  await page.keyboard.down('w');await page.evaluate(()=>{walkTest.p.yaw=0});await tick(58);
  await fits();await shot('stairs');
  assert.match(await read('waypoint'),/up to Rose Bridge/);
  await tick(53);await page.keyboard.up('w');
  await walk([-6.25,-5.1],[-6.25,-4.31]);
  assert.equal(await read('nextStep'),'Turn around');
  assert.match(await read('waypoint'),/17/);
  await size(652,783);await fits();await shot('turn-around');
  await size(390,844);await fits();await tap('lang');
  assert.equal(await read('nextStep'),'استديري للخلف');
  await fits();await shot('turn-ar');
  for(const [w,h] of [[320,568],[568,320],[640,360],[780,360],[844,390],[900,540],[910,550],[1280,720]]){
    await size(w,h);await fits();
  }
  await tap('lang');await size(390,844);
  const location=()=>page.evaluate(()=>[walkTest.p.x,walkTest.p.z]);
  const start=await location();
  await tap('route');await tick(32);
  assert.deepEqual(await location(),start);
  assert.equal(await read('nextStep'),'Straight ahead');
  await shot('aligned');
  await size(568,320);await fits();await shot('small');
  await size(900,540);await fits();await shot('tablet');
  await size(1100,620);await fits();await shot('wide');
  await tap('eyes');await tick(4);await shot('eyes');await tap('eyes');
  await size(390,844);await tick(5);
  await page.keyboard.down('w');await tick(47);await page.keyboard.up('w');
  assert.equal(await read('nextStep'),'You’re here');
  await fits();await shot('arrival');
  await tap('route');assert.equal(await page.evaluate(()=>walkTest.ui.step),'dream');
  await close();assert(await card.isHidden());
  await tap('guide');await click('2 · Coco’s Nursery');
  assert.match(await read('waypoint'),/east lift/);
  await walk([-6.6,-9.4],[-6.6,-3.7],[15.2,-3.7],[15.2,-5.4]);
  assert.equal(await read('waypoint'),'Choose 2 · My Suite');
  await size(844,390);await fits();await shot('take-lift');
  await tap('route');assert.equal(await page.locator('#page .chosen').textContent(),'2 · My Suite');
  await click('2 · My Suite');await tick(250);
  assert.equal(await read('target'),'2 · Coco’s Nursery');
  assert.match(await read('waypoint'),/24/);
  await tap('guide');await click('Stop guiding me');
  assert(await card.isHidden());
  assert(await page.evaluate(()=>walkTest.home.rooms.signs.every(s=>s.marker.visible)));
  console.log('Kitten walk, U-turn, face path, signs, arrival and lift assistance passed in English and Arabic.');
}
