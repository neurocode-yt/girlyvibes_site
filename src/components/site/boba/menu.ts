export type Words = readonly [string, string];
export const ingredients = [
  ["Strawberry", "فراولة"],
  ["Mango", "مانجو"],
  ["Taro", "تارو"],
  ["Matcha", "ماتشا"],
  ["Peach", "خوخ"],
  ["Cherry", "كرز"],
  ["Black tea", "شاي"],
  ["Caramel", "كراميل"],
  ["Milk", "حليب"],
  ["Coconut", "جوز الهند"],
  ["Soda", "صودا"],
  ["Ice", "ثلج"],
  ["Pearls", "بوبا"],
  ["Hearts", "قلوب"],
  ["Stars", "نجوم"],
  ["Cream", "كريمة"],
] as const;
export const flavors = [
  "#ee4562",
  "#ffad15",
  "#a77ed7",
  "#70a441",
  "#ff8861",
  "#bf2553",
  "#a95c31",
  "#ce7b2e",
];
export const menu = [
  { id: "berry", name: ["Strawberry Blush", "وردة الفراولة"], recipe: [0, 8, 12] },
  { id: "mango", name: ["Mango Kisses", "مانجو القلوب"], recipe: [1, 9, 13] },
  { id: "matcha", name: ["Matcha Magic", "سحر الماتشا"], recipe: [3, 8, 14] },
  { id: "peach", name: ["Peach Fizz", "فقاعات الخوخ"], recipe: [4, 10, 13] },
  { id: "caramel", name: ["Caramel Cloud", "سحابة الكراميل"], recipe: [7, 8, 15] },
  { id: "taro", name: ["Taro Dream", "حلم التارو"], recipe: [2, 8, 11, 12] },
  { id: "cherry", name: ["Cherry Starlight", "نجوم الكرز"], recipe: [5, 10, 11, 14] },
  { id: "tea", name: ["Classic Milk Tea", "شاي بالحليب"], recipe: [6, 8, 11, 12] },
  { id: "cloud", name: ["Berry Coconut", "فراولة وجوز الهند"], recipe: [0, 9, 11, 15] },
  { id: "sun", name: ["Mango Sunrise", "شروق المانجو"], recipe: [1, 10, 11, 14] },
] as const;
export const guests = [
  ["Mochi", "موتشي"],
  ["Pip", "بيب"],
  ["Mimi", "ميمي"],
  ["Honey", "هاني"],
  ["Dot", "دوت"],
  ["Lulu", "لولو"],
  ["Miso", "ميسو"],
  ["Panda", "باندا"],
  ["Peaches", "بيتشز"],
  ["Nori", "نوري"],
] as const;
export const shops = [
  { id: "cafe", name: ["Strawberry Lane", "درب الفراولة"], price: 0 },
  { id: "matcha", name: ["Matcha Garden", "حديقة الماتشا"], price: 100 },
  { id: "luna", name: ["Moonlit Terrace", "شرفة القمر"], price: 240 },
] as const;
export const reactions = [
  ["thanks", "Thank you!", "شكراً لكِ!"],
  ["sweet", "So good!", "لذيذ!"],
  ["love", "I love it!", "أحببته!"],
  ["perfect", "It’s perfect!", "هذا رائع!"],
  ["cute", "That’s so cute!", "يا لطافته!"],
] as const;

export const shiftSize = 5;
export function orderIndex(shift: number, served: number) {
  // Two introductory shifts teach all ten recipes. Subsequent days rotate the menu.
  return ((shift - 1) * shiftSize + served + Math.floor((shift - 1) / 2) * 3) % menu.length;
}
export type Progress = {
  coins: number;
  shift: number;
  served: number;
  perfect: number;
  shop: number;
  owned: number[];
  stamps: number[];
  muted: boolean;
  favorites: number[][];
};
export const fresh: Progress = {
  coins: 0,
  shift: 1,
  served: 0,
  perfect: 0,
  shop: 0,
  owned: [0],
  stamps: [],
  muted: false,
  favorites: [],
};
export const saveKey = "gv-pookie-cafe-v1";
export function loadCafe(): Progress {
  try {
    const s = JSON.parse(localStorage.getItem(saveKey) ?? "null");
    const valid = (v: number, limit: number) => Number.isSafeInteger(v) && v >= 0 && v < limit;
    if (
      !s ||
      !valid(s.coins, 1e9) ||
      !valid(s.shift, 1e6) ||
      s.shift === 0 ||
      !valid(s.served, shiftSize + 1) ||
      !valid(s.perfect, s.served + 1) ||
      !Array.isArray(s.owned) ||
      !s.owned.every((n: number) => valid(n, shops.length)) ||
      !s.owned.includes(s.shop) ||
      !Array.isArray(s.stamps) ||
      !s.stamps.every((n: number) => valid(n, menu.length)) ||
      typeof s.muted !== "boolean" ||
      !Array.isArray(s.favorites) ||
      !s.favorites.every(
        (f: number[]) =>
          Array.isArray(f) &&
          (f.length === 4 || (f.length === 5 && valid(f[4], 3))) &&
          valid(f[0], 8) &&
          [8, 9, 10].includes(f[1]) &&
          [11, -1].includes(f[2]) &&
          [12, 13, 14, 15].includes(f[3]),
      )
    )
      return fresh;
    return s;
  } catch {
    return fresh;
  }
}
export type Change =
  | { type: "serve"; perfect: boolean }
  | { type: "collect"; bonus: boolean }
  | { type: "shop"; index: number }
  | { type: "save"; mix: number[] }
  | { type: "mute" };
export const wages = (s: Progress) => s.served * 20 + s.perfect * 10;
export function progress(s: Progress, action: Change): Progress {
  switch (action.type) {
    case "serve": {
      if (s.served >= shiftSize) return s;
      const index = orderIndex(s.shift, s.served);
      return {
        ...s,
        served: s.served + 1,
        perfect: s.perfect + Number(action.perfect),
        stamps: [...new Set([...s.stamps, index])],
      };
    }
    case "collect":
      if (s.served !== shiftSize) return s;
      return {
        ...s,
        shift: s.shift + 1,
        served: 0,
        perfect: 0,
        coins: s.coins + wages(s) * (action.bonus ? 2 : 1),
      };
    case "shop": {
      const shop = shops[action.index];
      if (!shop) return s;
      if (s.owned.includes(action.index)) return { ...s, shop: action.index };
      if (s.coins < shop.price) return s;
      return {
        ...s,
        coins: s.coins - shop.price,
        shop: action.index,
        owned: [...s.owned, action.index],
      };
    }
    case "save":
      return {
        ...s,
        favorites: [action.mix, ...s.favorites.filter((m) => m.join() !== action.mix.join())].slice(
          0,
          6,
        ),
      };
    case "mute":
      return { ...s, muted: !s.muted };
  }
}
