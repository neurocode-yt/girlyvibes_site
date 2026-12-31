// Q08. Exercise the explicit valley-only fallback without loading the estate.
// Only the test page owns fixtures and a stepping clock. All play and saves
// go through the existing valley, including the road's own input handlers.
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
const out=process.env.HOUSE_PICTURES||'test-results/maryam';
await mkdir(out,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,
  args:['--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage']});
try{
  const page=await browser.newPage({viewport:{width:900,height:540},hasTouch:true});
  const errors=[];
  page.on('pageerror',e=>{console.error(e.message);errors.push(e.message)});
  page.on('console',e=>{if(e.type()==='error'){
    console.error(e.text().slice(0,200));
    if(/WebGLProgram|Shader Error|GL_INVALID/.test(e.text()))errors.push(e.text().slice(0,180));
  }});
  // Keep this test offline. Suppress intermediate paints on software WebGL.
  await page.route(/^https:/,r=>r.abort());
  const patch=async(pattern,change)=>page.route(pattern,async route=>{
    const src=await (await route.fetch()).text();
    const body=change(src);
    await route.fulfill({contentType:'text/javascript',body});
  });
  const requested=[];
  page.on('request',r=>{if(r.url().includes('/petal-lane/house/'))requested.push(r.url())});
  await patch(/\/petal-lane\/main\.js(?:\?.*)?$/,src=>src
    .replaceAll('requestAnimationFrame(frame);','')
    .replace('function frame(now) {',`
      window.orig={
        s,ui,visit,scene,get driving(){return driving},
        step(n=1){for(let i=0;i<n;i++)frame(last+50)},
        render(){window.paint=true;frame(last+16);window.paint=false}
      };
      function frame(now) {`)
    .replace('dive.render(s);','if(window.paint)dive.render(s);'));
  await patch(/\/petal-lane\/open-road\.js(?:\?.*)?$/,src=>src.replace('renderer.render(world,cam);','if(window.paint)renderer.render(world,cam);'));
  await page.addInitScript(()=>{
    if(sessionStorage.valleyFixture)return;
    sessionStorage.valleyFixture='1';
    localStorage.setItem('petal-lane.street.v1',JSON.stringify({
      coins:[1,3,5],opened:[0],sound:false,music:false,sensitivity:83,style:{look:'lilac',hat:'ears'},
      sky:{minute:720,day:1,weather:'clear',held:true}}));
    localStorage.setItem('petal-lane.companion.v1',JSON.stringify({name:'Coco',best:156,spent:100,owned:[0,2],worn:2}));
    localStorage.setItem('petal-lane.maryam-house.v1',JSON.stringify({lamp:true,bedding:1}));
  });
  page.setDefaultTimeout(17000);
  const tick=(n=1)=>page.evaluate(n=>orig.step(n),n);
  async function ready(){
    await page.waitForFunction(()=>!!window.orig,null,{timeout:90000});await tick(3);
    assert(await page.evaluate(()=>!orig.visit&&!orig.s.inHouse&&!Valley.house&&!Valley.destinations.house&&
      !document.querySelector('#house-controls,[data-place=house]')&&Town.coins.length===775));
    assert.deepEqual(requested,[]);
  }
  const shot=async name=>{
    await page.evaluate(()=>orig.render());
    await page.screenshot({type:'jpeg',quality:78,path:out+'/'+name+'.jpg',timeout:90000});
    console.log('Rendered '+name);
  };
  const go=async place=>{
    await page.keyboard.press('m');
    await page.locator('#trips [data-place="'+place+'"]').click();await tick(2);
  };
  const data=()=>page.evaluate(()=>['street','companion','maryam-house'].map(k=>JSON.parse(localStorage.getItem('petal-lane.'+k+'.v1'))));
  const press=async key=>{await page.keyboard.press(key);await tick(2)};
  const hold=async(key,n)=>{await page.keyboard.down(key);await tick(n);await page.keyboard.up(key)};
  await page.goto('http://127.0.0.1:4173/games/petal-lane/?house=0',{timeout:120000});await ready();
  const initial=await data();await shot('valley');
  assert(await page.evaluate(()=>orig.s.style.hat==='ears'&&orig.s.sky.held&&orig.s.sky.minute===720));
  // The fountain occupies (0, 0). Ride up the market road first, then
  // walk down the east side to view the five shopfronts in each row.
  await press('b');await hold('w',32);await tick(8);
  assert(await page.evaluate(()=>orig.s.riding&&orig.s.z<-10));
  await press('b');await go('home');await press('v');
  await hold('d',35);await tick(6);await hold('s',110);await tick(8);
  console.log('Shop walk',await page.evaluate(()=>[orig.s.x,orig.s.z]));
  assert(await page.evaluate(()=>orig.s.x>3&&orig.s.z>4));
  const shops=await page.evaluate(()=>{
    orig.s.yaw=-Math.PI/2;orig.s.pitch=.04;
    return [-1,1].flatMap(side=>Array.from({length:5},(_,i)=>{
      const z=4.45+i*8.4;
      return !Town.canStand(15.46*side,z,.4)&&[5,6,7,8,9,10,11].some(x=>Town.canStand(x*side,z,.4));
    }));
  });
  assert(shops.every(Boolean),JSON.stringify(shops));await tick(12);await shot('shops');await press('v');
  await press('g');await page.locator('[data-look=mint]').click();await page.locator('[data-hat=flowers]').click();
  await tick(3);await shot('wardrobe');await page.locator('#save-look').click();await tick();
  assert(await page.evaluate(()=>orig.s.running&&!orig.s.riding&&orig.s.style.look==='mint'&&orig.s.style.hat==='flowers'));
  await page.locator('#cat-launch').tap();
  const room=page.locator('#kitten-room');
  for(const label of [/Feed/,/Water/,/Brush/])await room.getByRole('button',{name:label}).click();
  await room.getByRole('button',{name:'Outfits'}).click();
  await room.getByRole('button',{name:/Mint cape/}).click();
  await room.getByRole('button',{name:/Buy and wear/}).click();
  await shot('companion');await room.locator('.dismiss').click();
  await page.waitForFunction(()=>orig.s.running);await tick(3);
  const pet=(await data())[1];
  assert(pet.worn===1&&pet.done.includes('feed')&&pet.done.includes('water')&&pet.done.includes('brush')&&pet.owned.includes(2));
  await press('t');await page.locator('[data-sky=sunset]').click();await page.locator('[data-sky=clouds]').click();
  await tick(2);await shot('sky');await page.locator('#sky-done').click();await tick();
  assert(await page.evaluate(()=>orig.s.sky.held&&orig.s.sky.minute===1020&&orig.s.sky.weather==='clouds'));
  await go('pearl');await press('f');
  assert(await page.evaluate(()=>orig.s.swim?.b===Swimming.pearl));
  await hold('w',70);await hold('c',24);
  assert(await page.evaluate(()=>orig.s.swim.depth>.1));await shot('river');
  await go('tower');await press('2');
  assert(await page.evaluate(()=>orig.s.tower.style===1&&!orig.s.swim));
  await page.keyboard.down('Shift');await page.keyboard.down('w');
  await page.evaluate(()=>{for(let j=0;j<380&&orig.s.tower?.phase==='stairs';j++)orig.step()});
  await page.keyboard.up('w');await page.keyboard.up('Shift');await tick(15);
  assert(await page.evaluate(()=>orig.s.tower?.phase==='air'&&orig.s.y>8));await shot('dive');
  await tick(120);assert(await page.evaluate(()=>!orig.s.tower&&orig.s.swim?.retryUntil>orig.s.time));
  await press('r');assert(await page.evaluate(()=>orig.s.tower?.phase==='stairs'));
  await go('road');await hold('w',29);
  assert(await page.evaluate(()=>orig.driving&&Number(document.querySelector('#drive-hud b').textContent)>0));
  await shot('road');await page.locator('[data-cmd=leave]').tap();await tick(4);
  assert(await page.evaluate(()=>!orig.driving&&orig.s.running&&!orig.s.tower&&!orig.s.swim&&!orig.s.inHouse));
  await go('home');await hold('w',10);assert(await page.evaluate(()=>orig.s.z<-6));
  await shot('return');await page.reload({timeout:120000});await ready();
  const [street,cat,house]=await data();
  assert.deepEqual(house,initial[2]);assert.equal(cat.worn,1);assert.equal(cat.name,'Coco');
  assert(initial[0].coins.every(id=>street.coins.includes(id))&&street.opened.includes(0));
  assert.equal(street.sound,false);assert.equal(street.sensitivity,83);
  assert(await page.evaluate(()=>orig.s.style.look==='mint'&&orig.s.style.hat==='flowers'&&orig.s.sky.held&&orig.s.sky.minute===1020&&orig.s.sky.weather==='clouds'));
  assert.deepEqual(requested,[]);assert.deepEqual(errors,[]);
  console.log('Ordinary startup and reload, bicycle, ten shops, wardrobe, pet care, purchase, clock, swimming, dive, retry, driving and saves passed.');
}finally{await browser.close()}
