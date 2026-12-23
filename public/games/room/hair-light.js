// Shade a cut once in its own coordinates. Both renderers then move a single
// texture, so fine highlights stay on their locks during blinks and poses.
const unit = (x) => Math.max(0, Math.min(1, x));

function surface(w, h) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return c.getContext("2d", { willReadFrequently: true });
}

// Estimate strand direction from the painted ridges, including curved locks.
// Average the local gradient tensor so opposing sides of a highlight agree.
function grain(light, w, h) {
  const pitch = 4;
  const cols = Math.ceil(w / pitch);
  const dx = new Float32Array(cols * Math.ceil(h / pitch));
  const dy = new Float32Array(dx.length);
  for (let j = 0; j < dx.length; j++) {
    const cx = (j % cols) * pitch + 2, cy = Math.floor(j / cols) * pitch + 2;
    let u = 0, v = 0, power = 0;
    for (let y = Math.max(1, cy - 5); y <= Math.min(cy + 5, h - 2); y += 2) {
      for (let x = Math.max(1, cx - 5); x <= Math.min(cx + 5, w - 2); x += 2) {
        const p = y * w + x;
        const a = light[p + 1] - light[p - 1], b = light[p + w] - light[p - w];
        const k = 1 / (10 + (x - cx) ** 2 + (y - cy) ** 2);
        u += (b * b - a * a) * k;
        v -= 2 * a * b * k;
        power += (a * a + b * b) * k;
      }
    }
    if (u * u + v * v < 0.12 * power * power || power < 8) continue;
    const angle = Math.atan2(v, u) * 0.5;
    dx[j] = Math.cos(angle);
    dy[j] = Math.sin(angle);
  }
  return { dx, dy, at: (x, y) => Math.floor(y / pitch) * cols + Math.floor(x / pitch) };
}

function strands(g, light, pixels, w, h, cut) {
  const { dx, dy, at } = grain(light, w, h);
  // The same paths are used for every shade of a cut.
  let seed = cut + 43;
  const random = () => ((seed = Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
  const paths = [new Path2D(), new Path2D(), new Path2D()];
  for (let i = 0; i < w * h / 22; i++) {
    const x = random() * w, y = random() * h;
    const p = Math.floor(y) * w + Math.floor(x);
    if (pixels[p * 4 + 3] < 224 || light[p] < 14) continue;
    const path = paths[random() < 0.53 ? 0 : light[p] < 68 ? 1 : 2];
    const start = at(x, y);
    const steps = 2 + Math.floor(random() * 6);
    for (const sign of [-1, 1]) {
      let vx = dx[start] * sign, vy = dy[start] * sign;
      let a = x, b = y;
      path.moveTo(x, y);
      for (let n = 0; n < steps; n++) {
        const j = at(a, b);
        const dot = dx[j] * vx + dy[j] * vy;
        if (Math.abs(dot) < 0.76) break;
        const k = dot < 0 ? -0.48 : 0.48;
        vx = 0.52 * vx + k * dx[j];
        vy = 0.52 * vy + k * dy[j];
        a += 2.4 * vx;
        b += 2.4 * vy;
        if (a < 1 || b < 1 || a >= w - 1 || b >= h - 1) break;
        path.lineTo(a, b);
      }
    }
  }
  g.globalCompositeOperation = "source-atop";
  g.lineWidth = 0.52;
  g.lineCap = "round";
  const inks = ["#260e2622", "#ffedf016", "#fff5d939"];
  paths.forEach((path, i) => {
    g.strokeStyle = inks[i];
    g.stroke(path);
  });
}

// Smooth the stepped cutouts around the fringe. Paths are local to each
// trimmed front layer, shared across the six shades.
const hairlines = {
  "02": "M86 131Q108 116 116 91L115 101Q126 98 130 85L129 99Q146 104 164 99L164 85L171 110L175 98L183 116V139H86Z",
  "03": "M89 136Q112 122 120 104L119 114L130 100L138 112Q151 117 167 115L168 100L175 118L193 116V141H89Z",
  "10": "M143 129C150 97 181 72 212 77Q233 70 236 96L229 127Z",
  "54": "M117 158L138 153L138 144L145 152L159 150L162 140L166 146Q174 148 181 145L183 137L188 146L199 144L201 138L207 148L224 150V170H117Z",
  "56": "M93 121L107 106Q129 100 134 91L140 97Q154 100 165 96L169 88L178 100L191 99L195 117V128H93Z",
};

function texture(image, item, rear = false) {
  const w = image.width, h = image.height;
  const base = surface(w, h);
  base.drawImage(image, 0, 0);
  // These waist-length cuts have gaps where the hands were in the source
  // pose. Continue the adjacent locks underneath before animating the arms.
  if (rear && [11, 69, 76].includes(item.cut + 1)) {
    base.save();
    base.globalCompositeOperation = "destination-over";
    const [x, y] = item.back;
    base.translate(-x, -y);
    base.clip(new Path2D(item.cut + 1 === 69
      ? "M525 622Q607 643 619 711Q613 762 552 799Z"
      : "M142 670L228 665L217 803Q163 796 142 670ZM512 630L574 647Q612 705 578 785L522 785Z"));
    base.drawImage(image, x - 54, y);
    base.drawImage(image, x + 74, y);
    base.restore();
  }
  const path = !rear && hairlines[String(item.cut + 1).padStart(2, "0")];
  if (path) {
    base.globalCompositeOperation = "destination-out";
    base.fill(new Path2D(path));
  }
  const raw = base.getImageData(0, 0, w, h);
  const src = raw.data;
  const light = new Float32Array(w * h);
  for (let j = 0, p = 0; j < light.length; j++, p += 4) {
    light[j] = (src[p] + 2 * src[p + 1] + src[p + 2]) * 0.25;
  }
  // A soft coverage field smooths the cutout independently of the ink.
  // Push the edge toward the local strand color to remove pale matte pixels.
  const filtered = new ImageData(w, h);
  const dst = filtered.data;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const j = y * w + x, p = j * 4;
      let sum = 0, r = 0, green = 0, b = 0;
      for (let yy = Math.max(0, y - 1); yy <= Math.min(h - 1, y + 1); yy++) {
        for (let xx = Math.max(0, x - 1); xx <= Math.min(w - 1, x + 1); xx++) {
          const q = 4 * (yy * w + xx);
          const weight = src[q + 3] * (xx === x ? 2 : 1) * (yy === y ? 2 : 1);
          sum += weight;
          r += src[q] * weight;
          green += src[q + 1] * weight;
          b += src[q + 2] * weight;
        }
      }
      if (!sum) continue;
      r /= sum;
      green /= sum;
      b /= sum;
      const coverage = sum / 16;
      const average = (r + 2 * green + b) * 0.25;
      const inner = unit((coverage - 110) / 130);
      const luma = average + inner * (light[j] - average);
      const edge = Math.min(0.98, coverage / 255);
      const relief = Math.max(-14, Math.min(14, (light[j] - average) * 1.18)) * inner;
      const sheen = unit((luma - 24) / 137) * unit((255 - luma) / 78);
      const gain = (0.85 + 0.15 * edge) * (item.shade === 0 ? 1.12 : 1);
      const shine = 13 * sheen + relief;
      dst[p] = (r + inner * (src[p] - r)) * gain + shine + 3;
      dst[p + 1] = (green + inner * (src[p + 1] - green)) * gain + shine * 0.94;
      dst[p + 2] = (b + inner * (src[p + 2] - b)) * gain + shine * 0.87 + 3;
      dst[p + 3] = coverage;
    }
  }
  base.putImageData(filtered, 0, 0);
  const scale = rear ? 1 : w * h > 155000 ? 2 : 3;
  const g = surface(w * scale, h * scale);
  g.scale(scale, scale);
  g.imageSmoothingQuality = "high";
  g.drawImage(base.canvas, 0, 0);
  const ink = g.getImageData(0, 0, g.canvas.width, g.canvas.height);
  const data = ink.data;
  for (let i = 3; i < data.length; i += 4) {
    const t = unit((data[i] - 69) / 107);
    data[i] = 255 * t * t * (3 - 2 * t);
  }
  g.putImageData(ink, 0, 0);
  strands(g, light, src, w, h, item.cut);
  return g.canvas;
}

let lastImage, lastLayers;
export function litHair(item, { front, back, lining }) {
  const { map: image, bounds } = front;
  if (image === lastImage) return lastLayers;
  const ink = texture(image, item);
  // Blur at the source resolution. The shadow is intentionally much softer
  // than the strands, and never needs supersampling.
  const pad = 12;
  const shadow = surface(image.width + pad * 2, image.height + pad * 2);
  shadow.shadowOffsetX = shadow.canvas.width;
  shadow.shadowColor = "rgba(58,16,28,.32)";
  shadow.shadowBlur = 5;
  shadow.shadowOffsetY = 3.1;
  shadow.drawImage(image, pad - shadow.canvas.width, pad);
  const scale = image.width / bounds[2];
  if (back) {
    // Exclude continuations of the same locks from the shadow.
    shadow.globalCompositeOperation = "destination-out";
    shadow.shadowColor = "transparent";
    shadow.translate(pad - bounds[0] * scale, pad - bounds[1] * scale);
    shadow.scale(scale, scale);
    shadow.drawImage(back.map, ...back.bounds);
    back.map = texture(back.map, item, true);
  }
  const factor = ink.width / image.width;
  const g = surface(shadow.canvas.width * factor, shadow.canvas.height * factor);
  g.drawImage(shadow.canvas, 0, 0, g.canvas.width, g.canvas.height);
  g.drawImage(ink, pad * factor, pad * factor);
  const border = pad / scale;
  front.map = g.canvas;
  front.bounds = [bounds[0] - border, bounds[1] - border, bounds[2] + 2 * border, bounds[3] + 2 * border];
  lastImage = image;
  lastLayers = { front, back, lining };
  return lastLayers;
}
