"""Exercise the rendered room and listen for real Web Audio sources in Edge."""
import argparse
from playwright.sync_api import sync_playwright, expect
from wardrobe_fixture import own_wardrobe

MONITOR = """() => {
  window.notes = [];
  const start = AudioBufferSourceNode.prototype.start;
  AudioBufferSourceNode.prototype.start = function(...args) {
    const samples = this.buffer.getChannelData(0);
    let energy = 0;
    for (let i = 0; i < samples.length; i += 32) energy += samples[i]**2;
    const note = {
      key:document.querySelector('#stage').dataset.emote, offset:args[1],
      loop:this.loop, span:this.buffer.duration/this.playbackRate.value,
      rms:Math.sqrt(energy * 32 / samples.length), active:true
    };
    notes.push(note);
    this.addEventListener('ended', () => note.active = false);
    return start.apply(this, args);
  };
}"""


def verify(url):
    with sync_playwright() as pw:
        app = pw.chromium.launch(channel="msedge", args=["--enable-unsafe-swiftshader"])
        page = app.new_page(viewport={"width": 1060, "height": 750})
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.add_init_script("("+MONITOR+")()")
        own_wardrobe(page)
        page.goto(url, timeout=150000, wait_until="domcontentloaded")
        stage = page.locator("#stage")
        music = page.locator("#music")
        loop = page.locator("#loop")
        stop = page.locator("#stop")
        party = page.locator("#party")
        expect(stage).to_have_attribute("aria-busy", "false", timeout=130000)
        durations = page.evaluate("async()=> (await import('./room/motion.js?v=arm5')).durations")
        assert set(durations) == {"wave", "dance", "disco", "love", "sway", "bow", "birthday"}

        def play(key):
            before = page.evaluate("notes.length")
            page.locator("[data-move="+key+"]").click()
            expect(stage).to_have_attribute("data-emote", key)
            page.wait_for_function("""n=>notes.length>n && notes.at(-1).active &&
                                    notes.filter(x=>x.active).length===1""", arg=before, timeout=16000)
            note = page.evaluate("notes.at(-1)")
            assert note["key"] == key and note["loop"] and note["rms"] > .02, note
            length = durations[key]*(1 if key == "birthday" else 4)
            assert abs(note["span"]*1000-length) < 1, note
            print(key, round(note["span"], 2), "seconds of music", flush=True)
            return before+1

        def quiet():
            page.wait_for_function("notes.every(n=>!n.active)", timeout=3500)

        def ended():
            expect(stop).to_be_disabled(timeout=7000)
            quiet()
            assert stage.get_attribute("data-emote") is None
            expect(party).to_be_hidden()

        expect(loop).to_have_attribute("aria-pressed", "false")
        assert page.evaluate("notes.length") == 0
        play("wave")
        ended()
        loop.click()
        expect(loop).to_have_attribute("aria-pressed", "true")
        n = play("dance")
        page.locator(".piece").nth(1).click()
        expect(stage).to_have_attribute("aria-busy", "false", timeout=50000)
        page.wait_for_timeout(durations["dance"]+250)
        assert page.evaluate("notes.length") == n
        expect(stage).to_have_attribute("data-emote", "dance")
        music.click()
        quiet()
        expect(stage).to_have_attribute("data-emote", "dance")
        music.click()
        page.wait_for_function("notes.at(-1).active")
        assert page.evaluate("notes.at(-1).offset") > 0
        loop.click()
        ended()
        loop.click()
        for key in ["disco","sway","love","bow"]:
            play(key)
        page.keyboard.press("Escape")
        ended()
        page.set_viewport_size({"width": 390, "height": 844})
        assert "CHiAKi" in page.locator("[data-move=birthday]").get_attribute("title")
        n = play("birthday")
        expect(party).to_be_visible()
        page.wait_for_timeout(durations["birthday"]+350)
        assert page.evaluate("notes.length") == n and page.evaluate("notes.at(-1).active")
        expect(stage).to_have_attribute("data-emote", "birthday")
        expect(party).to_be_visible()
        stop.click()
        ended()
        music.click()
        page.locator("[data-move=birthday]").click()
        expect(party).to_be_visible()
        page.locator("[data-move=birthday]").click()
        ended()
        assert page.evaluate("notes.length") == n
        music.click()
        play("bow")
        page.locator("#reset").click()
        ended()
        assert not errors, errors
        app.close()
        print("Passed audio, one-shot, loop, outfit change, mute, resume, switch, stop and reset")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("url", nargs="?", default="http://127.0.0.1:8753/games/dressing-room.html?lang=en")
    verify(parser.parse_args().url)
