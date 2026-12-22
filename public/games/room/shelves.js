// Match the studio's top categories. The first matching rule wins.
// Anything new still appears on All and in the last (fallback) shelf.
const bagStyles = {
  bows: ["Bows", "فيونكات"],
  floral: ["Floral", "زهور"],
  whimsy: ["Playful", "مرحة"],
  classic: ["Classic", "كلاسيكية"],
  edgy: ["Edgy", "جريئة"],
  glam: ["Glam", "لامعة"],
};
const rules = {
  lenses: [
    ["Natural", "طبيعية", /^lens-(natural|onyx-black|honey|hazel-green)$/],
    ["Dreamy", "حالمة", /^lens-(pink-rose|peach|amethyst|galaxy-purple)$/],
    ["Cool", "باردة"],
  ],
  tops: [
    ["Jackets", "جاكيتات", /\b(jacket|coat|hoodie|puffer|bomber|blazer|fur crop)\b/i],
    ["Cardigans", "سترات", /\b(cardigan|vest|bolero)\b/i],
    ["Corsets", "كورسيهات", /\b(corset|bustier)\b/i],
    ["Halters", "رباط الرقبة", /\bhalter\b/i],
    ["Camis", "حمالات", /\b(cami|camisole|tank|tube|strapless|sleeveless|spaghetti)\b/i],
    ["Everyday", "يومية", /\b(tee|t-shirt|raglan|jersey|graphic crop top)\b/i],
    ["Knits", "تريكو", /\b(sweater|turtleneck|knit|rib|ribbed|cable)\b/i],
    [
      "Blouses",
      "قمصان",
      /\b(blouse|shirt|puff|bell[- ]sleeve|peplum|babydoll|milkmaid|smocked)\b/i,
    ],
    ["Everyday", "يومية"],
  ],
  bottoms: [
    ["Pants", "بناطيل", /trousers|jeans|flares|corduroys|cargos/i],
    ["Skirts", "تنانير"],
  ],
  dresses: [
    ["Gowns", "سهرة", /gown/i],
    ["Dresses", "فساتين"],
  ],
  socks: [
    ["Thigh highs", "فوق الركبة", /thigh|over-knee/i],
    ["Knee socks", "للركبة", /knee/i],
    ["Tights", "جوارب طويلة"],
  ],
  shoes: [
    ["Boots", "بوت", /boots/i],
    ["Sneakers", "رياضي", /trainers|sneakers|high-tops/i],
    ["Mary Janes", "ماري جين", /mary-jane/i],
    ["Sandals", "صنادل", /sandals/i],
    ["Flats", "مسطح", /flats/i],
    ["Heels", "كعب"],
  ],
};
const pastels = ["#e1eefb", "#f6e1f2", "#ffebd7", "#e4f5ef", "#ede5ff", "#ffdfdf"];
export function shelves(group, items, tr) {
  const bins = new Map();
  for (const item of items) {
    const [en, ar] = group === "bags"
      ? bagStyles[item.style]
      : rules[group].find(
          ([, , pattern]) =>
            !pattern || (group === "tops" ? pattern.test(item.name) : pattern.test(item.id)),
        );
    const name = tr(en, ar);
    if (!bins.has(name))
      bins.set(name, { name, color: pastels[bins.size % pastels.length], items: [] });
    bins.get(name).items.push(item);
  }
  return [{ name: tr("All", "الكل"), items }, ...bins.values()];
}
