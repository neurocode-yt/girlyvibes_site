import assert from 'node:assert/strict';

// Only change the unit geometry between renders. Keep the actual camera,
// clock, particles, mirror, culling and framebuffer size identical.
export async function checkDetail({page,tick,walk,shot,click,close,lift,ready,saved}){
  await page.route('**/house/atelier.mjs',async route=>{
    const src=await (await route.fetch()).text();
    await route.fulfill({contentType:'text/javascript',body:src.replace(
      'function lighter(enabled){','function lighter(enabled){ window.detailProbe=lighter;')});
  });
  await page.reload();await ready();
  const guide=async()=>{await page.keyboard.press('m');await tick()};
  const compare=async(label,expected)=>{
    const result=await page.evaluate(()=>{
      const {scene,camera,renderer:r,book}=walkTest;
      const gl=r.getContext(),w=gl.drawingBufferWidth,h=gl.drawingBufferHeight;
      function frame(){
        r.render(scene,camera);
        const bytes=new Uint8Array(w*h*4);
        gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,bytes);
        return {bytes,calls:r.info.render.calls,tri:r.info.render.triangles};
      }
      const low=book.data.lightEffects;
      const original=frame(),meshes=[];
      scene.traverse(m=>{if(m.isInstancedMesh)meshes.push([m,m.geometry,m.instanceMatrix,m.count])});
      detailProbe(!low);
      const alternate=frame();
      detailProbe(low);
      const restored=frame();
      const same=meshes.every(([m,g,mat,n])=>m.geometry===g&&m.instanceMatrix===mat&&m.count===n);
      const [full,lite]=low?[alternate,original]:[original,alternate];
      let changed=0;
      for(let i=0;i<original.bytes.length;i+=4){
        const a=full.bytes,b=lite.bytes;
        if(Math.max(Math.abs(a[i]-b[i]),Math.abs(a[i+1]-b[i+1]),Math.abs(a[i+2]-b[i+2]))>24)changed++;
      }
      return {low,full:full.tri,lite:lite.tri,calls:[full.calls,lite.calls],changed:changed/(w*h),
        restored:same&&original.bytes.every((v,i)=>v===restored.bytes[i])};
    });
    console.log(label,JSON.stringify(result));
    assert.equal(result.low,expected);
    assert(result.restored,'original pixels and instance buffers must return');
    assert.equal(result.calls[0],result.calls[1]);
    assert(result.lite<result.full*.85,'too little geometry saved');
    assert(result.changed<.08,'check silhouette and shading');
  };
  await compare('hall',false);await shot('detail-full');
  await guide();await click('Lighter effects · Off',true);await close();
  await compare('hall switched',true);await shot('detail-lite');
  await guide();await click('Guest saves');await click('Moon');await close();
  await compare('Moon',false);
  await guide();await click('Guest saves');await click('Rose');await close();
  assert.equal((await saved()).lightEffects,true);
  await page.reload();await ready();await compare('Rose reloaded',true);
  await walk([0,-3.6],[15.2,-3.6],[15.2,-5.45]);
  await lift('B · Garden vaults');
  await walk([15.2,-3.6]);await compare('vaults',true);
  await walk([15.2,-5.45]);await lift('R · Observatory');
  await walk([15.2,-3.6]);await compare('roof',true);
  await guide();await click('Lighter effects · On');await close();
  await compare('roof switched',false);
}
