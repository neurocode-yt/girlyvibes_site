// Keep the shared Dress-Up Studio source intact. Only the Dressing Room
// consumes this compact index and the on-demand, content-addressed masks.
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { deepStrictEqual } from "node:assert";
import { openingPieces } from "../public/games/room/collection.js";

const source = readFileSync("public/games/dress-up/catalog.js", "utf8");
const catalog = JSON.parse(source.replace(/^\s*window\.GIRLY_VIBES_CATALOG\s*=\s*/, "").replace(/;\s*$/, ""));
const dir = "dist/client/games/room/fits";
mkdirSync(dir, { recursive: true });
const opening = new Set(openingPieces.map(({ id }) => id));
const layers = catalog.layers.map((item) => {
  const { clipPath, bodyOcclusion, ...card } = item;
  const data = JSON.stringify({ clipPath, bodyOcclusion });
  if (opening.has(item.id) || data.length < 700) return item;
  const fit = createHash("sha256").update(data).digest("hex").slice(0, 24);
  writeFileSync(join(dir, fit + ".json"), data);
  return { ...card, fit };
});
const index = JSON.stringify({ ...catalog, layers });
writeFileSync(join(dir, "index.json"), index);
// Test the serialized files. This includes every contour, pose correction,
// label and ordering key, even on pieces outside the starting outfit.
const restored = JSON.parse(index);
restored.layers = restored.layers.map(({ fit, ...card }) =>
  fit ? { ...card, ...JSON.parse(readFileSync(join(dir, fit + ".json"), "utf8")) } : card
);
deepStrictEqual(restored, catalog);
console.log("Dressing Room:", layers.length, "items checked,", Buffer.byteLength(index), "index bytes");

// The room only uses the top-left 2000 x 1125 of each alternate portrait.
// Keep those pixels at native resolution. Never resize the body or clothing.
const { default: sharp } = await import("sharp");
const page = "dist/client/games/dressing-room.html";
const artwork = {};
let savedBytes = 0;
async function optimize(file, portrait = false) {
  const source = readFileSync(join("public/games/dress-up", file));
  const image = sharp(source);
  if (portrait) image.extract({ left: 0, top: 0, width: 2000, height: 1125 });
  const bytes = await image.clone().webp({ lossless: true, effort: 4 }).toBuffer();
  if (bytes.length >= source.length) return;

  // Verify visible RGBA, including partial alpha along sleeves and hair.
  const original = await image.ensureAlpha().raw().toBuffer();
  const result = await sharp(bytes).ensureAlpha().raw().toBuffer();
  if (result.length !== original.length) return;
  for (let i = 0; i < result.length; i += 4) {
    if (original[i + 3] === 0 && result[i + 3] === 0) continue;
    if (original.readUInt32LE(i) !== result.readUInt32LE(i)) return;
  }
  const id = createHash("sha256").update(bytes).digest("hex").slice(0, 24);
  writeFileSync(join(dir, id + ".webp"), bytes);
  artwork[file] = "./room/fits/" + id + ".webp";
  savedBytes += source.length - bytes.length;
}

// Keep peak build memory bounded. A new asset that cannot be optimized
// still uses its original file in the room and in all other games.
const portraits = new Set(catalog.tones.map((tone) => tone.preview));
const starters = layers.filter(({ id }) => opening.has(id)).map(({ file }) => file);
for (const file of [...portraits, ...starters, "../room/salon.png"]) {
  try {
    await optimize(file, portraits.has(file));
  } catch (error) {
    console.warn("Keeping original artwork", file, error.message);
  }
}
const marker = '<script id="room-art" type="application/json">{}</script>';
const html = readFileSync(page, "utf8");
if (!html.includes(marker)) throw Error("Missing room artwork manifest");
writeFileSync(page, html.replace(marker, () =>
  marker.replace("{}", JSON.stringify(artwork).replaceAll("<", "\\u003c"))
));
console.log("Dressing Room:", Object.keys(artwork).length, "lossless assets,", savedBytes, "bytes saved across the collection");
