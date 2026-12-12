// Work in the doll's local head coordinates. The drawing already has
// a turn to her left and a slight tilt. These belong to the rest pose,
// never to the camera. UVs stay attached to the same points during a turn.
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const mix = (a, b, t) => a + (b - a) * t;
const bell = (x, m, w) => Math.exp(-(((x - m) / w) ** 2));
function ease(a, b, x) {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
}
function curve(points, x) {
  let k = 0;
  while (k < points.length - 2 && points[k + 1][0] < x) k++;
  const [a, b] = points[k],
    [c, d] = points[k + 1];
  const [l, m] = points[Math.max(k - 1, 0)],
    [r, t] = points[Math.min(k + 2, points.length - 1)];
  const u = clamp((x - a) / (c - a));
  return (
    mix(b, d, u * u * (3 - 2 * u)) +
    u * (1 - u) * (c - a) * (((1 - u) * (d - m)) / (c - l) - (u * (t - b)) / (r - a))
  );
}
// Height, half width, depth of facial plane and back of skull.
const skull = [
  [9, 3, 1, -5],
  [14, 42, 39, -48],
  [28, 68, 69, -72],
  [53, 101, 101, -109],
  [87, 130, 121, -133],
  [124, 140, 126, -144],
  [157, 141, 121, -145],
  [181, 130, 117, -142],
  [204, 115, 117, -136],
  [220, 109, 119, -127],
  [237, 103, 122, -110],
  [251, 96, 120, -84],
  [267, 85, 117, -55],
  [281, 71, 114, -21],
  [294, 54, 111, 19],
  [306, 39, 108, 49],
  [314, 21, 105, 72],
  [318, 11, 97, 81],
  [319, 2, 91, 88],
];
const [width, front, back] = [1, 2, 3].map((i) => skull.map((row) => [row[0], row[i]]));
function orient(v, x, y, z) {
  const dx = x * 0.93969 + z * 0.34202;
  v.x = 463 + 0.992 * dx + 0.125 * (y - 202) + 16 * (1 - ease(64, 177, y));
  v.y = 202 + 0.992 * (y - 202) - 0.125 * (dx - 38);
  v.z = z * 0.93969 - x * 0.34202;
}
export function portrait(loft, head, hair) {
  loft(
    [
      [9, -1, 1, 1],
      [319, -1, 1, 1],
    ],
    head,
    0,
    (v, s, c) => {
      const y = v.y,
        w = curve(width, y),
        x = w * s,
        ax = Math.abs(x),
        zf = curve(front, y),
        zb = curve(back, y);
      const mid = (zf + zb) * 0.5;
      const arc = Math.abs(c);
      const mask = ease(115, 165, y) * (1 - ease(253, 312, y));
      // A soft, broad facial plane between the temples, with recessed eye
      // sockets and a raised bridge, tip, lips and chin in profile.
      let z = mid + c * (zf - mid);
      if (c > 0) {
        z +=
          mask *
          (24 * s * s * arc +
            5 * bell(ax, 59, 31) * bell(y, 229, 23) -
            2.6 * bell(ax, 49, 31) * bell(y, 198, 14)) *
          ease(0, 0.3, c);
        z +=
          (5 * bell(x, 0, 14) * bell(y, 226, 24) +
            10 * bell(x, 0, 13) * bell(y, 243, 9) +
            3 * bell(ax, 10, 7) * bell(y, 249, 5) +
            2.6 * bell(x, 0, 23) * bell(y, 267, 5) +
            3 * bell(x, 0, 22) * bell(y, 276, 6) -
            1.4 * bell(x, 0, 25) * bell(y, 286, 6) +
            1.4 * bell(x, 0, 27) * bell(y, 303, 10)) *
          ease(0.05, 0.5, c);
      }
      const ear = bell(c, 0.36, 0.23) * bell(y, 223, 26);
      orient(v, x + s * ear * 7, y - 5 * bell(y, 54, 85), z);
      v.x -= s * bell(y, 124, 47) * 2;
      v.x += s * bell(y, 104, 29) * 3;
      v.x -= s * bell(y, 167, 27) * 6;
      v.x += s * bell(y, 196, 27) * bell(c, -0.22, 0.48) * 4;
      v.x -= 3 * bell(y, 98, 70);
      // Round the cheek into the chin independently of the hair at the back.
      const jawline = ease(77, 108, z) * bell(y, 283, 21);
      v.x -= jawline * 2 * ease(0, 0.6, s);
      v.y -= jawline * 3 * ease(-0.1, -0.65, s);
      // Taper the lower locks behind the ear.
      const tuck = bell(y, 269, 27) * (1 - ease(-40, 25, z));
      v.x -= s * tuck * 8;
      v.y -= tuck * 6;
      v.y -= ease(231, 264, y) * bell(z, 36, 37) * 1.5;
      v.x += s * bell(y, 235, 23) * ease(27, 80, z);
      v.y += bell(y, 275, 23) * bell(z, 88, 30);
      v.z -= 2 * bell(y, 292, 16) * ease(77, 103, z);
      v.x -= s * bell(y, 55, 28) * 3;
      // Parting in the original side-swept hair.
      v.y += 14 * bell(v.x, 392, 11) * (1 - ease(38, 95, y)) * ease(-0.4, 0.25, c);
      // Landmark coordinates on the supplied drawing. Mirror just the
      // occluded temple from the visible one, beyond the outer lash.
      const center = 501 + 0.108 * (y - 202) + 5 * bell(y, 245, 18);
      const near =
        center - ax * (0.92 + 0.0023 * ax) - ease(0.64, 0.17, c) * ease(126, 182, y) * 26;
      const far = center + ax * (0.923 - 0.00141 * ax) + 3 * bell(ax, 70, 14) * bell(y, 200, 26);

      const top = ease(88, 155, y);
      const jaw = ease(272, 318, y);
      let u = x > 0 ? far : near;
      const mapY = (u) => y - 0.131 * (u - center) - 8 * jaw;
      const crown = 463 + s * Math.min(w, 131);
      const faceWidth = 1 - ease(30, 76, ax) * (0.19 * ease(241, 273, y) + 0.07 * jaw);
      u = mix(center, u, faceWidth);
      v.u = mix(crown, u, top);
      v.v = mix(y, mapY(u), top);
      v.bu = mix(crown, mix(center, near, faceWidth), top);
      v.bv = mix(y, mapY(v.bu), top);
      // Native projection keeps both eyes, nose and smile registered
      // with the front pose. Only the surface orientation changes at runtime.
      const weight = ease(0.26, 0.58, c) * (1 - ease(286, 317, y));
      v.u = mix(v.u, v.x, weight);
      v.v = mix(v.v, v.y, weight);
      const cheek = ease(230, 270, y);
      const chin = (t) =>
        clamp(315 - 0.0049 * (t - 509) ** 2 - 0.067 * Math.abs(t - 509), 264, 315);
      v.v = mix(v.v, Math.min(v.v, chin(v.u) - 4), cheek);
      v.bv = mix(v.bv, Math.min(v.bv, chin(v.bu) - 4), cheek);
      // Project the visible ear into its own patch on each temple.
      // The helix sits behind the outer corner of the eye.
      const temple = (1 - ease(0.414, 0.635, c)) * ease(178, 202, y) * (1 - ease(254, 278, y));
      const earU = 351 + 97 * c + 0.64 * (y - 223);
      v.bu = mix(v.bu, earU, temple);
      v.bv = mix(v.bv, y + 7 - 10 * c, temple);
      if (s < 0) {
        v.u = mix(v.u, v.bu, temple);
        v.v = mix(v.v, v.bv, temple);
      }
      // The underside of the jaw is outside the illustrated face.
      // Blend its diffuse color from the cheek instead of pulling down the ear.
      v.detailX = y;
      v.detailY = z;
    },
    192,
    2,
  );
  // The nape follows the back of the skull and tucks behind the ears.
  loft(
    [
      [168, -121, 121, 98, -39],
      [217, -105, 105, 86, -46],
      [255, -77, 77, 62, -39],
      [276, -53, 53, 49, -42],
      [291, -38, 38, 39, -43],
      [297, -17, 17, 23, -43],
    ],
    hair,
    0,
    (v, s, c, a) => {
      const t = ease(239, 300, v.y);
      const y = v.y + t * (4 * Math.sin(a * 15) + 4 * Math.cos(a * 10));
      orient(v, v.x + t * 5 * s * Math.sin(a * 17), y, v.z + 5 * c * t * Math.sin(a * 17));
    },
    112,
    3,
  );
  // Fine tapered ends on the short cut, around the nape.
  for (let j = -5; j <= 5; j++) {
    const angle = j * 0.294;
    const end = 292 + 7 * Math.cos(j * 2.74) - Math.abs(j) * 1.25;
    loft(
      [
        [242, -16, 16, 14],
        [271, -13, 13, 12],
        [end - 12, -6, 6, 6],
        [end, -0.3, 0.3, 0.3],
      ],
      hair,
      0,
      (v, s, c) => {
        const t = (v.y - 242) / (end - 242);
        const r = 44 - 4 * Math.sin(t * 2.7) + 15 * t ** 4;
        const x = Math.sin(angle) * (r + 5 * t) + v.x;
        const z = -Math.cos(angle) * r - 28 + v.z;
        orient(v, x, v.y, z);
        v.detailX = angle;
        v.detailY = t;
        v.u = 420 + s * 15;
        v.v = 226 + t * 63;
      },
      16,
      3,
    );
  }
}
// Height and azimuth correspond to the same cross sections used by the
// portrait. The lower layers follow the nape rather than the jaw.
export function scalp(angle, y, lift) {
  const h = clamp(y, 9, 271),
    s = Math.sin(angle),
    c = Math.cos(angle);
  const f = curve(front, h),
    b = curve(back, h),
    w = curve(width, h);
  const cap = clamp((h - 10) / 134, 0, 1);
  const radial = Math.sqrt(1 - (1 - cap) ** 2);
  const drop = ease(191, 303, y);
  const x = s * (mix(w, 72, drop) + lift * radial);
  let z = (b + f) * 0.5 + c * (f - b) * 0.5;
  z += Math.max(c, 0) * s * s * 24 * ease(115, 165, h);
  z = mix(z, -26 + 68 * c, drop) + lift * c * radial;
  const v = {};
  orient(v, x, y - 5 * bell(y, 54, 85) - lift * (1 - cap), z);
  // Round the crown without flattening flyaways at the image boundary.
  const height = v.y < 19 ? 2 + 17 * Math.exp((v.y - 19) / 17) : v.y;
  return [v.x - 470.5, 836 - height, v.z];
}
