// Start the same localhost server as check_maryam_chromium.mjs.
// Add --serve to a rainy walk against a full-site server to visit the recipe book.
// --reading visits the gallery, then follows a card to the theatre and back outside.
// --rain and --rainFP repeat the rooftop round trip at night in each view.
// Use the actual valley input, linked renderer and character through the arch
// and back. The ordinary launch must offer a working house destination.
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
const first=process.argv.includes('--rainFP'),rain=first||process.argv.includes('--rain');
const invitation=process.argv.includes('--invitation');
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
  // Older tabs can reuse the first version of the hall's HTML while loading
  // the latest JS. The original arrow had no instructions or actions.
  if(invitation)await page.route(/\/house\/index\.html(?:\?.*)?$/,async route=>{
    const response=await route.fetch();
    const body=(await response.text()).replace(/<\/header>[\s\S]*?<div id="stick"/,
      '</header><div id="route" hidden><span id="arrow">↑</span><span id="target"></span></div><div id="stick"');
    await route.fulfill({response,body});
  });
  const patch=async(pattern,change)=>page.route(pattern,async route=>{
    // The local server may briefly fill its accept queue when all the
    // valley scripts start together. Retry only that connection failure.
    let response;
    for(let i=0;!response;i++){
      try{response=await route.fetch()}
      catch(error){
        if(error.code!=='ECONNREFUSED'||i>=3)throw error;
        await new Promise(resolve=>setTimeout(resolve,150*(i+1)));
      }
    }
    const src=await response.text();
    const body=change(src);
    await route.fulfill({contentType:'text/javascript',body});
  });
  await patch(/\/petal-lane\/main\.js(?:\?.*)?$/,src=>src
    .replaceAll('requestAnimationFrame(frame);','')
    .replace('function frame(now) {',`
      window.valleyTest={
        seams:[],
        lightCount(){
          let count=0;
          scene.traverseVisible(o=>{if(o.isPointLight)count++});
          return count;
        },
        programs:()=>renderer.info.programs.length,
        tick(dt=.05){
          const before=s.inHouse;
          frame(last+dt*1000);
          const inside=before||s.inHouse;
          const lens=inside?hallTest.camera:camera.view,site=Valley.house;
          const x=inside?site.x+hallTest.p.x:s.x,z=inside?site.z+hallTest.p.z:s.z;
          const pose=[lens.position.x-x,lens.position.y,lens.position.z-z,
            lens.rotation.x,Math.sin(lens.rotation.y),Math.cos(lens.rotation.y),lens.fov];
          if(this.checkBack&&!s.firstPerson&&!s.riding){
            const facing=inside?hallTest.avatar.facing:s.facing;
            const cross=pose[0]*Math.cos(facing)-pose[2]*Math.sin(facing);
            const along=pose[0]*Math.sin(facing)+pose[2]*Math.cos(facing);
            if(Math.abs(cross)>.0001||along>.0001||Math.cos(facing-lens.rotation.y)>-.99999)
              throw Error('Camera left the back of the player at '+[x,z,cross,along]);
          }
          if(this.pose&&inside!==this.inside)this.seams.push(pose.map((v,i)=>Math.abs(v-this.pose[i])));
          this.pose=pose;this.inside=inside;
        },
        render(){window.paint=true;this.tick(.016);window.paint=false},
        state:s,site:Valley.house
      };
      function frame(now) {`)
    .replace('dive.render(s);','if(window.paint)dive.render(s);'));
  if(rain)await patch('**/petal-lane/sky.js',src=>src.replace('particles.visible = cover',
    'window.rainCount=particles.geometry.instanceCount;particles.visible = cover'));
  await patch(/\/house\/main\.mjs(?:\?.*)?$/,src=>src
    .replace('friend.tick(!ui.step','friend.tick(window.holdPet?0:!ui.step')
    .replace('home.rooms.salon.reflect({','if(window.paint)home.rooms.salon.reflect({')
    .replace('spots.garden=[0,0,35.9];','window.hallTest={p,avatar,sky,ui,book,home,car,cat,camera,renderer,audio,get friend(){return friend}};spots.garden=[0,0,35.9];'));
  await patch(/\/house\/visit\.mjs(?:\?.*)?$/,src=>src
    .replace('renderer.render(scene,camera);','if(window.paint)renderer.render(scene,camera);'));
  await page.addInitScript(rain=>{
    if(window.top!==window)return;
    localStorage.setItem('petal-lane.street.v1',JSON.stringify({coins:[1,3,5],style:{look:'lilac',hat:'flowers'},
      ...(rain?{sound:false,sensitivity:83,sky:{held:true,minute:1305,day:2,weather:'rain'}}:{})}));
    localStorage.setItem('petal-lane.companion.v1',JSON.stringify({name:'Coco',worn:2}));
  },rain);
  const shot=async name=>{
    await page.evaluate(()=>valleyTest.render());
    await page.screenshot({timeout:90000,type:'jpeg',quality:80,path:out+'/'+name+'.jpg'});
    console.log('Rendered '+name);
  };
  const tick=(n=1)=>page.evaluate(n=>{for(let i=0;i<n;i++)valleyTest.tick()},n);
  async function walk(...points){
    await page.keyboard.down('w');await page.keyboard.down('Shift');
    await page.evaluate(points=>{
      const {p}=hallTest;
      for(const [x,z] of points){
        const d=Math.hypot(x-p.x,z-p.z),n=Math.ceil(d/.238),yaw=Math.atan2(p.x-x,p.z-z);
        for(let j=0;j<n;j++){p.yaw=yaw;valleyTest.tick(d/n/(.92*6.6))}
        if(Math.hypot(x-p.x,z-p.z)>.063)throw Error('Blocked at '+[p.x,p.z]+' toward '+[x,z]);
      }
    },points);
    await page.keyboard.up('Shift');await page.keyboard.up('w');await tick(2);
  }
  await page.goto('http://127.0.0.1:4173/games/petal-lane/'+(rain&&!first?'?detail=low':''),{timeout:120000});
  await page.waitForFunction(()=>window.valleyTest&&window.hallTest,null,{timeout:90000});
  await tick();
  await page.keyboard.press('m');
  await page.locator('#trips [data-place="house"]').click();
  assert(await page.evaluate(()=>valleyTest.state.x===valleyTest.site.x&&!document.querySelector('#atlas').open));
  await tick();
  if(first)await page.keyboard.press('v');
  if(rain){
    await page.keyboard.press('b');await tick();
    assert(await page.evaluate(()=>valleyTest.state.riding));
  }
  await shot('path');
  await page.keyboard.down('w');
  const entry=await page.evaluate(checkGate=>{
    const {state:s,site}=valleyTest;
    // Include real WebGL submissions on both sides of the threshold. A
    // simulation-only step won't catch Three.js recompiling every material.
    let outside;
    for(let j=0;j<360&&!s.inHouse;j++){
      const near=checkGate&&s.z-site.gate<.4;
      window.paint=near;
      valleyTest.tick();
      window.paint=false;
      if(near&&!s.inHouse)outside=[valleyTest.lightCount(),valleyTest.programs()];
    }
    if(checkGate){
      const added=valleyTest.programs()-outside[1];
      if(valleyTest.lightCount()!==outside[0]||added>2)throw Error('Lighting changed at Rose Walk, new programs '+added);
      console.log('Rose Walk new programs',added);
    }
    return [s.inHouse,s.z-site.gate,hallTest.sky===s.sky,hallTest.avatar.style.look,hallTest.avatar.style.hat];
  },process.argv.includes('--camera')&&!rain);
  await page.keyboard.up('w');console.log('Gate',entry);
  assert(entry[0]&&Math.abs(entry[1])<.25&&entry[2]);assert.deepEqual(entry.slice(3),['lilac','flowers']);
  const host=page.locator('#house-controls');
  if(process.argv.includes('--camera')){
    await page.evaluate(()=>{valleyTest.checkBack=true});
    await walk([0,12]);
    const yaw=await page.evaluate(()=>hallTest.p.yaw);
    await page.mouse.move(370,235);await page.mouse.down();
    await page.mouse.move(630,245);await page.mouse.up();
    const swipe=await page.evaluate(start=>{
      let peak=0,last=start;
      for(let i=0;i<60;i++){
        valleyTest.tick(1/60);
        peak=Math.max(peak,Math.abs(hallTest.p.yaw-last));
        last=hallTest.p.yaw;
      }
      return [start-last,peak,valleyTest.state.sensitivity];
    },yaw);
    assert(Math.abs(swipe[0]-260*.0054*swipe[2]/100)<.001,'Lost swipe '+swipe);
    assert(swipe[1]<=.071,'Sudden pan '+swipe);
    await page.keyboard.press('f');
    const reset=await page.evaluate(()=>{
      const {p,avatar}=hallTest;
      let peak=0;
      for(let i=0;i<65;i++){
        const before=p.yaw;
        valleyTest.tick(1/60);
        const change=p.yaw-before;
        peak=Math.max(peak,Math.abs(Math.atan2(Math.sin(change),Math.cos(change))));
      }
      return [peak,Math.cos(p.yaw-avatar.facing),p.pitch];
    });
    assert(reset[0]<.001&&reset[1]<-.99999&&Math.abs(reset[2]-.04)<.001,
      'Leveling the camera changed the heading '+reset);
    if(!first){
      // Even a press fully between frames should turn in place. Holding
      // forward while steering should trace an arc beyond 45 degrees.
      await page.keyboard.press('ArrowLeft');await tick(17);
      const turn=()=>page.evaluate(()=>[hallTest.p.x,hallTest.p.z,hallTest.p.yaw]);
      const tapped=await turn();
      assert(Math.hypot(tapped[0],tapped[1]-12)<.02&&Math.abs(tapped[2]-(yaw-swipe[0])-.36)<.001,
        'Quick turn lost '+tapped);
      await page.keyboard.down('ArrowUp');await page.keyboard.down('ArrowRight');
      await tick(6);const middle=await turn();await tick(7);const end=await turn();
      await page.keyboard.up('ArrowRight');await tick(4);await page.keyboard.up('ArrowUp');
      const straight=await turn();
      assert(tapped[2]-middle[2]>.55&&middle[2]-end[2]>.7&&Math.abs(straight[2]-end[2])<.001,
        'Steering stopped or drifted '+[tapped,middle,end,straight]);
      assert(Math.hypot(straight[0]-end[0],straight[1]-end[1])>.55);
      await walk([0,12]);
      // Walk right beside the newel lights using the actual movement keys.
      await walk([7.42,12],[7.42,7.45]);await tick(16);
      for(const key of ['w','s']){
        await page.keyboard.down(key);
        const edge=await page.evaluate(()=>{
          const {p,camera,avatar}=hallTest;
          let peak=0,angle=0;
          for(let i=0;i<191;i++){
            const last=camera.position.clone(),yaw=p.yaw;
            valleyTest.tick(1/60);
            const turn=p.yaw-yaw;
            angle=Math.max(angle,Math.abs(turn));
            // Remove the deliberate turn around the player before checking
            // linear travel. A held S now turns her and the lens together.
            const site=valleyTest.site,origin=new THREE.Vector3(p.x+site.x,0,p.z+site.z);
            last.sub(origin).applyAxisAngle(new THREE.Vector3(0,1,0),turn).add(origin);
            peak=Math.max(peak,last.distanceTo(camera.position));
            if(avatar.firstPerson||avatar.cameraVisibility<.99)throw Error('Lost player at '+p.z);
            last.copy(camera.position);
          }
          return [p.floor,peak,angle];
        });
        await page.keyboard.up(key);
        assert(edge[0]===(key==='w'?1:0)&&edge[1]<.22&&edge[2]<.071,'Stair edge '+edge);
        console.log('Stair edge reached floor',edge[0],'peak step',edge[1]);
      }
      await walk([7.42,12],[6.25,12],[6.25,-4]);
      await page.keyboard.down('a');await tick(27);await page.keyboard.up('a');await tick(2);
      const bridge=()=>page.evaluate(()=>[hallTest.p.x,hallTest.p.z,hallTest.p.yaw,hallTest.p.floor]);
      const left=await bridge();
      assert(left[3]===1&&left[0]<3.1&&left[1]<-4.2&&left[1]>-4.5&&Math.sin(left[2])>.999,'Rose Bridge '+left);
      const petSpace=await page.evaluate(()=>{
        const {p,cat}=hallTest,q=cat.root.position;
        return (q.z-p.z)*Math.sin(p.yaw)-(q.x-p.x)*Math.cos(p.yaw);
      });
      assert(petSpace>.73,'Kitten covered the player on the bridge '+petSpace);
      await shot('bridge-back');
      await page.setViewportSize({width:390,height:844});await tick(3);
      await shot('bridge-phone');
      await page.keyboard.down('w');await tick(4);await page.keyboard.up('w');await tick(2);
      const ahead=await bridge();
      assert(ahead[0]<left[0]-.5&&Math.abs(ahead[1]-left[1])<.01,'Forward lost heading '+ahead);
      const stick=await page.getByLabel('Drag to move').boundingBox();
      const finger=await page.context().newCDPSession(page);
      const y=stick.y+stick.height*.5;
      await finger.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:stick.x+stick.width*.5,y}]});
      await finger.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:stick.x+stick.width*.66,y}]});
      await tick(22);
      await finger.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
      await finger.detach();await tick(2);
      const touch=await bridge();
      assert(Math.cos(touch[2])>.999&&Math.abs(touch[0]-ahead[0])<.05&&touch[1]<ahead[1]-1,'Stick turn '+touch);
      await page.setViewportSize({width:900,height:540});await tick(3);
      await walk([touch[0],-4.31],[6.25,-4.31],[6.25,12],[0,12]);
    }
    await walk([0,37.14]);
    await tick(3);
    const seams=await page.evaluate(()=>valleyTest.seams);
    assert.equal(seams.length,2);
    for(const change of seams){
      assert(Math.hypot(...change.slice(0,3))<.025,'Position changed at gate '+change);
      assert(Math.max(...change.slice(3))<.001,'Lens changed at gate '+change);
    }
    console.log('Camera offset, pitch, heading and FOV match on entry and return',seams);
    const heading=await page.evaluate(()=>valleyTest.state.yaw);
    if(!first){
      await page.keyboard.press('d');await tick(18);
      const tapped=await page.evaluate(()=>valleyTest.state.yaw);
      assert(Math.abs(tapped-heading+.36)<.001,'Outside tap '+[heading,tapped]);
      await page.keyboard.press('a');await tick(18);
    }
    await page.keyboard.down('a');await tick(14);await page.keyboard.up('a');
    const angle=await page.evaluate(()=>valleyTest.state.yaw);
    assert(first?angle===heading:Math.sin(angle-heading)>.99,'Outside walk '+[heading,angle]);
    console.log(first?'First-person look and gate crossing passed.':'Swipe, Rose Bridge turn and rear walking camera passed.');
  }else if(invitation){
    await page.setViewportSize({width:1440,height:850});
    await walk([0,13.5],[-3.69,13.5],[-3.69,11.735]);
    await host.locator('#use').tap();await tick();
    await host.getByRole('button',{name:'Show me around',exact:true}).tap();await tick(2);
    const route=host.locator('#route');
    assert.match(await route.innerText(),/Turn left/);
    assert.match(await route.innerText(),/stairs to Rose Bridge/);
    const arrow=await route.locator('#arrow').boundingBox();
    assert(arrow.width>=61&&arrow.height>=61,'Small direction arrow '+JSON.stringify(arrow));
    await shot('invitation');
    await route.tap();await tick(25);
    const position=()=>page.evaluate(()=>[hallTest.p.x,hallTest.p.z,hallTest.p.floor]);
    await page.keyboard.down('ArrowUp');await tick(16);await page.keyboard.up('ArrowUp');await tick(2);
    const [x,z]=await position();
    assert(x< -6&&z>11.73,'Could not leave the desk '+[x,z]);
    await route.tap();await tick(25);
    await page.keyboard.down('w');await tick(107);await page.keyboard.up('w');await tick(2);
    assert.equal((await position())[2],1,'Could not walk from the desk to Rose Bridge');
    await shot('invitationBridge');
    // Revisit the desk on a narrow screen and leave again using only touch.
    await walk([-6.25,-4.31],[-6.25,12],[-3.69,12.8],[-3.69,11.735]);
    await page.setViewportSize({width:390,height:844});await tick(3);
    await host.locator('#use').tap();await tick();
    await host.getByRole('button',{name:'Show me around',exact:true}).tap();await tick(2);
    await shot('invitationPhone');
    assert((await route.locator('#arrow').boundingBox()).width>40);
    await route.tap();await tick(25);
    const stick=await page.getByLabel('Drag to move').boundingBox();
    const touch=await page.context().newCDPSession(page);
    const hold=(type,y)=>touch.send('Input.dispatchTouchEvent',{type,
      touchPoints:y?[{x:stick.x+stick.width*.5,y:stick.y+stick.height*y}]:[]});
    await hold('touchStart',.5);await hold('touchMove',.1);await tick(16);
    await hold('touchEnd');await touch.detach();await tick(2);
    const [touchX,touchZ]=await position();
    assert(touchX< -6&&touchZ>11.73,'Stick stalled at the desk '+[touchX,touchZ]);
    await walk([-6.25,12],[0,12],[0,37.14]);
    assert(await page.evaluate(()=>!valleyTest.state.inHouse));
    console.log('Legacy controls, keyboard and touch at the invitation desk, walk upstairs and exit passed.');
  }else if(process.argv.includes('--guidance')){
    const select=async name=>{
      await page.keyboard.press('m');await tick();
      await host.getByRole('button',{name,exact:true}).tap();await tick(2);
    };
    await select('1 · Dream Atelier');
    assert.equal(await host.locator('#waypoint').textContent(),'Enter the Grand Hall');
    await walk([0,12],[-6.25,12],[-6.25,-4.6],[-6.25,-4.31]);
    assert.equal(await host.locator('#nextStep').textContent(),'Turn around');
    await host.locator('#route').tap();await tick(32);
    assert.equal(await host.locator('#nextStep').textContent(),'Straight ahead');
    await shot('linkedDirection');
    await page.keyboard.down('w');await tick(47);await page.keyboard.up('w');
    assert.equal(await host.locator('#nextStep').textContent(),'You’re here');
    await host.locator('#route').tap();await tick();
    assert.equal(await page.evaluate(()=>hallTest.ui.step),'dream');
    await page.keyboard.press('Escape');await tick();
    await select('Walk back to the valley');
    await walk([-6.25,-4.31],[-6.25,12],[0,12],[0,35.9]);
    assert.equal(await host.locator('#waypoint').textContent(),'Walk through the garden gate');
    await host.locator('#route').tap();await tick(32);
    await page.keyboard.down('w');await tick(12);await page.keyboard.up('w');
    assert(await page.evaluate(()=>!valleyTest.state.inHouse&&hallTest.home.rooms.signs.every(s=>s.marker.visible)));
    console.log('Connected directions from Rose Walk to Dream Atelier and through the garden exit passed.');
  }else if(rain){
    const {checkRain}=await import('./check_maryam_rain.mjs');
    await checkRain({page,tick,shot,walk,host,first,serve:process.argv.includes('--serve')});
  }else if(process.argv.includes('--reading')){
    const click=async name=>{await host.getByRole('button',{name,exact:true}).tap();await tick(2)};
    const key=async code=>{await page.keyboard.press(code);await tick(2)};
    const lift=async to=>{await key('e');await click(to);await tick(240)};
    const halls=[[0,-3.6],[15.2,-3.6],[15.2,-5.45]];
    await walk(...halls);await lift('1 · Rose Bridge');
    await walk([15.2,-3.6],[6.5,-3.6],[6.5,-12.65]);await key('e');
    await click('Open blinds');await click('Feed the fish');await click('Sky');await click('Blue');
    await tick(20);await shot('linkedPearl');await key('Escape');
    await walk([6.5,-9.53],[-6.5,-9.53],[-6.5,-12.65]);await key('e');
    await click('Pull out the mat');await tick(16);
    for(const name of ['Sketchbook · 15 ideas','Sun · Mint','Cut 1','Cut 2','Cut 3','Place 5','Frame a copy'])await click(name);
    await shot('linkedGarden');
    assert(await page.evaluate(()=>hallTest.book.data.calm.matched&&hallTest.book.data.dream.print[0].pattern===14));
    await key('Escape');await walk([-6.5,-3.6],[15.2,-3.6],[15.2,-5.45]);await lift('G · Grand Hall');
    await walk([0,-3.6],[-12,-3.6],[-12,-13.5],[-15.9,-13.5]);
    await key('e');await click('Open card drawer');await tick(18);
    await host.locator('.file-search').pressSequentially('A light in the sky');
    await tick();assert.equal(await host.locator('.file-card b').first().textContent(),'A light in the sky');
    await shot('linkedDrawer');
    const [x,y]=await page.evaluate(()=>{
      const {camera,home}=hallTest;
      const face=home.rooms.library.file.slots[0].face;
      camera.updateMatrixWorld();
      const v=face.localToWorld(new THREE.Vector3()).project(camera);
      return [(1+v.x)*innerWidth/2,(1-v.y)*innerHeight/2];
    });
    await page.touchscreen.tap(x,y);await tick(10);await click('Save bookmark');
    await click('Try it · Lantern Theatre');
    assert.equal(await host.locator('#target').textContent(),'B · Lantern Theatre');
    await walk([-12,-13.5],[-12,-3.6],...halls);await lift('B · Garden vaults');
    await walk([15.2,-3.6],[0,-3.6],[0,8.69],[-20.79,8.69]);
    await key('e');await click('Tear ticket');await key('Escape');
    await walk([-17.35,8.69],[-17.35,11.45]);await key('e');
    assert.match(await host.locator('.file-tip').textContent(),/paper play/);
    for(const name of ['Fold seat down','Sit in A03','Look at the screen','Open curtains','Turn focus dial','Turn focus dial'])await click(name);
    await tick(28);await click('Tonight’s program');await click('Start the paper play');await tick(90);
    await click('Tower beacon');await tick(45);await shot('linkedBeacon');
    await tick(65);await click('Back to A03');await tick(12);
    assert(await page.evaluate(()=>hallTest.ui.editor.roomView.sitting));
    await key('Escape');await walk([-17.35,8.69],[0,8.69],...halls);await lift('G · Grand Hall');
    await walk([15.2,-3.6],[0,-3.6],[0,37.14]);
    assert(await page.evaluate(()=>!valleyTest.state.inHouse&&document.getElementById('house-controls').hidden&&
      !document.getElementById('stick').hidden&&hallTest.book.data.reading.includes('house-focus')));
    console.log('Connected aquarium, garden print, keyboard search, physical card, bookmark, east lift, A03, lantern play and valley return passed.');
  }else{
    await walk([0,29.55],[15.7,29.55],[15.7,27.6]);
    await page.keyboard.press('e');await tick();
    for(const name of ['Look up','Pull the rain chain','Open roof vents']){
      await host.getByRole('button',{name,exact:true}).tap();await tick(24);
    }
    await shot('linkedWinter');
    assert(await page.evaluate(()=>hallTest.book.data.winter.vent&&hallTest.home.rooms.winter.roof.glass.uniforms.wet.value===1));
    await page.keyboard.press('Escape');await tick();
    await walk([15.7,29.55],[0,29.55],[-15.55,29.55],[-15.55,27.45]);
    await page.keyboard.press('e');await tick();
    for(const name of ['Heart','Taro','Pour tea','Black pearls','Press the seal','Pick up cup']){
      await host.getByRole('button',{name,exact:true}).tap();await tick(28);
    }
    await walk([-15.55,29.55],[-12.1,29.55]);
    await page.keyboard.press('e');await tick();await shot('linkedDelivery');
    await host.getByRole('button',{name:'Serve on the saucer',exact:true}).tap();await tick(16);
    assert(await page.evaluate(()=>hallTest.book.data.cafe.served&&!hallTest.book.data.cafe.carry));
    await shot('linkedTea');
    await page.keyboard.press('Escape');await tick();
    await walk([0,29.55],[0,12],[6.25,12],[6.25,-4.36],[11.7,-4.36],[11.7,11.69],[14.41,11.69],[16.43,12.43]);
    await page.keyboard.press('e');await tick(12);await shot('linkedMirror');
    await host.getByRole('button',{name:'Turn the frame',exact:true}).tap();await tick(25);
    await host.getByRole('button',{name:'It’s okay to pause and start again.',exact:true}).tap();await tick();
    await host.getByRole('button',{name:'Walk to pinboard',exact:true}).tap();await tick();
    await walk([21.24,12.43]);await page.keyboard.press('e');await tick();
    await host.getByRole('button',{name:'Pin my message',exact:true}).tap();await tick(24);await shot('linkedPin');
    assert(await page.evaluate(()=>hallTest.book.data.salon.courage));
    await page.keyboard.press('Escape');await tick();
    await walk([19.3,14.76],[11.7,14.76],[11.7,-4.36],[6.25,-4.36],[6.25,12],[0,12],[0,37.14]);
    assert(await page.evaluate(()=>!valleyTest.state.inHouse&&document.getElementById('house-controls').hidden));
  }
  const player=await page.evaluate(()=>JSON.parse(localStorage.getItem('petal-lane.street.v1')));
  assert.equal(player.style.hat,'flowers');assert([1,3,5].every(id=>player.coins.includes(id)));
  await shot('backOutside');assert.deepEqual(errors,[]);
  if(!rain&&!invitation&&!process.argv.includes('--reading')&&!process.argv.includes('--camera')&&!process.argv.includes('--guidance'))console.log('Petal Lane gate, connected avatar and sky, Winter Garden, boba delivery, salon visit, garden return and existing coin IDs passed.');
}finally{await browser.close()}
