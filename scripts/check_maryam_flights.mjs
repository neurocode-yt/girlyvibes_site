import assert from 'node:assert/strict';
export async function flights({page,tick,shot,walk,use,click,close,lift,size,saved,ready,tap,stage,fit,lang}){
  const lamps=()=>page.evaluate(()=>{
    const {home,book}=walkTest,t=home.rooms.outings.theatre;
    const {value,lever,finishes}=t.lights;
    const unchanged=[...finishes].every(([a,b])=>a!==b&&a.color.r===1&&a.color.g===1&&a.color.b===1);
    const bright=[...finishes].every(([a,b])=>a.color.equals(b.color));
    return {lights:book.data.theatre.lights,value,y:lever.position.y,count:finishes.size,unchanged,bright};
  });
  const reel=()=>page.evaluate(()=>walkTest.book.data.theatre.flight);
  const thread=()=>page.evaluate(()=>{
    const {trail}=walkTest.home.rooms.outings.theatre.play.pins;
    return [trail.visible,trail.material.map?.version||0];
  });
  const leg=()=>page.evaluate(()=>walkTest.ui.editor.roomView.program.leg);
  const go=async()=>{
    await walk([0,-3.6],[15.2,-3.6],[15.2,-5.45]);await lift('B · Garden vaults');
    await walk([15.2,-3.6],[0,-3.6],[0,8.69],[-17.35,8.69],[-17.35,11.45]);
    await use();await click('Sit in A03');await click('Look at the screen');
  };
  await click('Back to A03');await tick(20);await shot('bright');
  const original=await stage();
  await tap('lights');await tick(12);const warm=await lamps();
  assert.equal(warm.lights,1);assert.equal(warm.value,1);
  assert(warm.count>0&&warm.unchanged&&!warm.bright);await shot('warm');
  await click('House lights · Warm');await tick(22);const night=await lamps();
  assert.equal(night.value,2);assert(night.y<warm.y);
  assert.deepEqual((await stage()).lens,original.lens);
  await shot('night');await click('Tonight’s program');await click('Direct a flight');await tick(16);
  assert(await page.getByRole('button',{name:'Play my flight'}).isDisabled());
  await tap('pin2');await tap('pin2');assert.deepEqual(await reel(),[2]);
  assert.deepEqual(await thread(),[false,0]);
  await tap('pin1');await tap('pin0');await tap('pin2');await tap('pin3');await tap('pin4');
  await tap('pin1');assert.deepEqual(await reel(),[2,1,0,2,3,4]);
  const [visible,rev]=await thread();assert(visible&&rev>0);
  // Verify the thread actually meets all five pins in the rendered plane.
  assert(await page.evaluate(()=>{
    const {trail,pins}=walkTest.home.rooms.outings.theatre.play.pins;
    const c=trail.material.map.image,ctx=c.getContext('2d');
    const {width,height}=trail.geometry.parameters;
    return pins.every(({g})=>{
      const x=c.width*(.5+(g.position.x-trail.position.x)/width);
      const y=c.height*(.5-(g.position.y-trail.position.y)/height);
      return ctx.getImageData(x-2,y-2,5,5).data.some((n,i)=>i%4===3&&n);
    });
  }));
  await shot('pins');
  await click('Undo last stop');assert.deepEqual(await reel(),[2,1,0,2,3]);await tap('pin4');
  await page.context().setOffline(true);await click('Play my flight');await tick(20);await click('Pause');
  assert.deepEqual(await thread(),[false,rev+2]);
  const paused=await stage();await tick(60);assert.deepEqual(await stage(),paused);
  await shot('rising');await click('Resume');await tick(41);assert.equal(await leg(),1);
  await click('Next stop');assert.equal(await leg(),2);await tick(180);
  const end=await stage();assert.equal(end.page,'finale');assert(end.sitting);await shot('nest');
  assert.deepEqual(end.bird.slice(0,2),[2.32,1.32]);await click('Replay flight');await tick(3);
  assert.equal((await stage()).page,'run');
  await size(390,810);await lang();
  await page.emulateMedia({reducedMotion:'reduce'});await tick(3);
  await page.getByText('حرّكي السنونوة محطةً تلو الأخرى.').waitFor();
  const frozen=await stage();await tick(132);assert.deepEqual(await stage(),frozen);
  await shot('reduced');
  for(let i=0;i<5;i++)await click('المحطة التالية',true);
  assert.equal((await stage()).page,'finale');
  await click('عدّلي الرحلة',true);await fit();await shot('edit-ar');
  await click('تراجعي خطوة',true);await tap('pin0');await size(844,390);await fit();
  const route=[2,1,0,2,3,0];assert.deepEqual((await saved()).theatre.flight,route);
  await lang();await click('Back to A03');await close();
  const outside=await lamps();assert(outside.bright&&outside.value===0&&outside.lights===2);
  await page.context().setOffline(false);await page.reload();await ready();
  await go();assert.deepEqual(await reel(),route);assert.equal((await lamps()).value,2);
  await click('House lights · Night');assert.equal((await lamps()).value,0);
  await size(320,640);await click('Tonight’s program');await click('Direct a flight');await fit();
  assert(await page.getByRole('button',{name:'Play my flight'}).evaluate(el=>el.getBoundingClientRect().bottom<innerHeight));
  await shot('small');await click('Undo last stop',true);await tap('pin4');
  assert.deepEqual(await reel(),[2,1,0,2,3,4]);await close();
  await page.keyboard.press('m');await click('Guest saves');await click('Moon');await close();
  assert.deepEqual(await reel(),[]);assert.equal((await lamps()).lights,0);
  await page.keyboard.press('m');await click('Guest saves');await click('Rose');await close();
  assert.deepEqual(await reel(),[2,1,0,2,3,4]);
  await page.keyboard.press('m');await click('Guest saves');await click('Reset one room');
  await click('Lantern Theatre');await click('Reset this room');await close();
  assert.deepEqual(await reel(),[]);assert(!(await saved()).theatre.torn);
  console.log('Auditorium-only light levels, brass switch, pins, undo, six-stop flight, replay, next frame, pause, offline edit, two guests, restore and reset passed.');
}
