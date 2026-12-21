"""Run after building the site and starting scripts/preview_site.py."""
from pathlib import Path
from struct import unpack
from playwright.sync_api import sync_playwright, expect
from verify_homepage import ORIGIN
from verify_theme import check_header


def check_editor(page):
    def button(name):
        return page.get_by_role("button", name=name, exact=True)

    def click(name):
        button(name).click()

    def drag(target):
        box = target.bounding_box()
        x, y = box['x'] + box['width']/2, box['y'] + box['height']/2
        page.mouse.move(x, y)
        page.mouse.down()
        page.mouse.move(x+58, y-37, steps=10)
        page.mouse.up()

    page.goto(ORIGIN + "/?lang=en")
    page.locator('.ribbon-links a[href="/vision-board"]').click()
    expect(button("Download")).to_be_enabled()
    check_header(page)
    page.set_viewport_size({"width": 1440, "height": 940})
    click("My boards & templates")
    click("Blank canvas")
    pieces = page.locator(".vb-hit")
    expect(pieces).to_have_count(0)
    page.locator("input[type=file]").set_input_files(
        Path(__file__).parents[1] / "public/story/sunrise.webp")
    expect(pieces).to_have_count(1)
    before = pieces.bounding_box()
    drag(pieces)
    assert pieces.bounding_box()["x"] > before["x"]+40
    drag(page.locator(".vb-size"))
    drag(page.locator(".vb-spin"))
    click("Tape")
    page.locator(".vb-adjust summary").click()
    page.get_by_label("Zoom").fill("2")
    click("Warm")
    click("Text")
    click("Add text")
    page.get_by_label("Edit text").fill("My goals\nأحلامي")
    click("Classic")
    click("Duplicate")
    expect(pieces).to_have_count(3)
    click("Delete")
    click("Undo")
    expect(pieces).to_have_count(3)
    click("Redo")
    expect(pieces).to_have_count(2)
    click("Stickers")
    click("Add sticker bow")
    click("Layers")
    click("Lock bow")
    expect(pieces.last).to_be_hidden()
    click("Unlock bow")
    expect(pieces.last).to_be_visible()
    click("Draw")
    drag(page.locator(".vb-draw"))
    page.locator(".vb-strip button").click()
    expect(pieces).to_have_count(4)
    click("Board")
    original = pieces.first.get_attribute("style")
    click("Phone")
    click("Wide")
    assert pieces.first.get_attribute("style") == original
    click("Phone")
    click("My boards & templates")
    page.get_by_label("Board name").fill("First project")
    click("Save name")
    expect(page.locator(".vb-top small")).to_contain_text("Saved in this browser")
    page.reload()
    expect(pieces).to_have_count(4)
    expect(button("My goals أحلامي")).to_be_visible()
    click("My boards & templates")
    click("Slow mornings")
    expect(pieces).to_have_count(6)
    click("My boards & templates")
    click("First project")
    expect(pieces).to_have_count(4)
    click("Download")
    for image_type in ("PNG", "JPEG"):
        with page.expect_download() as event:
            click(image_type)
        data = event.value.path().read_bytes()
        assert len(data) > 10000
        if image_type == "PNG":
            assert unpack(">II", data[16:24]) == (1440, 2560)
        else:
            assert data.startswith(bytes.fromhex("ffd8ff"))
    page.keyboard.press("Escape")
    assert page.locator(".vb [role=alert]").count() == 0


def check_commands(page):
    page.emulate_media(reduced_motion="no-preference")
    page.goto(ORIGIN + "/?lang=en")
    expect(page.locator(".water-task")).to_be_visible()
    page.mouse.move(75, 180, steps=4)
    expect(page.locator(".cursor-sparkle").first).to_be_visible()
    page.locator('.ribbon-links a[href="/vision-board"]').click()
    expect(page.locator(".vb-top .vb-primary")).to_be_enabled()
    page.mouse.move(710, 360, steps=7)
    expect(page.locator(".cursor-sparkle")).to_have_count(0)
    for target, name in ((".vb-stage", "pointer"), (".vb-hit", "move")):
        assert name + ".svg" in page.locator(target).first.evaluate("el=>getComputedStyle(el).cursor")
    page.keyboard.press("Control+k")
    search = page.locator(".vb-commands input")
    expect(search).to_be_focused()
    search.fill("Add text")
    search.press("Enter")
    text = page.locator(".vb-options textarea")
    expect(text).to_be_focused()
    text.press_sequentially("draw / sticker text")
    expect(text).to_have_value("draw / sticker text")
    page.locator(".vb-launch").click()
    expect(page.locator(".cursor-sparkle")).to_have_count(0)
    search.fill("duplicate")
    search.press("Enter")
    expect(page.locator(".vb-hit")).to_have_count(14)
    page.keyboard.press("Control+z")
    expect(page.locator(".vb-hit")).to_have_count(13)
    page.keyboard.press("/")
    search.press("Escape")
    expect(search).to_have_count(0)
    page.keyboard.press("d")
    expect(page.locator(".vb-draw")).to_be_visible()
    assert "pencil.svg" in page.locator(".vb-draw").evaluate("el=>getComputedStyle(el).cursor")
    page.keyboard.press("Escape")
    page.locator(".ribbon-bar .signature").click()
    expect(page.locator(".water-task")).to_be_visible()
    page.mouse.move(35, 130, steps=8)
    expect(page.locator(".cursor-sparkle").first).to_be_visible()


def check_mobile(page):
    page.goto(ORIGIN + "/vision-board?lang=ar")
    expect(page.locator(".vb-top .vb-primary")).to_be_enabled()
    expect(page.locator("html")).to_have_attribute("dir", "rtl")
    check_header(page)
    for width in (320, 375, 390, 768, 900, 1024, 1280):
        page.set_viewport_size({"width": width, "height": 850})
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"), width
    page.set_viewport_size({"width": 390, "height": 850})
    page.get_by_role("button", name="الأوامر").tap()
    page.locator(".vb-commands input").fill("ملصقات")
    page.locator("[cmdk-item]:visible").first.tap()
    expect(page.locator(".vb-stickers")).to_be_visible()
    page.locator(".vb-tabs button").nth(1).tap()
    page.locator(".vb-options .vb-primary").tap()
    page.locator("textarea").fill("أهداف العام")
    expect(page.locator(".vb-hit").last).to_have_attribute("aria-label", "أهداف العام")
    page.locator(".vb-top .vb-primary").tap()
    expect(page.locator(".vb-export")).to_be_visible()


if __name__ == "__main__":
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel="msedge")
        errors = []
        for test in (check_commands, check_editor, check_mobile):
            page = browser.new_page(has_touch=test == check_mobile, reduced_motion="reduce")
            page.set_default_timeout(7000)
            page.on("pageerror", lambda exc: errors.append(str(exc)))
            page.route("**/*", lambda route: route.continue_()
                       if route.request.url.startswith(ORIGIN + "/") else route.abort())
            test(page)
            page.close()
        assert not errors, errors
        browser.close()
        print("Vision board, gestures, uploads, drafts, downloads and Arabic mobile passed.")
