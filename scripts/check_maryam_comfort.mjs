import assert from 'node:assert/strict';
export async function checkComfort({page,tick,shot,walk,use,click,close,size,ready,saved}){
  const settings=async()=>{await page.locator('#guide').tap();await click('Sound and motion',true)};
  const levels=()=>page.evaluate(()=>{
    const {audio,reduced}=walkTest;
    return [audio.context?.state,audio.volume,audio.cutoff,reduced.matches];
  });
  assert.equal((await levels())[0],undefined);
  // Deterministic local voice fixtures exercise dispatch. Hardware voices
  // and perceived volume are outside the scope of this software WebGL walk.
  await page.evaluate(()=>{
    window.lines=[];
    Object.defineProperty(window,'speechSynthesis',{configurable:true,value:{
      getVoices:()=>[{lang:'en-GB',localService:false},{lang:'en-US',localService:true}],
      speak:u=>lines.push([u.text,u.lang]),cancel:()=>{}
    }});
    Object.defineProperty(window,'SpeechSynthesisUtterance',{configurable:true,value:class{constructor(text){this.text=text}}});
  });
  await settings();
  await page.waitForFunction(()=>walkTest.audio.context?.state==='running');
  assert.equal((await levels())[1],.47);await click('Ambience · Soft');
  assert.equal((await levels())[1],.9);
  await click('Spoken hints · Off');await click('Try a hint');
  assert.deepEqual(await page.evaluate(()=>lines),[['The brass lift is behind the right staircase.','en-US']]);
  await click('Reduce motion · Off');assert((await levels())[3]);
  await shot('settings');await size(390,810);
  await page.locator('#translate').tap();await tick();await click('جرّبي تلميحًا',true);
  assert.equal(await page.evaluate(()=>lines.length),1);
  assert.match(await page.locator('#page').innerText(),/لا يتوفّر/);await shot('ar');
  await page.locator('#translate').tap();await size(900,540);await close();
  await walk([0,13.5],[19,13.5],[19,0],[21.4,0]);
  const closed=(await levels())[2];await use();await click('Open window');await tick(14);
  assert((await levels())[2]>closed+500);await click('Close window');await tick(14);
  assert.equal((await levels())[2],closed);await close();
  await walk([19,0],[19,13.5],[0,13.5],[0,16.6]);await tick(8);
  const doorway=(await levels())[2];assert(doorway>closed+800);
  // Seven metres into the hall the trailing camera still holds the doors.
  await walk([0,10]);await tick(10);
  const fading=(await levels())[2];assert(fading>closed&&fading<doorway);
  await walk([0,8]);await tick(10);
  assert.equal((await levels())[2],closed);
  await settings();await click('Ambience · Full');
  assert.equal((await levels())[1],0);await click('Try a hint');
  assert.equal(await page.evaluate(()=>lines.length),2);
  await close();await page.reload();await ready();
  assert.deepEqual((await saved()).comfort,{ambience:0,hints:true,still:true});
  await settings();assert.equal((await levels())[0],undefined);assert((await levels())[3]);
  await click('Reduce motion · On');await page.emulateMedia({reducedMotion:'reduce'});await tick();
  assert((await levels())[3]);await close();
  console.log('Web Audio levels, moving sash and doors, voice selection, missing Arabic voice, independent switches, reduced motion and reload passed.');
}
