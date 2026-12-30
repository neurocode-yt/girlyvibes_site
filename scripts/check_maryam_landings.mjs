import {watchTray} from './check_maryam_doors.mjs';
import assert from 'node:assert/strict';

// Use the normal walking controller through every landing in sequence.
// The separate --passage walk tests the optional bookcase stair with a tray.
export async function checkLandings({page,tick,shot,walk,lift,size,use,click,close}){
  await walk([0,13.5],[15.6,13.5],[15.6,8.42]);
  await use();await click('Carry the tray');await close();await watchTray(page);
  await walk([15.6,13.5],[0,13.5]);
  const at=async f=>{
    await tick(3);
    const state=await page.evaluate(()=>{
      const {p,friend}=walkTest;
      return [p.floor,p.y,p.flight===null,friend.following];
    });
    assert.deepEqual(state,[f,4.8*f,true,true]);
  };
  for(const s of [-1,1]){
    const x=6.25*s;
    await walk([0,12],[x,12]);
    // Follow the curve with the walking controller. Turn back halfway up.
    await page.evaluate(()=>walkTest.p.yaw=0);
    await page.keyboard.down('w');await tick(61);await page.keyboard.up('w');
    assert(await page.evaluate(()=>walkTest.p.flight?.central));
    await page.keyboard.down('s');await tick(61);await page.keyboard.up('s');await at(0);
    await walk([x,-4.31]);await at(1);
    await walk([x,12]);await at(0);
  }
  await walk([0,12],[0,-3.6],[15.2,-3.6],[15.2,-5.45]);
  await lift('B · Garden vaults');await at(-1);
  await walk([15.2,-3.6],[20.6,-3.6],[20.6,-2.65]);
  for(const s of [1,-1]){
    const x=s*20.6,inner=s*17.86;
    for(let f=0;f<=3;f++){
      await walk([x,-14.96]);await at(f);
      await walk([inner,-14.96],[inner,-2.65]);
      if(f<3)await walk([x,-2.65]);
    }
    await walk([inner,11],[12.5*s,11],[12.5*s,23.87],[0,23.87]);await at(3);
    await shot(s===1?'landings-east':'landings-west');
    await walk([-12.5*s,23.87],[-12.5*s,11],[-inner,11],[-inner,-2.65]);
    for(let f=2;f>=-1;f--){
      await walk([-inner,-14.96],[-x,-14.96],[-x,-2.65]);await at(f);
      if(f>-1)await walk([-inner,-2.65]);
    }
    await size(844,390);
  }
  await walk([20.6,-3.6],[15.2,-3.6],[15.2,-5.45]);
  for(const [i,label] of ['G · Grand Hall','1 · Rose Bridge','2 · My Suite','R · Observatory','G · Grand Hall'].entries()){
    await lift(label);await at(i%4);
    await walk([15.2,-3.6],[15.2,-5.45]);
  }
  await walk([15.2,-3.6],[0,-3.6],[0,12]);await at(0);await shot('landings-return');
  console.log('All ten public flights both ways, both Skybridge crossings, all lift stops and rooftop return passed with the kitten and tray.',await page.evaluate(()=>window.samples),'frames checked.');
}
