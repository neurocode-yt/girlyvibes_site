// A small patch of the native 2941px portrait. Both renderers use the
// same blink, taken from the already styled face (including mixed shades).
const scale = 3.125;
export const eyeTile = { x: 1280 / scale, y: 510 / scale, width: 520, height: 200, scale };

// Measurements every ten pixels in the makeup crop: brow-side anchor,
// inner edge of the upper lash, and closed lash at the lower waterline.
// The wings taper to zero displacement outside the two eye corners.
const contours = [
  {
    start: 50,
    brow: [
      192, 190, 188, 185, 182, 180, 178, 175, 173, 171, 170, 169, 169, 168, 168, 168, 168, 168, 169,
      170, 173, 176, 178,
    ],
    upper: [
      243, 246, 249, 250, 251, 252, 251, 247, 240, 235, 231, 227, 224, 222, 221, 221, 224, 228, 234,
      241, 249, 260, 264,
    ],
    lower: [
      243, 247, 252, 257, 263, 270, 277, 282, 284, 287, 289, 290, 290, 290, 288, 286, 284, 281, 279,
      276, 271, 267, 264,
    ],
  },
  {
    start: 390,
    brow: [154, 151, 147, 143, 139, 136, 131, 128, 124, 121, 120, 120, 121, 123, 125, 127, 129],
    upper: [245, 243, 221, 207, 196, 188, 183, 180, 178, 179, 181, 185, 189, 193, 194, 191, 189],
    lower: [245, 246, 248, 249, 250, 251, 251, 249, 247, 244, 240, 234, 226, 216, 204, 194, 189],
  },
];

function interpolate(points, t) {
  const i = Math.floor(t),
    u = t - i;
  const a = points[i],
    b = points[i + 1];
  const m = (b - (points[i - 1] ?? a)) / 2,
    n = ((points[i + 2] ?? b) - a) / 2;
  return a + u * (m + u * (3 * (b - a) - 2 * m - n + u * (2 * (a - b) + m + n)));
}
const columns = contours.flatMap(({ start, brow, upper, lower }) =>
  Array.from({ length: (upper.length - 1) * 10 }, (_, i) => {
    const t = (i + 0.5) / 10,
      from = interpolate(upper, t);
    return {
      x: start + i - 40,
      anchor: interpolate(brow, t) - 110,
      edge: from - 110,
      travel: Math.max(0, interpolate(lower, t) - from),
    };
  }),
);
const cache = new WeakMap();
function eyeSource(head) {
  const { width, height, x, y } = eyeTile;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  const accents = [];
  head.lidPaint?.(ctx, x * scale, y * scale, accents);
  const source = accents.length
    ? ctx.getImageData(0, 0, width, height)
    : head.map
        .getContext("2d")
        .getImageData(
          Math.round((x - head.bounds[0]) * scale),
          Math.round((y - head.bounds[1]) * scale),
          width,
          height,
        );
  const image = ctx.createImageData(width, height);
  // Each embellishment follows the center of the shade beneath it.
  const [offset, far] = head.eyeOffset ?? [0, 0];
  for (const fleck of accents) {
    fleck.x -= 40;
    fleck.y -= 110;
    const x = fleck.x - (fleck.x > 300 ? far : 0);
    const col = columns.find((c) => c.x === Math.floor(x));
    fleck.travel = col
      ? col.travel *
        Math.min(1, Math.max(0, (fleck.y - col.anchor) / (col.edge - col.anchor - lashBand(col))))
      : 0;
    fleck.y += offset;
  }
  return { ctx, source: source.data, image, amount: 0, accents };
}
const lashBand = ({ edge, anchor }) => Math.min(46, (edge - anchor) * 0.76);
export function blinkPatch(head, amount) {
  let tile = cache.get(head.map);
  if (!tile) {
    tile = eyeSource(head);
    cache.set(head.map, tile);
  }
  const { ctx, source, image, accents } = tile;
  if (tile.amount === amount) return ctx.canvas;
  tile.amount = amount;
  const out = image.data,
    stride = eyeTile.width * 4;
  out.fill(0);
  // Cover stationary copies in the original portrait, including tips
  // of sparkles that extend just above the moving crease.
  if (accents.length) {
    for (let y = 0; y < 90; y++) {
      const row = y * stride;
      // Stay inside the face, clear of the hair and transparent edges.
      out.set(source.subarray(row + 30 * 4, row + 498 * 4), row + 30 * 4);
    }
  }
  const [offset, far] = head.eyeOffset ?? [0, 0];
  for (const col of columns) {
    const x = col.x + (col.x > 300 ? far : 0),
      edge = col.edge + offset,
      anchor = col.anchor + offset,
      travel = col.travel;
    const drop = travel * amount;
    if (drop <= 0) continue;
    const end = edge + drop;
    // Extend the shadow between the crease and lashes. The last few
    // pixels move together so narrow strokes keep their original weight.
    const band = lashBand(col);
    const span = end - band - anchor;
    for (let y = Math.ceil(anchor); y < end; y++) {
      const t = Math.min(1, (y - anchor) / span);
      const from = y - drop * t;
      const row = Math.floor(from),
        blend = from - row;
      const dst = y * stride + 4 * x,
        a = row * stride + 4 * x;
      for (let c = 0; c < 3; c++)
        out[dst + c] = source[a + c] + (source[a + c + stride] - source[a + c]) * blend;
      out[dst + 3] = 255 * Math.min(1, end - y);
    }
  }
  ctx.putImageData(image, 0, 0);
  if (accents.length) {
    ctx.save();
    ctx.globalAlpha = head.accentOpacity;
    for (const fleck of accents) fleck.draw(ctx, fleck.x, fleck.y + fleck.travel * amount);
    ctx.restore();
  }
  return ctx.canvas;
}
