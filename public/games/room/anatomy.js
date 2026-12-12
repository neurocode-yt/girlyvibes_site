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
      r = 41 + 23 * (1 - t) ** 2.55;
    const x = s * r,
      z = c * r;
    const underside = jaw(x, z);
    v.x = 476 + x;
    v.z = z;
    v.y = underside + (327 - underside) * t ** 2.55 - 0.68 * (1 - t) ** 5;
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

// The palm shares rings with the forearm, including during wrist rotation.
// Each digit starts inside the palm, then bends at two separate joints.
export function armAndHand(loft, skin, rig, arm, covered) {
  const right = rig === 3;
  const palm = right
    ? [
        [854, 710, 771, 22, 27],
        [870, 720, 791, 20, 31],
        [886, 730, 800, 18, 34],
        [899, 740, 803, 15, 36],
        [907, 749, 794, 10, 36],
        [911, 759, 787, 4, 36],
      ]
    : [
        [858, 233, 285, 21, 27],
        [875, 222, 285, 21, 31],
        [893, 214, 284, 19, 34],
        [908, 209, 280, 16, 36],
        [918, 214, 274, 10, 37],
        [924, 233, 262, 4, 37],
      ];
  const forearm = covered
    ? arm.slice(-2).map(([y, l, r, d, z]) => [y, l + 3, r - 3, d - 4, z])
    : arm;
  loft(
    [...forearm, ...palm],
    skin,
    rig,
    (v, s, c) => {
      const y = v.y;
      const deltoid = bell(y, 430, 45);
      const muscle = bell(y, 510, 55);
      const elbow = bell(y, 621, 26);
      const tendon = bell(y, 686, 68);
      v.z += c * (deltoid * 2.8 + muscle * 2.2 - 1.7 * elbow + 1.2 * tendon);
      v.z -= 4.8 * elbow;
      v.z += Math.max(0, c) * bell(y, 787, 62) * Math.cos(s * 9) * 0.86;
      v.x += s * (1.4 * bell(y, 828, 8) + 1.9 * deltoid);
      const knuckle = bell(y, right ? 897 : 908, 17) * Math.max(0, c);
      v.z += knuckle * 1.6 * Math.cos(s * 12);
      v.detailY = 2;
    },
    64,
    2,
  );

  function digit(profile, thumb) {
    const begin = profile[0][0],
      length = profile.at(-1)[0] - begin;
    loft(
      profile,
      skin,
      rig,
      (v, s, c) => {
        const t = (v.y - begin) / length;
        const bump = bell(t, 0.51, 0.094) + 0.66 * bell(t, 0.78, 0.08);
        v.z += c * bump * 0.51;
        v.x += s * bump * 0.37;
        v.detailX = t;
        v.detailY = thumb ? 4 : 3;
      },
      32,
      1.35,
    );
  }
  for (let j = 0; j < 4; j++) {
    const f = right ? 3 - j : j;
    const x = right ? 746 + 15.3 * j : 216 + 17.6 * j;
    const y = right ? 885 : 895;
    const length = (right ? 0.9 : 1) * [66, 79, 85, 79][f];
    const width = (right ? 0.94 : 1) * [7.4, 8.1, 8.8, 8.4][f];
    const angle = right ? [14, 17, 19, 21][j] : [-4, -2, 0, 3][j];
    const curve = right ? 12 : 7;
    const profile = [
      [0, 0.59, 0],
      [0.18, 0.99, 0.1],
      [0.34, 1.02, 0.23],
      [0.54, 0.93, 0.49],
      [0.72, 0.84, 0.73],
      [0.86, 0.83, 0.89],
      [0.94, 0.73, 0.98],
      [0.985, 0.41, 1],
      [1, 0.11, 1],
    ].map(([t, w, q]) => {
      const center =
        x + (right ? -10 : 6) * (1 - t) ** 3 + angle * q - (right ? 1 : -1) * curve * t ** 4;
      const z =
        34 + 10 * Math.sin(t * 2.42) - [6, 9, 12, 9][f] * t ** 3 + 0.65 * f - 3 * bell(t, 0, 0.24);
      return [
        y + length * t,
        center - width * w,
        center + width * w,
        width * w * (1.19 - 0.23 * t),
        z,
      ];
    });
    digit(profile, false);
  }
  digit(
    right
      ? [
          [856, 730, 743, 8, 30],
          [869, 720, 745, 11, 33],
          [885, 713, 737, 10, 43],
          [902, 722, 739, 9, 54],
          [913, 728, 742, 7, 57],
          [917, 733, 740, 4, 57],
          [918, 736, 738, 1, 57],
        ]
      : [
          [860, 260, 272, 6, 28],
          [878, 260, 284, 11, 34],
          [894, 269, 293, 10, 42],
          [913, 280, 298, 9, 49],
          [923, 282, 297, 8, 52],
          [928, 283, 294, 5, 51],
          [930, 286, 290, 1, 51],
        ],
    true,
  );
}

export function legContour(v, s, c) {
  const y = v.y;
  const knee = bell(y, 1131, 31);
  const shin = bell(y, 1272, 115);
  const calf = bell(y, 1280, 68);
  const cap = bell(s, 0, 0.41) * knee;
  v.z += Math.max(0, c) * (cap * 6 + shin * bell(s, 0.12, 0.24) * 2.4);
  v.z -= Math.max(0, -c) * (calf * 3.2 - knee * 3.8);
  v.x += s * (knee * 2.1 + calf * 1.3);
  v.detailY = 5;
}
