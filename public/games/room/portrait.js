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
  [251, 97, 119, -84],
  [262, 90, 115, -62],
  [274, 80, 113, -35],
  [285, 68, 110, -6],
  [294, 55, 109, 20],
  [302, 41, 108, 43],
  [308, 30, 105, 59],
  [312, 20, 101, 69],
  [314, 12, 96, 76],
  [315, 1, 86, 85],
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
      [315, -1, 1, 1],
    ],
    head,
    0,
    shapeFace,
    224,
    1.25,
  );
  function shapeFace(v, s, c) {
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
          5 * bell(ax, 59, 31) * bell(y, 229, 23) +
          3.6 * bell(ax, 46, 37) * bell(y, 173, 10) -
          5.0 * bell(ax, 49, 31) * bell(y, 197, 15) +
          2.1 * bell(ax, 50, 18) * bell(y, 201, 10)) *
        ease(0, 0.3, c);
      z +=
        (5 * bell(x, 0, 14) * bell(y, 226, 24) +
          10 * bell(x, 0, 13) * bell(y, 243, 9) +
          3 * bell(ax, 10, 7) * bell(y, 249, 5) +
          4.1 * bell(x, 0, 24) * bell(y, 270, 14) +
          3.7 * bell(x, 0, 20) * bell(y, 266, 4.5) +
          4.35 * bell(x, 0, 18) * bell(y, 276, 4.85) -
          1.15 * bell(x, 0, 18) * bell(y, 270.9, 1.94) -
          1.02 * bell(x, 0, 22) * bell(y, 286, 5.8) +
          1.95 * bell(x, 0, 25) * bell(y, 299, 10)) *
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
    // Ease the angle behind the cheek into the underside of the chin.
    v.y -= 5.4 * bell(y, 288, 22) * bell(z, 28, 37);
    v.y -= 2.3 * bell(y, 307, 11) * bell(z, 60, 24);
    // Match the low point of the drawn chin without dragging the throat down.
    v.y += 3.7 * ease(282, 315, y) * ease(37, 75, z);
    v.z -= 1.25 * bell(y, 283, 16) * ease(77, 103, z);
    v.x -= s * bell(y, 55, 28) * 3;
    // Parting in the original side-swept hair.
    v.y += 14 * bell(v.x, 392, 11) * (1 - ease(38, 95, y)) * ease(-0.4, 0.25, c);
    // Fit the visible cheek to the supplied portrait without moving the
    // outer lash, or changing the forward depth of the nose and lips.
    const sideFit = ease(556, 579, v.x);
    v.x -= sideFit * (6.3 * bell(v.y, 224, 19) + 0.8 * bell(v.y, 239, 12));
    v.x += 2.25 * ease(519, 552, v.x) * bell(v.y, 290, 25);
    v.y += 1.0 * bell(v.x, 527, 12) * bell(v.y, 312, 11);
    // Narrow the jaw beneath the visible ear. The broad underside must
    // turn up into the lobe before it reaches the shadow on the neck.
    v.y -=
      (8.8 * bell(v.x, 410, 31) + 3.8 * bell(v.x, 438, 17) + 3.7 * bell(v.x, 469, 43)) *
      ease(240, 278, v.y) *
      (1 - ease(490, 515, v.x));
    v.x += 2.25 * bell(v.x, 516, 15) * ease(297, 315, v.y);
    // Include the outer stroke of the right temple, cheek and chin in
    // the surface. The studio coordinates describe its inside edge.
    v.x +=
      ease(548, 573, v.x) *
      (1.45 * bell(v.y, 196, 9) +
        2.45 * bell(v.y, 222, 8) +
        0.95 * bell(v.y, 241, 14) +
        1.36 * bell(v.y, 267, 19));
    v.x += 0.8 * ease(492, 528, v.x) * bell(v.y, 304, 17);
    v.y += ease(474, 509, v.x) * ease(280, 302, v.y) * (1.92 + 0.3 * bell(v.x, 532, 9));
    // Follow the lower edge of the drawn jaw so its outline stays on
    // the cheek instead of being projected onto the neck behind it.
    v.y +=
      (3.45 * bell(v.x, 441, 13) +
        1.72 * bell(v.x, 458, 13) +
        0.76 * bell(v.x, 511, 13) -
        3.5 * bell(v.x, 415, 11)) *
      ease(238, 273, v.y) *
      ease(21, 61, v.z);
    // Roll the underside away from the lower lip in both profiles.
    v.z -= 3.8 * ease(302, 318, v.y) * ease(70, 93, v.z);
    // Landmark coordinates on the supplied drawing. Mirror just the
    // occluded temple from the visible one, beyond the outer lash.
    const center = 501 + 0.108 * (y - 202) + 5 * bell(y, 245, 18);
    const near = center - ax * (0.92 + 0.0023 * ax) - ease(0.64, 0.17, c) * ease(126, 182, y) * 26;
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
    const chin = (t) => clamp(315 - 0.0049 * (t - 509) ** 2 - 0.067 * Math.abs(t - 509), 264, 315);
    v.v = mix(v.v, Math.min(v.v, chin(v.u) - 4), cheek);
    v.bv = mix(v.bv, Math.min(v.bv, chin(v.bu) - 4), cheek);
    // Project the visible ear into its own patch on each temple.
    // The helix sits behind the outer corner of the eye.
    const temple = (1 - ease(0.414, 0.635, c)) * ease(178, 202, y) * (1 - ease(254, 278, y));
    const earU = 351 + 97 * c + 0.64 * (y - 223);
    v.bu = mix(v.bu, earU, temple);
    v.bv = mix(v.bv, y + 7 - 10 * c, temple);
    if (s < 0) {
      // Continue the painted lobe into the temple. The projection is
      // fixed to the skin, even where a profile exposes the outer helix.
      const painted =
        (1 - ease(414, 427, v.x)) *
        ease(-0.065, 0.25, c) *
        ease(178, 205, y) *
        (1 - ease(268, 281, v.y));
      v.u = mix(mix(v.u, v.bu, temple), v.x, painted);
      v.v = mix(mix(v.v, v.bv, temple), v.y, painted);
    }
    // The underside of the jaw is outside the illustrated face.
    // Blend its diffuse color from the cheek instead of pulling down the ear.
    v.detailX = y;
    v.detailY = z;
  }
  eyeDetails(loft, shapeFace);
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
// Locate hair roots on the curved surface using their positions on the painting.
// Solve in camera space once when building the mesh. No screen-space offsets
// are needed when the head turns.
function eyeDetails(loft, shapeFace) {
  function surface(u, v) {
    let y = v + 0.125 * (u - 502),
      x = (u - 502) / 122;
    let p;
    for (let k = 0; k < 7; k++) {
      p = { y };
      shapeFace(p, x, Math.sqrt(1 - x * x));
      x = clamp(x + (u - p.x) / 120, -0.87, 0.87);
      y += v - p.y;
    }
    return p;
  }
  const profile = [
    [0, -1, 1, 1],
    [1, -1, 1, 1],
  ];
  for (const sign of [-1, 1]) {
    const left = sign < 0;
    const eye = left
      ? [
          [0, 482, 212],
          [0.21, 471, 201],
          [0.47, 458, 197],
          [0.73, 445, 199.5],
          [1, 431, 209],
        ]
      : [
          [0, 525, 206],
          [0.21, 533, 190.5],
          [0.48, 545, 184],
          [0.73, 555, 183.7],
          [1, 566, 187.5],
        ];
    const eyebrow = left
      ? [
          [0, 482, 178],
          [0.32, 465, 175],
          [0.68, 443, 177],
          [1, 422, 184],
        ]
      : [
          [0, 522, 172],
          [0.32, 535, 164],
          [0.68, 553, 161],
          [1, 568, 164],
        ];
    function point(line, t) {
      return [1, 2].map((i) =>
        curve(
          line.map((row) => [row[0], row[i]]),
          t,
        ),
      );
    }
    for (let i = 0; i < 31; i++) {
      const t = 0.16 + (0.83 * (i + 0.18 * Math.sin(i * 73))) / 30;
      const [x, y] = point(eye, t);
      const root = surface(x, y);
      const arc = Math.sin(Math.PI * t);
      const bottom = (left ? mix(212, 211, t) : mix(206, 191, t)) + arc * (left ? 7 : 6) - 0.9;
      const end = surface(x, bottom);
      const cluster = (i % 4) - 1.5;
      const curl = 0.76 + 0.18 * Math.sin(i * 1.57) + 0.11 * Math.cos(i * 4.12);
      const length = (7.0 + 6.8 * t) * curl;
      // Open and closed vertices travel with the actual lid during a blink.
      loft(
        profile,
        8,
        0,
        (v, s, c) => {
          const f = v.y;
          const r = (0.36 + 0.43 * t) * (1 - 0.98 * f ** 1.4);
          const fan = sign * ((0.6 + 4.8 * t * t) * curl - cluster * 1.1) * f;
          const reach = (length * f - 0.65) * 0.95;
          v.x = root.x + fan + s * r;
          v.y =
            root.y +
            c * r -
            (0.97 + 6.3 * t) * curl * f * f +
            1.26 * f +
            cluster * (0.47 - t) * 1.75 * f;
          v.z = root.z + reach;
          v.u = end.x + fan * 0.74 + s * r;
          v.v = end.y + c * r + curl * (1.7 + 4 * t) * f;
          v.bu = end.z + reach * 0.63;
          v.detailX = f;
          v.detailY = sign;
        },
        6,
        0.14,
      );
    }
    for (let i = 0; i < 46; i++) {
      const t = (i + 0.5) / 46;
      const [x, y] = point(eyebrow, t);
      const r = surface(x, y + 2.7 * (1 - t) + Math.sin(i * 5) * 0.55);
      const [tx, ty] = point(eyebrow, Math.min(1, t + 0.048 + 0.047 * t));
      const q = surface(tx, ty - 3.2 * (1 - t));
      loft(
        profile,
        9,
        0,
        (v, s, c) => {
          const f = v.y;
          const width = (0.23 + 0.09 * Math.cos(i * 0.64)) * (1 - 0.86 * f);
          v.x = mix(r.x, q.x, f) + s * width;
          v.y = mix(r.y, q.y, f) + c * width - 0.6 * Math.sin(f * Math.PI);
          v.z = mix(r.z, q.z, f) - 0.34 + Math.sin(f * 2.36) * (1.43 + 0.46 * Math.sin(i * 4.21));
          v.detailX = f;
        },
        5,
        0.2,
      );
    }
  }
}
