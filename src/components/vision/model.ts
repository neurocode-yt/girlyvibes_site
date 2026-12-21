export const photos = [
  ["Paris in spring", "باريس في الربيع"],
  ["Peonies", "ورد الفاوانيا"],
  ["Amalfi coast", "ساحل أمالفي"],
  ["Matcha and a journal", "ماتشا ومفكرة"],
  ["Sunny bedroom", "غرفة مشمسة"],
  ["Workout", "رياضة"],
  ["Books in a meadow", "كتب في المرج"],
  ["Ocean sunset", "غروب على البحر"],
  ["Watercolors", "ألوان مائية"],
];
export const stickers = [
  "bow",
  "flower",
  "heart",
  "stars",
  "🍒",
  "🧸",
  "🦋",
  "🍓",
  "🌷",
  "☁️",
  "🌙",
  "🎧",
  "📚",
  "🩰",
  "🪩",
  "🐚",
] as const;
export const fonts = {
  script: "700 80px Signature, Ruqaa",
  classic: "600 80px Playfair, Tajawal",
  simple: "700 80px Nunito, Tajawal",
};
export const formats = {
  landscape: [1200, 800],
  square: [1000, 1000],
  portrait: [800, 1200],
  phone: [720, 1280],
  desktop: [1280, 720],
} as const;
export type Format = keyof typeof formats;
export type Frame = "plain" | "print" | "tape" | "round";
export type Photo = {
  kind: "photo";
  source: number | string;
  frame: Frame;
  zoom?: number;
  panX?: number;
  panY?: number;
  effect?: "original" | "mono" | "warm" | "dream";
};
export type Words = {
  kind: "text";
  value: string;
  font: keyof typeof fonts;
  align?: "left" | "center" | "right";
  size?: number;
  color: string;
  paper: string;
};
export type Sticker = { kind: "sticker"; art: (typeof stickers)[number] };
export type PenStyle = { color: string; size: number };
export type Sketch = PenStyle & {
  kind: "sketch";
  points: [number, number][];
  w: number;
  h: number;
};
export type Content = Photo | Words | Sticker | Sketch;
export type Piece = {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  angle: number;
  opacity?: number;
  locked?: boolean;
  content: Content;
};
export type Board = {
  id?: string;
  name?: string;
  format: Format;
  background: string;
  grid: boolean;
  pieces: Piece[];
};

export function starter(ar: boolean): Board {
  const pieces: Piece[] = [];
  function put(
    x: number,
    y: number,
    width: number,
    height: number,
    angle: number,
    content: Content,
  ) {
    pieces.push({ id: String(pieces.length), x, y, width, height, angle, content });
  }
  put(597, 183, 365, 270, 3, { kind: "photo", source: 1, frame: "plain" });
  put(947, 238, 340, 363, 7, { kind: "photo", source: 2, frame: "tape" });
  put(245, 246, 360, 384, -7, { kind: "photo", source: 0, frame: "tape" });
  put(958, 589, 350, 320, -5, { kind: "photo", source: 7, frame: "print" });
  put(242, 599, 345, 301, 6, { kind: "photo", source: 3, frame: "print" });
  put(602, 638, 364, 242, -3, { kind: "photo", source: 6, frame: "plain" });
  put(600, 399, 464, 249, -3, {
    kind: "text",
    value: ar ? "حياة\nأحلامي" : "My dream\nlife",
    color: "#943051",
    font: "script",
    paper: "#fffaf0",
  });
  put(819, 270, 144, 110, 13, { kind: "sticker", art: "bow" });
  put(373, 509, 110, 110, -12, { kind: "sticker", art: "flower" });
  put(ar ? 755 : 704, 450, 70, 70, 12, { kind: "sticker", art: "heart" });
  put(90, 431, 100, 100, 4, { kind: "sticker", art: "stars" });
  put(1109, 393, 97, 97, 9, { kind: "sticker", art: "stars" });
  return { format: "landscape", background: "#ffebec", grid: true, pieces };
}

export function fitFormat(board: Board, format: Format): Board {
  const [w, h] = formats[board.format],
    [nw, nh] = formats[format];
  // Use a reversible ratio so cycling through sizes never shrinks the artwork.
  const scale = Math.min(nw, nh) / Math.min(w, h);
  return {
    ...board,
    format,
    pieces: board.pieces.map((p) => ({
      ...p,
      x: (p.x * nw) / w,
      y: (p.y * nh) / h,
      width: p.width * scale,
      height: p.height * scale,
    })),
  };
}

export const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));

// Leave the center reachable even if a photo extends beyond the paper.
export function move(p: Piece, x: number, y: number, format: Format): Piece {
  const [w, h] = formats[format];
  return { ...p, x: clamp(x, 20, w - 20), y: clamp(y, 20, h - 20) };
}
export function resize(p: Piece, scale: number): Piece {
  const factor = clamp(scale, 50 / Math.max(p.width, p.height), 1800 / Math.max(p.width, p.height));
  return { ...p, width: p.width * factor, height: p.height * factor };
}

export type History = { past: Board[]; current: Board; future: Board[] };
export function initial(current: Board): History {
  return { past: [], current, future: [] };
}
export function historyStep(state: History, action: Board | "undo" | "redo"): History {
  const { past, current, future } = state;
  if (action === "undo")
    return past.length
      ? { past: past.slice(0, -1), current: past[past.length - 1], future: [current, ...future] }
      : state;
  if (action === "redo")
    return future.length
      ? { past: [...past, current], current: future[0], future: future.slice(1) }
      : state;
  return { past: [...past.slice(-39), current], current: action, future: [] };
}
