import assert from 'node:assert/strict';
import {petalMask} from '../public/games/petal-lane/house/petals.mjs';

// One new guest, no edited progress. Earn the celebration only by playing.
export async function checkRewards({page,tick,shot,walk,use,click,close,lift,size,ready,saved}){
  const guest=async id=>{await page.locator('#guide').tap();await click('Guest saves');await click(id);await close()};
  const check=async expected=>{
    await tick(3);
    const data=await saved(),lit=data?petalMask(data):0;
    assert.equal(lit,expected);
    const count=lit.toString(2).replaceAll('0','').length;
    assert.deepEqual(await page.evaluate(()=>{
      const {home}=walkTest;
      return [home.petals.filter(m=>m.scale.y>.03).length,home.rooms.decor.gifts.filter(g=>g.visible).length];
    }),[count,count]);
    console.log('Earned',count,'of 8, mask',lit);
  };
  const act=async(...list)=>{for(const name of list)await click(name)};
  const ride=async name=>{await walk([15.2,-3.6],[15.2,-5.45]);await lift(name);await walk([15.2,-3.6])};
  await guest('Moon');await check(0);
  await walk([0,12.1],[-6.25,12.1],[-6.25,-4.31],[-11.68,-4.31],[-11.68,4.26],[-14.6,4.26]);
  await use();await act('The timetable','Sketchbook','Zip the bag');await close();await check(0);
  await use();await act('The timetable','Pack with me');await check(1);
  await act('Pack again','The timetable','Sketchbook','Pencil','Eraser','Zip the bag');
  await check(1);await close();assert.equal((await saved()).charm,'suite');
  await walk([-11.68,4.26],[-11.68,-4.31],[11.7,-4.31],[11.7,11.69],[14.41,11.69],[16.43,12.43]);
  await use();await click('Turn the frame');await tick(26);
  await act('I’ll smile at you from the front row.','Walk to pinboard');await check(1);
  await walk([21.24,12.43]);await use();await click('Pin my message');await tick(24);await close();await check(3);
  await walk([16.43,12.43],[14.41,11.69],[11.7,11.69],[11.7,4.94],[16.16,4.94],[16.16,5.47]);
  await use();await act('Let’s play together!','Fold the card');await tick(22);
  await act('Butterfly','Walk to my mailbox');await walk([21,5.47]);await use();
  await act('Post my card','Raise the flag');await close();await check(3);
  await use();await click('Open the mailbox');await tick(24);await shot('three-rewards');await close();await check(7);
  await walk([21,4.9],[18.35,4.9],[18.35,-3.6]);await ride('2 · My Suite');
  await walk([15.2,6.28],[18.35,6.28],[18.35,8.74]);await use();await act('Flowers','Gift','Teapot');
  await tick(25);await act('Frame the shot','Snap the slate');await tick(30);await close();await check(7);
  await walk([18.35,6.28],[20.64,6.28],[20.64,2.38],[20.05,1.55]);await use();
  await act('Print theatre poster','Replace poster');await close();await check(15);
  await walk([20.05,2.38],[15.2,2.38],[15.2,-3.6],[-12,-3.6],[-12,13.49],[-18.4,13.49]);
  await use();await act('Cross left strand · 1/3','Cross right strand · 2/3','Cross left strand · 3/3','Rose clasp');
  await check(15);await click('Save sketch');await close();await check(47);
  await walk([-12,13.49],[-12,-3.6],[6.6,-3.6],[6.6,-11.48]);await use();
  await act('Tuck Coco in','Fold back the quilt','Tuck Coco in');await close();await check(175);
  await walk([6.6,-3.6]);await ride('R · Observatory');await walk([0,-3.6],[0,-5.45]);await use();
  await click('Open dome');await tick(27);await click('Aim telescope');
  for(let i=0;i<3;i++)await act('Star '+(i+1),'Link star · '+i+'/3');
  await click('Look up');await close();await check(239);
  await walk([0,-2.6],[-12.5,-2.6],[-12.5,23.86],[-9.37,23.86],[-9.37,26.6]);await use();
  for(const [i,color] of ['Lilac','Mint','Honey','Rose','Sky','Iris','Apricot','Peony'].entries()){
    if(i===7)await check(239);
    await act('Pot '+(i+1),color);
  }
  await check(255);await click('Celebrate eight petals');await tick(112);await shot('eight-petals');
  assert(await page.evaluate(()=>walkTest.ui.editor.lights.complete&&walkTest.home.roofWalk.lights.leaves.every(l=>l.m.opacity===1)));
  await act('Replay','Watch from the lawn');await tick(106);await shot('eight-lawn');await close();
  await page.reload();await ready();assert.equal((await saved()).guests.active,'moon');await check(255);
  await guest('Rose');await check(0);await guest('Moon');await check(255);
  await walk([0,-3.6]);await ride('2 · My Suite');await walk([15.2,6.2],[8,6.2],[8,13.72],[7.12,13.72]);
  await use();await click('Keepsakes · 8/8');await shot('souvenirs');
  await size(390,810);await page.locator('#translate').tap();await tick(2);await shot('souvenirs-ar');
  assert(await page.locator('#card').evaluate(c=>c.scrollWidth<=c.clientWidth+1));await close();await check(255);
  console.log('Fresh Moon guest earned all eight, replayed the celebration and kept all souvenirs after reload and guest changes.');
}
