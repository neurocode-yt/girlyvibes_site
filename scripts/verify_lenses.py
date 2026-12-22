"""Check the two wardrobes with a local or deployed site origin."""
import sys
from playwright.sync_api import sync_playwright, expect
from wardrobe_fixture import own_wardrobe


MASKS = """async () => {
  const {lensChoices,lensLayer}=await import('./dress-up/lenses.js?v=1');
  const {load}=await import('./room/wardrobe.js?v=blink1');
  const list=lensChoices(en=>en);
  let checked=0;
  for (const tone of window.GIRLY_VIBES_CATALOG.tones) {
    const image=await load(tone.preview);
    if(lensLayer(image,tone,list[0])) throw Error('Original changed');
    const signatures=new Set();
    for(const item of list.slice(1)){
      const c=lensLayer(image,tone,item);
      const pixels=c.getContext('2d').getImageData(0,0,c.width,c.height).data;
      const counts=[0,0],rgb=[0,0,0];
      for(let i=0;i<pixels.length;i+=4){
        if(!pixels[i+3])continue;
        const x=(i/4)%c.width, y=Math.floor(i/4/c.width);
        if(!((x>=9 && x<90 && y>=52 && y<=122) ||
            (x>=285 && x<365 && y>=17 && y<=82))) throw Error('Outside eye '+tone.id);
        if(pixels[i+3]>128){
          counts[Number(x>180)]++;
          for(let j=0;j<3;j++)rgb[j]+=pixels[i+j];
        }
      }
      if(counts.some(n=>n<1100)) throw Error('Missing color '+tone.id+' '+counts);
      signatures.add(rgb.join());
      checked++;
    }
    if(signatures.size!==list.length-1)throw Error('Duplicate shades');
  }
  return checked;
}"""


def check(origin):
    with sync_playwright() as pw:
        for language, software in [('en', False), ('ar', True)]:
            browser = pw.chromium.launch(channel='msedge', args=[
                '--disable-webgl' if software else '--enable-unsafe-swiftshader'])
            page = browser.new_page(reduced_motion='reduce' if software else 'no-preference',
                                    viewport=dict(width=390, height=844) if software
                                    else dict(width=1280, height=800))
            page.set_default_timeout(60000)
            errors = []
            page.on('pageerror', lambda e: errors.append(str(e)))
            own_wardrobe(page)
            page.goto(origin+'/games/dressing-room.html?tab=lenses&lang='+language,
                      wait_until='domcontentloaded')
            ready = page.locator('#stage[aria-busy=false]')
            expect(ready).to_be_visible(timeout=60000)
            expect(page.locator('#stage.closeup')).to_be_visible()
            expect(page.locator('.lens-card')).to_have_count(3 if software else 6)
            if not software:
                print('Lens and skin combinations', page.evaluate(MASKS), flush=True)
            page.locator('[data-piece=lens-ice-blue]').click()
            expect(ready).to_be_visible(timeout=60000)
            name = page.locator('[data-piece=lens-ice-blue]').get_attribute('aria-label')
            assert name in page.locator('#model').get_attribute('aria-label')
            page.locator('[data-tone=skin-4]').click()
            expect(ready).to_be_visible(timeout=60000)
            page.locator('#music').click()
            page.locator('[data-move=wave]').click()
            expect(page.locator('#stage.closeup')).to_have_count(0)
            page.locator('#stop').click()
            expect(page.locator('#stage.closeup')).to_be_visible()
            page.locator('[data-key=dresses]').click()
            expect(page.locator('#stage.closeup')).to_have_count(0)
            page.locator('[data-piece=pink-gown]').click()
            expect(ready).to_be_visible(timeout=60000)
            assert name in page.locator('#model').get_attribute('aria-label')
            page.locator('[data-key=lenses]').click()
            page.locator('#next').click()
            page.locator('#pieces button').first.click()
            page.locator('#reset').click()
            expect(ready).to_be_visible(timeout=60000)
            page.locator('[data-key=lenses]').click()
            expect(page.locator('[data-piece=lens-natural]')).to_have_attribute('aria-pressed','true')
            page.goto(origin+'/games/dress-up/studio.html?embed=1&lang='+language,
                      wait_until='domcontentloaded')
            page.locator('.category[data-id=lenses]').click()
            page.wait_for_selector('#doll.closeup > svg')
            capture = '()=>window.captureGirlyVibesPortrait(1672).toDataURL()'
            original = page.evaluate(capture)
            page.locator('.item-card[data-id=lens-pink-rose]').click()
            layer = page.locator('#doll image[href^="data:"]')
            expect(layer).to_have_count(1,timeout=60000)
            assert page.evaluate(capture) != original
            page.reload(wait_until='domcontentloaded')
            expect(layer).to_have_count(1,timeout=60000)
            expect(page.locator('#doll.closeup')).to_have_count(0)
            page.locator('.category[data-id=lenses]').click()
            page.locator('.item-card[data-id=lens-natural]').click()
            expect(layer).to_have_count(0)
            assert page.evaluate(capture) == original
            assert not errors, errors
            print(language, 'wardrobes, zoom, emote, restore and capture OK',flush=True)
            browser.close()


if __name__ == '__main__':
    check(sys.argv[1].rstrip('/') if len(sys.argv)>1 else 'http://127.0.0.1:4187')
