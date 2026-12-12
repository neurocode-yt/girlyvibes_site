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
  [28, 77, 74, -82],
  [53, 108, 105, -109],
  [87, 130, 121, -133],
  [124, 140, 126, -144],
  [157, 141, 121, -145],
  [181, 134, 117, -142],
  [204, 122, 115, -136],
  [220, 116, 117, -127],
  [237, 110, 120, -110],
  [251, 103, 119, -84],
  [267, 94, 117, -55],
  [281, 82, 114, -21],
  [294, 67, 111, 19],
  [306, 45, 109, 49],
  [314, 26, 104, 68],
  [318, 11, 97, 81],
  [319, 2, 91, 88],
];
const [width, front, back] = [1, 2, 3].map((i) => skull.map((row) => [row[0], row[i]]));
function orient(v, x, y, z) {
  const dx = x * 0.93969 + z * 0.34202;
  v.x = 463 + 0.992 * dx + 0.125 * (y - 202);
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
          (9 * s * s * arc +
            10 * bell(ax, 65, 35) * bell(y, 229, 25) -
            5 * bell(ax, 49, 31) * bell(y, 198, 12)) *
          ease(0, 0.3, c);
        z +=
          (7 * bell(x, 0, 14) * bell(y, 226, 24) +
            12 * bell(x, 0, 13) * bell(y, 242, 9) +
            3 * bell(ax, 10, 7) * bell(y, 249, 5) +
            4 * bell(x, 0, 23) * bell(y, 267, 5) +
            5 * bell(x, 0, 22) * bell(y, 276, 6) -
            3 * bell(x, 0, 25) * bell(y, 286, 6) +
            3 * bell(x, 0, 27) * bell(y, 303, 10)) *
          ease(0.05, 0.5, c);
      }
      const ear = bell(c, 0.38, 0.17) * bell(y, 223, 24);
      orient(v, x + s * ear * 10, y - 4 * bell(y, 78, 63), z);
      // Landmark coordinates on the supplied drawing. Mirror just the
      // occluded temple from the visible one, beyond the outer lash.
      const center = 501 + 0.108 * (y - 202) + 5 * bell(y, 245, 18);
      const near =
        center - ax * (0.92 + 0.0023 * ax) - ease(0.64, 0.17, c) * ease(126, 182, y) * 26;
      const far = center + ax * (0.923 - 0.00141 * ax) + 3 * bell(ax, 70, 14) * bell(y, 200, 26);

      const top = ease(95, 161, y);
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
      const cheek = ease(230, 270, y);
      const chin = (t) =>
        clamp(315 - 0.0049 * (t - 509) ** 2 - 0.067 * Math.abs(t - 509), 264, 315);
      v.v = mix(v.v, Math.min(v.v, chin(v.u) - 4), cheek);
      v.bv = mix(v.bv, Math.min(v.bv, chin(v.bu) - 4), cheek);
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
      [217, -110, 110, 86, -46],
      [255, -91, 91, 72, -41],
      [276, -70, 70, 54, -48],
      [291, -45, 45, 39, -49],
      [296, -26, 26, 29, -50],
    ],
    hair,
    0,
    (v, s, c, a) => {
      const t = ease(243, 297, v.y);
      const y = v.y + t * (12 * Math.sin(a * 17) + 6 * Math.cos(a * 11));
      orient(v, v.x + t * 5 * s * Math.sin(a * 17), y, v.z + 5 * c * t * Math.sin(a * 17));
    },
    112,
    3,
  );
}
