"""Play every recipe through the arcade and protect saved plates and shared Pookies."""
import math
import sys

from playwright.sync_api import expect, sync_playwright

ORIGIN = (sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:4187").rstrip("/")
DISHES = {
    "cake": 6, "burger": 5, "pizza": 4, "manoushe": 5, "kunafa": 7,
    "shawarma": 5, "cupcake": 6, "maamoul": 6, "pancakes": 5,
}


def visit(page, lang="en"):
    page.set_default_timeout(30000)
    page.goto(f"{ORIGIN}/games?lang={lang}#kitchen", wait_until="domcontentloaded")
    expect(page.locator(".mk-book")).to_be_visible(timeout=30000)
    expect(page.locator(".mk-game")).to_have_attribute("dir", "rtl" if lang == "ar" else "ltr")
    expect(page.locator("[data-place=kitchen]")).to_have_attribute("aria-pressed", "true")
    expect(page.locator("[data-recipe]")).to_have_count(len(DISHES))


def wallet(page):
    return page.evaluate("JSON.parse(localStorage.getItem('gv-pookies-v1'))")


def wait_stage(page, kind, stage, count=0):
    page.locator(f'.mk-play[data-busy=false][data-kind={kind}]'
                 f'[data-stage="{stage}"][data-count="{count}"]').wait_for()


def plate(page, dish, touch):
    def press(selector):
        control = page.locator(selector)
        if touch:
            control.tap()
        else:
            control.click()

    press(f"[data-recipe={dish}]")
    seen = set()
    for _ in range(35):
        station = page.locator(".mk-play[data-busy=false]")
        kind, stage, count = station.evaluate("e=>[e.dataset.kind,+e.dataset.stage,+e.dataset.count]")
        seen.add(stage)
        if kind == "decorate":
            break
        if kind == "add":
            item = page.locator(".mk-list [data-current=true] [data-sprite]").get_attribute("data-sprite")
            press(f"[data-item={item}]")
        else:
            press(f"[data-action={kind}]")
        page.wait_for_function("""([stage,count]) => {
            const step = document.querySelector(".mk-play[data-busy=false]")?.dataset;
            return step && (+step.stage !== stage || +step.count !== count);
        }""", arg=[stage, count])
    else:
        raise AssertionError(f"{dish} never reached plating")
    assert seen == set(range(DISHES[dish])), (dish, seen)
    press(".mk-option:nth-child(2)")
    press(".mk-surface")
    marks = page.locator(".mk-surface [data-fx=drop]")
    expect(marks).to_have_count(1)
    press("[data-action=undo]")
    expect(marks).to_have_count(0)
    press(".mk-surface")
    expect(marks).to_have_count(1)
    press("[data-action=serve]")
    wait_stage(page, "served", DISHES[dish] - 1)
    expect(page.locator(".mk-prize bdi")).to_have_text("+30")
    expect(page.locator(".mk-note [data-filled=true]")).to_have_count(3)
    press("[data-action=book]")


def cookbook(browser, lang):
    touch = lang == "ar"
    width, height = (390, 844) if touch else (1440, 900)
    page = browser.new_page(viewport={"width": width, "height": height}, reduced_motion="reduce",
                            has_touch=touch, is_mobile=touch)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("response", lambda r: errors.append(r.url) if "/games/kitchen/" in r.url and r.status >= 400 else None)
    visit(page, lang)
    for number, dish in enumerate(DISHES, 1):
        plate(page, dish, touch)
        saved = wallet(page)
        assert saved["balance"] == 100 + 30 * number, (dish, saved)
        assert saved["kitchen"]["pages"][dish]["best"] == 3
        expect(page.locator(".mk-done bdi")).to_have_text(f"{number} / 9")
        print(lang, dish, saved["balance"], flush=True)
    page.reload(wait_until="domcontentloaded")
    expect(page.locator(".mk-done bdi")).to_have_text("9 / 9", timeout=30000)
    expect(page.locator(".mk-book [data-filled=true]")).to_have_count(27)
    assert not errors, errors
    page.close()


def drag(page, origin, points):
    bounds = page.locator(origin).bounding_box()
    page.mouse.move(bounds["x"] + bounds["width"]/2, bounds["y"] + bounds["height"]/2)
    page.mouse.down()
    work = page.locator(".mk-surface").bounding_box()
    for x, y in points:
        page.mouse.move(work["x"] + x * work["width"], work["y"] + y * work["height"])
    page.mouse.up()


def moves_and_resume(page):
    visit(page)
    page.locator("[data-action=sound]").click()
    page.locator("[data-recipe=cake]").click()
    drag(page, "[data-item=flour]", [(-0.25, 0.5)])
    wait_stage(page, "add", 0)
    page.locator("[data-item=milk]").click()
    expect(page.locator("[data-item=flour]")).to_have_attribute("data-hint", "true")
    wait_stage(page, "add", 0)
    drag(page, "[data-item=flour]", [(0.5, 0.5)])
    wait_stage(page, "add", 0, 1)
    page.reload(wait_until="domcontentloaded")
    expect(page.locator("[data-recipe=cake] .mk-resume")).to_be_visible(timeout=30000)
    assert wallet(page)["kitchen"]["muted"]
    page.locator("[data-recipe=cake]").press("Enter")
    for item in ["eggs", "sugar", "milk"]:
        page.locator(f"[data-item={item}]").press("Space")
    wait_stage(page, "move", 1)
    drag(page, ".mk-surface", [(0.5 + 0.2 * math.cos(i*math.pi/5),
                                0.51 + 0.12 * math.sin(i*math.pi/5)) for i in range(23)])
    wait_stage(page, "heat", 2)
    page.locator("[data-action=heat]").click()
    wait_stage(page, "move", 3)
    for _ in range(4):
        page.locator("[data-action=move]").press("Enter")
    wait_stage(page, "add", 4)
    for item in ["berries", "heart"]:
        page.locator(f"[data-item={item}]").click()
    wait_stage(page, "decorate", 5)
    drag(page, "[data-item=cherry]", [(0.45, 0.45)])
    expect(page.locator(".mk-surface [data-fx=drop]")).to_have_count(1)
    assert wallet(page)["kitchen"]["pages"]["cake"]["garnishes"][0]["item"] == "cherry"


def same_plate(context):
    first = context.new_page()
    moves_and_resume(first)
    other = context.new_page()
    visit(other, "ar")
    other.locator("[data-recipe=cake]").click()
    wait_stage(other, "decorate", 5)
    # Hold the shared lock so both tabs try to serve the same revision.
    first.evaluate("""() => new Promise(ready => {
        navigator.locks.request("gv-pookies-v1", () => new Promise(release => {
            window.releaseWallet = release;
            ready();
        }));
    })""")
    try:
        for page in (first, other):
            page.locator("[data-action=serve]").click()
    finally:
        first.evaluate("window.releaseWallet()")
    for page in (first, other):
        wait_stage(page, "served", 5)
        expect(page.locator(".mk-prize bdi")).to_have_text("+25")
        assert wallet(page)["balance"] == 125
    first.locator("[data-action=restart]").click()
    wait_stage(other, "add", 0)
    assert wallet(other)["kitchen"]["pages"]["cake"]["best"] == 2
    assert wallet(first)["balance"] == 125
    print("Ingredient retry, drag, whisk, keyboard, reload and concurrent serving passed.")


if __name__ == "__main__":
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel="msedge")
        for language in ("en", "ar"):
            cookbook(browser, language)
        with browser.new_context(reduced_motion="reduce") as tabs:
            same_plate(tabs)
        browser.close()
