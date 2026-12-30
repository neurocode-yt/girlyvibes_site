"""Local build smoke test. Run after npm run build with Python Playwright installed."""
from functools import partial
from http.server import ThreadingHTTPServer
import json
import os
from pathlib import Path
from threading import Thread
from playwright.sync_api import expect, sync_playwright

from preview_site import Preview, ROOT


def verify(origin, browser, width, height, js):
    page = browser.new_page(viewport={"width": width, "height": height}, java_script_enabled=js)
    page.route("**/*", lambda r: r.continue_() if r.request.url.startswith(origin + "/") else r.abort())
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.on("console", lambda msg: errors.append(msg.text) if "hydration" in msg.text.lower() or "Minified React error" in msg.text else None)
    page.set_default_timeout(10000)
    guides = json.loads((ROOT.parents[1] / "src/lib/guides.json").read_text(encoding="utf-8"))

    def layout():
        page.wait_for_load_state("load")
        expect(page.locator("main")).to_have_css("direction", "rtl")
        page.evaluate("document.fonts.ready")
        expect(page.locator("h1")).to_be_in_viewport()
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth + 1"), page.url

    response = page.goto(origin + "/guides")
    assert response.status == 200
    layout()
    cards = page.locator(".gv-guide-card")
    expect(cards).to_have_count(len(guides))
    if js:
        page.get_by_role("button", name="العودة للمدرسة", exact=True).click()
        expect(cards).to_have_count(2)
        page.get_by_role("button", name="الكل", exact=True).click()
        expect(cards).to_have_count(len(guides))
    cards.first.click()
    page.wait_for_url(origin + "/guides/school-bag")
    layout()
    expect(page.locator(".gv-moment")).to_have_count(4)
    expect(page.locator(".gv-watch a").first).to_have_attribute("href", "https://www.youtube.com/watch?v=" + guides[0]["id"])
    expect(page.locator(".gv-watch a").last).to_have_attribute("href", "/games/petal-lane/house?start=theatre&lang=ar&episode=school-bag")
    if js and os.environ.get("GV_SCREENSHOTS"):
        page.screenshot(path=os.path.join(os.environ["GV_SCREENSHOTS"], f"article-{width}.png"))
    first = page.get_by_role("checkbox").first
    first.evaluate("item => item.scrollIntoView({block: 'center', behavior: 'instant'})")
    expect(first).to_be_in_viewport()
    expect(first.locator("..")).to_be_in_viewport(ratio=1)
    if os.environ.get("GV_SCREENSHOTS"):
        page.screenshot(path=os.path.join(os.environ["GV_SCREENSHOTS"], f"check-{width}-{js}.png"))
    first.check()
    expect(first).to_be_checked()
    related = page.locator(".gv-more .gv-guide-card").first
    related.evaluate("item => item.scrollIntoView({block: 'center', behavior: 'instant'})")
    related.click()
    page.wait_for_url(origin + "/guides/study-desk")
    expect(page.get_by_role("checkbox").first).not_to_be_checked()
    expect(page.locator('link[rel="canonical"]')).to_have_attribute("href", "https://girly-vibes.com/guides/study-desk")
    layout()
    assert not errors, errors
    page.close()
    print("Passed", width, height, "JavaScript", js, flush=True)


if __name__ == "__main__":
    with ThreadingHTTPServer(("127.0.0.1", 0), partial(Preview, directory=str(ROOT))) as server, sync_playwright() as pw:
        Thread(target=server.serve_forever, daemon=True).start()
        chrome = pw.chromium.launch(executable_path=os.environ.get("CHROMIUM_PATH"))
        try:
            for args in [(390, 844, False), (1280, 850, True), (390, 844, True), (320, 568, True)]:
                verify(f"http://127.0.0.1:{server.server_port}", chrome, *args)
        finally:
            chrome.close()
            server.shutdown()
