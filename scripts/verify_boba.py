"""Exercise the local Pookie Boba Café demo in clean desktop and touch profiles."""
import sys
from playwright.sync_api import expect, sync_playwright

ORIGIN = (sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:4187").rstrip("/")
ORDERS = [
    [0, 8, 12], [1, 9, 13], [3, 8, 14], [4, 10, 13], [7, 8, 15],
    [2, 8, 11, 12], [5, 10, 11, 14], [6, 8, 11, 12], [0, 9, 11, 15], [1, 10, 11, 14],
]


def visit(page, lang):
    page.set_default_timeout(10000)
    page.add_init_script("""
        window.orders = [];
        const AudioElement = window.Audio;
        window.Audio = function(...args) {
            const el = new AudioElement(...args);
            el.addEventListener("playing", () => {
                if (el.currentSrc.includes("/boba/voice/")) window.orders.push(el.currentSrc);
            });
            return el;
        };
    """)
    page.goto(f"{ORIGIN}/games?lang={lang}#boba", wait_until="domcontentloaded", timeout=30000)
    expect(page.locator(".pb-game")).to_have_attribute("dir", "rtl" if lang == "ar" else "ltr", timeout=30000)
    expect(page.locator('[data-place="boba"]')).to_have_attribute("aria-pressed", "true")
    expect(page.locator("iframe[src*='dressing-room']")).to_have_count(0)
    page.locator(".pb-listen").click()
    page.wait_for_function("lang => window.orders.some(s => s.endsWith(lang + '-berry.mp3'))", arg=lang)


def save(page):
    wallet = page.evaluate("JSON.parse(localStorage.getItem('gv-pookies-v1'))")
    return {**wallet["cafe"], "coins": wallet["balance"]}


def ingredient(page, index):
    return page.locator(f'.pb-choice[data-id="{index}"]')


def ready(page):
    page.wait_for_selector(".pb-frame:not([data-effect])")


def drag(page, item, dx, dy, hold=False):
    rect = item.bounding_box()
    x, y = rect["x"] + rect["width"]/2, rect["y"] + rect["height"]/2
    page.mouse.move(x, y)
    page.mouse.down()
    page.mouse.move(x + dx, y + dy, steps=3)
    if hold:
        page.wait_for_timeout(480)
    page.mouse.up()


def shifts(browser):
    page = browser.new_page(viewport={"width": 1366, "height": 768})
    visit(page, "en")
    for i, order in enumerate(ORDERS):
        ready(page)
        counter = page.locator(".pb-shift")
        expect(counter).to_contain_text(f"{i % 5}/5 served")
        expect(counter).to_contain_text(f"{5 - i % 5} left")
        expect(page.locator('.pb-hearts [data-filled="true"]')).to_have_count(i % 5)
        if i % 5 == 4:
            expect(page.locator(".pb-count")).to_contain_text("Final order")
        print("Order", i + 1)
        if i == 0:
            ingredient(page, 2).click()
            expect(page.locator(".pb-prompt")).to_have_attribute("data-warn", "true")
            drag(page, ingredient(page, 0), -80, -40, hold=True)
            expect(page.locator(".pb-frame")).to_have_attribute("data-stage", "fruit")
            ingredient(page, 0).drag_to(page.locator(".pb-glass"))
            ready(page)
            drag(page, ingredient(page, 8), 0, 0, hold=True)
            expect(page.locator(".pb-frame")).to_have_attribute("data-stage", "shake")
            ready(page)
            drag(page, page.locator(".pb-glass"), 45, -3)
        else:
            for item in order[:-1]:
                ingredient(page, item).click()
            page.locator(".pb-act").click()
        ingredient(page, order[-1]).click()
        page.locator(".pb-bows button").nth(i % 3).click()
        expect(page.locator('.pb-list [data-ticked="true"]')).to_have_count(len(order))
        page.locator(".pb-act").click()
        expect(counter).to_contain_text(f"{i % 5 + 1}/5 served")
        ready(page)
        assert save(page)["served"] == i % 5 + 1
        if i not in (4, 9):
            continue
        expect(page.locator("dialog.pb-modal")).to_be_visible()
        expect(counter).to_contain_text("Shift complete!")
        assert len(save(page)["stamps"]) == i + 1
        if i == 4:
            page.reload(wait_until="domcontentloaded")
            expect(page.locator(".pb-receipt .pb-main")).to_contain_text("140")
        page.locator(".pb-receipt .pb-light").click()
        expect(page.locator(".pb-receipt .pb-main")).to_be_disabled()
        if i == 4:
            page.locator(".pb-receipt .pb-light").click()
            assert save(page)["coins"] == 100
        page.locator(".pb-receipt .pb-main").click()
        expect(counter).to_contain_text("0/5 served")
        assert save(page)["coins"] == (240 if i == 4 else 440)
        page.locator(".pb-bank").click()
        page.locator(".pb-shops button").nth(1 if i == 4 else 2).click()
        expect(page.locator(".pb-bank")).to_have_text("140" if i == 4 else "200")
        assert save(page)["coins"] == (140 if i == 4 else 200)
    page.reload(wait_until="domcontentloaded")
    expect(page.locator(".pb-frame")).to_have_attribute("data-shop", "luna")
    expect(page.locator("dialog")).to_have_count(0)
    assert save(page)["owned"] == [0, 1, 2] and save(page)["coins"] == 200
    page.close()


def mobile(browser):
    page = browser.new_page(viewport={"width": 390, "height": 844}, has_touch=True, is_mobile=True)
    visit(page, "ar")
    expect(page.locator(".pb-shift")).to_contain_text("المتبقي 5")
    tools = page.locator(".pb-actions .pb-circle")
    tools.nth(1).tap()
    page.locator(".pb-modes button").last.tap()
    expect(page.locator(".pb-shift")).to_have_count(0)
    ingredient(page, 7).tap()
    ready(page)
    page.locator(".pb-back").tap()
    for item in [5, 9, -1]:
        ingredient(page, item).tap()
        ready(page)
    page.locator(".pb-act").tap()
    ready(page)
    ingredient(page, 13).tap()
    ready(page)
    page.locator(".pb-bows button").last.tap()
    page.locator(".pb-act").tap()
    page.locator(".pb-receipt .pb-main").tap()
    assert save(page)["favorites"] == [[5, 9, -1, 13, 2]]
    assert save(page)["muted"] and save(page)["served"] == 0
    page.reload(wait_until="domcontentloaded")
    tools.first.tap()
    page.locator(".pb-faves button").tap()
    expect(page.locator(".pb-bows button").last).to_have_attribute("aria-pressed", "true")
    page.set_viewport_size({"width": 844, "height": 390})
    tools.last.tap()
    expect(page.locator(".pb-full .pb-act")).to_be_in_viewport(ratio=1)
    tools.first.tap()
    page.locator(".pb-menu button").last.tap()
    expect(page.locator(".pb-list > div")).to_have_count(4)
    expect(page.locator(".pb-choice").last).to_be_in_viewport(ratio=1)
    page.locator(".pb-modes button").last.tap()
    expect(page.locator(".pb-choice")).to_have_count(8)
    for width, height in [(500, 740), (320, 568), (568, 320)]:
        page.set_viewport_size({"width": width, "height": height})
        expect(tools.last).to_be_in_viewport(ratio=1)
        expect(page.locator(".pb-choice").last).to_be_in_viewport(ratio=1)
    page.close()


if __name__ == "__main__":
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel="msedge")
        shifts(browser)
        mobile(browser)
        browser.close()
        print("Passed both shifts, rewards, unlocks, voices, touch, favorite and landscape checks.")
