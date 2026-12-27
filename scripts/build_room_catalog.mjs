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
