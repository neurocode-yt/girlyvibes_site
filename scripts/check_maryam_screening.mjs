// Test the actual trip to A03. Only --links injects data, in a temporary
// browser context. Catch the entire popup request before it leaves Chromium.
import assert from 'node:assert/strict';
import {activities} from '../public/games/petal-lane/house/house-cards.mjs';

const stub={
  id:'video-fixture1234',activity:'house-guestbook',room:'desk',target:'desk',theme:6,seconds:93,
  original:'اختبار محلي للبطاقة',title:['A paper flower','زهرة ورقية'],
  focus:['Fold a page and press a flower.','اطوي صفحة واضغطي زهرة.'],
  takeaways:[['Fold','Press','Stamp'],['اطوي','اضغطي','اختمي']],
  question:['Which color?','أي لون؟'],watch:true,embed:true,topic:'creativity',
};
export async function mockLinks(page){
  const requests=[];
  const context=page.context();
  await context.route('https://www.youtube-nocookie.com/**',async route=>{
    requests.push({url:route.request().url(),referrer:route.request().headers().referer});
    await route.fulfill({status:200,contentType:'text/html',body:'<button>Local player</button>'});
  });
  await context.route('https://www.youtube.com/**',async route=>{
    requests.push({url:route.request().url(),referrer:route.request().headers().referer});
    await route.fulfill({status:200,contentType:'text/html',body:'<title>Local stand-in</title>'});
  });
  const cards=[stub,{...stub,id:'video-fixture5678',watch:false,title:['Lost page','صفحة مفقودة']},
    {...stub,id:'video-fixture9012',short:true,seconds:34,title:['A small bow','فيونكة صغيرة']}];
  await page.route('**/house/published-episodes.mjs',route=>route.fulfill({
    contentType:'text/javascript',body:'export const published='+JSON.stringify(cards),
  }));
  return requests;
}

export async function checkScreening({page,tick,shot,walk,use,click,close,lift,size,saved,ready},requests,direct,storybook){
  const stage=()=>page.evaluate(()=>{
    const {ui,home,p,camera}=walkTest;
    const v=ui.editor.roomView,s=v?.program,play=home.rooms.outings.theatre.play;
    return {step:ui.step,view:v?.view,sitting:!!v?.sitting,page:s?.page,route:s?.route,
      t:s?.t,visible:play.scene.visible,bird:play.bird.position.toArray().map(x=>Math.round(x*1e6)/1e6),
      at:[p.x,p.z,p.floor,p.yaw],lens:[...camera.position.toArray(),...camera.quaternion.toArray(),camera.fov]};
  });
  const tap=async id=>{
    const pt=await page.evaluate(id=>{
      const {home,camera}=walkTest;
      const {node,point}=home.rooms.outings.hits.theatre.targets.find(t=>t.id===id);
      camera.updateMatrixWorld();
      const v=node.localToWorld(point.clone()).project(camera);
      const x=(v.x+1)*innerWidth/2,y=(1-v.y)*innerHeight/2;
      const b=document.querySelector('#card').getBoundingClientRect();
      if(x<0||x>=innerWidth||y<0||y>=innerHeight||x>=b.left&&x<=b.right&&y>=b.top&&y<=b.bottom)throw Error('Covered '+id);
      return [x,y];
    },id);
    await page.touchscreen.tap(...pt);await tick();
  };
  const fit=async()=>assert(await page.locator('#card').evaluate(el=>el.scrollWidth<=el.clientWidth+1));
  const lang=async()=>{await page.locator('#translate').tap();await tick(2);await fit()};
  await size(1120,720);
  await walk([0,-3.6],[15.2,-3.6],[15.2,-5.45]);await lift('B · Garden vaults');
  await walk([15.2,-3.6],[0,-3.6],[0,8.69],[-20.79,8.69]);await use();
  await click('Tear ticket');await click('Find my seat');
  await walk([-17.35,8.69],[-17.35,11.45]);await use();
  await click('Fold seat down');await click('Sit in A03');await click('Look at the screen');
  await click('Open curtains');await tick(26);await click('Turn focus dial');await click('Turn focus dial');await tick(12);
  const seat=await stage(),prior=await saved();
  await tap('program');assert.equal((await stage()).page,'bill');await fit();
  if(storybook){
    const {checkStorybook}=await import('./check_maryam_storybook.mjs');
    return checkStorybook({page,tick,shot,walk,use,click,close,lift,size,saved,ready,tap,fit,lang});
  }
  if(direct){
    const {flights}=await import('./check_maryam_flights.mjs');
    return flights({page,tick,shot,walk,use,click,close,lift,size,saved,ready,tap,stage,fit,lang});
  }
  if(requests){
    const before=await stage();
    // Compare the live WebGL surface to the HTML player independently of
    // the camera math. Resizing must keep the same player and the same seat.
    const checkProjection=async()=>{
      const result=await page.evaluate(()=>{
        const {camera,home}=walkTest;
        const {glass,lantern}=home.rooms.outings.theatre;
        const film=document.querySelector('.cinema-film'),rect=film.getBoundingClientRect();
        const {width,height}=glass.geometry.parameters;
        camera.updateMatrixWorld();
        let error=0;
        for(const x of [-1,1])for(const y of [-1,1]){
          const point=glass.position.clone().set(x*width/2,y*height/2,0);
          const p=glass.localToWorld(point).project(camera);
          error=Math.max(error,Math.abs((1+p.x)*innerWidth/2-(x<0?rect.left:rect.right)),
            Math.abs((1-p.y)*innerHeight/2-(y>0?rect.top:rect.bottom)));
        }
        const foot=document.querySelector('.cinema-foot').getBoundingClientRect();
        return {error,portrait:rect.width<rect.height,lantern:lantern.visible,card:getComputedStyle(document.querySelector('#card')).visibility,
          backdrop:getComputedStyle(film.closest('dialog'),'::backdrop').backgroundColor,
          fits:rect.width>=200&&rect.height>=200&&rect.left>=0&&rect.top>=0&&rect.right<=innerWidth&&
            foot.top>=rect.bottom&&foot.bottom<=innerHeight};
      });
      assert(result.error<1&&result.fits&&!result.lantern,JSON.stringify(result));
      assert.equal(result.portrait,false);
      assert.equal(result.card,'hidden');
      assert.equal(result.backdrop,'rgba(0, 0, 0, 0)');
    };
    await click('A paper flower · 1:33');
    assert.equal(await page.locator('.file-notes li').count(),3);
    assert.equal(await page.locator('.watch-link').count(),0);
    assert.deepEqual(requests,[]);
    const option=page.getByRole('checkbox',{name:'Show YouTube controls'});
    assert(!await option.isChecked());
    assert.equal(await page.locator('.cinema-file').count(),0);
    await click('Watch in theatre');
    await page.frameLocator('.cinema-screen iframe').getByText('Local player').waitFor();
    assert.equal(requests.length,1);
    const embed=requests.shift();
    assert.equal(new URL(embed.url).pathname,'/embed/fixture1234');
    assert.equal(new URL(embed.url).searchParams.get('controls'),'0');
    assert.equal(embed.referrer,'http://127.0.0.1:4173/');
    await checkProjection();
    for(const [w,h] of [[390,844],[844,390],[320,568],[1120,720]]){
      await size(w,h);await checkProjection();
    }
    assert.equal(requests.length,0);
    await tick(130);
    assert.deepEqual((await stage()).at,seat.at);
    await click('Close player');await tick(5);
    assert.equal(await page.locator('.cinema-screen').count(),0);
    assert.equal(await page.evaluate(()=>walkTest.home.rooms.outings.theatre.glass.scale.x),1);
    assert.deepEqual(await saved(),prior);
    assert.deepEqual((await stage()).lens,before.lens);
    assert((await stage()).sitting);
    assert(await page.locator('.cinema-start').evaluate(el=>document.activeElement===el));
    await option.check();
    await click('Watch in theatre');
    await page.frameLocator('.cinema-screen iframe').getByText('Local player').waitFor();
    assert.equal(new URL(requests.shift().url).searchParams.get('controls'),'1');
    await click('Close player');
    await option.uncheck();
    await click('Watch on YouTube');await click('Back to the card');
    await click('Back to the program');await click('Lost page · 1:33');
    assert.match(await page.locator('#page').textContent(),/unavailable/);
    assert.equal(await page.getByRole('button',{name:'Watch on YouTube'}).count(),0);
    assert.equal(await page.locator('.cinema-start').count(),0);
    await click('Back to the program');assert.equal(requests.length,0);
    const menu=page.locator('#cinema-topic');
    assert.equal(await menu.locator('option[value="shorts"]').count(),0);
    for(const filter of ['all','creativity']){
      await menu.selectOption(filter);
      assert.equal(await page.getByText('A small bow · 0:34',{exact:true}).count(),0);
      assert.equal(await page.getByText('A paper flower · 1:33',{exact:true}).count(),1);
    }
    await menu.selectOption('all');
    assert.deepEqual(requests,[]);assert.deepEqual((await stage()).lens,before.lens);
    await click('A paper flower · 1:33');await click('Save bookmark');
    const marked=await saved();assert.deepEqual(marked.reading,[stub.id]);
    await click('Watch on YouTube');await lang();await fit();
    const anchor=page.locator('.watch-link');
    assert.equal(await anchor.getAttribute('rel'),'noopener noreferrer');
    const [tab]=await Promise.all([page.context().waitForEvent('page'),anchor.tap()]);
    await tab.waitForLoadState();assert.equal(await tab.title(),'Local stand-in');
    assert(await tab.evaluate(()=>window.opener===null));
    await tab.close();await page.bringToFront();await tick(3);
    assert.deepEqual(requests,[{url:'https://www.youtube.com/watch?v=fixture1234',referrer:undefined}]);
    await page.locator('.file-notes').waitFor();
    assert.equal(await page.locator('#heading').textContent(),stub.title[1]);
    assert.deepEqual((await stage()).at,before.at);assert.deepEqual((await stage()).lens,before.lens);
    assert((await stage()).sitting);await lang();await click('Back to A03');await tick();
    assert.deepEqual(await saved(),marked);assert.deepEqual((await stage()).lens,seat.lens);
    await click('Tonight’s program');await click('Lost page · 1:33');
    await click('Try it · Invitation');
    assert.equal(await page.locator('#target').textContent(),'G · Invitation');
    assert.deepEqual((await stage()).at,seat.at);
    await walk([-17.35,8.69],[0,8.69],[0,-3.6],[15.2,-3.6],[15.2,-5.45]);
    await lift('G · Grand Hall');await walk([15.2,-3.6],[0,-3.6],[0,12.2],[-3.7,12.2]);
    await use();
    const hint=activities.find(a=>a.id===stub.activity).focus;
    assert.equal(await page.locator('.file-tip').textContent(),hint[0]);
    await lang();assert.equal(await page.locator('.file-tip').textContent(),hint[1]);await lang();
    await click('Light the lamp');await close();assert((await saved()).lamp);
    // Remove the fixture from the feed entirely and reload. Only its obsolete
    // bookmark may go. The guest's lamp and seat are independent of viewing.
    await page.route('**/house/published-episodes.mjs',r=>r.fulfill({contentType:'text/javascript',body:'export const published=[]'}));
    await page.reload();await ready();
    const restored=await page.evaluate(()=>walkTest.book.data);
    assert.deepEqual(restored.reading,[]);assert(restored.lamp);
    assert.deepEqual(restored.theatre,prior.theatre);assert.equal(requests.length,1);
    console.log('Optional popup, refusal, unavailable link, same chair and camera, Arabic return, removed record and independent progress passed with local stand-ins.');
    return;
  }
  await shot('bill');
  await page.context().setOffline(true);
  await click('Start the paper play');await tick(26);await click('Pause');
  const paused=await stage();assert(paused.visible);await tick(150);assert.deepEqual(await stage(),paused);
  await shot('swallow');await click('Resume');await tick(90);
  assert.equal((await stage()).page,'choose');await shot('lights');
  await tap('garden');await tick(59);assert.equal((await stage()).route,'garden');await shot('garden');
  await tick(50);const home=await stage();assert.equal(home.page,'end');await shot('nest');
  await click('Another ending');await size(390,810);await lang();await shot('choose-ar');
  await tap('tower');await tick(47);assert.equal((await stage()).route,'tower');
  assert((await stage()).bird[1]>3);await shot('tower-ar');await tick(75);
  assert.deepEqual((await stage()).bird,home.bird);
  await size(844,390);await fit();await click('أعيدي العرض',true);await click('المشهد التالي',true);
  await click('أضواء الحديقة',true);await click('المشهد التالي',true);await shot('end-ar');
  await page.emulateMedia({reducedMotion:'reduce'});await tick();await size(320,640);
  await click('أعيدي العرض',true);assert.equal((await stage()).page,'choose');
  await click('فانوس البرج',true);assert.equal((await stage()).page,'end');await fit();
  await click('البرنامج',true);await lang();await size(1120,720);await click('Back to A03');await tick(15);
  assert.deepEqual(await stage(),{...seat,bird:home.bird});
  assert.deepEqual(await saved(),prior);
  await page.emulateMedia({reducedMotion:'no-preference'});
  await click('Tonight’s program');await click('Start the paper play');await tick(16);
  await close();assert(!(await stage()).visible);assert.deepEqual((await stage()).at,seat.at);
  await page.context().setOffline(false);await use();assert(!(await stage()).sitting);await close();
  console.log('A03, offline play, touch on lantern, flowers and tower, both endings, pause, skip, replay, reduced motion, Arabic, early exit and same seat passed.');
}
