"""Exercise Coco's Room on the local preview in disposable browser contexts."""
import sys
from playwright.sync_api import expect, sync_playwright

ORIGIN = (sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:4187").rstrip("/")


def visit(page, lang):
    # Observe real audio buffer starts without depending on speakers or system volume.
    page.add_init_script("""
        window.voices = [];
        const start = AudioBufferSourceNode.prototype.start;
        AudioBufferSourceNode.prototype.start = function (...args) {
          window.voices.push(this.buffer.duration);
          return start.apply(this, args);
        };
    """)
    voice_urls = []
    page.on("response", lambda r: voice_urls.append(r.url) if "/coco/voice/" in r.url and r.ok else None)
    page.goto(f"{ORIGIN}/games?lang={lang}#tamagotchi", wait_until="domcontentloaded")
    expect(page.locator(".cc-friend")).to_be_visible(timeout=30000)
    expect(page.locator(".cc-dock button")).to_have_count(6)
    expect(page.locator(".cc-loading")).to_have_count(0)
    expect(page.locator(".coco-room")).to_have_attribute("dir", "rtl" if lang == "ar" else "ltr")
    page.wait_for_load_state("networkidle")
    for action in ("pet", "tickle", "roll"):
        assert any(url.endswith(f"/{lang}-{action}.mp3") for url in voice_urls), voice_urls
    assert all(f"/voice/{lang}-" in url for url in voice_urls)


def tickles(page, tap):
    frame = page.locator(".cc-frame")
    for n, mood in enumerate(("petting", "giggling", "tumbling"), 1):
        tap()
        expect(frame).to_have_attribute("data-mood", mood)
        expect(page.locator('.cc-tickles svg[fill="currentColor"]')).to_have_count(n)
        page.wait_for_function(f"window.voices.length === {n}", timeout=1500)
    # Extra taps during the roll should neither spend more energy nor restart playback.
    tap()
    expect(frame).to_have_attribute("data-mood", "tumbling")
    expect(frame).to_have_attribute("data-mood", "idle", timeout=4000)
    assert page.evaluate("window.voices.length") == 3
    expect(page.locator(".cc-stat-row").last).to_contain_text("45")


def desktop(browser):
    page = browser.new_page(viewport={"width": 1366, "height": 768})
    page.add_init_script("""
        if (!localStorage.getItem('gv-bunny-lvl')) {
          localStorage.setItem('gv-bunny-lvl', '1');
          localStorage.setItem('gv-bunny-xp', '98');
          localStorage.setItem('gv-bunny-inventory', '["boba","macaron","macaron"]');
          localStorage.setItem('gv-carrot-coins', '213');
        }
    """)
    visit(page, "en")
    dock = page.locator(".cc-dock button")
    friend = page.locator(".cc-friend")
    balance = page.locator(".cc-tools .cc-balance")
    expect(balance).to_have_text("213")
    tickles(page, friend.click)
    expect(page.locator(".cc-stats")).to_contain_text("10/100 XP")
    dock.nth(1).click()
    page.locator(".cc-shelf button:has(.cc-macaron)").click()
    expect(page.locator(".cc-frame")).to_have_attribute("data-mood", "eating")
    dock.nth(2).click()
    expect(page.locator(".cc-frame")).to_have_attribute("data-night", "yes")
    friend.click()
    dock.nth(4).click()
    rug = page.locator(".cc-shelf button:has(.cc-rug)")
    rug.click()
    expect(rug).to_be_disabled()
    expect(page.locator(".cc-shelf button:has(.cc-wings)")).to_be_disabled()
    page.keyboard.press("Escape")
    page.reload(wait_until="domcontentloaded")
    expect(balance).to_have_text("113")
    expect(page.locator(".coco-scene > .cc-rug")).to_have_count(1)
    expect(page.locator(".cc-stats")).to_contain_text("30/100 XP")
    dock.nth(5).click()
    expect(page.locator(".cc-shelf button:has(.cc-macaron)")).to_contain_text("×1")
    page.locator(".cc-shelf button:has(.cc-rug)").click()
    expect(page.locator(".coco-scene > .cc-rug")).to_have_count(0)
    expect(balance).to_have_text("113")
    page.locator(".cc-tools button").last.click()
    expect(page.locator(".cc-expanded")).to_be_visible()
    dock.nth(3).click()
    page.locator(".cc-primary").click()
    # Collect a target and wait through a full round. The award must happen exactly once.
    target = page.locator(".cc-target:not(.bomb)").first
    target.evaluate("button => button.click()", timeout=10000)
    score = int(page.locator(".cc-score span").first.inner_text().split()[-1])
    assert score in (15, 40)
    expect(page.locator(".cc-instructions")).to_be_visible(timeout=32000)
    expect(balance).to_have_text(str(113 + 10 + int(score / 1.5)))
    expect(page.locator(".cc-stats")).to_contain_text("60/100 XP")
    page.locator(".cc-panel header button").click()
    page.locator(".cc-tools button").last.click()
    expect(page.locator(".cc-expanded")).to_have_count(0)
    page.close()


def mobile(browser):
    page = browser.new_page(viewport={"width": 390, "height": 844}, has_touch=True,
                            is_mobile=True, reduced_motion="reduce")
    visit(page, "ar")
    tickles(page, page.locator(".cc-friend").tap)
    sound = page.locator(".cc-tools button").nth(1)
    sound.tap()
    page.locator(".cc-stats").tap()
    page.wait_for_timeout(350)
    assert page.evaluate("window.voices.length") == 3
    sound.tap()
    page.locator(".cc-stats").tap()
    page.wait_for_function("window.voices.length === 4", timeout=2000)
    page.locator(".cc-pan").first.tap()
    page.locator(".cc-spot").first.tap()
    expect(page.locator(".cc-frame")).to_have_attribute("data-mood", "sleeping")
    page.locator(".cc-friend").tap()
    for _ in range(2):
        page.locator(".cc-pan").last.tap()
    page.locator(".cc-spot").nth(2).tap()
    expect(page.locator(".cc-panel-bag")).to_be_visible()
    page.locator(".cc-panel footer button").tap()
    expect(page.locator(".cc-shelf button")).to_have_count(8)
    page.locator(".cc-panel header button").tap()
    page.locator(".cc-tools button").last.tap()
    expect(page.locator(".cc-expanded")).to_be_visible()
    page.set_viewport_size({"width": 844, "height": 390})
    for button in page.locator(".cc-dock button").all():
        expect(button).to_be_in_viewport(ratio=0.99)
    page.locator(".cc-dock button").nth(3).tap()
    page.locator(".cc-primary").tap()
    target = page.locator(".cc-target").first
    expect(target).to_have_css("animation-name", "none")
    target.tap()
    page.close()


if __name__ == "__main__":
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel="msedge")
        mobile(browser)
        desktop(browser)
        browser.close()
        print("Coco checks passed in English and Arabic")
