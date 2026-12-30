import assert from 'node:assert/strict';
export async function checkSeasons({page,tick,shot,walk,use,click,close,size,ready,saved}){
  const open=async()=>{await use();await click('Seasonal letters',true)};
  const view=()=>page.evaluate(()=>{
    const {home,book,ui}=walkTest,g=home.rooms.season;
    const card=document.querySelector('#card');
    return {...book.data.season,visible:g.cord.visible,show:g.parade.visible,count:g.parade.count,
      age:ui.editor.season?.time,pose:g.parade.instanceMatrix.array.slice(0,16).join(','),
      fits:card.scrollWidth<=card.clientWidth+1};
  });
  const go=()=>walk([0,12.16],[-3.69,12.16]);
  await go();await open();await shot('weekly');
  const themes=['✿ Spring','☀ Summer','❧ Autumn','❄ Winter'];
  for(const theme of themes){
    await click(theme,true);await click('Open the letter',true);await click('Decorate the hall',true);
    await tick(39);
    const v=await view();assert(v.fits&&v.show&&v.visible&&v.count===96&&v.age>1.8);
    assert.equal(v.theme,theme.slice(2).toLowerCase());await shot(v.theme);
    await click('Replay celebration');assert((await view()).age<.2);
    await tick(170);assert(!(await view()).show);assert((await view()).visible);
  }
  assert.deepEqual((await saved()).season,{theme:'winter',read:15});
  await click('Replay celebration');await click('Stop celebration');await close();
  await page.reload();await ready();assert((await view()).visible&&!(await view()).show);
  await go();await open();await click('❄ Winter');await size(390,810);
  await page.emulateMedia({reducedMotion:'reduce'});await page.locator('#translate').tap();await tick();
  await click('افتحي الرسالة',true);await click('أعيدي الاحتفال',true);
  const before=await view();await tick(100);const after=await view();
  assert(before.show&&after.fits&&after.show);assert.equal(before.pose,after.pose);await shot('winter-ar');
  await page.locator('#translate').tap();await close();await size(900,540);
  const choose=async label=>{await page.locator('#guide').tap();await click('Guest saves');await click(label);await close()};
  await choose('Moon');assert(!(await view()).visible);assert.equal((await view()).read,0);
  await choose('Rose');assert((await view()).visible);assert.equal((await view()).read,15);
  await open();await click('Put decorations away');assert(!(await view()).visible);
  await click('Back to the invitation');await close();await page.reload();await ready();
  assert.deepEqual((await saved()).season,{theme:null,read:15});
  console.log('All four garlands, letter and event replays, natural stops, removal, guest returns, Arabic touch and still display passed.');
}
