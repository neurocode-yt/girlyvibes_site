// Validate both Vite's output and the exact prebuilt files sent to Vercel.
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { openingPieces } from "../../public/games/room/collection.js";

const root = process.argv[2];
assert(root, "Supply the static output directory");
const pages = {
  "index.html": "Girly Vibes",
  "privacy/index.html": "Privacy Policy",
  "terms/index.html": "Terms of Use",
  "delete-account/index.html": "Delete Your Account",
  "games/index.html": "Girly Games",
  "games/petal-lane/index.html": "Petal Lane",
  "games/dress-up/studio.html": "Dress-up Studio",
  "games/dressing-room.html": "Dressing Room",
  "products/index.html": "Products",
  "vision-board/index.html": "Vision Board",
};

for (const [file, title] of Object.entries(pages)) {
  const html = readFileSync(join(root, file), "utf8");
  assert(html.match(/<title[^>]*>(.*?)<\/title>/is)?.[1].includes(title), "Wrong page at " + file);
}

// build_room_catalog embeds only this JSON object. Check its allowed source
// names and content-addressed files, then compare the entire page byte for byte.
function dressingPage(source, built) {
  const tag = '<script id="room-art" type="application/json">';
  const text = built.toString("utf8");
  const start = text.indexOf(tag);
  assert(start >= 0, "Missing room artwork manifest");
  const art = JSON.parse(text.slice(start + tag.length, text.indexOf("</script>", start)));
  assert(art && typeof art === "object" && !Array.isArray(art));
  const raw = readFileSync("public/games/dress-up/catalog.js", "utf8");
  const catalog = JSON.parse(raw.replace(/^\s*window\.GIRLY_VIBES_CATALOG\s*=\s*/, "").replace(/;\s*$/, ""));
  const opening = new Set(openingPieces.map(({ id }) => id));
  const allowed = new Set(["../room/salon.png", ...catalog.tones.map(t => t.preview),
    ...catalog.layers.filter(item => opening.has(item.id)).map(item => item.file)]);
  for (const [file, path] of Object.entries(art)) {
    assert(allowed.has(file) && typeof path === "string" && /^\.\/room\/fits\/[a-f0-9]{24}\.webp$/.test(path),
      "Unexpected room artwork entry");
    const bytes = readFileSync(join(root, "games", path));
    const hash = createHash("sha256").update(bytes).digest("hex").slice(0, 24);
    assert.equal(path, "./room/fits/" + hash + ".webp", "Room artwork mismatch");
  }
  const json = JSON.stringify(art).replaceAll("<", "\\u003c");
  return Buffer.from(source.toString("utf8").replace(tag + "{}</script>", () => tag + json + "</script>"));
}

let count = 0;
for (const file of readdirSync("public", { recursive: true })) {
  const source = join("public", file);
  if (!statSync(source).isFile()) continue;
  const built = readFileSync(join(root, file));
  let expected = readFileSync(source);
  if (file === join("games", "dressing-room.html")) expected = dressingPage(expected, built);
  assert(expected.equals(built), "Public file changed or missing: " + file);
  count++;
}
console.log("Verified " + Object.keys(pages).length + " pages and " + count + " public files.");
