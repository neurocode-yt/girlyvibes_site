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
