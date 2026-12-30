"""Exercise the public programme in a fresh, unsigned browser after npm run build."""
from functools import partial
from http.server import ThreadingHTTPServer
import json
import os
from pathlib import Path
from threading import Thread
from urllib.parse import urlsplit
from playwright.sync_api import expect, sync_playwright
from preview_site import ROOT, Preview

HOUSE = "/games/petal-lane/house"
GUIDES = json.loads((ROOT.parents[1] / "src/lib/guides.json").read_text(encoding="utf-8"))


def verify(browser, origin, lang, width, height):
    page = browser.new_page(viewport={"width": width, "height": height})
    page.set_default_timeout(25000)
    errors, embeds = [], []
    page.on("pageerror", lambda error: errors.append(str(error)))

    def route(req):
        url = req.request.url
        if url.startswith(origin + "/"):
            return req.continue_()
        if url.startswith("https://www.youtube-nocookie.com/embed/"):
            embeds.append(urlsplit(url).path)
            return req.fulfill(status=200, content_type="text/html", body="<title>Test player</title>")
        req.abort()

    page.route("**/*", route)
    page.add_init_script("localStorage.setItem('petal-lane.maryam-house.v1', 'untouched')")
    path = origin + HOUSE + "?start=theatre&lang=" + lang
    assert page.goto(path, wait_until="domcontentloaded").status == 200
    choices = page.locator(".episode-choice")
    expect(choices).to_have_count(3, timeout=45000)
    assert not embeds
    expect(page.locator("html")).to_have_attribute("lang", lang)
    assert page.locator("#card").evaluate("c=>c.scrollWidth<=c.clientWidth+1")
    if os.environ.get("GV_SCREENSHOTS"):
        page.screenshot(path=str(Path(os.environ["GV_SCREENSHOTS"]) / f"programme-{lang}.png"))
    for i, guide in enumerate(GUIDES):
        if i and i % 3 == 0:
            page.get_by_role("button", name="More screenings" if lang == "en" else "عروض أخرى", exact=True).click()
        choices.nth(i % 3).click()
        expect(page.locator(".file-meta")).to_contain_text(guide["duration"])
        assert len(embeds) == i
        page.locator(".cinema-start").click()
        player = page.locator("iframe.cinema-film")
        expect(player).to_be_visible()
        page.wait_for_function("() => document.querySelector('iframe.cinema-film')?.contentWindow != null")
        assert embeds[-1] == "/embed/" + guide["id"]
        assert "controls=0" in player.get_attribute("src")
        assert player.evaluate("""el=>{const r=el.getBoundingClientRect();
          return r.width>=200 && r.height>=200 && r.left>=-1 && r.right<=innerWidth+1 &&
            r.top>=-1 && r.bottom<=innerHeight && getComputedStyle(document.querySelector('#card')).visibility==='hidden'}""")
        page.locator(".cinema-foot button").click()
        expect(player).to_have_count(0)
        page.get_by_role("button", name="All episodes" if lang == "en" else "كل الحلقات", exact=True).click()
    assert len(embeds) == len(GUIDES) == 9
    page.locator(".cinema-filter select").select_option("channel")
    expect(choices).to_have_count(1)
    expect(choices).to_contain_text("39:22")
    page.goto(path + "&episode=school-bag", wait_until="domcontentloaded")
    expect(page.locator(".file-meta")).to_contain_text("11:09", timeout=45000)
    assert len(embeds) == 9
    assert page.evaluate("localStorage.getItem('petal-lane.maryam-house.v1')") == "untouched"
    assert not errors, errors
    page.close()
    print("Passed", lang, width, height, "9 full episodes, controls, filter, direct link and isolated save", flush=True)


if __name__ == "__main__":
    with ThreadingHTTPServer(("127.0.0.1", 0), partial(Preview, directory=str(ROOT))) as server, sync_playwright() as pw:
        Thread(target=server.serve_forever, daemon=True).start()
        origin = os.environ.get("GV_SITE") or f"http://127.0.0.1:{server.server_port}"
        browser = pw.chromium.launch(executable_path=os.environ.get("CHROMIUM_PATH"),
                                    args=["--enable-unsafe-swiftshader", "--use-angle=swiftshader"])
        try:
            verify(browser, origin, "en", 1280, 780)
            verify(browser, origin, "ar", 390, 844)
        finally:
            browser.close()
            server.shutdown()
