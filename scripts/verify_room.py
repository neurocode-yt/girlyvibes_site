"""Browser checks for the independent dressing room. Run against the site's public directory."""
import argparse
from playwright.sync_api import sync_playwright, expect


def verify(base):
    with sync_playwright() as browser:
        app = browser.chromium.launch(channel="msedge", args=["--enable-unsafe-swiftshader"])
        page = app.new_page(viewport={"width": 1280, "height": 800})
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        # Freeze the breeze for exact frame comparisons and silhouette sampling.
        page.emulate_media(reduced_motion="reduce")
        page.goto(base)

        def ready():
            expect(page.locator("#stage")).to_have_attribute("aria-busy", "false", timeout=45000)

        ready()
        expect(page.locator(".turn")).to_be_visible()
        # Isolate inertia from the ambient breeze. Compare equal timestamps
        # with and without a spin, then check damping after a sudden stop.
        hair = page.evaluate("""async () => {
            const {groom, dynamics}=await import('./room/strands.js');
            const {blinkAt}=await import('./room/light.js');
            const style=groom(matchMedia('(pointer: coarse)').matches?.62:1);
            const still=dynamics(style), turning=dynamics(style);
            let peak=0, residual=0, unique=0;
            for(let i=0;i<=96;i++){
              const time=i*1000/30;
              const rest=still.advance(time,0);
              const angle=(160+Math.min(i,12)*9+180)%360-180;
              const moving=turning.advance(time,angle);
              if(i===14)unique=new Set(moving.filter((_,k)=>k%6===3)).size;
              if(i===14||i===96){
                let total=0;
                for(let k=3;k<moving.length;k+=6)total+=Math.abs(moving[k]-rest[k]);
                if(i===14)peak=total/style.count;
                else residual=total/style.count;
              }
            }
            const reduced=turning.advance(3352,90,null,true).every(x=>x===0);
            return {count:style.count, peak,residual,unique,reduced,
                    lids:blinkAt(3352,false)===1 && blinkAt(3352,true)===0};
        }""")
        print("Hair response and settling", hair, flush=True)
        assert hair["reduced"] and hair["lids"] and hair["unique"] > .9*hair["count"], hair
        assert hair["peak"] > 5 and hair["residual"] < .5, hair

        # Inspect the rendered silhouette over a complete revolution. This catches
        # gaps, disconnected feet and sudden clipping, but cannot judge likeness.
        stats = page.evaluate("""async () => {
            const {makeOrbit}=await import('./room/orbit.js');
            const {dress}=await import('./room/wardrobe.js');
            const {tones,groups}=await (await fetch('./room/wardrobe.json')).json();
            const look=Object.fromEntries(Object.entries(groups).map(([k,items])=>
                [k,k==='dresses'?null:items[0]]));
            const parts=await dress(tones[0],look);
            const c=document.createElement('canvas');
            c.width=224;c.height=424;
            const gl=c.getContext('webgl2',{preserveDrawingBuffer:true});
            gl.enable(gl.DEPTH_TEST);
            const model=makeOrbit(gl);
            model.wear(parts,look,tones[0]);
            const pixels=new Uint8Array(c.width*c.height*4);
            let min=Infinity,max=0,jump=0,previous=0;
            for(let yaw=0;yaw<=360;yaw++){
                model.draw(yaw,418);
                gl.readPixels(0,0,c.width,c.height,gl.RGBA,gl.UNSIGNED_BYTE,pixels);
                if(gl.getError()!==gl.NO_ERROR||gl.isContextLost())throw Error('GL at '+yaw);
                let head=0;
                for(let y=9;y<415;y++){
                    let row=0;
                    for(let x=0;x<c.width;x++){
                        if(pixels[(y*c.width+x)*4+3]>128)row++;
                    }
                    if(!row)throw Error('Empty row '+y+' at '+yaw);
                    if(y>340)head+=row;
                }
                min=Math.min(min,head); max=Math.max(max,head);
                if(previous)jump=Math.max(jump,Math.abs(head-previous));
                previous=head;
            }
            gl.getExtension('WEBGL_lose_context')?.loseContext();
            return {min,max,jump};
        }""")
        assert stats["min"] > 2950 and stats["jump"] < 150, stats
        print("360-degree sweep passed", stats, flush=True)
        # Compare small-angle renders to the supplied face. A silhouette test alone
        # can't detect sliding eyes, a shifted mouth or a low-resolution projection.
        feature_error, profiles, seam, motion = page.evaluate("""async () => {
           const {createModel}=await import('./room/volume.js');
           const {pose,durations}=await import('./room/motion.js');
           const {dress}=await import('./room/wardrobe.js');
           const {tones,groups}=await (await fetch('./room/wardrobe.json')).json();
           const c=document.createElement('canvas');
           c.width=941;c.height=1672;
           const model=createModel(c);
           const gl=c.getContext('webgl2');
           const motion={start:0,turn:0,rest:0};
           function portrait(angle,action){
             model.draw(angle,1672,action,0,true);
             const pixels=new Uint8Array(330*286*4);
             gl.readPixels(300,1672-386,330,286,gl.RGBA,gl.UNSIGNED_BYTE,pixels);
             if(gl.getError()!==gl.NO_ERROR||gl.isContextLost())throw Error('GL at '+angle);
             return pixels;
           }
           function compare(key,a,b){
             let sum=0;
             for(let i=0;i<a.length;i++)sum+=Math.abs(a[i]-b[i]);
             motion[key]=Math.max(motion[key],sum/a.length);
           }
           const features={leftEye:[418,165,65,59],rightEye:[521,155,51,55],
                           ear:[375,233,35,27],jaw:[410,266,91,51],
                           cheek:[548,220,27,48],nose:[492,226,40,29],smile:[476,259,67,31]};
           const worst={};
           let seam=0;
           for(const tone of tones){
             const look={tops:groups.tops[0],bottoms:groups.bottoms[0]};
             const parts=await dress(tone,look);
             // Downsample the full-resolution painting with filtering as the
             // renderer does. The wardrobe thumbnail loses the fine jaw ink.
             const head=parts.find(p=>p.kind==='head');
             const canvas=document.createElement('canvas');
             canvas.width=640;canvas.height=352;
             const front=canvas.getContext('2d',{willReadFrequently:true});
             front.imageSmoothingQuality='high';
             front.drawImage(head.source,0,0,head.source.width/head.scale,1672);
             model.wear(parts,look,tone);
             // The join under the jaw used to draw a hard wedge in rear
             // three-quarter view. Measure adjacent texels inside the skin.
             model.draw(-132,1672);
             const neck=new Uint8Array(36*27*4);
             gl.readPixels(428,1672-301,36,27,gl.RGBA,gl.UNSIGNED_BYTE,neck);
             for(let y=1;y<27;y++)for(let x=1;x<36;x++){
               const idx=4*(36*y+x);
               if(neck[idx+3]<250)throw Error('Gap under jaw');
               for(let k=idx;k<idx+3;k++){
                 seam=Math.max(seam,Math.abs(neck[k]-neck[k-4]),Math.abs(neck[k]-neck[k-144]));
               }
             }
             // Exercise the renderer used by the room. Checking the mesh alone
             // missed a swap between different faces as soon as motion began.
             const idle=portrait(0);
             for(const angle of [-.1,.1])compare('turn',idle,portrait(angle));
             if(tone===tones[0]){
               for(const name of Object.keys(durations)){
                 for(const t of [0,1])compare('rest',idle,portrait(0,pose(name,t)));
               }
             }
             for(const angle of [-.01,.01,0,360]){
               compare(angle===0||angle===360?'rest':'start',idle,portrait(angle));
               for(const [name,[x,y,w,h]] of Object.entries(features)){
                 const reference=front.getImageData(x,y,w,h).data;
                 // The original resting portrait includes a warm light falloff
                 // over the ear, jaw and temple. Compare those shaded colors
                 // with the same painted areas, including the jaw ink.
                 if(['ear','jaw','cheek'].includes(name)){
                   const smooth=t=>{t=Math.min(1,Math.max(0,t));return t*t*(3-2*t)};
                   for(let j=0;j<h;j++)for(let i=0;i<w;i++){
                     const edge=smooth((Math.abs(x+i+.5-493)-35)/95);
                     const jaw=smooth((y+j+.5-283)/43);
                     for(let channel=0;channel<3;channel++){
                       reference[4*(j*w+i)+channel]*=1-[.048,.071,.073][channel]*edge
                                                       -[.032,.054,.057][channel]*jaw;
                     }
                   }
                 }
                 const actual=new Uint8Array(w*h*4);
                 gl.readPixels(x,1672-y-h,w,h,gl.RGBA,gl.UNSIGNED_BYTE,actual);
                 let error=0,samples=0;
                 for(let row=0;row<h;row++){
                   for(let k=0;k<4*w;k++){
                     const index=4*w*row+k;
                     // A partly transparent outline depends on the room behind it.
                     if(k%4===3||reference[index-index%4+3]<248)continue;
                     error+=Math.abs(reference[index]-actual[4*w*(h-1-row)+k]);
                     samples++;
                   }
                 }
                 if(samples<2*w*h)throw Error('Missing reference for '+name);
                 worst[name]=Math.max(worst[name]||0,error/samples);
               }
             }
           }
           // The rest pose already turns 20 degrees. Inspect the true profiles
           // on both sides, measuring the silhouette in native art units.
           const profiles={};
           for(const angle of [-110,70]){
             model.draw(angle,1672);
             const buffer=new Uint8Array(941*100*4);
             gl.readPixels(0,1672-332,941,100,gl.RGBA,gl.UNSIGNED_BYTE,buffer);
             const left=angle<0;
             function edge(y){
               const start=4*941*(331-y);
               for(let i=0;i<941;i++){
                 const x=left?i:940-i;
                 if(buffer[start+4*x+3]>127)return left?-x:x;
               }
               throw Error('Missing profile at '+y);
             }
             const upper=edge(266),lower=edge(275),chin=edge(299);
             profiles[angle]={
               lip:upper-edge(259),crease:lower-edge(271),
               chin:chin-edge(288),rounding:chin-edge(315),
               throat:chin-edge(326)
             };
           }
           gl.getExtension('WEBGL_lose_context')?.loseContext();
           return [worst,profiles,seam,motion];
          }""")
        print("Maximum mean RGBA change in the moving portrait", motion, flush=True)
        assert motion["start"] < .4 and motion["turn"] < 1.7 and motion["rest"] < .05, motion
        print("Largest adjacent color step at the jaw and neck", seam, flush=True)
        assert seam <= 12, seam
        print("Side contours", profiles, flush=True)
        for side in profiles.values():
            assert 1 <= side["lip"] <= 5 and 0 <= side["crease"] <= 4, side
            assert 0 <= side["chin"] <= 4 and 5 <= side["rounding"] <= 15, side
            assert 60 <= side["throat"] <= 80, side
        print("Worst mean error per RGB channel near the front", feature_error, flush=True)
        # Allow minor differences in WebGL filtering and antialiasing.
        assert max(feature_error.values()) < 6, feature_error

        # Compare native front-facing portrait texture to the corresponding
        # area of the supplied artwork, including hair, eyes, lips and jaw.
        for n in range(1, 6):
            page.locator(f'[data-tone="skin-{n}"]').click()
            ready()
            assert page.evaluate("""async n => {
              const {dress}=await import('./room/wardrobe.js');
              const {tones,groups}=await (await fetch('./room/wardrobe.json')).json();
              const tone=tones[n-1], original=new Image();
              original.src='./dress-up/'+tone.preview;
              await original.decode();
              const reference=document.createElement('canvas');
              reference.width=941;reference.height=1672;
              const g=reference.getContext('2d');
              g.drawImage(original,0,0,original.width/3.125,1672);
              const parts=await dress(tone,{tops:groups.tops[0],bottoms:groups.bottoms[0]});
              const area=[290,0,360,320];
              const expected=g.getImageData(...area).data;
              const head=parts.find(p=>p.kind==='head').map.getContext('2d').getImageData(...area).data;
              return head.every((v,i)=>v===expected[i]);
            }""", n), f"Portrait mismatch: tone {n}"

        stage = page.locator("#stage")
        spin = page.locator("#spin")

        def angle(value):
            expect(stage).to_have_attribute("data-rotation", str(value), timeout=10000)
            assert page.evaluate("""() => {
                const gl=document.querySelector('#model').getContext('webgl2');
                return gl && !gl.isContextLost() && gl.getError()===gl.NO_ERROR;
            }"""), f"WebGL failed at {value} degrees"

        # Check that the intermediate projection and the full turn both render,
        # including the back, and that a full revolution restores the portrait.
        front = page.locator("#model").evaluate("c=>c.toDataURL()")
        page.keyboard.press("ArrowRight")
        angle(6)
        page.keyboard.press("Home")
        angle(0)
        for value in (45, 90, 135, -180, -135, -90, -45, 0):
            page.locator("#right").click()
            angle(value)
            if value == -180:
                back = page.locator("#model").evaluate("c=>c.toDataURL()")
                assert back != front and len(back) > 30000
                for move in ("wave", "dance", "love", "bow"):
                    page.locator(f"[data-move={move}]").click()
                    expect(stage).to_have_attribute("data-emote", move)
                    page.wait_for_timeout(500)
                    assert page.locator("#model").evaluate("c=>c.toDataURL()") != back
                    page.keyboard.press("Escape")
                    angle(value)
        assert page.locator("#model").evaluate("c=>c.toDataURL()") == front
        page.emulate_media(reduced_motion="no-preference")
        page.wait_for_function("front => document.querySelector('#model').toDataURL() !== front", arg=front)
        spin.click()
        expect(spin).to_have_attribute("aria-pressed", "true")
        page.wait_for_function("Math.abs(Number(document.querySelector('#stage').dataset.rotation))>100")
        expect(spin).to_have_attribute("aria-pressed", "false", timeout=12000)
        angle(0)
        page.emulate_media(reduced_motion="reduce")
        spin.click()
        angle(90)
        page.locator("#front").click()
        angle(0)
        page.emulate_media(reduced_motion="no-preference")

        for group in ["bottoms", "tops", "socks", "shoes", "dresses"]:
            page.locator(f"[data-key={group}]").click()
            expect(page.locator(".piece")).to_have_count(3)
            for i in (1, 2, 0):
                page.locator(".piece").nth(i).click()
                ready()
                expect(page.locator(".piece[aria-pressed=true]")).to_have_count(1)
                page.locator("#right" if i else "#left").click()
                angle(45 if i else -45)
                page.locator("#front").click()
                expect(page.locator("#stage")).to_have_attribute("data-rotation", "0")
        page.locator("#reset").click()
        ready()
        page.locator("#focus").click()
        expect(page.locator("aside")).to_be_hidden()
        page.locator("#focus").click()
        for w, h in [(320, 568), (390, 844), (850, 390), (1280, 720)]:
            page.set_viewport_size({"width": w, "height": h})
            assert page.evaluate("""()=>[...document.querySelectorAll('aside,#pieces,.piece')]
                .every(el=>el.scrollWidth<=el.clientWidth+1 && el.scrollHeight<=el.clientHeight+1)""")
        assert not errors, errors
        app.close()
        print("All 5 portrait textures match, 15 pieces, full rotation, 4 emotes and 4 layouts checked.")


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("url", nargs="?", default="http://127.0.0.1:8793/games/dressing-room.html")
    verify(parser.parse_args().url)
