// The two studios share the same 2941 x 5225 portrait. Only these pixels
// need a new transparent layer, before the head is posed or blinked.
export const lensX = 1368,
  lensY = 562;
const width = 372,
  height = 128;
const colors = [
  ["natural", "Original", "الأصلية", "fff1df"],
  ["pink-rose", "Pink Rose", "وردي ناعم", "ffe2ee", "331739 87316f ee639c ffc5dd"],
  ["ice-blue", "Ice Blue", "أزرق ثلجي", "dcedff", "142443 305892 69aeef c6f6ff"],
  ["emerald", "Emerald", "زمردي", "daf7ef", "052f40 006965 30c6a6 a8ffe5"],
  ["amethyst", "Amethyst", "جمشت", "efe1ff", "261639 682f99 a778fa e6caff"],
  ["hazel-green", "Hazel Green", "عسلي أخضر", "f8f0d3", "262419 677530 cca247 ffe2a1"],
  ["galaxy-purple", "Galaxy Purple", "بنفسجي كوني", "e5e2ff", "100e38 40248d 636af0 c5b5ff"],
  ["onyx-black", "Onyx Black", "أسود عقيق", "eae9f2", "101017 262635 525566 b5bac9"],
  ["honey", "Honey Amber", "عسلي ذهبي", "ffedcd", "37190d 954319 e99326 ffd476"],
  ["lagoon", "Lagoon", "فيروزي", "daf6fb", "06283f 036381 2dc8dd 9bf8fa"],
  ["peach", "Peach Glow", "خوخي", "ffe5db", "40152f 94294b ff7967 ffd9b4"],
  ["moon", "Moon Silver", "فضي قمري", "e7ecfa", "232239 56597a a2b0d4 ebf9ff"],
];
export function lensChoices(tr) {
  return colors.map(([id, en, ar, tile, stops]) => ({
    group: "lenses",
    id: "lens-" + id,
    name: tr(en, ar),
    tile: "#" + tile,
    palette: stops
      ?.split(" ")
      .map((hex) => [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16))),
  }));
}

// Visible iris contours in the five original previews. In particular,
// the lower lid of the farther eye cuts across the iris at a different
// height on each drawing. Never put lens color on the whites or liner.
const eyes = {
  "skin-1": [
    [177, 137, "M138 128 Q173 107 208 115 Q224 137 205 167 Q185 174 163 173 Q136 166 138 128Z"],
    [450, 99, "M414 109 Q434 77 476 73 Q497 101 473 130 Q452 134 429 131 Q417 126 414 109Z"],
  ],
  "skin-2": [
    [177, 134, "M138 124 Q174 103 208 111 Q224 135 205 163 Q183 171 163 169 Q136 162 138 124Z"],
    [450, 96, "M414 106 Q434 74 476 70 Q497 98 473 127 Q452 131 429 128 Q417 123 414 106Z"],
  ],
  "skin-3": [
    [177, 134, "M138 124 Q174 103 208 111 Q224 135 205 163 Q183 171 163 169 Q136 162 138 124Z"],
    [450, 96, "M414 106 Q434 74 476 70 Q497 98 473 127 Q452 131 429 128 Q417 123 414 106Z"],
  ],
  "skin-4": [
    [177, 136, "M138 127 Q173 106 208 114 Q224 136 205 166 Q185 174 163 172 Q136 165 138 127Z"],
    [453, 98, "M417 108 Q437 76 479 72 Q500 100 476 129 Q455 133 432 130 Q420 125 417 108Z"],
  ],
  "skin-5": [
    [177, 135, "M138 125 Q174 104 208 112 Q224 136 205 164 Q183 172 163 170 Q136 163 138 125Z"],
    [450, 97, "M414 106 Q434 74 476 70 Q497 98 473 127 Q452 131 429 128 Q417 123 414 106Z"],
  ],
};
function surface(w, h) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return c.getContext("2d");
}
const clamp = (v) => Math.min(1, Math.max(0, v));
const masks = new WeakMap();
function irisMap(image, tone) {
  if (masks.has(image)) return masks.get(image);
  const g = surface(width, height);
  g.drawImage(image, -lensX, -lensY);
  const original = g.getImageData(0, 0, width, height).data;
  g.clearRect(0, 0, width, height);
  g.translate(-128, -52);
  for (const [, , path] of eyes[tone.id]) g.fill(new Path2D(path));
  const mask = g.getImageData(0, 0, width, height).data;
  const pixels = [];
  for (let i = 0; i < original.length; i += 4) {
    if (!mask[i + 3]) continue;
    const [r, green, b] = [original[i], original[i + 1], original[i + 2]];
    // Protect the dark pupil and the existing reflected light.
    const opacity = clamp((r - 23) / 35) * clamp((r - b - 3) / 17) * clamp((224 - b) / 48);
    if (!opacity) continue;
    const x = ((i / 4) % width) + 128,
      y = Math.floor(i / 4 / width) + 52;
    const [cx, cy] = eyes[tone.id][x < 300 ? 0 : 1];
    const u = (x - cx) / 40,
      v = (y - cy) / 38,
      angle = Math.atan2(v, u);
    const radius = Math.hypot(u, v);
    const threads =
      0.026 * Math.sin(47 * angle + radius * 3) + 0.019 * Math.cos(93 * angle - radius * 2);
    const light = clamp(
      ((r + green) / 435) * 0.63 + 0.29 * (v + 0.55) + threads - 0.27 * clamp((radius - 0.76) * 5),
    );
    // Keep the reflected light consistent between both eyes. Small pearly
    // glints sit in the lower band, well away from the existing catchlights.
    const glow = (x, y, r) => clamp(1 - Math.hypot(u - x, v - y) / r);
    const shine = Math.max(
      glow(-0.62, 0.33, 0.11),
      glow(0.52, 0.36, 0.075),
      glow(-0.44, 0.56, 0.05),
      glow(0.75, 0.06, 0.05),
      glow(0.29, 0.69, 0.07),
      glow(0.02, 0.7, 0.28) * 0.38,
    );
    pixels.push([i, mask[i + 3] * opacity, light * 3, shine]);
  }
  masks.set(image, pixels);
  return pixels;
}
export function lensLayer(image, tone, item) {
  if (!item?.palette) return null;
  const g = surface(width, height);
  const data = g.createImageData(width, height);
  const intensity = [
    "lens-pink-rose",
    "lens-galaxy-purple",
    "lens-amethyst",
    "lens-ice-blue",
    "lens-peach",
  ].includes(item.id)
    ? 0.95
    : 0.42;
  for (const [i, alpha, value, shine] of irisMap(image, tone)) {
    const step = Math.min(2, Math.floor(value));
    const a = item.palette[step],
      b = item.palette[step + 1];
    for (let c = 0; c < 3; c++) {
      const pigment = a[c] + (b[c] - a[c]) * (value - step);
      data.data[i + c] = pigment + (255 - pigment) * shine * intensity;
    }
    data.data[i + 3] = alpha;
  }
  g.putImageData(data, 0, 0);
  return g.canvas;
}
export function lensCard(image, tone, item) {
  const g = surface(228, 124);
  g.drawImage(image, -1286, -584);
  const overlay = lensLayer(image, tone, item);
  if (overlay) g.drawImage(overlay, lensX - 1286, lensY - 584);
  g.canvas.className = "lens-card";
  g.canvas.setAttribute("aria-hidden", "true");
  return g.canvas;
}
