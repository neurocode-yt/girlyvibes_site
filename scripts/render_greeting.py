"""Rebuild the Opal and lavender greetings from the Dressing Room animation.

Serve public/ on localhost:8758. Requires Edge, Playwright and FFmpeg
with libwebp_anim. Set FFMPEG to override the executable on PATH.
"""
import argparse
import base64
import os
from pathlib import Path
import subprocess

from playwright.sync_api import sync_playwright


OUT = Path(__file__).resolve().parents[1] / "public" / "story"
SETUP = """async () => {
  const {createModel}=await import('./room/front.js?v=opal2');
  const {dress}=await import('./room/wardrobe.js?v=opal2');
  const {pose}=await import('./room/motion.js?v=harmony1');
  const {collection}=await import('./room/collection.js?v=closet1');
  const {tones,groups:g}=collection(window.GIRLY_VIBES_CATALOG);
  const dresses=g.dresses.find(item=>item.id==='opal-gown');
  const tops=g.tops.find(item=>item.id==='lavender-peplum');
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=960;
  const model=createModel(canvas);
  model.resize(1950,1965);
  window.wearGreeting=async gown=>{
    model.wear(await dress(tones[0],{dresses:gown?dresses:null,tops:gown?null:tops,
                                     bottoms:g.bottoms[0],shoes:null,socks:null}));
  };
  window.greetingFrame=([phase,mime])=>{
    model.draw(pose('wave',phase),0,true);
    return canvas.toDataURL(mime,.94).split(',')[1];
  };
}"""


def render(url):
    with sync_playwright() as pw:
        app = pw.chromium.launch(channel="msedge", args=["--enable-unsafe-swiftshader"])
        page = app.new_page(reduced_motion="reduce")
        page.goto(url)
        page.wait_for_selector('#stage[aria-busy="false"]', timeout=55000)
        page.evaluate(SETUP)

        def frame(phase, mime="image/png"):
            return base64.b64decode(page.evaluate("args => greetingFrame(args)", [phase, mime]))

        # Only the held wave is visible on the homepage. The still should
        # match the middle of the animation for reduced-motion visitors.
        page.evaluate("wearGreeting(false)")
        lavender = frame(0.5, "image/webp")
        page.evaluate("wearGreeting(true)")
        still = frame(0.5, "image/webp")
        frames = b"".join(frame(0.32 + 0.36 * step / 32) for step in range(33))
        app.close()
    animation = subprocess.run([
        os.environ.get("FFMPEG", "ffmpeg"), "-hide_banner", "-loglevel", "error",
        "-f", "image2pipe", "-framerate", "24", "-vcodec", "png", "-i", "pipe:0",
        "-c:v", "libwebp_anim", "-q:v", "86", "-loop", "1", "-compression_level", "5",
        "-f", "webp", "pipe:1",
    ], input=frames, stdout=subprocess.PIPE, check=True).stdout
    if animation.count(b"ANMF") != 33:
        raise ValueError("The greeting must contain 33 frames")
    (OUT / "opal-gown.webp").write_bytes(still)
    (OUT / "lavender-peplum.webp").write_bytes(lavender)
    (OUT / "hello.webp").write_bytes(animation)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--url", default="http://127.0.0.1:8758/games/dressing-room.html?lang=en")
    render(parser.parse_args().url)
