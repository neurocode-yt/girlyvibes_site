"""Solve all nine games through the website and verify the shared wallet and stars."""
import itertools
import sys

from playwright.sync_api import expect, sync_playwright

ORIGIN = (sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:4187").rstrip("/")


def pictures(page, press, level):
    press(".pk-scenes button:first-child")
    press(".pk-options .pk-count button")
    for _ in range((level + 2) ** 2):
        piece = page.locator("[data-piece]:enabled").first
        if not piece.count():
            return
        spot = int(piece.get_attribute("data-piece"))
        target = page.locator(f'[data-part="{spot}"]')
        if spot == 0 and not page.evaluate("navigator.maxTouchPoints"):
            piece.drag_to(target)
            expect(page.locator('[data-piece="0"]')).to_be_disabled()
        else:
            press(piece)
            press(target)


def memory(page, press, level):
    cards = page.locator(".pk-memory button")
    # Group matching card faces by their position on the charm sheet.
    art = cards.evaluate_all("cards=>cards.map(b=>b.querySelector('.pk-charm').style.backgroundPosition)")
    first = next(i for i, item in enumerate(art) if item != art[0])
    press(cards.first)
    press(cards.nth(first))
    expect(cards.first).to_have_attribute("aria-pressed", "false")
    for symbol in dict.fromkeys(art):
        for i, item in enumerate(art):
            if symbol == item:
                press(cards.nth(i))


def hunt(page, press, level):
    for number in range(1, level + 3):
        board = page.locator(f'.pk-hunt[data-round="{number}"]')
        board.wait_for()
        target = page.locator(".pk-target .sr-only").text_content()
        matches = board.get_by_role("button", name=target, exact=True)
        assert matches.count() >= 2
        for button in matches.all():
            press(button)


def sudoku(page, press, level):
    for _ in range([6, 9, 11][level - 1]):
        press(".pn-hint")
        key = page.locator(".pn-digits [data-hint=true]")
        if page.evaluate("navigator.maxTouchPoints"):
            press(key)
        else:
            page.locator(".pn-hint").press(key.inner_text())


def sums(page, press, level):
    for number in range(1, level + 3):
        board = page.locator(f'.pn-tray[data-round="{number}"]')
        board.wait_for()
        target = int(page.locator(".pn-equation strong").inner_text())
        values = list(map(int, board.locator("b").all_inner_texts()))
        answer = next(group for group in itertools.combinations(values, level + 1) if sum(group) == target)
        for n in answer:
            press(board.get_by_text(str(n), exact=True))


def trail(page, press, level):
    garden = page.locator(".pn-garden")
    for n in sorted(map(int, garden.locator("b").all_inner_texts())):
        press(garden.get_by_text(str(n), exact=True))


def flowers(page, press, level):
    for turn in range(45):
        if page.locator(".pf-check").count() == level + 2:
            return
        press(".pf-tools button:last-child")
        press(".pf-vase[data-hint=true]")
        if turn == 0:
            press(".pf-tools button:first-child")
    raise AssertionError("Flower sort hints did not finish")


def bracelet(page, press, level):
    pattern = page.locator(".ps-pattern .ps-jewel").evaluate_all("a=>a.map(b=>b.dataset.charm)")
    for charm in pattern[:level + 2] * 2:
        press(f'.ps-tray button:has([data-charm={charm}])')
    press(".ps-actions .ps-primary")


def melody(page, press, level):
    page.evaluate("""() => {
        window.phrase = [];
        const piano = document.querySelector('.ps-keys');
        new MutationObserver(() => {
            const key = piano.querySelector('[data-lit=true]');
            if (key) window.phrase.push(key.dataset.pitch);
        }).observe(piano, {subtree:true, attributes:true, attributeFilter:['data-lit']});
    }""")
    for length in range(level + 2, level + 5):
        page.evaluate("window.phrase = []")
        press(".ps-melody .ps-primary")
        page.locator(".ps-melody[data-phase=playing]").wait_for()
        notes = page.evaluate("window.phrase")
        assert len(notes) == length, notes
        for pitch in notes:
            press(f'.ps-key[data-pitch="{pitch}"]')


games = {"picture": pictures, "memory": memory, "hunt": hunt, "sudoku": sudoku,
         "sums": sums, "trail": trail, "flowers": flowers, "bracelet": bracelet, "melody": melody}

# Check the computed layout too. A production bundle can drop a stylesheet
# imported only through a re-export while every button remains clickable.
layouts = {
    "picture": (".pk-puzzle", "grid"), "memory": (".pk-memory", "grid"),
    "hunt": (".pk-hunt", "grid"), "sudoku": (".pn-grid", "grid"),
    "sums": (".pn-tray", "grid"), "trail": (".pn-garden", "grid"),
    "flowers": (".pf-shelf", "flex"), "bracelet": (".ps-tray .ps-jewel", "grid"),
    "melody": (".ps-keys", "flex"),
}


def wallet(page):
    return page.evaluate("JSON.parse(localStorage.getItem('gv-pookies-v1'))")


def play(browser, lang, levels):
    touch = lang == "ar"
    page = browser.new_page(viewport={"width": 390 if touch else 1440, "height": 844 if touch else 900},
                            has_touch=touch, is_mobile=touch, reduced_motion="reduce")
    errors = []
    page.on("pageerror", lambda exc: errors.append(str(exc)))
    page.on("response", lambda r: errors.append(r.url) if r.status >= 400 and "/games/pocket/" in r.url else None)
    page.set_default_timeout(15000)
    page.goto(f"{ORIGIN}/games?lang={lang}#puzzles", wait_until="domcontentloaded")
    expect(page.locator("[data-board]")).to_have_count(9, timeout=30000)
    expect(page.locator(".pk-arcade")).to_have_attribute("dir", "rtl" if touch else "ltr")

    def press(target):
        button = page.locator(target) if isinstance(target, str) else target
        if touch:
            button.tap()
        else:
            button.click()

    audio = page.locator(".pk-tools [data-action=sound]")
    press(audio)
    expect(audio).to_have_attribute("aria-label", "تشغيل الصوت" if touch else "Turn on sound")
    assert wallet(page)["puzzlesMuted"]
    press(audio)
    expect(audio).to_have_attribute("aria-label", "كتم الصوت" if touch else "Mute")
    assert not wallet(page)["puzzlesMuted"]
    balance = wallet(page)["balance"]
    stars = []
    for level in levels:
        press(f'.pk-difficulties [data-level="{level}"]')
        for name, solve in games.items():
            press(f"[data-board={name}]")
            page.locator(f"[data-game-id={name}]").wait_for()
            selector, display = layouts[name]
            expect(page.locator(selector).first).to_have_css("display", display)
            assert page.locator(".pk-frame").evaluate("e=>e.scrollWidth<=e.clientWidth+1"), name
            solve(page, press, level)
            expect(page.locator(".pk-won")).to_be_visible()
            balance += 5 + level * 5
            stars.append(f"{name}-{level}")
            saved = wallet(page)
            assert saved["balance"] == balance and saved["puzzleStars"] == stars, (name, saved)
            press(".pk-backlink")
            expect(page.locator(".pk-star")).to_have_count(len(stars) % 9 or 9)
            print(lang, level, name, balance, flush=True)
    page.reload(wait_until="domcontentloaded")
    page.locator(".pk-shelf").wait_for()
    press(f'.pk-difficulties [data-level="{levels[-1]}"]')
    expect(page.locator(".pk-star")).to_have_count(9)
    assert wallet(page)["balance"] == balance
    assert not errors, errors
    page.close()


if __name__ == "__main__":
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel="msedge", headless=True)
        for locale in [sys.argv[2]] if len(sys.argv) > 2 else ["en", "ar"]:
            play(browser, locale, [1, 2, 3])
        browser.close()
