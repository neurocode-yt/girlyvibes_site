// In filename order within each reference folder. Repeated color stories
// have a softer everyday treatment and a separate embellished version.
// Shadow, light, lip stain, blush, brow, liner, accent, finish.
const normal = [
  [
    "sorbet",
    "Pink Sorbet",
    "وردي ناعم",
    "e85c92 ffc5dc ed7194 ff6686 925959 622039",
    "dew",
    "gloss",
  ],
  [
    "onyx",
    "Velvet Noir",
    "مخمل أسود",
    "321239 a46aca 150f20 a85581 301f34 180f26",
    "amethyst",
    "vinyl",
  ],
  ["berry", "Berry Pop", "توت وردي", "a42065 ff86ec e91757 f56662 641935 2a0b29", "kiss", "gloss"],
  [
    "smoke",
    "Smoky Taupe",
    "دخاني",
    "302527 a78b81 9b5950 bb6955 543632 160f17",
    "freckles",
    "matte",
  ],
  [
    "cocoa",
    "Cocoa Dust",
    "كاكاو",
    "71414b d5a49b 7e3547 cf6265 74403c 301523",
    "tiny-star",
    "vinyl",
  ],
  [
    "lagoon",
    "Sea Glass",
    "زجاج البحر",
    "078186 8affed f6b79f ed9886 996154 007272",
    "foam",
    "satin",
  ],
  ["ruby", "Rose Gold", "ذهبي وردي", "9f193d ffd6a1 d67983 f5607c 5b2522 530d22", "gold", "gloss"],
  [
    "ocean",
    "Teal Silk",
    "حرير فيروزي",
    "125261 e2f2c2 823141 ed927c 75554c 1e3541",
    "gold",
    "satin",
  ],
  ["sun", "Bronze Hour", "برونز", "93401f ffc864 b86b4d de7040 663119 341611", "gold", "gloss"],
  [
    "dream",
    "Moon Milk",
    "حليب القمر",
    "ac77c7 ffd5ef f286a7 ff83af be7776 764580",
    "moon",
    "gloss",
  ],
  [
    "plum",
    "Plum Velvet",
    "مخمل برقوقي",
    "72279b f692ff 690d23 cb6078 59344b 281136",
    "violet",
    "vinyl",
  ],
];
const unique = [
  ["dusk", "Twilight", "الشفق", "372167 b295ff b93662 c15292 2c1744 210e44", "amethyst", "satin"],
  [
    "fawn",
    "Little Fawn",
    "غزالة صغيرة",
    "945b39 ffe4b8 a34b39 d68755 805239 633627",
    "fawn",
    "satin",
  ],
  [
    "heart",
    "Candy Heart",
    "قلب وردي",
    "f51789 ffbde0 f80988 ff5691 872959 50072d",
    "heart",
    "vinyl",
  ],
  [
    "nile",
    "Nile Jewel",
    "جوهرة النيل",
    "332356 c8fcff ee6652 e8926e 5f321e 111e38",
    "teardrop",
    "matte",
  ],
  [
    "frost",
    "Blue Crystal",
    "بلور أزرق",
    "2184da b4ffff c75459 ec9277 632894 13498c",
    "crystal",
    "gloss",
  ],
  [
    "lilac",
    "Lilac Mist",
    "ضباب ليلكي",
    "9264cc ffd5ff f482a1 f093ad 9164b7 7751a8",
    "flower",
    "satin",
  ],
  [
    "pearl",
    "Sugar Pearl",
    "لؤلؤ السكر",
    "944696 fff7ff d62e6c ff7bb7 996552 482247",
    "pearls",
    "vinyl",
  ],
  [
    "berry-leaf",
    "Strawberry",
    "فراولة",
    "ec4272 ffa8bf f73739 ff5771 77372a 679422",
    "berry",
    "gloss",
  ],
  [
    "luna",
    "Moonbeam",
    "شعاع القمر",
    "8460d5 ffc1fa f566ae f658ae c284a7 5e43a9",
    "moonstars",
    "vinyl",
  ],
  ["ribbon", "Bunny Bow", "فيونكة", "da3459 fff5dc d55a69 f44462 a23155 9d1439", "bows", "satin"],
  [
    "crown",
    "Stardust",
    "غبار النجوم",
    "931080 ffd668 ee5485 ff4695 8f3167 420e52",
    "crown",
    "vinyl",
  ],
  [
    "spark",
    "Pink Glitter",
    "بريق وردي",
    "9d0952 ffcafa fd6288 fd487e 693030 440d34",
    "glitter",
    "vinyl",
  ],
  [
    "cherry",
    "Cherry Kiss",
    "كرز أحمر",
    "b71937 ff9191 b9082e ef3844 802525 790920",
    "hearts",
    "vinyl",
  ],
  ["melon", "Watermelon", "بطيخ", "e4285e bcfa49 f23e70 fd3d65 8c563c 729b22", "melon", "gloss"],
  [
    "tide",
    "Mermaid",
    "حورية البحر",
    "006672 66ffed ffbca7 ee806f 8f6661 00a499",
    "scales",
    "gloss",
  ],
  [
    "nectar",
    "Peach Fizz",
    "خوخ ذهبي",
    "b44450 ffd083 c77859 ee7142 853e30 491e38",
    "sunset",
    "vinyl",
  ],
];

export const regions = ["lips", "shadow", "liner", "blush", "brows", "details"];
export const looks = [...normal, ...unique].map(([id, en, ar, palette, accent, finish], index) => {
  const [shadow, light, lips, blush, brows, liner] = palette.split(" ").map((c) => "#" + c);
  return {
    id,
    en,
    ar,
    shadow,
    light,
    lips,
    blush,
    brows,
    liner,
    accent,
    finish,
    unique: index >= normal.length,
  };
});
export const byId = new Map(looks.map((item) => [item.id, item]));
export function fullLook(id) {
  return Object.fromEntries(regions.map((key) => [key, { id, amount: 100 }]));
}
export function readMakeup(saved) {
  const result = {};
  for (const key of regions) {
    const part = saved?.[key];
    if (
      byId.has(part?.id) &&
      Number.isInteger(part.amount) &&
      part.amount > 0 &&
      part.amount <= 100
    )
      result[key] = { id: part.id, amount: part.amount };
  }
  return Object.keys(result).length ? result : null;
}
export function matchingLook(state) {
  const id = state?.lips?.id;
  return id && regions.every((k) => state[k]?.id === id && state[k].amount === 100)
    ? byId.get(id)
    : null;
}
export function makeupName(state, tr) {
  if (!state) return "";
  const item = matchingLook(state);
  return item ? tr(item.en, item.ar) : tr("Custom makeup", "مكياج مخصص");
}
