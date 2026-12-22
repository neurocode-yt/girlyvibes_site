"""Browser checks for makeup in the animated room and saved studio portrait."""
import sys
from playwright.sync_api import sync_playwright, expect
from wardrobe_fixture import own_wardrobe

CHECK = """async () => {
 const {looks,fullLook,regions,matchingLook,readMakeup}=await import('./dress-up/looks.js?v=1');
 const {makeupLayer}=await import('./dress-up/makeup.js?v=blink1');
 const tones=window.GIRLY_VIBES_CATALOG.tones;
 const assert=(value,msg)=>{if(!value)throw Error(msg)};
 assert(new Set(looks.map(p=>p.id)).size===27,'palette ids');
 assert(!readMakeup({lips:{id:'invalid',amount:250}}),'invalid save');
 let count=0;
 for (const tone of tones){
  for (const item of looks){
    const state=fullLook(item.id);
    assert(matchingLook(readMakeup(state))===item,'preset roundtrip');
    const g=makeupLayer(tone,state).getContext('2d',{willReadFrequently:true});
    const pixels=g.getImageData(0,0,600,540).data;
    const alpha=(x,y)=>pixels[(y*600+x)*4+3];
    for(const [x,y] of [[177,243],[450,205],[301,242],[1,275],[599,302],[325,530]]){
      assert(!alpha(x,y),item.id+' stray paint at '+x+','+y+' on '+tone.id);
    }
    assert(alpha(352,440)>30&&alpha(152,340)>20,item.id+' stain or blush missing');
    count++;
  }
 }
 for(const key of regions){
   const opacity=amount=>{
     const g=makeupLayer(tones[0],{[key]:{id:'crown',amount}}).getContext('2d');
     const pixels=g.getImageData(0,0,600,540).data;
     let total=0;
     for(let i=3;i<pixels.length;i+=4)total+=pixels[i];
     return total;
   };
   const ratio=opacity(50)/opacity(100);
   assert(ratio>.48&&ratio<.52,key+' uneven intensity');
 }
 return count;
}"""


def verify(origin):
    with sync_playwright() as pw:
        for small, lang in [(False, "en"), (True, "ar")]:
            app = pw.chromium.launch(channel="msedge", args=[
                "--disable-webgl" if small else "--enable-unsafe-swiftshader"])
            page = app.new_page(viewport=dict(width=390, height=844) if small else
                                dict(width=1320, height=850), reduced_motion="reduce")
            errors = []
            page.on("pageerror", lambda error: errors.append(str(error)))
            page.set_default_timeout(120000)
            own_wardrobe(page)
            page.goto(origin + "/games/dressing-room.html?lang=" + lang + "&tab=makeup",
                      wait_until="domcontentloaded")
            ready = page.locator("#stage[aria-busy=false]")
            expect(ready).to_be_visible(timeout=300000)
            expect(page.locator("#stage.closeup")).to_be_visible()
            if not small:
                print("Tone and preset combinations", page.evaluate(CHECK), flush=True)
            def pick(selector):
                page.locator(selector).click()
                expect(ready).to_be_visible(timeout=120000)
            def face():
                return page.evaluate("document.querySelector('#model').toDataURL()")
            expect(page.locator(".beauty-card")).to_have_count(11)
            original = face()
            pick("[data-shade=sorbet]")
            assert face() != original
            pick("[data-mode=unique]")
            expect(page.locator(".beauty-card")).to_have_count(16)
            pick("[data-shade=heart]")
            selected = face()
            before = page.locator(".beauty-before")
            before.hover()
            page.mouse.down()
            expect(ready).to_be_visible()
            assert face() == original
            page.mouse.up()
            expect(ready).to_be_visible()
            assert face() == selected
            pick("[data-mode=custom]")
            expect(page.locator(".beauty-card")).to_have_count(27)
            for region in ["lips", "shadow", "liner", "blush", "brows", "details"]:
                pick(f"[data-region={region}]")
                prior = face()
                pick("[data-shade=sun]")
                assert face() != prior, region
            pick("[data-region=lips]")
            page.locator(".beauty-intensity").fill("44")
            expect(page.locator(".beauty-value")).to_have_text("44%")
            pick("[data-region=details]")
            pick(".beauty-clear")
            expect(page.locator(".beauty-clear")).to_be_disabled()
            pick("[data-region=lips]")
            expect(page.locator(".beauty-intensity")).to_have_value("44")
            pick("[data-tone=skin-5]")
            pick("[data-key=lenses]")
            pick("[data-piece=lens-ice-blue]")
            pick("[data-key=dresses]")
            pick("[data-piece=pink-gown]")
            pick("[data-key=makeup]")
            expect(page.locator(".beauty-intensity")).to_have_value("44")
            pick("#music")
            pick("[data-move=dance]")
            expect(page.locator("#stage.closeup")).to_have_count(0)
            pick("#stop")
            expect(page.locator("#stage.closeup")).to_be_visible()
            pick("[data-mode=natural]")
            pick(".beauty-clear")
            expect(before).to_be_disabled()
            pick("[data-key=lenses]")
            expect(page.locator("[data-piece=lens-ice-blue]")).to_have_attribute("aria-pressed", "true")
            pick("#reset")
            pick("[data-key=makeup]")
            assert face() == original
            page.goto(origin + "/games/dress-up/studio.html?embed=1&lang=" + lang,
                      wait_until="domcontentloaded")
            page.wait_for_selector("#doll > svg")
            page.locator("[data-id=makeup]").click()
            capture = "()=>window.captureGirlyVibesPortrait(1672).toDataURL()"
            bare = page.evaluate(capture)
            page.locator("[data-shade=berry]").click()
            page.wait_for_selector(".face-paint")
            page.locator("[data-mode=custom]").click()
            page.locator("[data-region=details]").click()
            page.locator("[data-shade=crown]").click()
            page.wait_for_function("""()=>JSON.parse(localStorage['gv-layered-studio-look']).makeup.details.id==='crown'""")
            painted = page.evaluate(capture)
            assert painted != bare
            # Compare the full-size cosmetic layer across reloads. Browser
            # resampling of the whole 5225px doll can differ between page loads.
            overlay = page.locator(".face-paint").get_attribute("href")
            saved = page.evaluate("JSON.parse(localStorage['gv-layered-studio-look'])")
            assert saved["makeup"]["lips"]["id"] == "berry"
            page.reload(wait_until="domcontentloaded")
            page.wait_for_selector(".face-paint")
            assert page.locator(".face-paint").get_attribute("href") == overlay
            assert page.evaluate("JSON.parse(localStorage['gv-layered-studio-look'])") == saved
            restored = page.evaluate(capture)
            page.locator("#reset").click()
            expect(page.locator(".face-paint")).to_have_count(0)
            assert page.evaluate(capture) != restored
            assert page.evaluate("JSON.parse(localStorage['gv-layered-studio-look']).makeup") is None
            assert not errors, errors
            print(lang, "passed compare, mix, strength, zoom, clothes, emotes, reset and saved portrait", flush=True)
            app.close()


if __name__ == "__main__":
    verify(sys.argv[1].rstrip("/") if len(sys.argv)>1 else "http://127.0.0.1:4187")
