"""Rebuild the five homepage looks and greeting from the Dressing Room animation.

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
LOOKS = ("opal-gown", "mauve-bow-tie-flared-dress", "lavender-peplum", "pink-gown",
         "rose-fur-collar-coat-dress")
FPS = 30
FRAMES = 2 * FPS
SETUP = """async () => {
  const {createModel}=await import('./room/front.js?v=welcome1');
  const {dress}=await import('./room/wardrobe.js?v=welcome1');
  const {pose}=await import('./room/motion.js?v=arm5');
  const {collection}=await import('./room/collection.js?v=closet1');
  const {tones,groups:g}=collection(window.GIRLY_VIBES_CATALOG);
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=960;
  const model=createModel(canvas);
  model.resize(1950,1965);
  const margin=document.createElement('canvas').getContext('2d',{willReadFrequently:true});
  margin.canvas.width=16; margin.canvas.height=445;
  window.wearGreeting=async id=>{
    const item=[...g.dresses,...g.tops].find(piece=>piece.id===id);
    model.wear(await dress(tones[0],{dresses:null,tops:null,bottoms:g.bottoms[0],
                                     shoes:null,socks:null,[item.group]:item}));
  };
  window.greetingFrame=([phase,mime])=>{
    model.draw(pose('wave',phase),0,true);
    // Leave space for the little finger, including the outer swing.
    margin.clearRect(0,0,16,445);
    margin.drawImage(canvas,0,-145);
    const pixels=margin.getImageData(0,0,16,445).data;
    for(let i=3;i<pixels.length;i+=4)
      if(pixels[i]>45)throw Error('Hand too close to the greeting edge at '+phase);
    return canvas.toDataURL(mime,.94).split(',')[1];
  };
}"""


def encode(frames):
    animation = subprocess.run([
        os.environ.get("FFMPEG", "ffmpeg"), "-hide_banner", "-loglevel", "error",
        "-f", "image2pipe", "-framerate", str(FPS), "-vcodec", "png", "-i", "pipe:0",
        "-c:v", "libwebp_anim", "-q:v", "86", "-loop", "0", "-compression_level", "5",
        "-f", "webp", "pipe:1",
    ], input=frames, stdout=subprocess.PIPE, check=True).stdout
    loop = animation.index(b"ANIM") + 12
    if animation.count(b"ANMF") != FRAMES or animation[loop:loop+2] != bytes(2):
        raise ValueError(f"Expected {FRAMES} frames with infinite playback")
    return animation


def render(url):
    with sync_playwright() as pw:
        app = pw.chromium.launch(channel="msedge", args=["--enable-unsafe-swiftshader"])
        page = app.new_page(reduced_motion="reduce")
        page.goto(url)
        page.wait_for_selector('#stage[aria-busy="false"]', timeout=55000)
        page.evaluate(SETUP)

        def frame(phase, mime="image/png"):
            return base64.b64decode(page.evaluate("args => greetingFrame(args)", [phase, mime]))

        # The held wave is periodic. Exclude the duplicated end pose so
        # the hand keeps moving across the seam at the normal frame rate.
        assets = {}
        for item in LOOKS:
            page.evaluate("id => wearGreeting(id)", item)
            assets[item] = frame(0.5, "image/webp")
            name = "hello" if item == "opal-gown" else "hello-" + item
            frames = b"".join(frame(0.32 + 0.36 * step / FRAMES) for step in range(FRAMES))
            assets[name] = encode(frames)
            print(item, len(assets[name]), "bytes", flush=True)
        app.close()
    for name, data in assets.items():
        (OUT / (name + ".webp")).write_bytes(data)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--url", default="http://127.0.0.1:8758/games/dressing-room.html?lang=en")
    render(parser.parse_args().url)
