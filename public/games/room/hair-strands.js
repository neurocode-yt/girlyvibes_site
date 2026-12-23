// Build small independent ribbons from the silhouette of each painted layer.
// Sample once when equipping a cut. No pixel reads are needed during animation.
const cache = new WeakMap();
export function strandsFor(part) {
  if (part.kind !== "hair" || !part.id) return null;
  if (cache.has(part.map)) return cache.get(part.map);
  const [x0, y0, width, height] = part.bounds;
  const g = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
  const w = (g.canvas.width = Math.ceil(width / 2));
  const h = (g.canvas.height = Math.ceil(height / 2));
  g.drawImage(part.map, 0, 0, w, h);
  const data = g.getImageData(0, 0, w, h).data;
  const hairs = [];
  let seed = 347 * Number(part.id.split("-")[1]);
  const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const segments = 16;
  for (const side of [-1, 1]) {
    const edge = [];
    for (let y = 0; y < h; y++) {
      let x = side < 0 ? 0 : w - 1;
      while (x >= 0 && x < w && data[4 * (y * w + x) + 3] < 195) x -= side;
      edge.push(x < 0 || x >= w ? NaN : x);
    }
    for (let a = 4; a < h - 14; a += 7 + Math.floor(random() * 13)) {
      const root = edge[a];
      const y = y0 + (a * height) / h;
      if (
        !Number.isFinite(root) ||
        y < 38 ||
        (x0 + (root * width) / w - 470) * side < (y > 335 ? 45 : 98)
      )
        continue;
      let end = Math.min(h - 2, a + 16 + Math.floor(random() * 42));
      // Break at silhouette jumps, gaps and the edge of the cropped layer.
      for (let j = a + 1; j <= end; j++) {
        if (!Number.isFinite(edge[j]) || Math.abs(edge[j] - edge[j - 1]) > 3) {
          end = j - 1;
          break;
        }
      }
      if (end - a < 13) continue;
      const pixel = 4 * (a * w + root - side * 2);
      if (data[pixel + 3] < 215) continue;
      const rgb = [0, 1, 2].map((k) => Math.round(0.79 * data[pixel + k]));
      const count = random() < 0.52 ? 2 : 1;
      for (let n = 0; n < count; n++) {
        const phase = random() * 6.28;
        const free = random() < 0.45;
        const arc = (2.5 + random() * 6) * (y < 135 ? 0.65 : 1);
        const points = [];
        for (let j = 0; j <= segments; j++) {
          const u = j / segments;
          const row = a + (end - a) * u,
            r = Math.floor(row);
          // Smooth the sampled contour, taper into the paint at the root.
          const at = (q) => edge[Math.max(a, Math.min(end, q))];
          const smooth = (q) =>
            (at(q - 2) + 2 * at(q - 1) + 3 * at(q) + 2 * at(q + 1) + at(q + 2)) / 9;
          const col = smooth(r) * (1 - row + r) + smooth(r + 1) * (row - r);
          const curve = free ? Math.sin(u * 1.93) : Math.sin(u * Math.PI);
          const offset = -3 + (arc + 3 + 1.6 * Math.sin(6 * u + phase)) * curve;
          points.push({
            x: x0 + ((col + 0.5) * width) / w + side * offset,
            y: y0 + ((row + 0.5) * height) / h,
            weight: curve * u,
            alpha: Math.sin(Math.PI * u) ** 0.55 * (1 - 0.46 * u),
          });
        }
        hairs.push({ points, rgb, phase, side, span: ((end - a) * height) / h, strength: 1 });
      }
    }
  }
  // Follow ridges within the painted locks as well as the silhouette.
  // Each path starts on a highlight or parting, then follows its tangent
  // down the lock. Stop before leaving the paint or crossing a sharp turn.
  const value = (x, y) => {
    const i = 4 * (y * w + x);
    return (data[i] + 2 * data[i + 1] + data[i + 2]) * 0.25;
  };
  for (let n = 0; n < Math.min(1350, (w * h) / 64); n++) {
    const a = 4 + Math.floor(random() * (w - 8)),
      b = Math.floor(random() * (h - 38));
    if (data[4 * (b * w + a) + 3] < 248 || y0 + (b * height) / h < 45) continue;
    const ridge = value(a, b) - (value(a - 3, b) + value(a + 3, b)) * 0.5;
    if (Math.abs(ridge) < 11) continue;
    const side = Math.sign(ridge);
    let col = a;
    const trace = [a];
    for (let j = 1; j <= segments; j++) {
      const row = b + j * 2;
      if (col < 5 || col >= w - 5 || data[4 * (row * w + col) + 3] < 245) break;
      let best = -Infinity,
        next = col;
      for (let q = col - 2; q <= col + 2; q++) {
        const score = side * value(q, row) - 4 * Math.abs(q - col);
        if (score > best) {
          best = score;
          next = q;
        }
      }
      if (data[4 * (row * w + next) + 3] < 245) break;
      col = next;
      trace.push(col);
    }
    if (trace.length !== segments + 1) continue;
    const points = trace.map((v, j) => {
      const u = j / segments;
      const smoothed = ((trace[j - 1] ?? v) + 2 * v + (trace[j + 1] ?? v)) / 4;
      return {
        x: x0 + ((smoothed + 0.5) * width) / w,
        y: y0 + ((b + j * 2 + 0.5) * height) / h,
        weight: Math.sin(Math.PI * u),
        alpha: 0.18 * Math.sin(Math.PI * u),
      };
    });
    const rgb = side > 0 ? [255, 237, 213] : [34, 12, 29];
    hairs.push({ points, rgb, phase: random() * 6.28, side, span: 64, strength: 0.32 });
  }
  // Resolve the motion along the curve's normal. On a curling lock this
  // lets the tips rise and fall as well as moving across the silhouette.
  for (const hair of hairs) {
    const pts = hair.points;
    for (let i = 0; i < pts.length; i++) {
      const a = pts[Math.max(i - 2, 0)],
        b = pts[Math.min(i + 2, segments)];
      const length = Math.hypot(b.x - a.x, b.y - a.y);
      const u = i / segments;
      const point = pts[i];
      point.nx = (b.y - a.y) / length;
      point.ny = (a.x - b.x) / length;
      point.ripple = point.weight * Math.sin(u * 3.7);
      point.taper = 1 - 0.55 * u * u;
    }
  }
  const result = { hairs, vertices: new Float32Array(hairs.length * ((segments + 1) * 2 + 2) * 6) };
  cache.set(part.map, result);
  return result;
}

// Separate flyaways respond faster than the mass underneath. The extra
// deflection vanishes at the root. Closed loops return to their lock.
function tip(hair, motion, t) {
  const { points, phase, span, side } = hair;
  const p = points.at(-1),
    root = points[0];
  const follow = motion.sample(p.x, p.y) - motion.sample(root.x, root.y);
  const vertical = motion.sample(p.x, p.y, 1) - motion.sample(root.x, root.y, 1);
  return (
    hair.strength *
    (0.64 * follow +
      0.27 * vertical * p.ny +
      (3.6 * Math.sin(3.8 * t + phase) +
        2.2 * Math.sin(6.7 * t + 1.7 * phase) +
        1.2 * side * Math.sin(8.9 * t + phase)) *
        Math.min(1, span / 72))
  );
}

// One strip per layer, joined with degenerate triangles. Keep a minimum
// width on small screens and reduce opacity to match subpixel coverage.
export function ribbons(bundle, motion, scale) {
  const { hairs, vertices } = bundle;
  let i = 0;
  const half = Math.max(0.66, 0.78 / scale);
  const opacity = 0.46 / half;
  for (const hair of hairs) {
    const [r, g, b] = hair.rgb;
    const swing = tip(hair, motion, motion.time);
    const ripple = hair.strength * 2.1 * Math.sin(motion.time * 5.3 + hair.phase);
    const last = hair.points.length - 1;
    for (let j = 0; j <= last; j++) {
      const p = hair.points[j];
      const offset = p.weight * swing + p.ripple * ripple;
      const alpha = p.alpha * opacity;
      for (let k = j === 0 ? -1 : 0; k <= (j === last ? 2 : 1); k++) {
        const side = offset + (k > 0 ? half : -half) * p.taper;
        vertices[i++] = p.x + p.nx * side;
        vertices[i++] = p.y + p.ny * side;
        vertices[i++] = r / 255;
        vertices[i++] = g / 255;
        vertices[i++] = b / 255;
        vertices[i++] = alpha;
      }
    }
  }
  return vertices;
}

// Canvas fallback: resample horizontal bands into an integer-pixel surface.
// Fractional destinations would show transparent seams between strips.
export function softwareHair(part) {
  const bundle = strandsFor(part);
  const [x, y, w, h] = part.bounds;
  const surface = document.createElement("canvas");
  const res = Math.min(1.8, part.map.width / w);
  const pad = Math.ceil(150 * res);
  const width = Math.round(w * res),
    height = Math.round(h * res);
  surface.width = width + 2 * pad;
  surface.height = height + 2 * pad;
  const ctx = surface.getContext("2d");
  return (g, motion, tilt) => {
    ctx.clearRect(0, 0, surface.width, surface.height);
    const step = Math.max(3, Math.round(4 * res));
    // Use a common spine for front and back strips. Compensate for the
    // rigid head transform below the shoulders to let long hair hang down.
    const shiftAt = (py) =>
      motion.sample(470, py) - 72 * Math.tanh((Math.max(0, py - 346) * Math.sin(tilt)) / 72);
    const offset = (row, d) => {
      const py = y + (row * h) / height;
      return res * (d ? motion.sample(470, py, 1) : shiftAt(py));
    };
    let top = pad + Math.round(offset(0, 1));
    for (let row = 0; row < height; row += step) {
      const end = Math.min(height, row + step);
      const bottom = end + pad + Math.round(offset(end, 1));
      const shift = offset((row + end) / 2, 0);
      ctx.drawImage(
        part.map,
        0,
        (row / height) * part.map.height,
        part.map.width,
        ((end - row) / height) * part.map.height,
        pad + shift,
        top,
        width,
        bottom - top,
      );
      top = bottom;
    }
    g.drawImage(surface, x - pad / res, y - pad / res, surface.width / res, surface.height / res);
    if (!bundle) return;
    g.lineWidth = 1.05;
    for (const hair of bundle.hairs) {
      const swing = tip(hair, motion, motion.time);
      const ripple = hair.strength * 2.1 * Math.sin(motion.time * 5.3 + hair.phase);
      g.strokeStyle = "rgba(" + hair.rgb.join(",") + (hair.strength === 1 ? ",.35)" : ",.053)");
      g.beginPath();
      for (const p of hair.points) {
        const offset = p.weight * swing + p.ripple * ripple;
        g.lineTo(
          p.x + shiftAt(p.y) + offset * p.nx,
          p.y + motion.sample(470, p.y, 1) + offset * p.ny,
        );
      }
      g.stroke();
    }
  };
}
