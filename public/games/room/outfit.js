import { readMakeup } from "../dress-up/looks.js?v=1";
import { wearable } from "../pookies/prices.js";

const key = "gv-dressing-room-outfit-v1";
export const removable = new Set(["socks", "shoes", "dresses", "bags", "hair"]);

export function readOutfit() {
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    return saved?.pieces && typeof saved.pieces === "object" ? saved : null;
  } catch {
    return null;
  }
}

export function resolveOutfit(groups, tones, saved) {
  const tone = tones.find((item) => item.id === saved?.tone) ?? tones[0];
  const look = { makeup: readMakeup(saved?.makeup) };
  for (const [group, items] of Object.entries(groups)) {
    const id = saved?.pieces[group];
    const item = items.find((piece) => piece.id === id);
    if (item && wearable(item)) look[group] = item;
    else if (id === null && removable.has(group)) look[group] = null;
    else look[group] = ["dresses", "bags", "hair"].includes(group) ? null : items[0];
  }
  return { tone, look };
}

export function saveOutfit(tone, look, groups) {
  const pieces = Object.fromEntries(Object.keys(groups).map((k) => [k, look[k]?.id ?? null]));
  try {
    localStorage.setItem(key, JSON.stringify({ tone: tone.id, pieces, makeup: look.makeup }));
  } catch {
    // The room remains playable when the browser blocks storage or runs out of space.
  }
}
