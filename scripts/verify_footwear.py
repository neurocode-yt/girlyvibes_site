"""Regression checks for the 2D studio, served from public/ with ?embed=1."""
import argparse

from playwright.sync_api import sync_playwright, expect
from wardrobe_fixture import own_wardrobe


# Check both rendered layers and the exported portrait. The probe points are
# inside former transparent holes, in the 941 x 1672 artwork coordinates.
CHECK = """async (quick) => {
  const {layers, tones} = window.GIRLY_VIBES_CATALOG;
  const group = key => layers.filter(item => item.group === key);
  const doll = document.querySelector('#doll');
  const loading = document.querySelector('#loading');
  const shoes = group('shoes'), socks = group('socks');
  const skirt = group('bottoms').find(item => item.id === 'blue-plaid-mini');
  const white = socks.find(item => item.id === 'opaque-white-tights');
  const samples = new Map([
    ['mint-pastel-heart-chunky-sneakers', [[330,1499],[505,1531],[281,1533],[423,1611]]],
    ['blush-white-chunky-sneakers', [[339,1490],[503,1521],[302,1597]]],
    ['ivory-gold-lace-slingback-pumps', [[287,1625],[521,1622]]],
    ['lilac-platform-mary-janes', [[337,1552],[515,1566]]],
    ['lime-daisy-chunky-block-heels', [[336,1635],[535,1630]]],
    ['ice-blue-glitter-chain-block-heels', [[350,1618],[554,1619]]],
    ['black-triple-star-platform-mary-janes', [[340,1565],[535,1572]]],
    ['hot-pink-leopard-double-strap-heels', [[509,1556],[519,1578]]],
    ['sky-blue-lug-knee-boots', [[434,1237],[523,1232]]],
    ['white-fur-cuff-bow-platform-boots', [[370,1289],[505,1291]]],
  ]);
  const saved = JSON.stringify(shoes);
  const check = (condition, why) => { if(!condition) throw new Error(why); };
  check(shoes.length >= 116 && skirt && white, 'Incomplete wardrobe');
  // Go through the actual wardrobe so we also exercise its ownership checks.
  async function pick(group, item) {
    const tones = group === 'tones';
    if (!tones) document.querySelector('#categories [data-id="'+group+'"]').click();
    const id = item?.id || '';
    const button = document.querySelector((tones ? '#tones' : '#items')+' [data-id="'+id+'"]');
    if (button.getAttribute('aria-pressed') === 'true') return;
    button.click();
    const deadline = performance.now() + 30000;
    while (button.hasAttribute('aria-busy') && performance.now() < deadline)
      await new Promise(requestAnimationFrame);
    check(button.getAttribute('aria-pressed') === 'true', 'Could not select '+group+' '+id);
  }
  await pick('bottoms', skirt);
  let combinations = 0;
  async function wear(pair, sock, skin) {
    await pick('tones', skin);
    await pick('socks', sock);
    await pick('shoes', pair);
    const label = [pair.id, sock?.id, skin.id].join(' ');
    check(loading.hidden, 'Render failed '+label);
    check(doll.getAttribute('aria-label').includes(pair.name), 'Missing stage art '+label);
    const node = doll.querySelector('image[href^="data:image/png"]');
    check(node && node.hasAttribute('y') && node.width.baseVal.value > 0,'Missing fitted SVG '+label);
    const ctx = captureGirlyVibesPortrait(1672).getContext('2d');
    for(const [x,y] of samples.get(pair.id) || []) {
      const alpha = ctx.getImageData(x,y,1,1).data[3];
      check(alpha > 220, label+' hole at '+x+','+y+' alpha '+alpha);
    }
    for(const x of [205,410]) {
      const d=ctx.getImageData(x,1600,205,72).data;
      let paint=0;
      for(let i=3;i<d.length;i+=4) if(d[i]>200) paint++;
      check(paint>1200,label+' missing sole at '+x);
    }
    combinations++;
    return ctx;
  }
  for(const pair of shoes) {
    if(quick && !samples.has(pair.id)) continue;
    await wear(pair, null, tones[4]);
    await wear(pair, white, tones[0]);
  }
  const sandal = shoes.find(s => s.id === 'ice-blue-glitter-chain-block-heels');
  const colors = new Set();
  for(const skin of tones) {
    const ctx = await wear(sandal, null, skin);
    colors.add(ctx.getImageData(313,1520,1,1).data.join());
  }
  check(colors.size === tones.length,'Skin tone did not follow shoe');
  if(!quick) for(const [index, sock] of socks.entries()) {
    await wear(sandal, sock, tones[index%tones.length]);
  }
  await pick('shoes', null);
  await pick('socks', null);
  check(!doll.querySelector('image[href^="data:image/png"]'), 'Shoe still visible after removal');
  check(saved===JSON.stringify(shoes), 'Catalog modified while dressing');
  return {pairs: shoes.length, combinations};
}"""


def verify(url, quick):
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel="msedge")
        page = browser.new_page(viewport={"width": 1280, "height": 840})
        errors = []
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.on("requestfailed", lambda req: print(req.url[:150], req.failure))
        page.on("response", lambda r: errors.append((r.status, r.url))
                if r.status >= 400 and "/games/dress-up/" in r.url else None)
        own_wardrobe(page)
        page.goto(url)
        page.wait_for_selector("#loading", state="hidden", timeout=45000)
        print(page.evaluate(CHECK, quick), flush=True)
        for width in (1280, 390):
            page.set_viewport_size({"width": width, "height": 844})
            page.locator('#categories [data-id="shoes"]').click()
            mint = page.locator('.item-card[data-id="mint-pastel-heart-chunky-sneakers"]')
            mint.scroll_into_view_if_needed()
            expect(mint.locator('image[href^="data:"]')).to_have_count(1, timeout=20000)
            mint.click()
            expect(page.locator('#doll image[href^="data:"]')).to_have_count(1, timeout=20000)
            page.locator('#items .item-card[data-id=""]').click()
            expect(page.locator('#doll image[href^="data:"]')).to_have_count(0)
        assert not errors, errors
        browser.close()
        print("Shoe fitting, exports, thumbnails and controls passed.")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("url", nargs="?", default="http://127.0.0.1:8794/games/dress-up/studio.html?embed=1")
    parser.add_argument("--quick", action="store_true")
    args = parser.parse_args()
    verify(args.url, args.quick)
