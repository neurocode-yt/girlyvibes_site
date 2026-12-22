"""Check the Dressing Room's opening curtain under delayed and failed requests."""
import sys
from playwright.sync_api import expect, sync_playwright
from wardrobe_fixture import own_wardrobe


def verify(origin):
    url = origin.rstrip("/") + "/games/dressing-room.html"
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel="msedge", args=["--enable-unsafe-swiftshader"])
        for mobile in (False, True):
            page = browser.new_page(
                viewport=dict(width=390, height=844) if mobile else dict(width=1280, height=800),
                reduced_motion="reduce" if mobile else "no-preference",
            )
            page.set_default_timeout(90000)
            errors = []
            page.on("pageerror", lambda error: errors.append(str(error)))
            page.add_init_script("""
              window.readings = [];
              window.landed = 0;
              new MutationObserver(()=>{
                if (document.querySelector('#welcome.arriving')) {
                  landed = document.querySelectorAll('.outfit-charm.flying canvas').length;
                }
              }).observe(document,{subtree:true,attributes:true,attributeFilter:['class']});
              new MutationObserver(records=>{
                for (const change of records){
                  if (change.target.id==='ribbon-track')
                    readings.push(Number(change.target.getAttribute('aria-valuenow')));
                }
              }).observe(document,{subtree:true,attributes:true,attributeFilter:['aria-valuenow']});
            """)
            held = []
            pattern = "**/blue-puff.webp" if mobile else "**/room/cards/blue-puff.webp"
            # In mobile lens mode the card is already generated from the portrait.
            page.route(pattern, lambda route: held.append(route))
            own_wardrobe(page)
            page.goto(url + ("?lang=ar&tab=lenses" if mobile else "?lang=en"),
                      wait_until="domcontentloaded")
            page.wait_for_function("Number(document.querySelector('#ribbon-track')?.ariaValueNow)>=45")
            expect(page.locator("main[inert]")).to_have_count(1)
            expect(page.locator("#welcome")).to_have_attribute("dir", "rtl" if mobile else "ltr")
            expect(page.locator("#stage")).to_have_attribute("aria-busy", "true")
            if mobile:
                assert page.locator("#welcome").evaluate("el=>!el.getAnimations({subtree:true}).length")
            else:
                charm = page.locator('.outfit-charm[data-group=shoes]')
                charm.click()
                expect(charm.locator("span")).to_have_count(6)
            page.keyboard.press("Tab")
            assert not page.evaluate("document.querySelector('main').contains(document.activeElement)")
            assert page.evaluate("""()=>{
                const box=document.querySelector('.welcome-content').getBoundingClientRect();
                return box.left>=0 && box.right<=innerWidth && box.top>=0 && box.bottom<=innerHeight;
            }""")
            page.wait_for_timeout(350)
            assert held and page.evaluate("readings.at(-1)<100"), held
            for route in held:
                route.continue_()
            page.unroute(pattern)
            page.wait_for_selector("#stage[aria-busy=false]")
            if mobile:
                assert page.evaluate("landed") == 0
                expect(page.locator("#stage.closeup")).to_have_count(1)
            else:
                assert page.evaluate("landed") == 4
            values = page.evaluate("readings")
            assert values == sorted(values) and values[-1] == 100, values
            expect(page.locator("#welcome,main[inert]")).to_have_count(0)
            expect(page.locator("#pieces canvas,#pieces img")).to_have_count(3 if mobile else 6)
            page.locator("[data-key=dresses]").click()
            page.locator("[data-piece=pink-gown]").click()
            page.wait_for_selector("#stage[aria-busy=false]")
            assert not errors, errors
            print("Mobile" if mobile else "Desktop", values, flush=True)
            page.close()

        page = browser.new_page(reduced_motion="reduce")
        page.set_default_timeout(90000)
        page.route("**/blue-puff.webp", lambda route: route.abort())
        page.goto(url, wait_until="domcontentloaded")
        page.wait_for_selector("#retry:not([hidden])")
        expect(page.locator("main[inert]")).to_have_count(1)
        expect(page.locator("#step")).to_have_text("Couldn’t open the room")
        page.unroute("**/blue-puff.webp")
        page.route("**/music/**", lambda route: route.abort())
        page.locator("#retry").click()
        page.wait_for_selector("#stage[aria-busy=false]")
        expect(page.locator("#welcome,main[inert]")).to_have_count(0)
        print("Failed outfit, retry and optional music fallback passed.", flush=True)
        browser.close()


if __name__ == "__main__":
    verify(sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:4187")
