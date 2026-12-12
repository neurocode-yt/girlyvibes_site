"""Browser checks for the independent dressing room. Run against the site's public directory."""
import argparse
from playwright.sync_api import sync_playwright, expect


def verify(base):
    with sync_playwright() as browser:
        app = browser.chromium.launch(channel="msedge", args=["--enable-unsafe-swiftshader"])
        page = app.new_page(viewport={"width": 1280, "height": 800})
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.goto(base)

        def ready():
            expect(page.locator("#stage")).to_have_attribute("aria-busy", "false", timeout=45000)

        ready()
        expect(page.locator(".turn")).to_be_visible()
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

        for group in ["bottoms", "tops", "socks", "shoes", "dresses"]:
            page.locator(f"[data-key={group}]").click()
            expect(page.locator(".piece")).to_have_count(3)
            for i in (1, 2, 0):
                page.locator(".piece").nth(i).click()
                ready()
                expect(page.locator(".piece[aria-pressed=true]")).to_have_count(1)
                page.locator("#right" if i else "#left").click()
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
        print("All 5 portrait textures match, 15 pieces selected, 4 layout sizes checked.")


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("url", nargs="?", default="http://127.0.0.1:8793/games/dressing-room.html")
    verify(parser.parse_args().url)
