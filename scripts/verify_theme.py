"""Exercise the local day/night switch with the full wave, fallback and reduced motion."""
from pathlib import Path
from tempfile import gettempdir

from playwright.sync_api import expect, sync_playwright

from verify_homepage import ORIGIN


OUTPUT = Path(gettempdir()) / "girly-vibes-theme"
SWITCH = ".ribbon-settings .day-night"
ACTIVE = "[data-sweep], [data-sweep-band], [data-sky-reveal], [data-merging]"


def local_page(browser, errors, reduced=False):
    page = browser.new_page(viewport={"width": 1360, "height": 810},
                            reduced_motion="reduce" if reduced else "no-preference")
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.route("**/*", lambda route: route.continue_()
               if route.request.url.startswith(ORIGIN + "/") else route.abort())
    page.goto(ORIGIN + "/?lang=en")
    expect(page.locator(".water-task")).to_be_visible()
    page.evaluate("document.fonts.ready")
    return page


def check_header(page):
    for width in (320, 351, 360, 390, 421, 700, 768, 1024, 1131, 1290, 1360):
        page.set_viewport_size({"width": width, "height": 810})
        boxes = page.locator(
            ".ribbon-bar .signature, .ribbon-links, .ribbon-settings > *, .ambient-player > button"
        ).evaluate_all("""els => els.map(el => el.getBoundingClientRect())
                .filter(r => r.width).sort((a,b) => a.left-b.left)
                .map(r => [Math.round(r.left), Math.round(r.right)])""")
        assert boxes[0][0] >= 0 and boxes[-1][-1] <= width, (width, boxes)
        assert all(a[1] <= b[0] for a, b in zip(boxes, boxes[1:])), (width, boxes)


def toggle(page, mode, effect, button=SWITCH, keyboard=False, shot=None):
    control = page.locator(button)
    if keyboard:
        control.press("Space")
    else:
        control.click()
    if effect:
        # The attribute is present only while the wave crosses the viewport.
        # Poll on animation frames so a cold GPU start doesn't hide a short transition.
        page.wait_for_selector(effect, state="attached", timeout=12000)
        if shot:
            # Allow the crest to move past the two icons before saving a review frame.
            page.wait_for_timeout(240 if shot == "fallback" else 410)
            page.screenshot(path=OUTPUT / (shot + "-wave.png"))
    expect(page.locator("html")).to_have_attribute("data-theme-mode", mode)
    expect(control).to_have_attribute("aria-pressed", str(mode == "dark").lower())
    expect(page.locator(ACTIVE)).to_have_count(0, timeout=12000)
    assert page.evaluate("localStorage.getItem('gv-theme-mode')") == mode
    if shot:
        page.screenshot(path=OUTPUT / (shot + ".png"))


def main():
    OUTPUT.mkdir(exist_ok=True)
    errors = []
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel="msedge")
        page = local_page(browser, errors)
        check_header(page)
        page.locator(".water-task").click()
        page.locator(SWITCH).hover()
        page.screenshot(path=OUTPUT / "start.png")
        toggle(page, "dark", "html[data-sweep]", shot="night")
        expect(page.locator(".water-task")).to_have_attribute("aria-pressed", "true")
        page.reload()
        expect(page.locator(SWITCH)).to_have_attribute("aria-pressed", "true")
        toggle(page, "light", "html[data-sweep]", keyboard=True, shot="day")
        expect(page.locator(SWITCH)).to_be_focused()
        page.goto(ORIGIN + "/?lang=ar")
        expect(page.locator("html")).to_have_attribute("dir", "rtl")
        check_header(page)
        page.set_viewport_size({"width": 390, "height": 844})
        toggle(page, "dark", "html[data-sweep]", shot="arabic")
        page.locator(".ribbon-settings button[aria-haspopup='dialog']").click()
        toggle(page, "light", "html[data-sweep]", button="[role='dialog'] .day-night")
        page.keyboard.press("Escape")
        expect(page.locator("[role='dialog']")).to_have_count(0)
        print("Full sweep, header, keyboard, persistence and Arabic drawer passed.", flush=True)

        page = local_page(browser, errors, reduced=True)
        page.get_by_role("button", name="Lilac Cream").click()
        toggle(page, "dark", None)
        expect(page.locator("html")).to_have_attribute("data-selected-theme", "Lilac Cream")
        toggle(page, "light", None)
        assert not page.evaluate("""performance.getEntriesByType('resource')
            .some(r => r.name.includes('glass-sweep'))""")
        browser.close()
        print("Reduced motion and saved palette passed.", flush=True)

        browser = pw.chromium.launch(channel="msedge", args=["--disable-webgl"])
        page = local_page(browser, errors)
        toggle(page, "dark", "html[data-sky-reveal]", shot="fallback")
        toggle(page, "light", "html[data-sky-reveal]")
        page.add_init_script(
            "Object.defineProperty(document, 'startViewTransition', {value: undefined})"
        )
        page.reload()
        expect(page.locator(".water-task")).to_be_visible()
        toggle(page, "dark", None)
        toggle(page, "light", None)
        browser.close()
        assert not errors, errors
        print("CSS fallback and instant switch passed. Review frames in", OUTPUT)


if __name__ == "__main__":
    main()
