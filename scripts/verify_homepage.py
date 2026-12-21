"""Check the app and game entrances with only the local preview server available.

Run after npm run build with the preview server running on port 4187.
Uses Python Playwright with an installed Edge browser.
"""

import re

from playwright.sync_api import expect, sync_playwright


ORIGIN = "http://127.0.0.1:4187"


def verify_phone(page, language):
    page.goto(f"{ORIGIN}/?lang={language}")
    expect(page.locator("html")).to_have_attribute("lang", language)
    expect(page.locator(".intro-actions a[href='#features']")).to_be_visible()
    expect(page.locator(".intro-actions a[href='#download']")).to_be_visible()
    order = page.locator("main > [id]").evaluate_all("els => els.map(el => el.id)")
    assert order[:6] == ["home", "about", "features", "maryam", "preview", "play"], order
    for section in ["sticker-locker", "calm", "glow", "youtube", "themes", "widgets",
                    "updates", "download", "faq"]:
        expect(page.locator(f"#{section}")).to_have_count(1)

    page.locator(".water-task").click()
    page.locator(".pocket-routine").click()
    expect(page.locator(".water-task")).to_have_attribute("aria-pressed", "true")
    page.locator(".phone-back").click()
    page.locator(".phone-shortcut").first.click()
    title = page.locator(".phone-detail b").inner_text()
    page.locator(".phone-detail button").click()
    page.locator(".phone-back").click()
    page.locator(".phone-shortcut").nth(1).click()
    expect(page.locator(".phone-detail")).to_contain_text(title)
    page.locator(".phone-back").click()
    page.locator(".phone-shortcut").nth(2).click()
    page.locator(".phone-detail a[href='#play']").click()
    expect(page.locator("#play")).to_be_in_viewport()
    doll = page.locator(".portrait-paint img")
    looks = set()
    for _ in range(5):
        doll.evaluate("el => el.decode()")
        looks.add(doll.get_attribute("src"))
        page.locator(".try-look").click()
    assert len(looks) == 5, looks
    expect(page.locator(".toggle-wave")).to_have_count(0)
    assert all("/hello" not in path for path in looks)
    page.emulate_media(reduced_motion="no-preference")
    toggle = page.locator(".toggle-wave")
    expect(toggle).to_be_visible()
    expect(page.locator("#play .petals")).to_have_css("z-index", "-1")
    expect(doll).to_have_attribute("src", re.compile(r"^/story/hello\.webp"))
    for _ in range(5):
        doll.evaluate("el => el.decode()")
        motion = doll.get_attribute("src")
        assert motion.startswith("/story/hello"), motion
        doll.evaluate("""async el => {
          const decoder = new ImageDecoder({
            type: 'image/webp', data: await (await fetch(el.src)).arrayBuffer()
          });
          await decoder.tracks.ready;
          const {frameCount, repetitionCount} = decoder.tracks.selectedTrack;
          if (frameCount !== 60 || repetitionCount !== Infinity) throw Error(el.src);
          for(let frameIndex=0;frameIndex<frameCount;frameIndex++){
            const {image}=await decoder.decode({frameIndex});
            if(image.displayWidth!==960 || image.displayHeight!==960) throw Error(el.src);
            image.close();
          }
          decoder.close();
        }""")
        toggle.click()
        still = doll.get_attribute("src")
        assert still in looks, still
        looks.remove(still)
        assert motion == still.replace("/opal-gown.", "/hello.") or (
            motion == still.replace("/story/", "/story/hello-"))
        toggle.click()
        expect(doll).to_have_attribute("src", motion)
        page.locator(".try-look").click()
    page.emulate_media(reduced_motion="reduce")
    expect(doll).to_have_attribute("src", re.compile(r"^/story/opal-gown\.webp"))
    assert page.evaluate("document.body.scrollWidth <= innerWidth")


def main():
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel="msedge")
        page = browser.new_page(reduced_motion="reduce")
        errors = []
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.route("**/*", lambda route: route.continue_()
                   if route.request.url.startswith(ORIGIN + "/") else route.abort())
        for language, width in [("en", 1440), ("ar", 390)]:
            page.set_viewport_size({"width": width, "height": 880})
            verify_phone(page, language)
        page.goto(ORIGIN + "/?lang=en")
        page.mouse.move(35, 130)
        expect(page.locator(".cursor-sparkle")).to_have_count(0)
        page.emulate_media(reduced_motion="no-preference")
        page.mouse.move(170, 130, steps=6)
        expect(page.locator(".cursor-sparkle").first).to_be_visible()
        expect(page.locator(".cursor-sparkle")).to_have_count(0)
        assert not errors, errors
        browser.close()
        print("Homepage, phone, five looping waves, motion controls and emoji trail passed offline.")


if __name__ == "__main__":
    main()
