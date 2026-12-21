"""Pre-render the room's own card canvases. Requires Playwright and Node sharp.
Serve public/ locally before running. Wearable images remain untouched.
"""
import argparse
import json
from pathlib import Path
import subprocess
from playwright.sync_api import sync_playwright

ENCODE = """
const sharp = require("sharp");
const path = require("node:path");
const fs = require("node:fs");
const base = "public/games/room/cards";
fs.mkdirSync(base,{recursive:true});
Promise.all(JSON.parse(fs.readFileSync(0, "utf8")).map(async ([id, data])=>{
  if (!/^[a-z0-9-]+$/.test(id)) throw Error("Check card ID "+id);
  const input = Buffer.from(data, "base64");
  await sharp(input).webp({lossless:true}).toFile(path.join(base, id+".webp"));
})).catch(err=>{console.error(err);process.exitCode=1});
"""
CARDS = """async ids => {
  const { thumbnail } = await import("./room/wardrobe.js?v=beauty1");
  const items=GIRLY_VIBES_CATALOG.layers;
  const cards=[];
  for (const id of ids) {
    const canvas=await thumbnail(items.find(item=>item.id===id));
    cards.push([id,canvas.toDataURL().split(",")[1]]);
  }
  return cards;
}"""


def render(url, fitted_only):
    root = Path(__file__).resolve().parents[1]
    with sync_playwright() as pw:
        app = pw.chromium.launch(channel="msedge")
        page = app.new_page(reduced_motion="reduce")
        page.goto(url)
        page.wait_for_function("!!window.GIRLY_VIBES_CATALOG && !!window.studioFootwear")
        ids = page.evaluate("""fitted => GIRLY_VIBES_CATALOG.layers
          .filter(item=>!fitted || item.group==='dresses' || item.underlaps?.length)
          .map(item=>item.id)""", fitted_only)
        for first in range(0, len(ids), 24):
            cards = page.evaluate(CARDS, ids[first:first+24])
            subprocess.run(["node", "-e", ENCODE], input=json.dumps(cards), text=True,
                           cwd=root, check=True)
            print(first+len(cards), "of", len(ids), flush=True)
        app.close()


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--url", default="http://127.0.0.1:8753/games/dressing-room.html")
    parser.add_argument("--fitted-only", action="store_true", help="Rebuild dresses and layered cards only")
    args = parser.parse_args()
    render(args.url, args.fitted_only)
