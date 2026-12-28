// Compare actual pixels from the same camera with and without culling.
// Re-rendering synchronously avoids a weather, animation or clock change.
import assert from 'node:assert/strict';
export async function checkStream({page,tick,shot,walk,ready,use,click,close}){
  await page.goto('http://127.0.0.1:4173/games/petal-lane/house/?start=court&weather=clear');await ready();
  const sample=()=>page.evaluate(()=>{
    const {home,p}=walkTest,s=home.stream;
    return {z:p.z,built:s.built,total:s.total,ready:s.ready(0)&&s.ready(1),visible:s.interiors.map(o=>o.visible),
      door:home.doors.some(d=>Math.abs(d.pivot.rotation.y)>.001)};
  });
  const differences=[];
  const compare=async label=>{
    const result=await page.evaluate(()=>{
      const {renderer:r,camera,scene,home}=walkTest;
      const gl=r.getContext(),w=gl.drawingBufferWidth,h=gl.drawingBufferHeight;
      const render=()=>{
        r.render(scene,camera);
        const bytes=new Uint8Array(w*h*4);
        gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,bytes);
        return {bytes,calls:r.info.render.calls};
      };
      const parts=home.stream.interiors,visible=parts.map(o=>o.visible);
      const test=render();parts.forEach(o=>o.visible=true);
      const full=render();parts.forEach((o,i)=>o.visible=visible[i]);
      function delta(a,b){
        let changed=0,x0=w,y0=h,x1=0,y1=0,max=0;
        for(let i=0;i<a.length;i+=4){
          const d=Math.max(Math.abs(a[i]-b[i]),Math.abs(a[i+1]-b[i+1]),Math.abs(a[i+2]-b[i+2]));
          if(d<=2)continue;
          const x=(i/4)%w,y=h-1-Math.floor(i/(4*w));
          changed++;x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);max=Math.max(d,max);
        }
        return [changed,x0,x1,y0,y1,max];
      }
      const [changed,...bounds]=delta(test.bytes,full.bytes);
      if(changed)for(let i=0;i<parts.length;i++)if(!visible[i]){
        parts[i].visible=true;
        console.log('Level '+(i-1)+' '+delta(test.bytes,render().bytes).join(' '));
        if(delta(test.bytes,render().bytes)[0]){
          let list=[];
          parts[i].traverseVisible(o=>{if(o.isMesh||o.isLight||o.isSprite)list.push(o)});
          const all=list.slice();
          while(list.length>1){
            const n=Math.ceil(list.length/2),a=list.slice(0,n),b=list.slice(n);
            b.forEach(o=>o.visible=false);
            if(delta(test.bytes,render().bytes)[0])list=a;
            else {a.forEach(o=>o.visible=false);b.forEach(o=>o.visible=true);list=b}
          }
          for(const m of list){
            let box=new THREE.Box3().setFromObject(m);
            console.log('Level suspect '+JSON.stringify([m.type,m.id,m.geometry?.type,m.material?.type,m.count,box,delta(test.bytes,render().bytes)]));
          }
          all.forEach(o=>o.visible=true);
        }
        parts[i].visible=false;
      }
      return [changed,test.calls,full.calls,...bounds];
    });
    console.log('Draws '+label+' '+result.join(' '));
    if(result[0])differences.push([label,result[0]]);
    return result;
  };
  page.on('console',e=>{if(e.text().startsWith('Level '))console.log(e.text())});
  const start=await sample();assert(start.built<start.total&&start.total>0);
  await page.evaluate(()=>Object.assign(walkTest.sky,{minute:815,held:true}));
  await tick(300);
  await page.keyboard.press('c');
  const look=async(yaw,pitch)=>{await page.evaluate(([yaw,pitch])=>Object.assign(walkTest.p,{yaw,pitch}),[yaw,pitch]);await tick(5)};
  await look(0,.24);
  const court=await sample();console.log('Interior batches',JSON.stringify([start,court]));
  assert(court.ready&&!court.door&&!court.visible[1]&&court.visible[3]);
  const [,small,full]=await compare('closed');assert(small<full);
  await shot('front');
  await look(.38,.53);await compare('suite window');
  await look(-.38,.53);await compare('east trim');
  await look(0,.04);await compare('ground');
  await look(0,.79);await compare('uppers');
  await walk([0,24.1]);await look(0,.12);await compare('before');
  await walk([0,23.5]);const ahead=await sample();
  assert(!ahead.door&&ahead.visible[1]&&ahead.ready);
  await walk([0,20.7]);await tick(10);const entry=await sample();
  assert(entry.door&&entry.ready);await compare('open');await shot('door');
  await walk([0,13.5],[19,13.5],[19,0],[21.4,0]);await use();
  await click('Open window');await tick(22);await shot('pantry');
  await compare('pantry sash');await close();
  await walk([19,0],[19,13.5],[0,13.5],[0,-3.6],[15.2,-3.6],[15.2,-5.45]);
  await use();await click('B · Garden vaults');await tick(28);
  assert(await page.evaluate(()=>walkTest.car.active&&walkTest.home.stream.ready(-1)));
  await tick(230);assert.equal(await page.evaluate(()=>walkTest.p.floor),-1);
  assert.deepEqual(differences,[]);
  console.log('Court, suite window, moving doors, pantry sash and basement prefetch passed.');
}
