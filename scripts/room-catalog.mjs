// Refresh the isolated capsule after updating the original studio's assets.
import { readFileSync, writeFileSync, existsSync } from "node:fs";
const games = new URL("../public/games/", import.meta.url);
const input = readFileSync(new URL("dress-up/catalog.js", games), "utf8");
const { tones, layers } = JSON.parse(
  input
    .slice(input.indexOf("=") + 1)
    .trim()
    .replace(/;$/, ""),
);
const capsule = {
  tops: ["blue-puff", "wine-wrap", "black-moto-jacket"],
  bottoms: ["blue-plaid-mini", "denim-flares", "pink-tiered-mini"],
  dresses: ["pink-gown", "navy-sailor-pleated-dress", "black-button-pinafore"],
  socks: [
    "white-ruffle-cuff-knee-socks",
    "black-fishnet-tights",
    "pastel-pink-white-striped-bow-thigh-highs",
  ],
  shoes: ["black-patent-strap-mary-janes", "burgundy-sneakers", "mint-pearl-bow-kitten-heels"],
};
const groups = {};
for (const [group, ids] of Object.entries(capsule)) {
  groups[group] = ids.map((id) => {
    const item = layers.find((l) => l.id === id && l.group === group);
    if (
      !item ||
      item.width !== 941 ||
      item.height !== 1672 ||
      item.bodyFits ||
      item.footCoverageY ||
      item.underlaps?.some((p) => p.behindBody) ||
      !existsSync(new URL("dress-up/" + item.file, games))
    )
      throw Error("Check fit for " + id);
    return item;
  });
}
writeFileSync(new URL("room/wardrobe.json", games), JSON.stringify({ groups, tones }) + "\n");
