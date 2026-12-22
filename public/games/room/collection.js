import { bagChoices } from "./bags.js";

// Keep the original room defaults and their translated labels in slot order.
const featured = {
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

// The loading screen can show these small previews before the full index arrives.
export const openingPieces = ["tops", "bottoms", "socks", "shoes"].map((group) => ({
  group,
  id: featured[group][0],
}));

export function collection({ tones, layers }, tr = (en) => en) {
  const groups = {};
  for (const [group, ids] of Object.entries(featured)) {
    const items = layers.filter((item) => item.group === group);
    const first = ids.map((id) => {
      const item = items.find((piece) => piece.id === id);
      if (!item) throw Error("Missing featured piece " + id);
      return item;
    });
    groups[group] = [...first, ...items.filter((item) => !ids.includes(item.id))];
  }
  groups.bags = bagChoices(tr);
  return { groups, tones };
}
