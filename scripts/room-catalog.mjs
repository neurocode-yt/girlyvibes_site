// Validate the same catalogue the room uses. No second copy of the artwork or masks.
import { readFileSync, existsSync } from "node:fs";
import assert from "node:assert/strict";
import { collection } from "../public/games/room/collection.js";
const games = new URL("../public/games/", import.meta.url);
const input = readFileSync(new URL("dress-up/catalog.js", games), "utf8");
const { tones, layers } = JSON.parse(
  input
    .slice(input.indexOf("=") + 1)
    .trim()
    .replace(/;$/, ""),
);

const { groups } = collection({ tones, layers });
const all = Object.values(groups).flat();
assert.equal(all.length, layers.length, "Unmapped wardrobe group");
assert.equal(new Set(all.map((i) => i.id)).size, all.length, "Duplicate clothing ID");
function check(file) {
  assert.ok(existsSync(new URL("dress-up/" + file, games)), "Missing " + file);
}
for (const tone of tones) {
  check(tone.image);
  check(tone.preview);
}
for (const [group, items] of Object.entries(groups)) {
  for (const item of items) {
    assert.ok(item.name && item.id, "Missing garment name or ID");
    assert.deepEqual([item.width, item.height], [941, 1672], item.id);
    check(item.file);
  }
  console.log(group, items.length);
}
console.log("Verified", all.length, "pieces and", tones.length, "tones");
