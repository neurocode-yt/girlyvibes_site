"""Run against public/ or pass the deployed dressing room URL."""
import argparse
from playwright.sync_api import sync_playwright, expect
from wardrobe_fixture import own_wardrobe


# Reproject the unmodified source through just the neck and torso joints.
# A replacement face, change of scale, or slipping UVs will fail this check.
PORTRAIT = """async () => {
  const {createModel, blinkAt} = await import('./room/front.js?v=blink1');
  const {dress,load} = await import('./room/wardrobe.js?v=blink1');
  const {pose,durations} = await import('./room/motion.js?v=arm5');
  const {tones,groups}=(await import('./room/collection.js?v=closet1')).collection(window.GIRLY_VIBES_CATALOG);
  const output=document.createElement('canvas');
  output.width=1100; output.height=1672;
  const model=createModel(output);
  model.resize(1672,1672);
  const gl=output.getContext('webgl2');
  const expected=document.createElement('canvas');
  expected.width=1100; expected.height=450;
  const ctx=expected.getContext('2d',{willReadFrequently:true});
  const worst={};
  const check=(pass,msg)=>{if(!pass)throw new Error(msg)};
  const pivot=(x,y,r)=>{ctx.translate(x,y); ctx.rotate(r); ctx.translate(-x,-y)};
  const cases = [null,...Object.keys(durations).map(key=>pose(key, key==="birthday" ? .465 : .42))];
  // Check articulation at the two breaths, final held vowel and silent outro.
  const singAt = beat => pose("birthday",beat/30).mouth;
  check(durations.birthday===30*540,"Birthday track duration");
  for (const beat of [0,1.9,2.55,2.915,7.6,13.65,17.85,19.81,26,29.99]) check(singAt(beat)===0,"Rest at "+beat);
  for (const beat of [2.21,4.25,8.31,14.27,19.28,25.65]) check(singAt(beat)>.45,"Vowel at "+beat);
  for(let i=0;i<=972;i++){
    const mouth=singAt(30*i/972);
    check(mouth>=0 && mouth<=1,"Lip bounds at frame "+i);
  }
  for(const start of [2,8,20]) {
    for(let i=0;i<30;i++) check(singAt(start+3.55+i*.02)>.17,"Broken vowel transition");
  }
  const look=Object.fromEntries(Object.entries(groups).map(([key,list])=>[key,key==='dresses'?null:list[0]]));
  for (const tone of tones) {
    const parts=await dress(tone,look);
    model.wear(parts);
    const head=parts.find(p=>p.kind==='head');
    const source=await load(tone.preview);
    const a=head.map.getContext('2d').getImageData(0,0,1100,995).data;
    const tile=document.createElement('canvas');
    tile.width=1100;tile.height=995;
    const tileCtx=tile.getContext('2d');
    tileCtx.drawImage(source,-900,0);
    const b=tileCtx.getImageData(0,0,1100,995).data;
    check(a.every((v,i)=>v===b[i]),'Paint changed '+tone.id);
    // Compare identical singing poses with the mouth shut and open. Only
    // the region surrounding the lips should differ, for every skin tone.
    const sing=pose('birthday',2.28/30);
    const pixels=mouth=>{
      model.draw({...sing,mouth},0,true);
      const rgba=new Uint8Array(1100*450*4);
      gl.readPixels(0,1672-450,1100,450,gl.RGBA,gl.UNSIGNED_BYTE,rgba);
      return rgba;
    };
    const shut=pixels(0), open=pixels(sing.mouth);
    const changed=[];
    for(let i=0;i<open.length;i+=4)if(Math.abs(open[i]-shut[i])>5)
      changed.push([i/4%1100, Math.floor(i/4400)]);
    check(changed.length>110,'Missing mouth motion '+tone.id);
    for(const j of [0,1]){
      const values=changed.map(p=>p[j]);
      check(Math.max(...values)-Math.min(...values)<(j?45:75),'Singing changed face '+tone.id);
    }
    for (const action of cases) {
      const [angle,tx,ty]=action?.body??[0,0,0];
      ctx.resetTransform();
      ctx.clearRect(0,0,expected.width,expected.height);
      ctx.translate((output.width-941)/2+tx,ty);
      pivot(487,739,-angle);
      pivot(480,346,-(action?.bones[3]??0));
      ctx.imageSmoothingQuality='high';
      ctx.drawImage(source,0,0,source.width/3.125,1672);
      const transform=ctx.getTransform();
      const target=ctx.getImageData(0,0,1100,450).data;
      model.draw(action,0,true);
      const actual=new Uint8Array(1100*450*4);
      gl.readPixels(0,1672-450,1100,450,gl.RGBA,gl.UNSIGNED_BYTE,actual);
      check(!gl.isContextLost() && gl.getError()===gl.NO_ERROR,'Canvas error');
      const regions={eyes:[415,170,157,58],nose:[489,226,45,29],lips:[475,259,78,33],
                     cheek:[411,226,66,41],jaw:[441,287,101,31]};
      for(const [name,[x,y,w,h]] of Object.entries(regions)){
        let sum=0,n=0;
        for(let i=x;i<x+w;i++)for(let j=y;j<y+h;j++){
          const px=Math.floor(transform.a*i+transform.c*j+transform.e);
          const py=Math.floor(transform.b*i+transform.d*j+transform.f);
          const k=4*(py*1100+px),z=4*((449-py)*1100+px);
          if(target[k+3]<250)continue;
          for(let ch=0;ch<3;ch++){sum+=Math.abs(target[k+ch]-actual[z+ch]);n++;}
        }
        check(n>w*h,'Missing '+name);
        worst[name]=Math.max(worst[name]??0,sum/n);
      }
    }
  }
  check(blinkAt(3352,false)===1 && blinkAt(3352,true)===0,'Blink timing');
  // The narrowest projection includes space for the wave and dance.
  const floor=540;
  output.width=356; output.height=560; model.resize(floor,floor+10);
  const buf=new Uint8Array(356*560*4);
  for(const key of Object.keys(durations)){
    for(let step=0;step<=30;step++){
      model.draw(pose(key,step/30),0,true);
      gl.readPixels(0,0,356,560,gl.RGBA,gl.UNSIGNED_BYTE,buf);
      for(let i=0;i<560;i++)for(const x of [0,1,354,355])
        check(buf[(i*356+x)*4+3]<60,'Cropped '+key+' '+step);
      for(let j=0;j<356;j++)for(const y of [0,559])
        check(buf[(y*356+j)*4+3]<60,'Vertical crop '+key+' '+step);
    }
  }
  gl.getExtension('WEBGL_lose_context')?.loseContext();
  return worst;
}"""


# Optional exhaustive visual regression. Render a uniform timeline without
# requestAnimationFrame skipping poses on a slow test machine.
FRAMES = """async ({software,fps}) => {
  const {createModel}=await import('./room/front.js?v=blink1');
  const {armMesh, xs, ys}=await import('./room/arm.js?v=arm5');
  const {pose,durations}=await import('./room/motion.js?v=arm5');
  const {dress}=await import('./room/wardrobe.js?v=blink1');
  const {tones,groups:g}=(await import('./room/collection.js?v=closet1')).collection(window.GIRLY_VIBES_CATALOG);
  const out=document.createElement("canvas"),W=356,H=560,S=540/1672;
  out.width=W;out.height=H;
  const model=createModel(out);
  model.resize(540,550);
  const ctx=out.getContext(software?"2d":"webgl2");
  const rgba=new Uint8Array(4*W*H);
  let total=0;
  const problems=[];
  const alpha=(x,y)=>rgba[((software?y:H-1-y)*W+x)*4+3];
  const closest=(points,t)=>points.reduce((i,v,j)=>Math.abs(points[i]-t)<Math.abs(v-t)?i:j,0);
  // Multiple points along both bones including the elbow apex, the
  // wrist and palm. Test output alpha too, not just joint positions.
  const samples=[[352,435],[346,478],[340,525],[336,562],[330,600],
    [325,622],[317,650],[311,678],[300,710],[288,750],[276,785],
    [264,839],[249,891],[248,902],[242,917]].map(([u,v])=>{
    const i=closest(xs,u),j=closest(ys,v);
    return [xs[i],ys[j],3*(j*xs.length+i)];
  });
  const samplesById=['lavender-peplum','burgundy-fur-jacket','burgundy-floral-sheer-sleeve-crop-top',
                     'opal-gown','lavender-fur-gown','midnight-sheer-gown'];
  const pieces=[...g.tops.slice(0,3),...g.dresses.slice(0,3),
                ...samplesById.map(id=>[...g.tops,...g.dresses].find(item=>item.id===id))];
  for(const [index,item] of pieces.entries()){
    const look={tops:item.group==="tops"?item:null,dresses:item.group==="dresses"?item:null,bottoms:g.bottoms[index%3],
                socks:g.socks[index%3],shoes:g.shoes[index%3]};
    const parts=await dress(tones[index%tones.length],look);
    model.wear(parts);
    const solve=armMesh(parts.find(part=>part.kind==="body"));
    for(const [key,ms] of Object.entries(durations)){
      const frames=Math.ceil(ms*fps/1000);
      let last,rest, maxDelta=0;
      const failed=new Set();
      for(let step=0;step<=frames;step++){
        const fail=note=>{
          if(failed.has(note))return;
          failed.add(note);
          problems.push([item.id,key,step,note]);
        };
        const motion=pose(key,step/frames);
        model.draw(motion,0,true);
        if(software)rgba.set(ctx.getImageData(0,0,W,H).data);
        else ctx.readPixels(0,0,W,H,ctx.RGBA,ctx.UNSIGNED_BYTE,rgba);
        if(!step)rest=rgba.slice();
        if(step===frames&&!rest.every((v,i)=>Math.abs(v-rgba[i])<=1))fail("end pose");
        for(let y=0;y<H;y++)if(alpha(1,y)>60||alpha(W-2,y)>60)fail("clipped side");
        for(let x=0;x<W;x++)if(alpha(x,1)>60||alpha(x,H-2)>60)fail("clipped top/bottom");
        const field=solve(motion.bones,motion.lift);
        const [lean,dx,dy]=motion.body;
        const turn=software?-.24*lean+dx/1672:-lean;
        const c=Math.cos(turn),s=Math.sin(turn);
        const ox=software?470.5:487,oy=software?1672:739;
        // Measure across the bare upper arm, perpendicular to the bone.
        // Its painted width 120 units below the shoulder is about 71.
        // Allow two screen pixels for sampling both edges on this grid.
        if(item.id==='wine-wrap'){
          const axis=motion.bones[0]+turn+Math.atan2(361-325,622-416);
          const ux=Math.cos(axis),uy=Math.sin(axis);
          const sx=ox+c*(361-ox)-s*(416-oy)+(software?0:dx);
          const sy=oy+s*(361-ox)+c*(416-oy)+(software ? .35*dy : dy);
          const x=W/2+S*(sx-470.5-120*uy),y=550+S*(sy-1672+120*ux);
          let width=0;
          for(const dir of [-1,1]){
            for(let r=.25;r<55*S;r+=.5){
              if(alpha(Math.floor(x+dir*r*ux),Math.floor(y+dir*r*uy))<128)break;
              width+=.5;
            }
          }
          if(Math.abs(width-71*S)>2)fail("upper arm width "+width);
        }
        const track=[];
        for(const [x,y,k] of samples){
          // The last disk sits between the middle and ring fingers
          // when they spread. Track the palm instead for open poses.
          if(y>=917 && motion.palm?.[0]>.5)continue;
          const u=x+field[k]-ox,v=y+field[k+1]-oy;
          const px=W/2+S*(ox-470.5+c*u-s*v+(software?0:dx));
          const py=550+S*(oy-1672+s*u+c*v+(software ? .35*dy : dy));
          track.push([px,py]);
          // A small disk around the centreline must be solid at every
          // sample. Cracked elbow caps and disconnected wrists fail here.
          for(let j=-3;j<=3;j++)for(let i=-3;i<=3;i++)
            if(i*i+j*j<=9&&!(alpha(Math.floor(px)+i,Math.floor(py)+j)>190))fail("broken arm near "+y);
        }
        for(let i=1;i<track.length;i++){
          const [x0,y0]=track[i-1],[x1,y1]=track[i];
          for(let t=.1;t<1;t+=.1)if(!(alpha(Math.floor(x0+(x1-x0)*t),Math.floor(y0+(y1-y0)*t))>190))
            fail("gap between joints");
        }
        if(last)track.forEach(([x,y],i)=>{
           if(!last[i])return;
           const speed=Math.hypot(x-last[i][0],y-last[i][1]);
           maxDelta=Math.max(speed,maxDelta);
           if(speed>1100/fps)fail("jump between frames");
        });
        last=track;
        total++;
      }
      await new Promise(resolve=>setTimeout(resolve,0));
      if(failed.size)console.log(item.id,key,Array.from(failed).join(', '),maxDelta.toFixed(1));
    }
    console.log("Checked "+item.id+": "+total+" frames");
  }
  return {total,problems};
}"""


# Compare the rendered layers at native resolution. A continuous arm alone
# doesn't catch a sleeve pulling the embroidered panel away from the torso.
SLEEVES = """async () => {
  const {createModel}=await import('./room/front.js?v=blink1');
  const {dress}=await import('./room/wardrobe.js?v=blink1');
  const {pose,durations}=await import('./room/motion.js?v=arm5');
  const {collection}=await import('./room/collection.js?v=closet1');
  const {tones,groups:g}=collection(window.GIRLY_VIBES_CATALOG);
  const out=document.createElement('canvas');
  out.width=233; out.height=180;
  const model=createModel(out);
  model.resize(1672,1672-470);
  const read=document.createElement('canvas').getContext('2d',{willReadFrequently:true});
  read.canvas.width=98; read.canvas.height=180;
  const steps=Math.ceil(durations.wave*60/1000);
  const sample=step=>{
    const action=pose('wave',step/steps);
    // Factor out global translation and lean to track the same side seam.
    action.body.fill(0);
    model.draw(action,0,true);
    read.clearRect(0,0,98,180);
    read.drawImage(out,-12,0);
    return read.getImageData(0,0,98,180).data;
  };
  for(const id of ['opal-gown','lavender-peplum']){
    const item=[...g.dresses,...g.tops].find(piece=>piece.id===id);
    const look={dresses:null,bottoms:g.bottoms[0],tops:null,socks:null,shoes:null,[item.group]:item};
    const parts=await dress(tones[0],look);
    model.wear(parts.filter(p=>p.kind==='body'));
    const skin=Array.from({length:steps+1},(_,i)=>sample(i));
    model.wear(parts.filter(p=>p.kind===item.group||p.kind==='sleeve'));
    for(let i=0;i<=steps;i++){
      const cloth=sample(i);
      for(let j=3;j<cloth.length;j+=4){
        if(skin[i][j]>230 && cloth[j]<160)
          throw Error('Exposed '+id+' seam at frame '+i+' x='+(366+((j>>2)%98))+' y='+(470+Math.floor(j/392)));
      }
      // The gingham used to smear across the clear space below the raised sleeve.
      if(id==='lavender-peplum' && i===steps/2){
        for(let y=530;y<546;y++){
          let fringe=0;
          for(let x=366;x<410;x++){
            const alpha=cloth[((y-470)*98+x-366)*4+3];
            if(alpha>16 && alpha<190)fringe++;
          }
          if(fringe>4)throw Error('Stretched gingham under sleeve at y='+y);
        }
      }
    }
  }
  return steps+1;
}"""


# Isolate the wrist at native scale so the checks don't depend on the
# position of the elbow or on the backdrop showing through finger gaps.
HANDS = """async () => {
  const {createModel}=await import('./room/front.js?v=blink1');
  const {elbowFrame}=await import('./room/arm.js?v=arm5');
  const {pose,durations}=await import('./room/motion.js?v=arm5');
  const {dress}=await import('./room/wardrobe.js?v=blink1');
  const {collection}=await import('./room/collection.js?v=closet1');
  const {tones,groups:g}=collection(window.GIRLY_VIBES_CATALOG);
  const out=document.createElement('canvas');
  out.width=621;out.height=192;
  const model=createModel(out);
  model.resize(1672,1672-816);
  const read=document.createElement('canvas').getContext('2d',{willReadFrequently:true});
  read.canvas.width=144;read.canvas.height=192;
  const frame=palm=>{
    model.draw({palm},0,true);
    read.clearRect(0,0,144,192);
    read.drawImage(out,0,0);
    return read.getImageData(0,0,144,192).data;
  };
  const at=(u,v)=>4*(Math.round(24-.262*u+.965*v)*144+Math.round(103-.965*u-.262*v));
  function check(condition,why){if(!condition)throw Error(why)}
  for(const move of ['wave','disco','dance','sway','birthday']){
    const t=move==='birthday'?3.5/30:.5;
    check(pose(move,t).palm[0]===1,move+' did not turn toward the audience');
    check(!pose(move,0).palm?.[0]&&!pose(move,1).palm?.[0],move+' did not relax');
    const span=move==='birthday'?7/30:1;
    const poses=Array.from({length:61},(_,i)=>pose(move,span*(.32+.36*i/60)));
    for(const p of poses) {
      check(p.bones[2]===0,move+' wrist bent away from the forearm');
      check(p.palm[0]===1,move+' palm turned away while raised');
    }
    if(move==='wave'){
      const joints=p=>[...p.bones,...p.palm];
      const start=joints(poses[0]),end=joints(poses[60]);
      check(end.every((x,i)=>Math.abs(x-start[i])<1e-6),'Jump at greeting seam');
      const bend=poses.map(p=>p.bones[1]);
      check(Math.max(...bend)-Math.min(...bend)>.2,'Missing elbow swing');
    }
  }
  for(const tone of tones){
    const look={tops:g.tops[0],bottoms:g.bottoms[0],dresses:null,socks:null,shoes:null};
    const parts=await dress(tone,look);
    model.wear(parts.filter(piece=>piece.kind==='body'));
    const rest=frame();
    const open=frame(pose('wave',.5).palm);
    const solid=(u,v)=>open[at(u,v)+3]>190;
    check(solid(53,73)&&!solid(-53,73),'Wrong thumb side '+tone.id);
    let count=0;
    for(let x=-50;x<50;x++)if(solid(x,105)&&!solid(x-1,105))count++;
    check(count===4,'Expected four separated fingers '+tone.id);
    // Trace each fingertip in palm space. The reference has a long
    // index, a shorter ring finger and a low, curved thumb web.
    const top=(left,right)=>{
      for(let y=152;y>=65;y--)for(let u=left;u<=right;u++)if(solid(u,y))return y;
      return 0;
    };
    const little=top(-44,-31),ring=top(-29,-17),middle=top(-14,2),index=top(9,24);
    check(middle>index && index>ring && ring>little+12 && little>=105,
          'Fingertip proportions '+tone.id+' '+[little,ring,middle,index]);
    check(solid(34,43)&&!solid(34,66),'Thumb web '+tone.id);
    for(let c=0;c<3;c++)
      check(Math.abs(rest[at(0,-5)+c]-open[at(0,16)+c])<14,'Wrist tone '+tone.id);
    check(frame().every((v,i)=>Math.abs(rest[i]-v)<=1),'Hand did not reset '+tone.id);
  }
  const steps=Math.ceil(durations.wave*60/1000);
  const held=frame(pose('wave',.5).palm);
  for(let i=0;i<=steps;i++){
    const data=frame(pose('wave',i/steps).palm);
    for(let v=-10;v<64;v++)for(let u=-10;u<=10;u++)
      check(data[at(u,v)+3]>235,'Gap through wrist at frame '+i);
    // Compare the entire rendered hand, independent of the arm transform.
    if(i/steps>=.32 && i/steps<=.68)
      check(data.every((v,k)=>v===held[k]),'Finger shape changed at frame '+i);
  }
  // Track the crease through both strokes. Sample only skin and
  // remove the torso transform so both renderers share coordinates.
  model.resize(1672,1672-405);
  for(let i=0;i<60;i++){
    const action=pose('wave',.32+.36*i/60);
    action.body.fill(0);
    model.draw(action,0,true);
    const [x,y,nx,ny]=elbowFrame(action.bones);
    const cx=Math.floor(x-160-ny*10),cy=Math.floor(y-405+nx*10);
    read.clearRect(0,0,24,24);
    read.drawImage(out,12-cx,12-cy);
    const pixels=read.getImageData(0,0,24,24).data;
    const green=u=>{
      const p=(24*(12+Math.round(ny*u))+12+Math.round(nx*u))*4;
      check(pixels[p+3]>230,'Open elbow at '+i);
      return pixels[p+1];
    };
    check(Math.min(green(-1),green(0),green(1))<.86*green(-9),'Lost elbow crease at '+i);
    // Measure the outside silhouette in the joint's rotating frame.
    // The two slopes should lead to one short tip, without a second
    // protrusion on the forearm as the wave changes direction.
    const angle=action.bones[0]+.215+action.bones[1]/2;
    const c=Math.cos(angle),s=Math.sin(angle);
    const radius=37/Math.cos(action.bones[1]/2);
    read.clearRect(0,0,144,192);
    read.drawImage(out,0,0);
    const rgba=read.getImageData(0,0,144,192).data;
    const edge=side=>{
      for(let d=25;d>=-45;d--){
        const u=Math.floor(x-160+c*(radius+d)-s*side);
        const v=Math.floor(y-405+s*(radius+d)+c*side);
        if(u>=0 && u<144 && v>=0 && v<192 && rgba[4*(v*144+u)+3]>127)return d;
      }
      throw Error('Missing outer elbow '+i);
    };
    const tip=edge(0),forearm=edge(26),upper=edge(-26);
    check(tip>=1&&tip<=13 && forearm<tip-10 && upper<tip-8,
          'Elbow contour at '+i+' '+[tip,forearm,upper]);
  }
  // Scan perpendicular to the forearm in the same space as the rig.
  // A bump on the outside can otherwise disappear at one wave angle.
  out.width=941;out.height=360;
  model.resize(1672,1672-250);
  read.canvas.width=320;read.canvas.height=360;
  for(let i=0;i<60;i++){
    const action=pose('wave',.32+.36*i/60);
    action.body.fill(0);
    model.draw(action,0,true);
    read.clearRect(0,0,320,360);
    read.drawImage(out,0,0);
    const pixels=read.getImageData(0,0,320,360).data;
    const [swing,bend]=action.bones;
    const x=361-36*Math.cos(swing)-206*Math.sin(swing);
    const y=416-36*Math.sin(swing)+206*Math.cos(swing)-250;
    const angle=swing+.215+bend,c=Math.cos(angle),s=Math.sin(angle);
    const contour=[58,86,110,135,161].map(distance=>{
      for(let n=34;n>=0;n--){
        const u=Math.floor(x+n*c-distance*s),v=Math.floor(y+n*s+distance*c);
        if(pixels[4*(320*v+u)+3]>127)return n;
      }
      throw Error('Missing forearm at '+i);
    });
    // Keep the volume immediately above the elbow and preserve the wrist.
    // A uniformly thin arm can pass the slope check alone.
    const profile=[25,23,20,16,13];
    check(contour.every((n,j)=>Math.abs(n-profile[j])<=2 && (!j||n<=contour[j-1]+1)),
          'Forearm profile at '+i+' '+contour);
  }
  return tones.length;
}"""


def verify(url, frames):
    retired = ("orbit.js", "volume.js", "portrait.js", "hair.js", "hair.png",
               "strands.js", "anatomy.js", "light.js")
    with sync_playwright() as pw:
        for software in [False, True]:
            args = ["--disable-webgl"] if software else ["--enable-unsafe-swiftshader"]
            app = pw.chromium.launch(channel="msedge", args=args)
            page = app.new_page(viewport={"width": 1280, "height": 800}, reduced_motion="reduce")
            errors = []
            page.on("pageerror", lambda exc: errors.append(str(exc)))
            page.on("request", lambda req: errors.append(req.url)
                    if req.url.split("?")[0].endswith(retired) else None)
            stage = page.locator("#stage")
            canvas = page.locator("#model")

            def ready():
                expect(stage).to_have_attribute("aria-busy", "false", timeout=45000)

            def frame():
                return canvas.evaluate("c=>c.toDataURL()")

            own_wardrobe(page)
            page.goto(url.split("?")[0]+("?lang=ar" if software else "?lang=en"))
            ready()
            print("Checked Opal and gingham seams in", page.evaluate(SLEEVES), "frames each", flush=True)
            print("Checked palm orientation, wrist and finger gaps on", page.evaluate(HANDS), "tones", flush=True)
            expect(page.locator(".turn,#front,#left,#right,#spin,[data-rotation]")).to_have_count(0)
            expect(page.locator("[data-move]")).to_have_count(7)
            expect(page).to_have_title(
                "Girly Vibes · غرفة الأزياء" if software else "Girly Vibes · Dressing Room")
            resting = frame()
            for key in ["ArrowRight", "ArrowLeft", "Home"]:
                page.keyboard.press(key)
            box = canvas.bounding_box()
            page.mouse.move(box["width"]*.75, 300)
            page.mouse.down()
            page.mouse.move(box["width"]*.1, 340, steps=5)
            page.mouse.up()
            assert frame() == resting, "The retired controls still change the pose"
            for key in ["wave", "dance", "disco", "sway", "love", "bow", "birthday"]:
                button = page.locator(f"[data-move={key}]")
                button.click()
                expect(stage).to_have_attribute("data-emote", key)
                page.wait_for_function('!document.querySelector("#stage").dataset.waiting')
                # The audio clock can stay at zero while the output device wakes up.
                page.wait_for_function("still=>document.querySelector('#model').toDataURL()!==still",
                                       arg=resting, polling=125, timeout=5000)
                expect(stage).to_have_attribute("data-emote", key)
                page.keyboard.press("Escape")
                expect(button).to_have_attribute("aria-pressed", "false")
                assert frame() == resting, key + " did not restore the original pose"
            if not software:
                scores = page.evaluate(PORTRAIT)
                print("Maximum mean RGB error on five tones at rest and in seven poses", scores, flush=True)
                assert max(scores.values()) < 5, scores
                for group in ["tops", "bottoms", "shoes", "socks", "dresses"]:
                    page.locator(f"[data-key={group}]").click()
                    expect(page.locator(".piece")).to_have_count(6)
                    for index in (1, 2, 0):
                        page.locator(".piece").nth(index).click()
                        ready()
                        expect(page.locator(".piece[aria-pressed=true]")).to_have_count(1)
                for choice in range(1,6):
                    page.locator(f'[data-tone="skin-{choice}"]').click()
                    ready()
                page.locator("#reset").click()
                ready()
                assert frame() == resting
                page.emulate_media(reduced_motion="no-preference")
                page.wait_for_function("still=>document.querySelector('#model').toDataURL()!==still",
                                       arg=resting, timeout=12000)
                page.emulate_media(reduced_motion="reduce")
            # Reach the last page from the first and preserve that item on rotation.
            page.locator('[data-key="tops"]').click()
            page.locator('#previous').click()
            last = page.evaluate("()=>GIRLY_VIBES_CATALOG.layers.filter(i=>i.group==='tops').at(-1).id")
            piece = page.locator(f'[data-piece="{last}"]')
            piece.click()
            ready()
            expect(piece).to_have_attribute("aria-pressed", "true")
            page.set_viewport_size({"width":390,"height":844})
            expect(piece).to_have_attribute("aria-pressed", "true")
            page.locator("#next").click()
            expect(page.locator(".piece").first).to_have_attribute("data-piece", "blue-puff")
            page.locator("#filters button").nth(1).click()
            expect(page.locator("#filters button").nth(1)).to_have_attribute("aria-pressed", "true")
            page.locator('[data-key="shoes"]').click()
            page.locator("#clear").click()
            ready()
            expect(page.locator("#clear")).to_be_hidden()
            page.locator("#reset").click()
            ready()
            page.locator("#music").click()
            page.locator("#loop").click()
            page.locator("[data-move=birthday]").click()
            for w,h in [(320,568),(390,844),(850,390),(950,700),(1024,768),(1280,720)]:
                page.set_viewport_size({"width":w,"height":h})
                page.wait_for_timeout(140)
                assert page.evaluate("""()=> {
                  const dock=document.querySelector('#emotes').getBoundingClientRect();
                  const panel=document.querySelector('aside').getBoundingClientRect();
                  const wish=document.querySelector(".wish").getBoundingClientRect();
                  const reset=document.querySelector("#reset").getBoundingClientRect();
                  const exit=document.querySelector("#exit").getBoundingClientRect();
                  return exit.right<wish.left && wish.right<reset.left && dock.left>=0 && dock.right<=innerWidth && dock.bottom<=innerHeight &&
                    (dock.right<=panel.left || dock.bottom<=panel.top) &&
                    [...document.querySelectorAll('#pieces,.piece')].every(el=>
                      el.scrollWidth<=el.clientWidth+1 && el.scrollHeight<=el.clientHeight+1);
                }"""), (w,h)
            page.locator("#stop").click()
            page.locator("#focus").click()
            expect(page.locator("aside")).to_be_hidden()
            page.locator("#focus").click()
            expect(page.locator("aside")).to_be_visible()
            if page.locator("#full").is_visible():
                page.locator("#full").click()
                page.wait_for_function("!!document.fullscreenElement", timeout=5000)
                page.locator("#full").click()
                page.wait_for_function("!document.fullscreenElement", timeout=5000)
            if frames:
                page.on('console', lambda msg: print(msg.text, flush=True)
                        if msg.text.startswith("Checked ") else None)
                result = page.evaluate(FRAMES, {"software": software, "fps": 60})
                assert not result["problems"], result
                print("Verified", result["total"], "rendered frames at 60 Hz", flush=True)
            assert not errors, errors
            app.close()
            print("Passed", "Canvas 2D / Arabic" if software else "WebGL / English", flush=True)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("url", nargs="?", default="http://127.0.0.1:8793/games/dressing-room.html")
    parser.add_argument("--frames", action="store_true",
                        help="Render every move at 60 Hz with the original outfits and six additional sleeve types in both renderers.")
    args = parser.parse_args()
    verify(args.url, args.frames)
