// Rasterize the underside of the actual head in the x-z plane. The skin
// at the top of the neck follows the jaw even when the head is tilted.
const size = 153,
  half = 76;
const clamp = (t) => Math.max(0, Math.min(1, t));
const bell = (x, m, w) => Math.exp(-(((x - m) / w) ** 2));
let floor;
export function fitNeck(points, indices, count) {
  if (floor) return;
  floor = new Float32Array(size * size);
  for (let i = 0; i < count; i += 3) {
    const a = indices[i] * 16,
      b = indices[i + 1] * 16,
      c = indices[i + 2] * 16;
    const y = 836 - points[a + 1];
    if (y < 188) continue;
    const x = points[a] + half - 5.5,
      z = points[a + 2] + half;
    const dx = points[b] - points[a],
      dz = points[b + 2] - points[a + 2];
    const ex = points[c] - points[a],
      ez = points[c + 2] - points[a + 2];
    const area = dx * ez - ex * dz;
    if (Math.abs(area) < 1e-6) continue;
    const x0 = Math.max(0, Math.ceil(x + Math.min(0, dx, ex))),
      x1 = Math.min(size - 1, x + Math.max(0, dx, ex));
    const z0 = Math.max(0, Math.ceil(z + Math.min(0, dz, ez))),
      z1 = Math.min(size - 1, z + Math.max(0, dz, ez));
    for (let j = z0; j <= z1; j++)
      for (let k = x0; k <= x1; k++) {
        const u = ((k - x) * ez - (j - z) * ex) / area,
          v = (dx * (j - z) - dz * (k - x)) / area;
        if (u < -0.0001 || v < -0.0001 || u + v > 1.0001) continue;
        const h = y + u * (points[a + 1] - points[b + 1]) + v * (points[a + 1] - points[c + 1]);
        floor[j * size + k] = Math.max(floor[j * size + k], h);
      }
  }
}
function jaw(x, z) {
  const i = Math.floor(x),
    j = Math.floor(z),
    u = x - i,
    v = z - j;
  const a = (j + half) * size + i + half;
  return (
    (floor[a] * (1 - u) + floor[a + 1] * u) * (1 - v) +
    (floor[a + size] * (1 - u) + floor[a + size + 1] * u) * v
  );
}

export function torso(v, s, c) {
  const y = v.y;
  if (y < 327) {
    const t = clamp((y - 239) / 88),
      r = 41 + 23 * (1 - t) ** 3;
    const x = s * r,
      z = c * r;
    const underside = jaw(x, z);
    v.x = 476 + x;
    v.z = z;
    v.y = underside + (327 - underside) * t ** 3 - 1.35 * (1 - t) ** 5;
  }
  // Sternocleidomastoid, trapezius, clavicles and the hollow at the throat.
  const h = v.y,
    ax = Math.abs(v.x - 476),
    front = Math.max(0, c),
    back = Math.max(0, -c);
  const tendon = bell(ax, 32 - 0.287 * (h - 306), 7) * bell(h, 337, 30);
  const notch = bell(ax, 0, 11) * bell(h, 378, 9);
  const bone = bell(h, 383 - 0.169 * ax + 3 * Math.sin(0.054 * ax), 4.1) * bell(ax, 54, 48);
  const hollow = bell(h, 369 - 0.092 * ax, 9) * bell(ax, 57, 35);
  v.z +=
    front *
    (2.7 * tendon +
      2.2 * bone -
      3.7 * notch -
      3.2 * hollow +
      1.7 * bell(ax, 0, 8) * bell(h, 334, 8));
  v.z +=
    back * (3.1 * bell(ax, 0, 7) * bell(h, 390, 47) - 3.2 * bell(ax, 55, 27) * bell(h, 402, 29));
  v.u = v.x - s * clamp((h - 330) / 50) * 9;
  v.v = h + 12 * bell(h, 361, 14);
  v.detailY = 1;
}
// Central differences follow the actual sculpted sections. The three
// unused skin texture coordinates hold smooth object-space normals.
export function skinNormals(data, start, steps, N) {
  for (let j = 0; j <= steps; j++)
    for (let i = 0; i < N; i++) {
      const at = (start + j * N + i) * 16;
      const a = i ? at - 16 : at + (N - 1) * 16,
        b = i < N - 1 ? at + 16 : at - (N - 1) * 16;
      const top = j ? at - N * 16 : at,
        bottom = j < steps ? at + N * 16 : at;
      const dx = data[b] - data[a],
        dy = data[b + 1] - data[a + 1],
        dz = data[b + 2] - data[a + 2];
      const ux = data[top] - data[bottom],
        uy = data[top + 1] - data[bottom + 1],
        uz = data[top + 2] - data[bottom + 2];
      const x = dy * uz - dz * uy,
        y = dz * ux - dx * uz,
        z = dx * uy - dy * ux;
      const norm = Math.hypot(x, y, z) || 1;
      data[at + 3] = x / norm;
      data[at + 4] = y / norm;
      data[at + 5] = z / norm;
    }
}
