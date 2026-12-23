"""Exercise the real pickers with late, failed and out-of-order asset requests."""
import argparse
from pathlib import Path
from playwright.sync_api import expect, sync_playwright
from wardrobe_fixture import own_wardrobe


def check(origin, output):
    if output:
        output.mkdir(exist_ok=True, parents=True)
    with sync_playwright() as pw:
        app = pw.chromium.launch(channel="msedge", args=["--enable-unsafe-swiftshader"])
        for mobile in [False, True]:
            page = app.new_page(viewport=dict(width=390, height=844) if mobile else
                                dict(width=1440, height=900), device_scale_factor=2,
                                reduced_motion="reduce" if mobile else "no-preference")
            errors = []
            page.on("pageerror", lambda error: errors.append(str(error)))
            lang = "ar" if mobile else "en"
            own_wardrobe(page)
            page.goto(origin + "/games/dressing-room.html?lang=" + lang, wait_until="domcontentloaded")
            ready = page.locator("#stage[aria-busy=false]")
            expect(ready).to_be_visible(timeout=90000)
            dresses = page.locator('[data-key="dresses"]')
            slow_card = "**/room/cards/evergreen-gown.webp*"
            slow_layer = "**/tops-dresses/violet-gown.webp*"
            held = []
            page.route(slow_card, lambda route: held.append(route))
            dresses.click()
            control = page.locator("#next") if mobile else dresses
            if mobile:
                control.click()
            green = page.locator("[data-piece=evergreen-gown]")
            purple = page.locator("[data-piece=violet-gown]")
            expect(control).to_have_attribute("aria-busy", "true")
            expect(purple.locator("img")).to_have_count(1, timeout=30000)
            assert held
            held.pop().continue_()
            page.unroute(slow_card)
            expect(green.locator("img")).to_have_count(1, timeout=30000)
            expect(control).not_to_have_attribute("aria-busy", "true")
            page.route(slow_layer, lambda route: held.append(route))
            with page.expect_request(slow_layer):
                purple.click()
            expect(purple).to_have_attribute("aria-busy", "true")
            expect(purple).to_have_attribute("aria-pressed", "false")
            animation = purple.evaluate("b => getComputedStyle(b,'::after').animationName")
            assert animation == ("none" if mobile else "heart-orbit"), animation
            if output:
                page.locator("#pieces").screenshot(path=output / f"picker-{lang}.png")
            green.click()
            expect(purple).not_to_have_attribute("aria-busy", "true")
            expect(green).to_have_attribute("aria-pressed", "true", timeout=30000)
            with page.expect_request_finished(lambda r: "tops-dresses/violet-gown.webp" in r.url):
                held.pop().continue_()
            page.unroute(slow_layer)
            expect(ready).to_be_visible()
            assert "Evergreen" in page.locator("#model").get_attribute("aria-label")
            purple.click()
            expect(purple.locator("i")).to_be_visible(timeout=30000)
            expect(page.locator("button[aria-busy=true]")).to_have_count(0)
            if output:
                page.locator("#pieces").screenshot(path=output / f"worn-{lang}.png", animations="disabled")
            failed = "**/tops-dresses/ice-gown.webp*"
            page.route(failed, lambda route: route.abort(), times=1)
            ice = page.locator("[data-piece=ice-gown]")
            ice.click()
            expect(page.locator("#status button")).to_be_visible()
            expect(purple.locator("i")).to_be_visible()
            expect(ready).to_be_visible()
            page.locator("#status button").click()
            expect(ice.locator("i")).to_be_visible(timeout=30000)
            # Keep the selected bag and the current page when recoloring a cut.
            page.locator("[data-key=bags]").click()
            bag = page.locator("[data-piece=bag-01]")
            bag.click()
            expect(bag).to_have_attribute("aria-pressed", "true", timeout=30000)
            page.locator("[data-key=hair]").click()
            expect(page.locator("#filters button")).to_have_count(6)
            cards = page.locator("#pieces canvas.hair-card")
            expect(cards).to_have_count(3 if mobile else 6, timeout=30000)
            original = cards.first.element_handle()
            page.locator("[data-tone=skin-5]").click()
            expect(cards).to_have_count(3 if mobile else 6, timeout=30000)
            assert not original.evaluate("c => c.isConnected")
            pager = page.locator("#pages")
            pager.select_option(index=page.locator("#pages option").count() - 1)
            last = page.locator("[data-piece=hair-76-0]")
            last.click()
            expect(last).to_have_attribute("aria-pressed", "true", timeout=30000)
            page.locator("#filters button").last.click()
            pink = page.locator("[data-piece=hair-76-5]")
            expect(pink).to_have_attribute("aria-pressed", "true", timeout=30000)
            expect(pink.locator("canvas.hair-card")).to_be_visible()
            page.locator("#clear").click()
            expect(pink).to_have_attribute("aria-pressed", "false", timeout=30000)
            page.locator("[data-key=bags]").click()
            expect(bag).to_have_attribute("aria-pressed", "true")
            page.goto(origin + "/games/dress-up/studio.html?embed=1&lang=" + lang,
                      wait_until="domcontentloaded")
            page.wait_for_selector("#doll > svg")
            page.locator(".category[data-id=dresses]").click()
            expect(page.locator(".item-card img.item-thumb")).to_have_count(14)
            page.route(slow_layer, lambda route: held.append(route))
            studio = page.locator(".item-card[data-id=violet-gown]")
            with page.expect_request(slow_layer):
                studio.click()
            expect(studio).to_have_attribute("aria-busy", "true")
            assert held
            held.pop().continue_()
            expect(studio).to_have_attribute("aria-pressed", "true", timeout=30000)
            expect(studio).not_to_have_attribute("aria-busy", "true")
            assert not errors, errors
            page.close()
            print(lang, "passed preview loading, competing picks, failed layer, retry and studio", flush=True)
        app.close()


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("origin", nargs="?", default="http://127.0.0.1:4187")
    parser.add_argument("--output", type=Path)
    args = parser.parse_args()
    check(args.origin.rstrip("/"), args.output)
