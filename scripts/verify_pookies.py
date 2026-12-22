"""Check the real shop, shared game rewards and legacy saves in fresh Edge profiles."""
import sys
from playwright.sync_api import expect, sync_playwright

ORIGIN = (sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:4187").rstrip("/")
STUDIO = ORIGIN + "/games?lang=en#dressup"
ROOM = ORIGIN + "/games/dressing-room.html"
GROUPS = ("tops", "bottoms", "dresses", "socks", "shoes")


def wallet(page):
    return page.evaluate("JSON.parse(localStorage.getItem('gv-pookies-v1'))")


def visit(page, url):
    page.set_default_timeout(30000)
    page.goto(url, wait_until="domcontentloaded")


def studio(page):
    frame = page.frame_locator("iframe[src*='studio']")
    expect(frame.locator("#doll > svg")).to_be_visible(timeout=30000)
    return frame


def catalog(frame):
    pieces = set()
    for group in GROUPS:
        frame.locator(f".category[data-id={group}]").click()
        ids = frame.locator("body").evaluate(
            "(_, group) => GIRLY_VIBES_CATALOG.layers.filter(i => i.group === group).map(i => i.id)",
            group)
        tags = frame.locator("[data-sku]").evaluate_all("""buttons => buttons.map(button =>
            [button.dataset.sku, Number(button.dataset.price), button.querySelector('.pw-tag').dataset.kind]
        )""")
        assert sorted(ids) == sorted(sku for sku, _, _ in tags), group
        assert not pieces.intersection(ids) and len(ids) == len(set(ids)), group
        pieces.update(ids)
        assert sum(price == 0 for _, price, _ in tags) == 3, group
        assert all((price == 0 and kind == "free") or (price > 0 and kind == "price")
                   for _, price, kind in tags), group
        frame.locator(".pw-filter").click()
        expect(frame.locator("[data-sku]")).to_have_count(3)
        frame.locator(".pw-filter").click()
    frame.locator(".category[data-id=lenses]").click()
    expect(frame.locator(".pw-filter")).to_be_hidden()
    expect(frame.locator(".pw-tag")).to_have_count(0)
    frame.locator(".category[data-id=tops]").click()
    print(len(pieces), "unique garments, three free per group, price tags and closet filters passed", flush=True)


def play_and_shop(context):
    page = context.new_page()
    visit(page, STUDIO)
    frame = studio(page)
    header = page.locator(".pookie-chip bdi")
    expect(header).to_have_text("100")
    catalog(frame)
    free = frame.locator("[data-sku=blue-puff]")
    free.click()
    expect(free).to_have_attribute("aria-pressed", "true", timeout=30000)
    top = frame.locator("[data-sku=wine-wrap]")
    top.click()
    expect(page.locator(".pw-summary")).to_contain_text("60 left")
    page.locator(".pw-cancel").click()
    expect(free).to_have_attribute("aria-pressed", "true")
    assert wallet(page)["balance"] == 100 and wallet(page)["clothes"] == []

    # Both confirmations reach the wallet while its lock is held by a third task.
    other = context.new_page()
    visit(other, ORIGIN + "/games/dress-up/studio.html?embed=1&lang=en")
    second = other.locator("[data-sku=wine-wrap]")
    top.click()
    second.click()
    page.evaluate("""() => new Promise(started => {
        navigator.locks.request("gv-pookies-v1", () => new Promise(release => {
            window.releaseWallet = release;
            started();
        }));
    })""")
    try:
        for tab in [page, other]:
            tab.locator(".pw-buy").click()
            expect(tab.locator(".pw-buy")).to_be_disabled()
    finally:
        page.evaluate("window.releaseWallet()")
    for button in [top, second]:
        expect(button).to_have_attribute("aria-pressed", "true", timeout=30000)
        expect(button.locator(".pw-tag")).to_have_text("Owned")
    expect(header).to_have_text("60")
    expect(frame.locator(".pw-total")).to_have_text("60")
    expect(other.locator(".pw-total")).to_have_text("60")
    assert wallet(page)["clothes"] == ["wine-wrap"]
    other.close()
    page.reload(wait_until="domcontentloaded")
    frame = studio(page)
    expect(frame.locator("[data-sku=wine-wrap]")).to_have_attribute("aria-pressed", "true", timeout=30000)
    frame.locator(".category[data-id=dresses]").click()
    frame.locator("[data-sku=pink-gown]").click()
    expect(page.locator(".pw-buy")).to_be_hidden()
    expect(page.locator(".pw-summary")).to_contain_text("90 more")
    page.locator(".pw-earn").click()
    expect(page.locator(".pb-bank")).to_have_text("60", timeout=30000)
    assert page.url.endswith("#boba")
    page.locator(".pookie-chip").click()
    page.locator(".pookie-activities a[href$='#hallmark']").click()
    page.get_by_role("button", name="Save (+50 Pookies)").click()
    expect(header).to_have_text("110")
    page.locator(".pookie-chip").click()
    page.locator(".pookie-activities a[href$='#tamagotchi']").click()
    expect(page.locator(".cc-tools .cc-balance")).to_have_text("110", timeout=30000)
    print("Cancel, one charge across tabs, reload, café, +50 card reward and Coco passed", flush=True)

    room = context.new_page()
    room.set_viewport_size({"width": 390, "height": 844})
    visit(room, ROOM + "?lang=ar")
    ready = room.locator("#stage[aria-busy=false]")
    expect(ready).to_be_visible(timeout=90000)
    room.locator(".pw-filter").click()
    expect(room.locator("[data-sku=wine-wrap] .pw-tag")).to_have_text("مملوك")
    room.locator("[data-sku=wine-wrap]").click()
    expect(ready).to_be_visible(timeout=30000)
    expect(room.locator("[data-sku=wine-wrap]")).to_have_attribute("aria-pressed", "true")
    room.locator(".pw-filter").click()
    room.locator("[data-sku=black-moto-jacket]").click()
    expect(room.locator(".pw-buy")).to_have_text("شراء وارتداء")
    room.locator(".pw-buy").click()
    expect(room.locator("[data-sku=black-moto-jacket]")).to_have_attribute("aria-pressed", "true", timeout=30000)
    expect(header).to_have_text("20")
    expect(page.locator(".cc-tools .cc-balance")).to_have_text("20")
    assert wallet(room)["clothes"] == ["wine-wrap", "black-moto-jacket"]
    for _ in range(4):
        room.locator("#shuffle").click()
        expect(ready).to_be_visible(timeout=30000)
        for group in GROUPS:
            room.locator(f"nav [data-key={group}]").click()
            expect(room.locator('[aria-pressed=true] > .pw-tag[data-kind=price]')).to_have_count(0)
    assert wallet(room)["balance"] == 20
    print("Arabic dressing room, cross-tab ownership, purchases and shuffle passed", flush=True)


def migration(page):
    page.add_init_script("""if (window === window.top && !localStorage.getItem('gv-pookies-v1')) {
        localStorage.setItem('gv-carrot-coins', '0');
        localStorage.setItem('gv-pookie-cafe-v1', JSON.stringify({
            coins: 35, shift: 1, served: 2, perfect: 1, shop: 0, owned: [0],
            stamps: [0, 1], muted: true, favorites: []
        }));
        localStorage.setItem('gv-layered-studio-look', JSON.stringify({tops: 'wine-wrap'}));
        localStorage.setItem('gv-bunny-inventory', '["rug","boba","boba"]');
        localStorage.setItem('gv-bunny-equipped', '["rug"]');
    }""")
    visit(page, STUDIO)
    top = studio(page).locator("[data-sku=wine-wrap]")
    expect(top).to_have_attribute("aria-pressed", "true", timeout=30000)
    expect(top.locator(".pw-tag")).to_have_text("Owned")
    saved = wallet(page)
    assert saved["balance"] == 35 and saved["cafe"]["served"] == 2 and "coins" not in saved["cafe"]
    assert saved["inventory"] == ["rug", "boba", "boba"] and saved["equipped"] == ["rug"]
    page.evaluate("localStorage.setItem('gv-carrot-coins', '1234')")
    visit(page, ORIGIN + "/privacy?lang=en")
    expect(page.locator(".pookie-chip bdi")).to_have_text("35")
    assert wallet(page) == saved
    page.locator(".pookie-chip").click()
    page.locator(".pookie-activities a[href$='#boba']").click()
    expect(page.locator(".pb-bank")).to_have_text("35", timeout=30000)
    expect(page.locator(".pb-shift")).to_contain_text("2/5 served")
    print("Zero legacy balance, saved look, inventory and one-time migration passed", flush=True)


def temporary(page):
    page.add_init_script("""Object.defineProperty(window, 'localStorage', {
        get() { throw new DOMException('Storage blocked', 'SecurityError'); }
    })""")
    visit(page, STUDIO)
    frame = studio(page)
    frame.locator("[data-sku=wine-wrap]").click()
    expect(page.locator(".pw-notice")).to_be_visible()
    page.locator(".pw-buy").click()
    expect(page.locator(".pookie-chip bdi")).to_have_text("60")
    expect(frame.locator(".pw-total")).to_have_text("60")
    print("Shared temporary wallet with blocked storage passed", flush=True)


if __name__ == "__main__":
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel="msedge", args=["--enable-unsafe-swiftshader"])
        for test in [play_and_shop, migration, temporary]:
            errors = []
            context = browser.new_context(reduced_motion="reduce")
            context.on("page", lambda page: page.on("pageerror", lambda e: errors.append(str(e))))
            try:
                test(context if test == play_and_shop else context.new_page())
                assert not errors, errors
            finally:
                context.close()
        browser.close()
