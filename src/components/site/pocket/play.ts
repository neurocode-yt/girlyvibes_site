export interface GameProps {
  ar: boolean;
  level: number;
  win: () => void;
  sound: (kind: "tap" | "match" | "miss" | "flip" | "note", pitch?: number) => void;
}

export function shuffle<T>(values: readonly T[]): T[] {
  const items = [...values];
  for (let i = items.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [items[i], items[j]] = [items[j], items[i]];
  }
  return items;
}
