import assert from 'node:assert/strict';

// Walk both trails in one profile, without granting any marks or items.
export async function checkGrotto({page,tick,shot,walk,use,click,close,lift,size,ready,saved}){
  const guide=async()=>{await page.locator('#guide').tap();await tick()};
  const fits=async()=>assert(await page.locator('#card').evaluate(b=>b.scrollWidth<=b.clientWidth+1));
  const look=async yaw=>{await page.evaluate(a=>walkTest.p.yaw=a,yaw);await tick(20)};
  const tapModel=async(which,i)=>{
    const [x,y]=await page.evaluate(([which,i])=>{
      const {home,camera}=walkTest;
      const node=which==='mirror'?home.rooms.grotto.handles[i]:home.rooms.projector.dome.targets[i];
      camera.updateMatrixWorld();
      const v=node.getWorldPosition(new THREE.Vector3()).project(camera);
      return [(v.x+1)*innerWidth/2,(1-v.y)*innerHeight/2];
    },[which,i]);
    await page.touchscreen.tap(x,y);await tick();
  };
  const toLift=()=>walk([0,-3.6],[15.2,-3.6],[15.2,-5.45]);
  const holding=()=>page.evaluate(()=>walkTest.home.rooms.projector.star.visible);
  const ceiling=()=>page.evaluate(()=>!!walkTest.home.rooms.projector.canopy?.face.visible);
  await walk([0,15],[0,26],[3.08,26]);await use();await click('Steer the leaf boat');
  for(const control of ['Jet','Wheel']){
    for(let i=0;i<2;i++){await click(control+' · anticlockwise');await tick(25)}
  }
  await click('Inspect three stars');assert((await saved()).court.mark);await close();
  await walk([0,26],[0,15]);await toLift();await lift('B · Garden vaults');
  await walk([15.2,-3.6],[6,-3.6],[6,-13.8]);await use();
  await click('Slide left');await tick(21);await click('Pull the drawer');await tick(16);
  await click('Take the envelope');await tick(29);await click('Break the wax seal');await tick(21);
  assert((await saved()).archive.mark);await close();
  await walk([6,-3.6],[17,-3.6],[17,2.45]);await look(Math.PI);await shot('grotto-entry');
  await walk([21.88,2.45],[21.88,12.6],[17,12.6]);await look(Math.PI);await shot('grotto-gallery');
  await use();await shot('grotto-mirrors');await tapModel('mirror',0);
  assert.deepEqual((await saved()).grotto.turns,[1,3]);
  await click('Mirror I anticlockwise');await click('Mirror II clockwise');
  await size(390,780);await page.locator('#translate').tap();await tick();await fits();await shot('grotto-ar');
  await click('المرآة الثانية مع الساعة',true);await tick(25);await shot('grotto-paw');
  assert.deepEqual((await saved()).grotto.turns,[2,1]);await click('انظري في الداخل',true);
  await shot('grotto-star');await page.locator('#translate').tap();await tick();
  await click('Take the glass star',true);assert.equal((await saved()).grotto.star,'carried');
  assert(await holding());await size(900,540);await look(0);await shot('grotto-carry');
  await page.keyboard.press('c');await tick(12);assert(await holding());await shot('grotto-first');
  await page.keyboard.press('c');await tick(12);
  await walk([12.2,12.6],[12.2,13.55],[8,13.55],[8,-3.6],[15.2,-3.6],[15.2,-5.45]);
  await lift('R · Observatory');assert(await holding());
  await page.reload();await ready();assert.equal((await saved()).grotto.star,'carried');assert(await holding());
  await toLift();await lift('R · Observatory');await walk([0,-5.45]);
  await page.evaluate(()=>Object.assign(walkTest.sky,{weather:'rain',held:true,minute:825}));
  await use();await shot('grotto-scope');await click('Use indoor sky');await shot('grotto-indoor');
  for(let i=0;i<3;i++){await click('Star '+(i+1));await click('Link star · '+i+'/3')}
  await click('Look up');await shot('grotto-ribbon');
  const state=await saved();
  assert(state.court.mark&&state.archive.mark&&state.bow&&!state.roof.open);
  assert(await page.evaluate(()=>walkTest.home.rooms.constellation.halo.visible));
  await click('Back to telescope');await click('Inspect the brass ring');await shot('grotto-ring');
  await click('Fit the glass star');await shot('grotto-fitted');
  assert.equal((await saved()).grotto.star,'fitted');await click('See the kitten stars');
  await shot('grotto-sky');await tapModel('star',0);assert.equal((await saved()).grotto.traced,1);
  await click('Kitten star 4');assert.equal((await saved()).grotto.traced,1);
  await click('Undo');assert.equal((await saved()).grotto.traced,0);await click('Trace with me');
  await size(390,780);await page.emulateMedia({reducedMotion:'reduce'});
  await page.locator('#translate').tap();await tick();await fits();await shot('grotto-sky-ar');
  await tapModel('star',1);assert.equal((await saved()).grotto.traced,2);
  await click('نجمة القطة 3',true);await size(844,390);await fits();await shot('grotto-landscape');
  await page.locator('#translate').tap();await tick();await size(900,540);
  for(let i=4;i<=7;i++)await click('Kitten star '+i);
  await shot('grotto-kitten');await click('Find my bed');
  await toLift();await lift('2 · My Suite');
  await walk([15.2,6.2],[-1.6,6.2],[-1.6,4.8],[-5.75,4.8]);await use();
  assert(!await ceiling());await click('Turn bedside lights off');assert(await ceiling());await shot('grotto-ceiling');
  await click('Turn bedside lights on');assert(!await ceiling());await click('Turn bedside lights off');
  await click('Leave the stars on');await walk([-1.6,4.8],[-1.6,10.75],[-6,10.75]);
  await use();await click('View constellation lamp · 3/3');await shot('grotto-lamp');await close();
  await guide();await click('Guest saves');await click('Moon');await close();
  assert(!await ceiling());assert(!await holding());
  await guide();await click('Guest saves');await click('Rose');await close();assert(await ceiling());
  await page.reload();await ready();assert.deepEqual((await saved()).grotto,{turns:[2,1],star:'fitted',traced:7,dim:true});
  assert(await ceiling());
  console.log('Fountain, archive, both grotto doors, mirrors, glass star, ribbon, kitten, lamp, ceiling and guest reload passed.');
}
