import assert from 'node:assert/strict';

export async function checkDay({page,tick,shot,walk,lift,size,click,close}){
  async function setClock(minute,weather='clear'){
    await page.evaluate(([minute,weather])=>{
      Object.assign(walkTest.sky,{minute,weather,held:true});
    },[minute,weather]);
    await tick(3);
    return page.evaluate(()=>{
      const {sky,home}=walkTest,c=home.rooms.cycle;
      return {t:sky.minute,x:c.medallion.position.x,z:c.medallion.position.z,
        sun:c.medallion.material.opacity,shutters:c.panels.map(p=>p.hinge.rotation.y*p.s),
        roof:c.path.visible,lights:c.amber.visible,rays:c.rays.filter(r=>r.m.visible).length};
    });
  }
  const look=async(yaw,pitch)=>{await page.evaluate(([y,p])=>Object.assign(walkTest.p,{yaw:y,pitch:p}),[yaw,pitch]);await tick(3)};
  await page.keyboard.press('c');await look(0,-.13);
  const dawn=await setClock(475);assert(dawn.x<0&&dawn.rays===8);await shot('morning');
  const finishes=()=>page.evaluate(()=>{
    let root=walkTest.home.rooms.cycle.amber;
    while(root.parent)root=root.parent;
    const swatches=new Set(),materials=new Set();
    let glow;
    root.traverse(o=>{
      const m=o.material;
      if(!m||!['brass','glass','silk','velvet','oak','limestone'].includes(m.name))return;
      if(m.name==='glass')glow=m.emissiveIntensity;
      swatches.add(m.map?.uuid);materials.add(m.name);
    });
    return {swatches:swatches.size,materials:materials.size,glow};
  });
  const warm=await finishes();assert.equal(warm.swatches,6);assert.equal(warm.materials,6);
  const sunset=await setClock(1043);assert(sunset.x>0&&sunset.z>dawn.z+1);await shot('sunset');
  assert((await setClock(1043,'rain')).sun<sunset.sun*.6);
  const night=await setClock(1300);assert(night.lights&&night.rays===0);await shot('hall-night');
  assert((await finishes()).glow>warm.glow);
  await walk([0,13.5],[8.1,13.5]);await look(-.55,.12);await shot('lamplight');
  await setClock(750);await shot('stone');
  await walk([0,13.5]);await look(0,-.13);
  await page.emulateMedia({reducedMotion:'reduce'});await page.locator('#guide').tap();await tick(2);
  await click('Lighter effects · Off',true);await close();
  assert(!(await setClock(820)).rays);
  await walk([0,29.49],[-15.55,29.49]);await look(0,.078);
  const closed=await setClock(300);assert(closed.shutters.length===4&&closed.shutters.every(a=>a===0));
  await shot('cafe-dawn');
  const mid=await setClock(355);assert(mid.shutters.every(a=>a>.8&&a<1));
  assert((await setClock(400)).shutters.every(a=>a>1.8));await shot('cafe-open');
  await walk([0,29.49],[0,-3.6],[15.2,-3.6],[15.2,-5.45]);await lift('R · Observatory');
  await walk([15.2,-3.6],[12.5,-3.6],[12.5,13.72]);await look(Math.PI,-.048);
  assert(!(await setClock(740)).roof);await size(844,390);await shot('bridge-day');
  assert((await setClock(1290)).roof);await shot('bridge-night');
  await tick(75);assert.equal(await page.evaluate(()=>walkTest.sky.minute),1290);
  console.log('Morning and sunset spill, rain, warm hall sconces, reduced motion, lighter rays, both pairs of shutters, night roof and held clock passed.');
}
