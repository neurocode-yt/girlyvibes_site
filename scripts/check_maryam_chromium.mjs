// Pass --storybook for the trip from a directed flight to a guest’s own book.
// Start python3 -m http.server 4173 --bind 127.0.0.1 --directory public.
// With Playwright and Chromium installed, run node scripts/check_maryam_chromium.mjs.
// Pass --subjects for the book cart, subject wheel and three paper models.
// Pass --trial to rehearse the temporary three-task walk.
// Pass --direct to operate the house lights and direct a flight.
// Pass --play for the swallow or --links for isolated screening fixtures.
// Pass --bookmarks for the ordered walking list and the Rose Bridge map.
// Pass --reading for the library card drawer, search, bookmarks and object trails.
// Pass --first-visit for a fresh save, the kitten, the tray upstairs and the telescope.
// Pass --access to exercise the shared dialog shell and all exit controls.
// Use --serve with a full-site server to check the existing cooking game.
// Pass --day for the full light cycle, shutters and roof lamps.
// Pass --host to meet Maryam at each stop and test the desk bell.
// Pass --suite for the working tap, shelf and saved furniture.
// Pass --doors for thirty round trips with the tray and companion.
// Pass --alternate to walk from the signs to each activity and other exit.
// Pass --rewards to earn all eight petals with a new guest.
// Pass --recovery for reloads, graphics recovery and lighter effects.
// Pass --detail to compare geometry at the same cameras in both settings.
// Pass --gallery for Maryam's choices, the paper garden and the aquarium.
// Pass --routine for the bedside planner, suite lighting and guest saves.
// Pass --directory or --nursery for the paper map or both kitten visits.
// Pass --theatre or --cafe for the box office and screen or the terrace counter.
// Pass --creative for the radio, set, miniature, editing desk and theatre.
// Pass --winter for the Winter Garden, roof vents, rain and bedroom sill.
// Pass --landings to cross all public staircases and stop at each lift landing.
// Pass --ballroom, --bows or --style for the dance, dollhouse or runway.
// Pass --grotto for the complete missing star and lamp trails.
// Pass --constellation for the three-mark lamp and suite switch.
// Pass --passage for the music box and the two-way hidden stair.
// Pass --salon for the gold mirror, illustrated replies and courage board.
// Pass --post for the east gallery, correspondence, Friendship petal and mailbox.
// Pass --clock for the brass gears, miniature and hall-light preview.
// Pass --lights to test projection, playback and guest saves.
// Pass --roof for the skybridge, telescope, lanterns and rose guide.
// Pass --sundial for the two tower approaches, rain model and rose seal.
// A clean, temporary context owns all saves. Accelerate movement, never set
// coordinates. Render the real WebGL scene on demand for the screenshots.
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';

const out=process.env.HOUSE_PICTURES||'test-results/maryam';
await mkdir(out,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,
  args:['--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage']});
try{
  const page=await browser.newPage({viewport:{width:900,height:540},hasTouch:true});
  const errors=[],views=new Set();
  page.on('console',e=>{if(e.text().startsWith('Lens probe '))views.add(e.text().slice(11))});
  process.on('exit',()=>console.log('Tested camera returns',Array.from(views).sort().join(' ')));
  page.on('pageerror',e=>{console.error(e.message);errors.push(e.message)});
  page.on('console',e=>{if(e.type()==='error'){console.error(e.text().slice(0,180));if(/WebGLProgram|Shader Error|GL_INVALID/.test(e.text()))errors.push(e.text().slice(0,180))}});
  page.setDefaultTimeout(30000);
  const links=process.argv.includes('--links')?await (await import('./check_maryam_screening.mjs')).mockLinks(page):null;
  if(process.argv.includes('--access')){
    const {installPanelChecks}=await import('./check_maryam_access.mjs');
    await installPanelChecks(page);
  }
  await page.route(/\/house\/main\.mjs(?:\?.*)?$/,async route=>{
    const src=await (await route.fetch()).text();
    const body=src.replace('}else renderer.render(scene,camera);',
      '}else if(window.paint||ui.editor.shutter)renderer.render(scene,camera);')
      .replace('home.rooms.salon.reflect({','if(window.paint)home.rooms.salon.reflect({')
      .replaceAll('renderer.setAnimationLoop(now=>draw(now))','renderer.setAnimationLoop(null)')
      .replace('const firstPerson=view(dt);',`
        const firstPerson=view(dt);
        const checkLens=(lens,eyes,fp,stage)=>{
          const expected=innerWidth/innerHeight;
          if(lens.view?.enabled||Math.abs(lens.aspect-expected)>.0001||lens.zoom!==1||
             lens.fov!==(expected<.85?77:expected<1.3?65:60)||
             lens.rotation.order!=='YXZ'||!Number.isFinite(lens.position.length())||
             lens.rotation.y!==p.yaw||eyes&&!fp||
             (fp&&Math.hypot(lens.position.x-p.x,lens.position.y-p.y-1.51,lens.position.z-p.z)>.001)){
            throw Error('Camera did not recover from '+stage);
          }
        };
        if(ui.step){
          // Clone the actual close-up projection before each return probe.
          // Leave both the live camera and the smoothing state untouched.
          const stage=[ui.step,ui.editor.roomView?.view].filter(Boolean).join('/');
          if(window.lastSheet!==stage){
            for(const eyes of [true,false])for(const still of [true,false]){
              const lens=camera.clone();
              walkingLens(lens);
              checkLens(lens,eyes,walkView(lens,followCamera(),dt,eyes,still),stage);
            }
            console.log('Lens probe '+stage);
          }
          window.lastSheet=stage;
        }else if(window.lastSheet){
          checkLens(camera,eye,firstPerson,window.lastSheet);
          window.lastSheet=null;
        }
      `)
      .replace("  animate(pose);","  animate(pose);window.checkRoute?.();")
      .replace('draw(performance.now());',`
        window.walkTest={
          p,ui,book,car,avatar,home,get friend(){return friend},cat,sky,camera,plan,walker,audio,reduced,scene,renderer,
          tick(n=1){for(let i=0;i<n;i++)draw(100,.05)},
          to(x,z){
            const d=Math.hypot(x-p.x,z-p.z),n=Math.ceil(d/.22);
            const a=Math.atan2(p.x-x,p.z-z);
            pressed.add('KeyW');pressed.add('ShiftLeft');
            for(let i=0;i<n;i++){p.yaw=a;draw(100,d/n/(.92*6.6))}
            pressed.clear();this.tick(2);
            if(Math.hypot(x-p.x,z-p.z)>.05)throw Error('Blocked '+[x,z]+' at '+[p.x,p.z]);
          },
          render(){window.paint=true;draw(100,.016);window.paint=false}
        };
        draw(performance.now());`);
    await route.fulfill({contentType:'text/javascript',body});
  });
  const tick=(n=1)=>page.evaluate(n=>walkTest.tick(n),n);
  const ready=async()=>{
    await page.waitForFunction(()=>window.walkTest&&document.querySelector('#loading').hidden);
    await tick(4);
  };
  const shot=async name=>{
    await page.evaluate(()=>walkTest.render());
    await page.screenshot({timeout:90000,type:'jpeg',quality:80,path:out+'/'+name+'.jpg'});
    console.log('Rendered '+name);
  };
  const walk=(...pts)=>page.evaluate(pts=>{for(const xy of pts)walkTest.to(...xy)},pts);
  const use=async()=>{await page.keyboard.press('e');await tick()};
  const click=async(name,touch=false)=>{
    const b=page.getByRole('button',{name,exact:true});
    if(touch)await b.tap();else await b.click();
    await tick();
  };
  const close=async()=>{await page.keyboard.press('Escape');await tick()};
  const lift=async s=>{
    await use();await click(s);await tick(260);
    assert(!await page.evaluate(()=>walkTest.car.active));
  };
  const size=async(width,height)=>{await page.setViewportSize({width,height});await tick(2)};
  const saved=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('petal-lane.maryam-house.v1')));
  // Simulate a returning visitor once. Never reseed saves on reload.
  const firstVisit=process.argv.includes('--first-visit');
  if(!firstVisit)await page.addInitScript(()=>{
    if(window.top!==window||sessionStorage.getItem('seeded'))return;
    sessionStorage.setItem('seeded','yes');
    localStorage.setItem('petal-lane.street.v1',JSON.stringify({style:{look:'mint',hat:'ears'}}));
    localStorage.setItem('petal-lane.companion.v1',JSON.stringify({name:'Coco',worn:2}));
    localStorage.setItem('petal-lane.maryam-house.v1',JSON.stringify({lamp:false,bedding:1}));
  });
  await page.goto('http://127.0.0.1:4173/games/petal-lane/house/');await ready();
  const shared=()=>page.evaluate(()=>['petal-lane.street.v1','petal-lane.companion.v1'].map(k=>localStorage.getItem(k)));
  const original=await shared();
  if(!firstVisit)assert.equal(await page.evaluate(()=>walkTest.book.data.bedding),1);
  const ctx={page,tick,shot,walk,use,click,close,lift,size,ready,saved};
  if(process.argv.includes('--guidance')){
    const {checkGuidance}=await import('./check_maryam_guidance.mjs');
    await checkGuidance(ctx);
    assert.deepEqual(await shared(),original);assert.deepEqual(errors,[]);
  }else if(process.argv.includes('--routine')){
    const {checkRoutine}=await import('./check_maryam_routine.mjs');
    await checkRoutine(ctx);
    assert.deepEqual(await shared(),original);assert.deepEqual(errors,[]);
  }else if(process.argv.includes('--gallery')){
    const {checkGallery}=await import('./check_maryam_gallery.mjs');
    await checkGallery(ctx,firstVisit);
    assert.deepEqual(await shared(),original);assert.deepEqual(errors,[]);
  }else if(process.argv.includes('--subjects')){
    const {checkSubjects}=await import('./check_maryam_subjects.mjs');
    await checkSubjects(ctx);
    assert.deepEqual(await shared(),original);assert.deepEqual(errors,[]);
  }else if(process.argv.includes('--trial')){
    const {rehearseTrial}=await import('./check_maryam_trial.mjs');
    await rehearseTrial(ctx);
    assert.deepEqual(await shared(),original);assert.deepEqual(errors,[]);
  }else if(links||process.argv.includes('--play')||process.argv.includes('--direct')||process.argv.includes('--storybook')){
    const {checkScreening}=await import('./check_maryam_screening.mjs');
    await checkScreening(ctx,links,process.argv.includes('--direct'),process.argv.includes('--storybook'));
    assert.deepEqual(await shared(),original);assert.deepEqual(errors,[]);
  }else if(process.argv.includes('--bookmarks')){
    const {checkBookmarks}=await import('./check_maryam_bookmarks.mjs');
    await checkBookmarks(ctx);
    assert.deepEqual(await shared(),original);assert.deepEqual(errors,[]);
  }else if(process.argv.includes('--reading')){
    const {checkReading}=await import('./check_maryam_reading.mjs');
    await checkReading(ctx);
    assert.deepEqual(await shared(),original);assert.deepEqual(errors,[]);
  }else if(firstVisit){
    const {checkFirstVisit}=await import('./check_maryam_first_visit.mjs');
    assert.deepEqual(original,[null,null]);
    await checkFirstVisit(ctx);
    assert.deepEqual(await shared(),original);assert.deepEqual(errors,[]);
  }else if(process.argv.includes('--access')){
    const {checkAccess}=await import('./check_maryam_access.mjs');
    await checkAccess(ctx);
    assert.deepEqual(await shared(),original);assert.deepEqual(errors,[]);
  }else if(process.argv.includes('--detail')){
    const {checkDetail}=await import('./check_maryam_detail.mjs');
    await checkDetail(ctx);
    assert.deepEqual(await shared(),original);assert.deepEqual(errors,[]);
  }else if(process.argv.includes('--stream')){
    const {checkStream}=await import('./check_maryam_stream.mjs');
    await checkStream(ctx);
    assert.deepEqual(await shared(),original);assert.deepEqual(errors,[]);
  }else if(process.argv.includes('--comfort')){
    const {checkComfort}=await import('./check_maryam_comfort.mjs');
    await checkComfort(ctx);
    assert.deepEqual(await shared(),original);assert.deepEqual(errors,[]);
  }else if(process.argv.includes('--seasons')){
    const {checkSeasons}=await import('./check_maryam_seasons.mjs');
    await checkSeasons(ctx);
    assert.deepEqual(await shared(),original);assert.deepEqual(errors,[]);
  }else if(process.argv.includes('--weather')){
    const {checkWeather}=await import('./check_maryam_weather.mjs');
    await checkWeather(ctx);
    assert.deepEqual(await shared(),original);assert.deepEqual(errors,[]);
  }else if(process.argv.includes('--serve')){
    const {checkService}=await import('./check_maryam_service.mjs');
    await checkService(ctx);
    assert.deepEqual(await shared(),original);assert.deepEqual(errors,[]);
  }else if(process.argv.includes('--day')){
    const {checkDay}=await import('./check_maryam_day.mjs');
    await checkDay(ctx);
    assert.deepEqual(await shared(),original);assert.deepEqual(errors,[]);
  }else if(process.argv.includes('--host')){
    const {checkHost}=await import('./check_maryam_host.mjs');
    await checkHost(ctx);
    assert.deepEqual(await shared(),original);assert.deepEqual(errors,[]);
  }else if(process.argv.includes('--suite')){
    const {checkSuite}=await import('./check_maryam_suite.mjs');
    await checkSuite(ctx);
    assert.deepEqual(await shared(),original);assert.deepEqual(errors,[]);
  }else if(process.argv.includes('--doors')||process.argv.includes('--alternate')){
    const {checkDoors}=await import('./check_maryam_doors.mjs');
    await checkDoors(ctx,process.argv.includes('--alternate'));
    assert.deepEqual(await shared(),original);assert.deepEqual(errors,[]);
  }else if(process.argv.includes('--rewards')){
    const {checkRewards}=await import('./check_maryam_rewards.mjs');
    await checkRewards(ctx);
    assert.deepEqual(await shared(),original);assert.deepEqual(errors,[]);
  }else if(process.argv.includes('--recovery')){
    const {checkRecovery}=await import('./check_maryam_recovery.mjs');
    await checkRecovery({page,tick,shot,walk,use,click,close,lift,size,ready,saved});
    assert.deepEqual(await shared(),original);assert.deepEqual(errors,[]);
  }else if(process.argv.includes('--gate')){
    const {checkGate}=await import('./check_maryam_gate.mjs');
    await checkGate({page,tick,shot,walk,use,click,close,lift,size,ready,saved});
    assert.deepEqual(await shared(),original);assert.deepEqual(errors,[]);
  }else if(process.argv.includes('--directory')){
    const {checkDirectory}=await import('./check_maryam_directory.mjs');
    await checkDirectory({page,tick,shot,walk,use,click,close,lift,size,ready,saved});
    assert.deepEqual(await shared(),original);assert.deepEqual(errors,[]);
  }else if(process.argv.includes('--nursery')){
    const {checkNursery}=await import('./check_maryam_nursery.mjs');
    await checkNursery({page,tick,shot,walk,use,click,close,lift,size,ready,saved,shared,original});
    assert.deepEqual(errors,[]);
  }else if(['--ballroom','--bows','--style'].some(flag=>process.argv.includes(flag))){
    const {checkFestive}=await import('./check_maryam_festive.mjs');
    await checkFestive({page,tick,shot,walk,use,click,close,lift,size,ready,saved});
    assert.deepEqual(await shared(),original);assert.deepEqual(errors,[]);
  }else if(process.argv.includes('--theatre')||process.argv.includes('--cafe')){
    const {checkOutings}=await import('./check_maryam_outings.mjs');
    await checkOutings({page,tick,shot,walk,use,click,close,lift,size,ready,saved},process.argv.includes('--theatre'));
    assert.deepEqual(await shared(),original);assert.deepEqual(errors,[]);
  }else if(process.argv.includes('--creative')){
    const {checkCreative}=await import('./check_maryam_creative.mjs');
    await checkCreative({page,tick,shot,walk,use,click,close,lift,size,ready,saved});
    assert.deepEqual(await shared(),original);assert.deepEqual(errors,[]);
  }else if(process.argv.includes('--winter')){
    const {checkWinter}=await import('./check_maryam_winter.mjs');
    await checkWinter({page,tick,shot,walk,use,click,close,lift,size,ready,saved});
    assert.deepEqual(await shared(),original);assert.deepEqual(errors,[]);
  }else if(process.argv.includes('--landings')){
    const {checkLandings}=await import('./check_maryam_landings.mjs');
    await checkLandings({page,tick,shot,walk,use,click,close,lift,size,ready,saved});
    assert.deepEqual(await shared(),original);assert.deepEqual(errors,[]);
  }else if(process.argv.includes('--grotto')){
    const {checkGrotto}=await import('./check_maryam_grotto.mjs');
    await checkGrotto({page,tick,shot,walk,use,click,close,lift,size,ready,saved});
    assert.deepEqual(await shared(),original);assert.deepEqual(errors,[]);
  }else if(process.argv.includes('--constellation')){
    const {checkConstellation}=await import('./check_maryam_constellation.mjs');
    await checkConstellation({page,tick,shot,walk,use,click,close,lift,size,ready,saved});
    assert.deepEqual(await shared(),original);assert.deepEqual(errors,[]);
  }else if(process.argv.includes('--passage')){
    const {checkPassage}=await import('./check_maryam_passage.mjs');
    await checkPassage({page,tick,shot,walk,use,click,close,lift,size,ready,saved});
    assert.deepEqual(await shared(),original);assert.deepEqual(errors,[]);
  }else if(process.argv.includes('--salon')){
    const {checkSalon}=await import('./check_maryam_salon.mjs');
    await checkSalon({page,tick,shot,walk,use,click,close,lift,size,ready,saved});
    assert.deepEqual(await shared(),original);assert.deepEqual(errors,[]);
  }else if(process.argv.includes('--post')){
    const {checkPost}=await import('./check_maryam_post.mjs');
    await checkPost({page,tick,shot,walk,use,click,close,lift,size,ready,saved});
    assert.deepEqual(await shared(),original);assert.deepEqual(errors,[]);
  }else if(process.argv.includes('--clock')){
    const {checkClock}=await import('./check_maryam_clock.mjs');
    await checkClock({page,tick,shot,walk,use,click,close,lift,size,ready,saved});
    assert.deepEqual(await shared(),original);assert.deepEqual(errors,[]);
  }else if(process.argv.includes('--lights')){
    const {checkLights}=await import('./check_maryam_lights.mjs');
    await checkLights({page,tick,shot,walk,use,click,close,lift,size,ready,saved});
    assert.deepEqual(await shared(),original);assert.deepEqual(errors,[]);
  }else if(process.argv.includes('--sundial')){
    const {checkSun}=await import('./check_maryam_sundial.mjs');
    await checkSun({page,tick,shot,walk,use,click,close,lift,size,ready,saved});
    assert.deepEqual(await shared(),original);assert.deepEqual(errors,[]);
  }else if(process.argv.includes('--roof')){
    const guide=async()=>{await page.locator('#guide').tap();await tick()};
    const inspectRose=async count=>{
      await guide();
      assert.equal(await page.locator('.rose-strip .earned').count(),count);
      assert(await page.locator('.rose-strip').evaluate(b=>b===document.activeElement));
      await click('Rose window',true);
      assert.equal(await page.locator('.petal-picker button').count(),8);
      assert.equal(await page.locator('.petal-picker .earned').count(),count);
      assert.equal(await page.evaluate(()=>walkTest.home.petals.filter(m=>m.scale.y>.03).length),count);
      assert(await page.locator('.petal-picker [aria-pressed=true]').evaluate(b=>b===document.activeElement));
    };
    const fits=async()=>assert(await page.locator('#card').evaluate(c=>c.scrollWidth<=c.clientWidth+1));
    await inspectRose(0);await shot('roseEmpty');await close();
    await page.evaluate(()=>{walkTest.book.data.charm='roof';walkTest.book.save()});
    await walk([0,-3.6],[15.2,-3.6],[15.2,-5.45]);await lift('R · Observatory');
    await walk([0,-5.45]);await use();await shot('closed');
    await click('Open dome');await tick(28);await shot('opened');await click('Aim telescope');
    await click('Star 1');await click('Link star · 0/3');await size(390,810);await shot('phoneScope');
    await page.locator('#translate').tap();await size(850,395);await shot('arabic');await page.locator('#translate').tap();
    await click('Star 2');await click('Link star · 1/3');await click('Star 3');await click('Link star · 2/3');
    await click('Look up');await size(900,550);await shot('bow');await close();
    await inspectRose(2);await shot('roseTower');await click('Curiosity · Lit');
    await click('Show the way');assert.equal(await page.evaluate(()=>walkTest.ui.step),'');
    await walk([0,-3],[12.5,-3],[12.5,23.87],[8.8,23.87]);await shot('span');await use();
    await click('✿ Echo Curiosity');assert.equal((await saved()).roof.tile,6);
    await click('Rose');await tick(12);await shot('colored');
    await click('Look through the glass');await shot('below');await close();
    await walk([-12.5,23.87],[-12.5,26.3]);await use();
    const colors=['Lilac','Mint','Honey','Rose','Sky','Iris','Apricot','Peony'];
    for(const [i,color] of colors.entries()){
      await click('Pot '+(i+1));await click(color);
    }
    await click('Turn shade · 0°');await shot('garden');
    await size(390,810);await fits();await shot('phoneGarden');
    await click('See from the lawn at night',true);await shot('phoneLawn');
    await size(940,550);await shot('lawn');await close();
    await page.reload();await ready();const state=await saved();
    assert(state.bow&&state.roof.links===7&&state.roof.open&&state.roof.tile===1);
    assert.deepEqual(state.roof.beds.map(b=>b.color),[0,4,3,1,5,6,2,7]);assert.equal(state.roof.beds[7].turn,1);
    await size(390,810);await inspectRose(3);await fits();await shot('rosePhone');
    await click('Calm · Lit',true);await page.locator('#translate').tap();await tick();
    await click('الفضول · مضيئة',true);await fits();await shot('roseAR');
    await size(844,390);await fits();await shot('roseLandscape');await page.locator('#translate').tap();
    await size(320,650);await click('Style · Unlit');await fits();await shot('small');
    assert.equal(await page.locator('.petal-picker [aria-pressed=true]').getAttribute('aria-label'),'Style · Unlit');
    assert.equal(await page.getByRole('button',{name:'Show the way'}).count(),1);
    await click('Back to guide');assert(await page.locator('.rose-strip').evaluate(b=>b===document.activeElement));
    await size(768,1024);await shot('guideTablet');await click('Guest saves');await click('Moon');await close();
    await inspectRose(0);await close();
    await guide();await click('Guest saves');await click('Rose');await close();
    await inspectRose(3);
    await fits();await shot('roseTablet');await close();
    assert.deepEqual(await shared(),original);assert.deepEqual(errors,[]);
    console.log('Roof walks, bow, bridge, eight lanterns, rose window, two languages, focus and guest isolation passed.');
  }else{
  await page.evaluate(()=>{walkTest.book.data.charm='roof';walkTest.book.save()});
  const archiveWalk=async()=>{
    await walk([0,-3.6],[15.2,-3.6],[15.2,-5.45]);await lift('B · Garden vaults');
    await walk([15.2,-3.6],[6,-3.6],[6,-13.8]);await use();
  };
  await archiveWalk();await shot('archive');
  await click('Slide left');await tick(7);await shot('rolling');await tick(14);
  await click('Pull the drawer');await tick(16);await shot('mail');
  await click('Take the envelope');await tick(29);await shot('seal');
  await click('Break the wax seal');await tick(8);await shot('wax');await tick(11);await shot('paper');
  await click('Winter');assert.equal((await saved()).archive.filed,0);
  await page.getByText(/Try another tray/).waitFor();
  await click('Spring');await tick(18);await shot('file');await tick(16);await shot('trays');
  assert.deepEqual((await saved()).archive,{filed:1,opened:false,mark:true,by:'season'});
  await click('Another letter');await click('Pull the drawer');await tick(16);
  await click('Take the envelope');await tick(28);await click('Break the wax seal');await tick(19);
  assert((await saved()).archive.opened);await close();await page.reload();await ready();
  await archiveWalk();await size(390,780);await page.locator('#translate').tap();
  await click('إلى اليمين',true);await tick(19);await shot('ladderAR');
  await click('اسحبي الدرج',true);await tick(15);await click('خذي الظرف',true);await tick(27);
  await click('الموضوع',true);await shot('paperAR');await click('الصداقة',true);await tick(32);
  assert.equal((await saved()).archive.filed,2);
  await page.emulateMedia({reducedMotion:'reduce'});
  await click('رسالة أخرى',true);await click('اسحبي الدرج',true);await click('خذي الظرف',true);
  await click('افتحي الختم الشمعي',true);await click('الغرض',true);await size(820,380);
  await shot('mailAR');await click('قارب',true);await shot('traysAR');assert.equal((await saved()).archive.filed,3);
  await page.locator('#translate').tap();await close();await page.emulateMedia({reducedMotion:'no-preference'});
  await size(900,540);await page.reload();await ready();await archiveWalk();
  await page.getByText(/All three are safe/).waitFor();assert.equal((await saved()).archive.by,'object');await close();
  await walk([0,-13.8],[0,-19.4],[0,-13.8],[6,-13.8],[6,-3.6],[15.2,-3.6],[15.2,-5.45]);
  await lift('G · Grand Hall');await page.reload();await ready();
  console.log('Archive access and exit, ladder, drawer, seal, three trays, reload and Arabic reduced motion passed.');
  const courtWalk=()=>walk([0,15],[0,26],[3.08,26]);
  const boat=()=>page.evaluate(()=>{
    const {course,streams,stamp}=walkTest.home.rooms.court;
    return [course.rotation.y,streams.rotation.y,streams.visible,stamp.visible];
  });
  await courtWalk();await use();await shot('court');
  await click('Close the valve');await tick(18);await shot('still');
  await click('Steer the leaf boat');await shot('dry');
  assert(await page.getByRole('button',{name:'Jet · clockwise',exact:true}).isDisabled());
  assert(!(await boat())[2]);await click('Open the valve');await tick(20);await shot('current');
  await click('Jet · clockwise');await tick(4);await shot('wake');await click('Jet · anticlockwise');
  await tick(24);assert.equal((await boat())[0],0);
  await click('Jet · anticlockwise');await tick(24);await click('Jet · anticlockwise');await tick(24);
  assert(Math.abs((await boat())[0]-Math.PI/2)<1e-6);
  await shot('dock');await click('Wheel · clockwise');await tick(15);await click('Wheel · anticlockwise');
  await click('Wheel · anticlockwise');await click('Wheel · anticlockwise');
  assert(!(await boat())[3]);await tick(24);await shot('aligned');
  assert.deepEqual(await boat(),[Math.PI/2,0,true,true]);
  await click('Inspect three stars');await shot('emblem');
  assert.deepEqual((await saved()).court,{wheel:0,leaf:2,mark:true});await close();
  await page.reload();await ready();await courtWalk();await size(390,780);
  await page.locator('#lang').tap();await page.locator('#use').tap();await tick();
  assert.deepEqual(await boat(),[Math.PI/2,0,true,true]);
  await click('قودي قارب الورقة',true);await shot('leafAR');
  await click('تأمّلي النجمات الثلاث',true);await shot('starsAR');
  await click('العودة إلى النافورة',true);await click('العودة للفناء',true);
  await page.emulateMedia({reducedMotion:'reduce'});
  await click('أعيدي الرحلة',true);await click('نفاثة مع الساعة',true);
  await size(820,380);await shot('wheelAR');
  assert(!(await boat())[3]);assert.equal((await boat())[0],Math.PI*7/4);assert((await saved()).court.mark);
  await page.emulateMedia({reducedMotion:'no-preference'});
  await page.locator('#translate').tap();await close();await size(900,540);await page.reload();await ready();
  console.log('Fountain valve, boat, side jets, wheel, hidden stars, Arabic replay, reduced motion and saves passed.');
  const westShelf=()=>walk([0,-3.6],[-12,-3.6],[-12,-13.5],[-15.9,-13.5]);
  const volume=()=>page.evaluate(()=>{
    const {books,spread,flower,front}=walkTest.home.rooms.library;
    return [books[1].hinge.rotation.y,spread.visible,flower.visible,front.m.visible];
  });
  await page.locator('#guide').click();await click('G · Story Library');
  await westShelf();await use();await shot('library');
  await click('Topic');await click('Length');await click('Length · 1 min');
  await page.getByText('No books match these choices.').waitFor();
  await click('Show all stories');await click('Length');await click('Length · 1 min');
  assert.equal(await page.getByRole('button',{name:/Seven berries/}).count(),0);
  await shot('filtered');
  // Tap the projected green jacket, then the right-hand page and brass bell.
  await page.touchscreen.tap(245,194);await tick(9);
  assert.equal(await page.evaluate(()=>walkTest.ui.editor.reader.book?.id),'beans');await shot('take');
  await tick(14);await shot('read');
  assert.deepEqual((await volume()).slice(0,3),[-Math.PI,true,false]);
  await page.touchscreen.tap(330,253);await tick(4);assert((await volume())[3]);await shot('leaf');
  await tick(10);await click('Next page');await tick(12);await click('Mark with flower');
  assert((await volume())[2]);assert.equal((await saved()).bookmarks.beans,2);await shot('mark');
  await click('Next page');await tick(12);assert(!(await volume())[2]);
  await click('Back to shelf · 4 / 5');await tick(23);assert.equal((await volume())[0],0);
  await shot('bell');await page.touchscreen.tap(419,376);await tick(11);
  assert.equal(await page.evaluate(()=>walkTest.ui.step),'guide');await close();
  await page.reload();await ready();await westShelf();await size(390,780);
  await page.locator('#lang').tap();await page.locator('#use').tap();await tick(2);await shot('booksAR');
  await click('سباق الشباك · ✿ ص 3',true);await tick(22);await shot('readAR');
  assert((await volume())[2]);assert.match(await page.locator('#page').innerText(),/3 من 5/);
  await click('ارفعي الزهرة',true);
  assert.deepEqual((await saved()).bookmarks,{});
  await click('السابقة',true);await tick(12);await click('اسحبي الشريط',true);await shot('linkAR');
  await click('إلى الشباك الشرقي',true);assert.equal(await page.evaluate(()=>walkTest.ui.step),'');
  await page.locator('#use').tap();await page.locator('#translate').tap();await tick(3);
  await size(820,380);await click('Seven berries · 1 min',true);await tick(22);await shot('berries');
  await click('Next page',true);await click('Next page',true);await tick(22);
  assert.equal(await page.getByRole('button',{name:'Next page'}).isDisabled(),true);
  await shot('halves');await click('Back to shelf · 3 / 3',true);await tick(22);
  await page.emulateMedia({reducedMotion:'reduce'});
  await click('An extra chair · 1 min',true);await click('Next page',true);await click('Next page',true);
  assert(!(await volume())[3]);await shot('chair');await close();
  await page.emulateMedia({reducedMotion:'no-preference'});
  await size(900,540);await page.reload();await ready();
  console.log('West shelf, page turns, filters, flower, guide bell, Arabic reload and reading ribbon passed.');
  const eastBay=async()=>walk([0,13.5],[19,13.5],[19,0],[21.4,0]);
  const pantryPose=()=>page.evaluate(()=>{
    const {doors,drawer,windows}=walkTest.home.rooms.pantry;
    return [doors[1].pivot.rotation.y,drawer.position.z,windows[0].sash.rotation.y];
  });
  await eastBay();await walk([22.52,0]);await use();
  await click('Open cupboard');await tick(19);
  await click('Slide out drawer');await tick(19);
  assert.deepEqual(await pantryPose(),[0,.875,0]);
  assert.match(await page.locator('#page').innerText(),/Step back/);
  await close();await walk([21.4,0]);await use();await shot('bay');
  await click('Open cupboard');await tick(6);await shot('sweep');await tick(12);
  await shot('china');await click('Slide out drawer');await tick(13);await shot('drawerEast');
  await click('Mint');await click('Open window');await tick(18);await shot('sash');
  const [door,drawer,sash]=await pantryPose();
  assert(Math.abs(door-.49*Math.PI)<1e-6&&Math.abs(drawer-1.405)<1e-6&&Math.abs(sash-.405*Math.PI)<1e-6);
  await click('See the whole bay');await shot('openBay');await close();
  assert.deepEqual((await pantryPose()).slice(0,2),[0,.875]);
  assert.deepEqual((await saved()).pantry,{linen:'mint',window:true});
  await page.reload();await ready();await eastBay();
  assert.deepEqual(await page.evaluate(()=>walkTest.book.data.pantry),{linen:'mint',window:true});
  assert(Math.abs((await pantryPose())[2]-sash)<1e-6);
  await size(390,780);await page.locator('#lang').tap();await page.locator('#use').tap();
  await click('أغلقي النافذة',true);await tick(18);await shot('glassAR');
  await click('افتحي الخزانة',true);await tick(18);await shot('chinaAR');
  await click('اسحبي الدرج',true);await tick(14);await click('وردي',true);await shot('linenAR');
  await size(820,380);await shot('wideAR');await click('أغلقي الدرج',true);
  await click('أغلقي الخزانة',true);await tick(20);
  assert.deepEqual(await pantryPose(),[0,.875,0]);
  await click('تم',true);await page.locator('#lang').tap();await size(900,540);
  await walk([19,0],[19,13.5],[15.6,13.5],[15.6,8.2]);await use();
  assert.deepEqual((await saved()).pantry,{linen:'rose',window:false});
  console.log('Kitchen clearance, door stops, drawer, east window, linen and reload passed.');
  await click('Examine tray');await click('Look right');await shot('tea');
  await click('Back to table');await click('Pull out breakfast board');
  await shot('clearance');await close();await walk([15.6,8.42]);await use();
  await click('Pull out breakfast board');await tick(16);await shot('kitchen');
  await click('Berries');await click('Add the oats');await click('Stir');
  await tick(6);await shot('stir');await click('Stir');await click('Stir');
  await tick(45);await click('3 seconds');await tick(26);await shot('clock');
  await tick(40);await click('Serve on the tray');await tick(7);await shot('serving');
  await tick(16);await click('Examine tray');await shot('fruit');
  assert.equal((await saved()).dish,'berry');
  await click('Back to table');await click('Carry the tray');
  await walk([15.6,8.8],[18,8.8],[18,3],[15.2,3]);
  await page.evaluate(()=>{walkTest.p.yaw=-1.2;walkTest.tick(6)});
  await shot('carried');await page.keyboard.press('c');await shot('first');
  await walk([15.2,-5.45]);await lift('R · Observatory');
  await walk([15.2,2],[4.85,2],[4.85,10.4]);await use();
  await page.evaluate(()=>walkTest.render());
  await page.mouse.click(195,270);await tick();
  assert.notEqual(await page.evaluate(()=>walkTest.ui.draft.x),-.27);
  await click('Left');await click('Rotate');await shot('settray');
  await click('Set down the tray');await click('Done');
  await walk([4.85,2],[15.2,2],[15.2,-5.45]);await lift('G · Grand Hall');
  await walk([15.2,-2],[12,-2],[12,12.6],[3.69,12.6]);await use();
  await click('Examine roses');await click('Look left');await shot('roses');
  await click('Back to table');await click('Take the roses');
  await size(390,780);await page.locator('#lang').tap();
  await walk([12,12.6],[12,-2],[15.2,-2],[15.2,-5.45]);await lift('R · المرصد');
  await walk([15.2,2],[4.85,2],[4.85,10.4]);await page.locator('#use').tap();
  await click('ضعي الورد في المزهرية',true);await shot('both');await close();
  const before=await saved();assert.equal(before.charm,'roof');assert.equal(before.dish,'berry');
  for(const item of Object.values(before.items))assert.equal(item.room,'pavilion');
  await page.reload();await ready();
  assert.deepEqual(await page.evaluate(()=>walkTest.book.data.items),before.items);
  assert.equal(await page.evaluate(()=>walkTest.book.data.dish),'berry');
  await walk([0,-3.6],[15.2,-3.6],[15.2,-5.45]);await lift('R · المرصد');
  await walk([15.2,2],[4.85,2],[4.85,10.4]);await use();await size(820,380);
  await shot('reloaded');await page.locator('#translate').tap();await close();
  await size(900,540);
  await walk([4.85,6.4],[2,6.4],[2,10.15]);await use();await shot('swing');
  await click('Roll up the awning');await tick(35);assert.equal((await saved()).awning,false);
  await click('Open the awning');await click('Sit on the swing');
  await click('Swing gently');await click('Turn right');await tick(12);await shot('sit');
  await click('Turn left');await click('Stand up');
  assert(Math.abs(await page.evaluate(()=>walkTest.p.z)-10.15)<.01);
  await use();await click('Frame a postcard');await shot('postcard');
  await click('Next angle');await click('Change zoom');await shot('angle');
  await click('Take postcard');await shot('print');
  const [file]=await Promise.all([page.waitForEvent('download'),click('Save picture')]);
  await file.saveAs(out+'/fountain.png');
  await click('Retake');await size(390,780);await page.locator('#translate').tap();
  await shot('frameAR');await click('التقطي البطاقة',true);await shot('printAR');
  await click('تم',true);await use();await click('اجلسي على الأرجوحة',true);
  await shot('sitAR');await close();
  await walk([2,6],[4.85,6],[4.85,10.4]);await use();await page.locator('#translate').tap();
  await click('Carry the tray');await walk([4.85,2],[15.2,2],[15.2,-5.45]);
  await lift('2 · My Suite');await walk([15.2,2],[5.8,2],[5.8,7.7]);await use();
  await click('Set down the tray');await close();await page.locator('#guide').tap();
  await click('Tray & flowers');await page.getByRole('button',{name:'Return home'}).first().click();
  await click('Return it');assert.equal((await saved()).items.flower.room,'pavilion');
  await page.getByRole('button',{name:'Return home'}).last().click();await click('Return it');
  await page.reload();await ready();
  assert.equal((await saved()).items.tray.room,'kitchen');
  assert.equal((await saved()).items.flower.room,'flowers');
  assert.equal((await saved()).charm,'roof');assert.deepEqual(errors,[]);
  await size(900,540);
  const school=async()=>walk([0,12.1],[-6.25,12.1],[-6.25,-4.31],[-11.68,-4.31],[-11.68,4.26],[-14.6,4.26]);
  await school();await use();await click('Use the study desk');await shot('study');
  await click('Lamp off');await click('Unzip pencil case');await tick(22);await shot('pencils');
  await click('Open drawer');await tick(15);await shot('drawer');await click('Pocket the flower sticker');
  await click('Close drawer');await tick(15);await click('Tomorrow’s task');
  await click('Fill a water bottle');await shot('note');await close();
  await walk([-11.68,4.26],[-11.68,-3],[-20.6,-3],[-20.6,-14.44],[-17.86,-14.44],
    [-17.86,-12],[-1.6,-12],[-1.6,10.75],[-6,10.75]);
  await use();await click('Stick flower on journal');await close();
  await walk([-1.6,10.75],[-1.6,4.8],[-5.75,4.8]);await use();
  await click('Mint');await click('Done');
  await page.reload();await ready();
  const restored=async()=>{
    await tick(20);
    assert.deepEqual(await shared(),original);
    assert.deepEqual(await page.evaluate(()=>{
      const {avatar,cat,friend}=walkTest;
      return [avatar.style.look,avatar.style.hat,friend.following,cat.root.visible];
    }),['mint','ears',true,true]);
  };
  await restored();await shot('reunion');
  assert.equal(await page.evaluate(()=>walkTest.book.data.bedding),2);
  assert.deepEqual(await page.evaluate(()=>walkTest.book.data.study),
    {lamp:false,unzipped:true,task:2,sticker:'suite'});
  await school();await use();await size(390,780);
  await click('Use the study desk',true);await page.locator('#translate').tap();
  await shot('studyAR');await click('أضيئي المصباح',true);await click('أغلقي المقلمة',true);
  await tick(20);await click('افتحي الدرج',true);await tick(15);await shot('drawerAR');await close();
  assert.equal((await saved()).study.unzipped,false);
  assert.equal((await saved()).study.lamp,true);
  assert.deepEqual(errors,[]);
  const rose=await saved();assert.equal(rose.guests.active,'rose');
  assert.equal(rose.study.sticker,'suite');assert.equal(rose.bedding,2);
  const guide=async()=>{await page.locator('#guide').tap();await tick()};
  await guide();await click('ملفات الضيفات',true);await shot('guestAR');
  await click('قمر',true);
  assert.equal((await saved()).charm,null);
  await click('إعادة ضبط غرفة',true);await click('جناحي',true);
  await shot('resetAR');await click('إلغاء',true);await click('رجوع',true);
  await page.locator('#translate').tap();await size(900,540);await shot('guestEN');
  await click('Clear this guest');await click('Cancel');
  await click('Butterfly');await click('Clear this guest');await click('Clear all my rooms');
  await click('Rose');await close();await page.reload();await ready();await restored();
  assert.equal((await saved()).study.sticker,'suite');
  await walk([0,-3.6],[15.2,-3.6],[15.2,-5.45]);await lift('2 · My Suite');
  await walk([15.2,6.2],[-1.6,6.2],[-1.6,4.8],[-5.75,4.8]);await use();await shot('quilt');await close();
  await guide();await click('Guest saves');await click('Reset one room');
  await click('My Suite');await shot('resetEN');await click('Cancel');
  assert.equal((await saved()).bedding,2);
  await click('My Suite');await click('Reset this room');await close();
  await use();await shot('tidied');await close();
  await page.reload();await ready();await restored();
  const updated=await saved();
  const {guests,lang,...originalRooms}=rose;
  assert.deepEqual(await page.evaluate(()=>walkTest.book.data),{...originalRooms,lang:'en',
    bedding:0,study:{...rose.study,sticker:'pocket'}});
  assert.equal(updated.guests.active,'rose');
  assert.deepEqual(errors,[]);
  await size(390,780);
  await page.emulateMedia({reducedMotion:'reduce'});
  await walk([0,13.5],[15.6,13.5],[15.6,8.42]);await use();await page.locator('#translate').tap();
  await click('اسحبي لوح الفطور',true);await tick(14);await shot('kitchenAR');
  await click('مشمش',true);await click('أضيفي الشوفان',true);
  for(let i=0;i<3;i++)await click('قلّبي',true);
  await tick(40);await click('5 ثوانٍ',true);await tick(104);await shot('readyAR');
  await click('ضعيه على الصينية',true);await tick(25);await click('تأمّلي الصينية',true);
  await shot('apricotAR');await close();await page.reload();await ready();
  assert.equal(await page.evaluate(()=>walkTest.book.data.dish),'apricot');assert.deepEqual(errors,[]);
  console.log('Prepared berry and apricot breakfasts, carried the dish upstairs and restored the tray.');
  console.log('Guest switching, avatar and kitten restore, room reset and cancellation passed.');
  console.log('School tools, task, west tower, journal sticker and reload passed.');
  console.log('Chromium carry, inspection, dining, swing, postcard, reload and return passed.');
  }
}finally{
  await browser.close();
}
