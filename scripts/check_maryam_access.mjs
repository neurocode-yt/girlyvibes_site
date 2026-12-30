// M10 / Q05. All fixtures live in a disposable browser context. Normal walks
// cover the routes and nested activities. This independent pass opens every
// sheet to check both exits, direction, focus containment and target sizes.
import assert from 'node:assert/strict';
export function installPanelChecks(page){
  return page.route(/\/house\/journal\.mjs(?:\?.*)?$/,async route=>{
    const src=await (await route.fetch()).text();
    const body=src.replace('  function interact(){',`
  window.auditSheets=[...new Set([
    'ideas','maryam','welcome','dream','calm','printWall','service','directory','vanity','alcove','gate','nursery','recipe',
    ...Object.keys(festiveSpots),...Object.keys(outings),...Object.keys(creativeSpots),
    ...Object.keys(winterSpots),...grottoPages,...Object.keys(secretSpots),'salon','pins',
    'post','mailbox','rose','archive','library','pantry','breakfast',...guestPages,
    ...pavilionPages,...Object.keys(tables),'inspect','belongings','returnItem','guide',
    'desk','seasons','comfort','lift','tools','school','pack','won','bed','routine','constellation','suite',...roofPages,'guest'
  ])];
  window.openSheet=(id,lights)=>{
    round=schoolRound(data);data.recipe=0;
    Object.assign(editor,{piece:'tray',reset:'tray',orbit:0,room:'hall',turn:0,angle:0,zoom:0,lights,
      photo:'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg"/%3E'});
    show(id);
  };
  function interact(){`);
    await route.fulfill({contentType:'text/javascript',body});
  });
}
export async function checkAccess({page,tick,shot,walk,click,close,size,ready,saved}){
  const key=async code=>{await page.keyboard.press(code);await tick(2)};
  const active=()=>page.evaluate(()=>document.activeElement.id||document.activeElement.textContent.trim());
  await size(320,640);await key('m');await shot('guide-phone');
  assert(await page.locator('.rose-strip').evaluate(el=>el===document.activeElement));
  await key('Shift+Tab');assert.equal(await active(),'close');
  await key('Shift+Tab');assert.equal(await active(),'translate');
  await key('Shift+Tab');assert(await page.evaluate(()=>document.activeElement===Array.from(document.querySelectorAll('#card button')).at(-1)));
  await shot('last-control');await key('Tab');assert.equal(await active(),'translate');
  await key('Escape');assert.equal(await active(),'view');
  await page.locator('#guide').focus();await key('Enter');await key('Escape');assert.equal(await active(),'guide');
  await key('m');await click('Guest saves');await click('Clear this guest');
  assert.equal(await active(),'Cancel');await key('Enter');assert.equal(await page.evaluate(()=>walkTest.ui.step),'guests');
  await click('Reset one room');await click('Grand Hall');assert.equal(await active(),'Cancel');
  await key('Enter');await close();assert.equal(await page.evaluate(()=>walkTest.book.data.lamp),false);
  await key('m');await click('Lighter effects · Off');await key('Enter');assert.equal((await saved()).lightEffects,false);await close();
  await page.locator('#view').focus();
  const z=await page.evaluate(()=>walkTest.p.z);
  await page.keyboard.down('w');await tick(4);await page.keyboard.up('w');
  assert((await page.evaluate(()=>walkTest.p.z))<z);
  await walk([0,12.16],[-4.22,12.16]);await key('e');assert.equal(await page.evaluate(()=>walkTest.ui.step),'desk');await shot('keyboard');
  await close();assert.equal(await active(),'view');
  await page.reload();await ready();
  const failures=[];
  let total=0;
  for(const [width,height,ar] of [[320,640,false],[844,390,true],[768,1024,false],[1366,768,true],[568,320,false],[390,810,true]]){
    await size(width,height);await page.emulateMedia({reducedMotion:ar?'reduce':'no-preference'});
    if(await page.evaluate(()=>document.documentElement.lang)!==(ar?'ar':'en'))await page.locator('#lang').tap();
    await tick(2);
    const result=await page.evaluate(async ar=>{
      const {lanternShow}=await import('./lantern-show.mjs');
      const card=document.querySelector('#card'),view=document.querySelector('#view');
      const verdict=[],fail=(id,msg)=>verdict.push(id+' '+msg);
      Object.assign(document.documentElement.style,{});view.focus();
      for(const id of window.auditSheets){
        try{
          window.openSheet(id,lanternShow(walkTest.book.data.roof,255));
          if(!card.open||!card.contains(document.activeElement))fail(id,'focus escaped');
          if(!card.querySelector('#heading')?.textContent.trim())fail(id,'missing heading');
          if(getComputedStyle(card).direction!==(ar?'rtl':'ltr'))fail(id,'direction');
          if(card.scrollWidth>card.clientWidth+1)fail(id,'overflow '+card.scrollWidth+'/'+card.clientWidth);
          for(const b of card.querySelectorAll('button,input,select,a[href]')){
            const r=b.getBoundingClientRect();
            if(!r.width||b.disabled)continue;
            if(r.height<43.9||r.width<43.9)fail(id,'size '+[r.width,r.height]+' '+b.textContent.slice(0,16));
          }
          card.scrollTop=card.scrollHeight;
          const x=card.querySelector('#close'),r=x.getBoundingClientRect();
          const hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);
          if(!x.contains(hit))fail(id,'close covered');
          if(ar)x.click();else card.dispatchEvent(new Event('cancel',{cancelable:true}));
          if(card.open||walkTest.ui.step||document.activeElement!==view)fail(id,'exit');
        }catch(err){
          fail(id,err.message);if(card.open)card.querySelector('#close').click();view.focus();
        }
      }
      return {verdict,count:auditSheets.length};
    },ar);
    total+=result.count;
    if(result.verdict.length)console.log('Audit '+width+' '+JSON.stringify([...new Set(result.verdict)].slice(0,18)));
    failures.push(...result.verdict);
    if(ar&&width===844){
      await page.locator('#guide').tap();await tick();await shot('guide-wide-ar');await close();
    }
    if(width===390){
      await page.locator('#guide').tap();await click('ملفات الضيفات',true);await shot('guests-ar');await close();
    }
  }
  assert.deepEqual(failures.slice(0,15),[]);
  console.log('Checked '+total+' panel exits, target sizes, focus, English, Arabic, both orientations and keyboard navigation. Cookbook covered by --serve.');
}
