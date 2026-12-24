"""Run against a local public/ server or pass the deployed site's origin."""
import re
import sys
from io import BytesIO

from PIL import Image, ImageChops, ImageStat
from playwright.sync_api import expect, sync_playwright


ROOM = (sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:4291").rstrip("/") + "/games/dressing-room.html"
KEY = "gv-dressing-room-outfit-v1"


def open_room(page, language="en"):
    page.goto(ROOM + "?lang=" + language, wait_until="domcontentloaded")
    expect(page.locator('#stage[aria-busy="false"]')).to_be_visible(timeout=60000)


def wear(page, selector):
    page.locator(selector).click()
    expect(page.locator('#stage[aria-busy="false"]')).to_be_visible(timeout=20000)
    expect(page.locator("#status")).to_be_hidden()


def read(page, key=KEY):
    return page.evaluate("key => JSON.parse(localStorage.getItem(key))", key)


def download(page):
    with page.expect_download() as event:
        page.locator("#download").click()
    file = event.value
    assert file.suggested_filename == "girly-vibes-dressing-room.png"
    png = Image.open(BytesIO(file.path().read_bytes()))
    assert png.format == "PNG" and png.size == (1536, 1920)
    return png.convert("RGB")


def difference(first, second):
    # GPU compositing and font/image caches can introduce small rounding differences.
    return max(ImageStat.Stat(ImageChops.difference(first, second)).mean)


def check_outfit(context):
    page = context.new_page()
    open_room(page)
    starter = page.locator("#model").get_attribute("aria-label")
    page.locator('[data-sku="wine-wrap"]').click()
    wear(page, ".pw-buy")
    wear(page, '[data-tone="skin-3"]')
    for group in ["socks", "bags", "hair", "lenses"]:
        page.locator(f'nav [data-key="{group}"]').click()
        wear(page, "#clear" if group == "socks" else "#pieces .piece:nth-child(2)")
    page.locator('nav [data-key="makeup"]').click()
    wear(page, "#vanity [data-shade]:nth-child(2)")
    saved = read(page)
    wallet = read(page, "gv-pookies-v1")
    assert wallet["balance"] == 60
    assert saved["tone"] == "skin-3" and saved["pieces"]["socks"] is None
    assert saved["pieces"]["tops"] == "wine-wrap" and saved["makeup"]
    assert all(saved["pieces"][k] for k in ["bags", "hair", "lenses"])
    description = page.locator("#model").get_attribute("aria-label")
    expect(page.locator("#stage.closeup")).to_be_visible()
    portrait = download(page)
    page.close()

    page = context.new_page()
    open_room(page)
    expect(page.locator("#model")).to_have_attribute("aria-label", description)
    expect(page.locator('[data-sku="wine-wrap"]')).to_have_attribute("aria-pressed", "true")
    assert read(page, "gv-pookies-v1") == wallet and read(page) == saved
    assert difference(download(page), portrait) < 0.5
    print("Full-size PNG matches the makeup close-up export after reopening", flush=True)
    print("Full look restored in a new tab without a second purchase", flush=True)
    page.locator('nav [data-key="dresses"]').click()
    wear(page, '[data-sku="navy-sailor-pleated-dress"]')
    open_room(page, "ar")
    page.set_viewport_size({"width": 390, "height": 844})
    expect(page.locator("#download")).to_have_accessible_name("تحميل صورة الشخصية")
    assert difference(download(page), portrait) > 1
    page.set_viewport_size({"width": 1280, "height": 720})
    page.locator('nav [data-key="dresses"]').click()
    expect(page.locator('[data-sku="navy-sailor-pleated-dress"]')).to_have_attribute("aria-pressed", "true")
    wear(page, "#reset")
    open_room(page)
    expect(page.locator("#model")).to_have_attribute("aria-label", starter)
    assert read(page, "gv-pookies-v1") == wallet

    saved["pieces"].update(tops="black-moto-jacket", hair="retired-cut")
    page.evaluate("([key, data]) => localStorage.setItem(key, JSON.stringify(data))", [KEY, saved])
    open_room(page)
    expect(page.locator('[data-sku="blue-puff"]')).to_have_attribute("aria-pressed", "true")
    expect(page.locator('[data-tone="skin-3"]')).to_have_attribute("aria-pressed", "true")
    page.evaluate("key => localStorage.setItem(key, 'bad json')", KEY)
    open_room(page)
    expect(page.locator("#model")).to_have_attribute("aria-label", starter)
    print("Dress, language change, reset, ownership and malformed save checks passed", flush=True)
    page.locator('nav [data-key="dresses"]').click()
    # Hold the garment request so navigation cancels it before the character updates.
    asset = "**/tops-dresses/navy-sailor-pleated-dress.webp"

    def leave_during_load(route):
        expect(page.locator("#download")).to_be_disabled()
        page.locator("#exit").click()
        route.abort()

    page.route(asset, leave_during_load, times=1)
    page.locator('[data-sku="navy-sailor-pleated-dress"]').click()
    page.wait_for_url(re.compile(r"/games/?(?:\?.*)?$"), wait_until="domcontentloaded")
    open_room(page)
    expect(page.locator("#model")).to_have_attribute("aria-label", re.compile("Navy Sailor"))
    print("Leaving while a dress loads preserves the selection", flush=True)
    page.close()


if __name__ == "__main__":
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel="msedge", args=["--enable-unsafe-swiftshader"])
        context = browser.new_context(reduced_motion="reduce")
        check_outfit(context)
        browser.close()
