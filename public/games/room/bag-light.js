// Work in the original transparent crop. The opening in a handle and the
// empty corners of a heart-shaped purse should not count towards its size.
const cache = new WeakMap();
const clamp = (n, low, high) => Math.max(low, Math.min(n, high));

function surface(width, height) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  return canvas.getContext("2d", { willReadFrequently: true });
}

export function bagFit(rows, w, gripX) {
  const h = rows.length;
  const area = rows.reduce((a, b) => a + b, 0);
  // Measure the start of the solid panel from below the handle. A scallop
  // or pearl at the top can be much wider than either side of the strap.
  const widest = Math.max(...rows);
  let panel = rows.indexOf(widest);
  while (panel > 0 && rows[panel - 1] > widest * 0.48) panel--;
  const scale = Math.min(265 / w, 394 / h, Math.max(213 / w, Math.sqrt(38500 / area)));
  const split = Math.floor(panel * 0.8);
  const shorten = clamp(h * scale - 331, 0, split * scale * 0.36);
  return {
    width: w * scale,
    height: h * scale - shorten,
    grip: gripX * scale,
    split,
    handleHeight: split * scale - shorten,
  };
}

// On plain leather straps, follow the inside edge of the actual opening
// with a fine stitched seam. Keep pearl chains, metal and plush trims clear.
const leather = new Set([
  1, 4, 8, 10, 12, 14, 15, 20, 23, 26, 39, 41, 52, 53, 62, 64, 65, 66, 69, 70, 71, 72, 73, 74, 75,
  76, 77, 78, 81,
]);

function topstitch(g, item, src, w, fit) {
  if (!leather.has(Number(item.id.slice(4)))) return;
  const edge = [];
  const alpha = (x, y) => src[4 * (y * w + x) + 3];
  const start = Math.floor(fit.split * 0.9);
  for (let y = 0; y <= start; y++) {
    let left = item.gripX,
      right = left;
    while (left > 0 && alpha(left, y) < 150) left--;
    while (right < w - 1 && alpha(right, y) < 150) right++;
    if (left === 0 || right === w - 1 || right - left < 6) continue;
    edge.push([left, right, y]);
  }
  if (edge.length < 18) return;
  const path = new Path2D();
  const sy = fit.handleHeight / fit.split,
    sx = fit.width / w;
  for (const side of [0, 1]) {
    for (let j = 0; j < edge.length; j += 2) {
      const [, , y] = edge[j];
      const a = edge[Math.max(0, j - 2)][side],
        b = edge[j][side],
        c = edge[Math.min(edge.length - 1, j + 2)][side];
      const x = (a + 2 * b + c) * 0.25 * sx + (side ? 2.6 : -2.6);
      if (!j) path.moveTo(x, y * sy);
      else path.lineTo(x, y * sy);
    }
  }
  g.save();
  g.globalCompositeOperation = "source-atop";
  g.scale(2, 2);
  g.lineCap = "round";
  g.setLineDash([2.8, 3.1]);
  g.lineWidth = 1.32;
  g.strokeStyle = "rgba(51,13,22,.32)";
  g.stroke(path);
  g.translate(-0.35, -0.55);
  g.lineWidth = 0.82;
  g.strokeStyle = "rgba(255,244,215,.6)";
  g.stroke(path);
  g.restore();
}

// A small, alpha-weighted lighting pass brings out existing seams, embroidery,
// clasps and leather grain. Transparent pixels never supply a background color.
function finish(image, item) {
  if (cache.has(image)) return cache.get(image);
  const { width: w, height: h } = image;
  const base = surface(w, h);
  base.drawImage(image, 0, 0);
  const pixels = base.getImageData(0, 0, w, h);
  const src = pixels.data;
  const rows = new Float32Array(h);
  const light = new Float32Array(w * h);
  for (let j = 0; j < light.length; j++) {
    const p = j * 4;
    rows[Math.floor(j / w)] += src[p + 3] / 255;
    light[j] = (src[p] + 2 * src[p + 1] + src[p + 2]) / 4;
  }
  const fit = bagFit(rows, w, item.gripX);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const i = y * w + x,
        p = i * 4;
      if (!src[p + 3]) continue;
      let sum = 0,
        weight = 0;
      for (let v = Math.max(0, y - 2); v <= Math.min(h - 1, y + 2); v++) {
        for (let u = Math.max(0, x - 2); u <= Math.min(w - 1, x + 2); u++) {
          const j = v * w + u;
          const k = (3 - Math.abs(v - y)) * (3 - Math.abs(u - x)) * src[4 * j + 3];
          sum += k * light[j];
          weight += k;
        }
      }
      const value = light[i],
        mean = sum / weight;
      const contrast = clamp((value - mean) * 0.69, -12, 16);
      // A soft upper-left light and glancing rim are visible on dark satchels.
      // Roll off on light fabrics so white lace retains its pattern.
      const nx = x / w,
        ny = y / h;
      const edge = 1 - weight / (81 * 255);
      const rim = edge * (21 - 22 * ny - 9 * nx);
      const sheen = 12 * Math.exp(-(((nx + 0.37 * ny - 0.55) / 0.32) ** 2));
      const key = 3 + sheen - 10 * ny - 4 * nx + rim;
      const shade = contrast + key * (1 - value / 255) + clamp((value - mean) * 0.18, 0, 5);
      for (let ch = 0; ch < 3; ch++) {
        const channel = src[p + ch];
        src[p + ch] = channel + shade + (channel - value) * 0.058;
      }
    }
  base.putImageData(pixels, 0, 0);
  // Supersample the small designs. Compress only the free span of a tall
  // handle so the proportions of the artwork below its fittings stay intact.
  const g = surface(Math.round(fit.width * 2), Math.round(fit.height * 2));
  const { width, height } = g.canvas;
  const joint = Math.round((fit.handleHeight * height) / fit.height);
  g.imageSmoothingQuality = "high";
  if (joint) g.drawImage(base.canvas, 0, 0, w, fit.split, 0, 0, width, joint);
  g.drawImage(base.canvas, 0, fit.split, w, h - fit.split, 0, joint, width, height - joint);
  topstitch(g, item, src, w, fit);
  const result = { map: g.canvas, fit };
  cache.set(image, result);
  return result;
}

export function bagCard(image, item) {
  const { map } = finish(image, item);
  const g = surface(240, Math.round((240 * map.height) / map.width));
  g.imageSmoothingQuality = "high";
  g.drawImage(map, 0, 0, g.canvas.width, g.canvas.height);
  g.canvas.className = "bag-card";
  g.canvas.setAttribute("aria-hidden", "true");
  return g.canvas;
}

// Keep the shadow cast by the fingers off the wardrobe preview.
function withShadow({ map, fit }) {
  const worn = surface(map.width, map.height);
  worn.drawImage(map, 0, 0);
  worn.globalCompositeOperation = "source-atop";
  const center = fit.grip * 2;
  const shade = worn.createRadialGradient(center, 14, 4, center, 14, 42);
  shade.addColorStop(0, "rgba(45,7,19,.47)");
  shade.addColorStop(1, "rgba(45,7,19,0)");
  worn.fillStyle = shade;
  worn.fillRect(center - 43, 0, 86, 58);
  return worn.canvas;
}

export function carriedBag(image, item, hand) {
  const bag = finish(image, item);
  const { fit } = bag;
  const [x, y] = hand;
  bag.worn ??= withShadow(bag);
  // Center the same point on the handle beneath the thumb in every pose.
  return {
    kind: "bags",
    id: item.id,
    map: bag.worn,
    bounds: [x - fit.grip, y - 5, fit.width, fit.height],
  };
}
