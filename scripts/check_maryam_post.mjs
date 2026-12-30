// Run through scripts/check_maryam_chromium.mjs --post.
import assert from 'node:assert/strict';
export async function checkPost({page,tick,shot,walk,use,click,close,lift,size,ready,saved}){
  const guide=async()=>{await page.locator('#guide').tap();await tick()};
  const language=async()=>{await page.locator('#translate').tap();await tick()};
  const stairs=()=>walk([0,12],[6.25,12],[6.25,-4.36],[18.35,-4.36],[18.35,1.51]);
  const toDesk=()=>walk([18.35,4.9],[16.16,4.9],[16.16,5.47]);
  const toBox=()=>walk([21,5.47]);
  const fits=async()=>assert(await page.locator('#card').evaluate(c=>c.scrollWidth<=c.clientWidth+1));
  const pose=()=>page.evaluate(()=>{
    const m=walkTest.home.rooms.post;
    return {flap:m.flap.rotation.x,door:m.door.rotation.x,flag:m.flag.rotation.z,
      hand:m.note.visible,reply:m.reply.visible,letter:m.outgoing.visible};
  });
  const touch=async(name,i)=>{
    const xy=await page.evaluate(([name,i])=>{
      const {home,camera}=walkTest;
      const m=home.rooms.post.targets.find(t=>t.userData.mail[0]===name&&t.userData.mail[1]===i);
      const v=m.getWorldPosition(m.position.clone()).project(camera);
      return [innerWidth*(1+v.x)/2,innerHeight*(1-v.y)/2];
    },[name,i]);
    await page.touchscreen.tap(...xy);await tick(2);
  };
  const phase=async s=>assert.equal((await saved()).post.phase,s);
  const place=()=>page.evaluate(()=>{
    const {p,sky}=walkTest;
    return [p.x,p.y,p.z,p.floor,sky.minute,sky.weather];
  });
  await guide();await click('Rose window');await click('Friendship · Unlit');await click('Show the way');
  await stairs();await tick(27);await shot('entry');
  await toDesk();await tick(26);await shot('desk');const position=await place();await use();
  await shot('writing');await click('Let’s play together!');
  await page.getByRole('button',{name:'Fold the card'}).press('Enter');await tick(7);
  assert((await pose()).flap>.5&&(await pose()).flap<3.1);await shot('crease');
  await tick(20);await click('Butterfly');await shot('envelope');
  await phase('folded');assert.deepEqual(await place(),position);
  await click('Walk to my mailbox');assert((await pose()).hand);
  await walk([18.53,5.47]);await tick(22);await page.keyboard.down('q');await tick(24);await page.keyboard.up('q');
  await tick(10);await shot('carry');
  await toBox();await tick(24);await use();assert(!(await pose()).hand);await shot('post');
  await touch('outgoing');await tick(6);await phase('posted');assert((await pose()).letter);
  await shot('slot');await tick(13);assert(!(await pose()).letter);
  await touch('flag');await tick(21);await phase('waiting');await shot('flag');assert.equal(Math.abs((await pose()).flag),0);
  await click('Read it later');await page.reload();await ready();await phase('waiting');
  await size(390,810);
  await guide();await click('1 · My mailbox',true);
  await walk([0,-3.6],[15.2,-3.6],[15.2,-5.45]);await lift('1 · Rose Bridge');
  await walk([15.2,-3.5],[11.88,-3.5],[11.88,4.94],[21,4.94],[21,5.47]);
  await page.locator('#use').tap();await tick(4);
  await language();await shot('flag-ar');
  await touch('door');await tick(27);await shot('reply-ar');await fits();
  assert((await pose()).reply&&(await pose()).door>1.5);
  assert.equal((await saved()).post.replies[2].stamp,2);
  await touch('reply');await language();await shot('original');
  await click('Read the reply',true);await shot('reply');
  await close();await guide();await click('Rose window');await click('Friendship · Lit');await shot('rose');await close();
  await size(844,390);
  await guide();await click('Guest saves');await click('Moon');await close();
  await use();assert(!(await page.getByText(/Saved mail/).count()));await close();
  await guide();await click('Guest saves');await click('Rose');await close();
  await use();await click('Saved mail · 1 / 9');await click('Coco · Let’s play together!');
  await tick(25);await fits();await shot('saved');await close();
  // Visit the real sundial to collect the optional seal, then return by lift.
  await page.evaluate(()=>Object.assign(walkTest.sky,{held:true,minute:900,weather:'clear'}));
  await walk([21,4.9],[18.35,4.9],[18.35,-3.46],[15.2,-3.46],[15.2,-5.45]);
  await lift('R · Observatory');
  await walk([15.2,-2],[-1.46,-2],[-1.46,12.7],[-4.35,12.7],[-4.35,11.29]);await use();
  for(let j=0;j<6;j++)await click('Later');
  await click('Open the drawer');await tick(22);await click('Keep the wax seal');await click('Keep exploring');
  await walk([-4.35,12.7],[-1.46,12.7],[-1.46,-2],[15.2,-2],[15.2,-5.45]);await lift('1 · Rose Bridge');
  await walk([15.2,-3.4],[18.35,-3.4],[18.35,1.27]);await toDesk();
  await page.emulateMedia({reducedMotion:'reduce'});await size(320,650);await use();await click('Pip',true);
  await click('I’m proud of you!',true);await language();await fits();await shot('write-ar');
  await touch('paper');await phase('folded');assert.equal((await pose()).flap,Math.PI);
  for(const i of [0,2,1]){
    await touch('stamp',i);assert.equal((await saved()).post.card.stamp,i);
  }
  await click('اطبعي ختم الوردة',true);await fits();await shot('seal-ar');
  await click('نظرة أقرب',true);await shot('zoom');await fits();
  await click('العودة إلى الطوابع',true);
  await close();await page.reload();await ready();await stairs();await toDesk();await use();
  await phase('folded');await language();
  assert.deepEqual((await saved()).post.card,{friend:1,note:1,stamp:1,wax:true});
  await size(844,390);await shot('seal');await click('Walk to my mailbox');await toBox();await use();
  await click('Post my card',true);assert(!(await pose()).letter);
  await click('Raise the flag',true);assert.equal(Math.abs((await pose()).flag),0);
  await click('Open the mailbox',true);assert((await pose()).door>1.5);
  await shot('pip');await click('Back to mailbox');await click('Saved mail · 2 / 9');
  await click('Pip · I’m proud of you!');await fits();await close();await page.reload();await ready();
  assert((await saved()).post.replies[4].wax);assert((await saved()).roof.dial.seal);
  await guide();assert.equal(await page.locator('.rose-strip .earned').count(),1);
  console.log('Friend Post Office, both entrances, 3D taps, keyboard, wax, reduced motion, Arabic, saved replies, Friendship and guests passed.');
}
