// Walk every signed threshold in the live scene. No coordinate overrides.
// Use one sample of the guide's distance field at a time to hug the aisle.
import assert from 'node:assert/strict';
import {audit} from './maryam_room_routes.mjs';
import {destinations} from '../public/games/petal-lane/house/floorplan.mjs';

export async function watchTray(page){
  await page.evaluate(async()=>{
    const {p,plan,home,friend,book,cat,car}=walkTest;
    const tray=home.rooms.service.models.tray;
    window.samples=0;
    window.checkRoute=()=>{
      if(!book.data.items.tray.held||!friend.following)throw Error('Lost companion or tray');
      if(car.active||walkTest.ui.step)return;
      if(!tray.visible||!cat.root.visible)throw Error('Invisible companion or tray');
      const q=cat.root.position;
      if(Math.hypot(q.x-p.x,q.z-p.z)>1.42)throw Error('Kitten left behind');
      const t=tray.position;
      if(Math.hypot(t.x-p.x,t.z-p.z)>1)throw Error('Tray left behind');
      const angle=tray.rotation.y,c=Math.abs(Math.cos(angle)),s=Math.abs(Math.sin(angle)),scale=tray.scale.x;
      for(const w of plan.walls){
        if(w.h<=0||w.y>p.y+1.4||w.y+w.h<=p.y+.05)continue;
        const inside=(point,x,z)=>Math.abs(w.x-point.x)<w.w/2+x-.001&&Math.abs(w.z-point.z)<w.d/2+z-.001;
        const collision=inside(p,.31,.31)?'player':inside(q,.19,.19)?'kitten':
          w.y+w.h>t.y+.005&&inside(t,scale*(.348*c+.199*s),scale*(.348*s+.199*c))?'tray':'';
        if(collision)throw Error(collision+' collision at '+[p.x,p.z,p.floor]+' vs '+[w.x,w.z,w.w,w.d]);
      }
      window.samples++;
    };
  });
}

export async function checkDoors({page,walk,click,tick,use,close,lift,shot,size},alternate=false){
  await walk([0,13.5],[15.6,13.5],[15.6,8.42]);await use();await click('Carry the tray');await close();
  await walk([15.6,13.5],[0,13.5],[0,-3.6],[6.7,-3.6],[6.7,-4.64]);
  await use();await click('Slide doors open');await tick(22);await close();
  await watchTray(page);
  await page.evaluate(async()=>{
    const {routeField}=await import('./directions.mjs');
    const {p,plan,home}=walkTest;
    if(home.rooms.signs.length!==30||!plan.ball.passable)throw Error('Missing signs or closed ballroom');
    window.aisle=(x,z)=>{
      const seek=routeField(plan,p.floor,x,z,1);
      for(let i=0;i<280;i++){
        if(Math.hypot(p.x-x,p.z-z)<.36){walkTest.to(x,z);return}
        const [a,b]=seek(p);
        if(Math.hypot(a-p.x,b-p.z)>.94)throw Error('No route from '+[p.x,p.z]+' to '+[x,z]);
        walkTest.to(a,b);
      }
      throw Error('Unreachable '+[x,z]);
    };
  });
  const route=(x,z)=>page.evaluate(([x,z])=>window.aisle(x,z),[x,z]);
  for(const f of [0,-1,1,2,3]){
    if(f!==0){
      await route(15.2,-5.45);
      await lift(['B · Garden vaults','','1 · Rose Bridge','2 · My Suite','R · Observatory'][f+1]);
    }
    if(f===1)await size(844,390);
    if(f===2){await size(1024,768);await page.emulateMedia({reducedMotion:'reduce'})}
    if(f===2){
      await route(0,13.72);
      await walk([0,20.9]);await tick(18);await shot('tray-balcony');
      await walk([0,13.72]);
    }
    if(f===3)await size(900,540);
    for(const {door:[x,z,dx,dz],number,id} of destinations.filter(d=>d.f===f)){
      console.log('Approach',number,id);
      const outside=id==='gate'?.85:1.23,inside=({theatre:.87,swing:.8,clock:.83})[id]??1.16;
      const a=[x-dx*outside,z-dz*outside],b=[x+dx*inside,z+dz*inside];
      await route(...a);await tick(22);
      const at=async side=>assert(await page.evaluate(([x,z,dx,dz,side])=>{
        const {p,cat}=walkTest;
        return [p,cat.root.position].every(q=>((q.x-x)*dx+(q.z-z)*dz)*side>.09);
      },[x,z,dx,dz,side]),id+' player and companion');
      await walk(b);await tick(19);await at(1);
      assert.equal(await page.evaluate(async()=> (await import('./floorplan.mjs')).roomAt(walkTest.p)?.id),id);
      // Use the player's actual position, including door edges shared with
      // the next room. A local idea must never move the tray or guide.
      await page.keyboard.press('m');
      const offer=page.locator('.local-ideas');
      if(id==='dream'||id==='calm')assert.equal(await offer.count(),0);
      else{
        await offer.click();
        assert.equal(await page.locator('.file-card').count(),3,id);
        assert.equal(await page.evaluate(()=>walkTest.ui.editor.ideas.room),id);
        if(id==='kitchen'||id==='theatre')await shot('ideas-'+id);
      }
      await close();
      if(['dream','archive','kitchen','suite','sundial'].includes(id))await shot('cross-'+id);
      if(alternate){
        const {main,activity,exit}=audit(destinations[number-1]);
        const back=points=>points.slice(0,-1).reverse();
        if(activity){
          await walk(...activity);
          const selected=await page.evaluate(async()=>(await import('./journey.mjs')).near(walkTest.p));
          assert.equal(selected,main,id+' control');
          await walk(...back(activity));
        }
        assert(exit,id+' additional crossing');
        await walk(...exit);await tick(21);
        const outside=await page.evaluate(([l,r,n,s])=>{
          const {p,cat}=walkTest;
          return [p,cat.root.position].every(({x,z})=>x<l||x>r||z<n||z>s);
        },destinations[number-1].bounds);
        assert(outside,id+' companion crossing');
        if(['school','swing','kitchen','salon'].includes(id))await shot('exit-'+id);
        await walk(...back(exit),b);await tick(19);await at(1);
        console.log('Second route',id,activity?main:'signed bay');
      }
      await walk(a);await tick(19);await at(-1);
    }
  }
  console.log('30 signed round trips and 4 lift rides with the tray and kitten.',await page.evaluate(()=>window.samples),'frames checked.');
}
