// Validate the same catalogue the room uses. No second copy of the artwork or masks.
import { readFileSync, existsSync } from "node:fs";
import assert from "node:assert/strict";
import { collection } from "../public/games/room/collection.js";
import { shelves } from "../public/games/room/shelves.js";
import { hairColors } from "../public/games/room/hair.js";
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
assert.equal(groups.bags.length, 85, "Missing bag design");
assert.equal(all.length, layers.length + groups.bags.length, "Unmapped wardrobe group");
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
    if (group === "bags") assert.ok(item.gripX > 0, "Missing grip on " + item.id);
    else assert.deepEqual([item.width, item.height], [941, 1672], item.id);
    check(item.file);
  }
  for (const translate of [(en) => en, (_, ar) => ar]) {
    const [all, ...categories] = shelves(group, items, translate);
    assert.equal(all.items.length, items.length);
    const byStyle = categories.flatMap((bin) => bin.items.map((piece) => piece.id));
    assert.deepEqual(
      byStyle.sort(),
      items.map((piece) => piece.id).sort(),
      group + " shelf coverage",
    );
  }
  console.log(group, items.length);
}
const colors = hairColors((en) => en);
assert.equal(colors.length, 6);
const hairstyles = new Set();
for (const [shade, { items }] of colors.entries()) {
  assert.equal(items.length, 76);
  for (const [cut, item] of items.entries()) {
    assert.equal(item.shade, shade);
    assert.equal(item.cut, cut);
    assert.equal(item.label, colors[0].items[cut].label);
    assert.deepEqual(item.front, colors[0].items[cut].front);
    assert.deepEqual(item.back, colors[0].items[cut].back);
    check(item.file);
    if (item.back) check(item.backFile);
    assert.ok(existsSync(new URL("room/" + item.card, games)), "Missing card " + item.id);
    hairstyles.add(item.id);
  }
}
assert.equal(hairstyles.size, 76 * 6);
console.log("Verified", all.length, "pieces,", hairstyles.size, "hair options and", tones.length, "tones");
