import { fitNeck, torso, skinNormals, armAndHand, legContour } from "./anatomy.js";
import { portraitLight, blinkAt } from "./light.js";
import { createHair } from "./hair.js";
import { portrait } from "./portrait.js";
// A turntable built from closed cross sections. Dimensions are in original
// art coordinates. Each row is [height, left, right, half depth, forward].
import { W, H } from "./wardrobe.js";
const rearHair = new Image();
rearHair.src = new URL("./hair.png", import.meta.url);
// The entire wardrobe remains available if the optional hair detail fails.
await rearHair.decode().catch(() => {});
const PI = Math.PI;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const mix = (a, b, t) => a + t * (b - a);
const bell = (y, c, w) => Math.exp(-(((y - c) / w) ** 2));
const skin = 0,
  head = 1,
  top = 2,
  bottom = 3,
  sock = 4,
  shoe = 5,
  hair = 6,
  sole = 7;
const chest = [
  [239, 425, 517, 43],
  [283, 431, 518, 50, 11],
  [294, 432, 517, 54, 13],
  [301, 434, 517, 49, 9],
  [311, 434, 517, 42, 2],
  [327, 434.5, 519.4, 41],
  [337, 432.5, 519.5, 43, -1],
  [344, 430, 520, 44, -1],
  [350, 425.5, 522, 46, -2],
  [356, 416, 531, 48, -2],
  [362, 394, 553, 51, -3],
  [370, 358, 592, 55, -4],
  [382, 339, 610, 59, -4],
  [401, 332, 616, 65, -4],
  [425, 344, 610, 71, -2],
  [444, 354, 610, 80, 1],
  [469, 369, 616, 91, 5],
  [488, 375, 622, 98, 9],
  [504, 378, 626, 100, 10],
  [518, 379, 623, 99, 10],
  [536, 385, 613, 95, 9],
  [570, 401, 602, 84, 4],
  [622, 423, 585, 71],
  [652, 417, 592, 74],
  [700, 389, 612, 88],
  [745, 367, 630, 97],
  [794, 347, 643, 105],
  [829, 342, 648, 105],
  [870, 346, 642, 99],
];
const arms = [
  [
    [373, 359, 373, 7],
    [380, 338, 386, 21],
    [389, 327, 388, 31],
    [417, 315, 389, 39],
    [451, 308, 386, 40],
    [524, 304, 377, 36],
    [583, 300, 365, 33],
    [626, 292, 357, 30],
    [673, 273, 350, 35],
    [730, 260, 329, 32, 6],
    [791, 252, 302, 24, 15],
    [845, 238, 286, 22, 24],
  ],
  [
    [374, 570, 584, 6],
    [384, 555, 605, 20],
    [404, 550, 621, 34],
    [446, 554, 627, 37],
    [530, 563, 629, 34],
    [605, 580, 638, 31],
    [640, 585, 652, 34],
    [697, 612, 681, 33],
    [759, 645, 708, 31, 6],
    [821, 692, 744, 22, 18],
    [847, 706, 760, 24, 26],
  ],
];
const legs = [
  [
    [805, 348, 499, 78, 9],
    [882, 348, 508, 84, 12],
    [955, 370, 519, 78, 21],
    [1027, 397, 523, 67, 34],
    [1117, 427, 527, 54, 51],
    [1155, 418, 515, 52, 58],
    [1210, 379, 483, 53, 53],
    [1294, 342, 443, 55, 34],
    [1380, 318, 393, 42, 13],
    [1467, 285, 350, 34, 5],
    [1538, 258, 329, 36, 12],
  ],
  [
    [805, 486, 641, 78, -6],
    [882, 493, 641, 81, -10],
    [957, 495, 627, 75, -17],
    [1030, 490, 607, 62, -27],
    [1126, 479, 574, 51, -44],
    [1200, 462, 562, 54, -49],
    [1280, 451, 554, 54, -48],
    [1387, 454, 530, 43, -40],
    [1470, 453, 510, 31, -30],
    [1543, 441, 504, 32, -22],
  ],
];
function sample(rows, y) {
  let n = 1;
  while (n < rows.length - 1 && rows[n][0] < y) n++;
  const a = rows[n - 1],
    b = rows[n],
    t = clamp((y - a[0]) / (b[0] - a[0]));
  // Cubic tangents remove the visible corners between cross sections.
  const before = rows[Math.max(0, n - 2)],
    after = rows[Math.min(rows.length - 1, n + 1)];
  const span = b[0] - a[0];
  function axis(k) {
    const p = a[k] || 0,
      q = b[k] || 0;
    const left = (span * (q - (before[k] || 0))) / (b[0] - before[0]);
    const right = (span * ((after[k] || 0) - p)) / (after[0] - a[0]);
    return mix(p, q, t * t * (3 - 2 * t)) + t * (1 - t) * ((1 - t) * left - t * right);
  }
  return [y, axis(1), axis(2), axis(3), axis(4)];
}
function crop(rows, start, end) {
  return [
    sample(rows, start),
    ...rows.filter((r) => r[0] > start && r[0] < end),
    sample(rows, end),
  ];
}
const pad = (rows, r) => rows.map(([y, l, h, d, z]) => [y, l - r, h + r, d + r, z || 0]);
const rgb = (s) => s.match(/\w\w/g).map((v) => parseInt(v, 16) / 255);
const palette = {
  "blue-puff": "243caa",
  "wine-wrap": "712938",
  "black-moto-jacket": "211a1e",
  "denim-flares": "567088",
  "blue-plaid-mini": "b6badb",
  "pink-tiered-mini": "f6bbca",
  "pink-gown": "ecb6c4",
  "navy-sailor-pleated-dress": "333044",
  "black-button-pinafore": "34282c",
  "white-ruffle-cuff-knee-socks": "f9f7fb",
  "pastel-pink-white-striped-bow-thigh-highs": "f3c9d6",
  "black-patent-strap-mary-janes": "231b20",
  "mint-pearl-bow-kitten-heels": "88bab3",
  "burgundy-sneakers": "82263a",
};
function build(look, tone) {
  const { dresses, tops, bottoms, socks, shoes } = look;
  const shirt = (dresses || tops).id,
    skirt = (dresses || bottoms).id;
  const denim = skirt === "denim-flares",
    gown = shirt === "pink-gown",
    sailor = shirt === "navy-sailor-pleated-dress",
    pin = shirt === "black-button-pinafore";
  const blue = shirt === "blue-puff",
    moto = shirt === "black-moto-jacket",
    wine = shirt === "wine-wrap";
  const swatch = rgb(tone.swatch);
  const colors = [
    swatch,
    swatch,
    rgb(palette[shirt]),
    rgb(palette[skirt]),
    socks && palette[socks.id] ? rgb(palette[socks.id]) : swatch,
    shoes ? rgb(palette[shoes.id]) : swatch,
    rgb("694536"),
    rgb("37212a"),
    rgb("30151a"),
    rgb("866457"),
  ];
  let faceCount = 0;
  const data = [],
    triangles = [];
  function loft(profile, mat, rig = 0, adjust = null, N = 64, spacing = 5) {
    const start = data.length / 16;
    const low = profile[0][0],
      high = profile.at(-1)[0],
      steps = Math.max(5, Math.ceil((high - low) / spacing));
    for (let j = 0; j <= steps; j++) {
      const [y, l, r, d, z] = sample(profile, mix(low, high, j / steps));
      const center = (l + r) / 2,
        rx = (r - l) / 2;
      for (let i = 0; i < N; i++) {
        const a = (i * 2 * PI) / N,
          s = Math.sin(a),
          c = Math.cos(a);
        const x = center + rx * s;
        const v = { x, y, z: z + c * d, u: x, v: y, bu: center + rx * s * 0.91, bv: y };
        if (adjust) adjust(v, s, c, a);
        data.push(
          v.x - W / 2,
          H / 2 - v.y,
          v.z,
          v.u,
          v.v,
          v.bu,
          v.bv,
          mat,
          rig,
          c,
          ...colors[mat],
          s,
          v.detailX || 0,
          v.detailY || 0,
        );
        if (j) {
          const k = start + j * N + i,
            q = start + j * N + ((i + 1) % N);
          triangles.push(k - N, k, q, q, q - N, k - N);
        }
      }
    }
    if (mat === skin) skinNormals(data, start, steps, N);
    // Non-planar necklines and hems open into the outfit.
    if ((mat === top && !rig) || (mat === bottom && rig === 2)) return;
    if (mat === shoe && adjust && shoes?.id !== "burgundy-sneakers") return;
    // Fan caps close the cut ends of cuffs and soles.
    if (mat === head) faceCount = triangles.length;
    const end = start + steps * N;
    for (let i = 1; i < N - 1; i++)
      triangles.push(start, start + i, start + i + 1, end, end + i + 1, end + i);
  }
  portrait(loft, head, hair);
  fitNeck(data, triangles, faceCount);
  const waist = blue ? 610 : wine ? 730 : moto ? 713 : 671;
  // Skin and bodice sample a shared surface, including the curved neck edge.
  loft(
    crop(chest, 239, moto || sailor ? 416 : 505),
    skin,
    0,
    (v, s, c) => {
      torso(v, s, c);
      if (v.y < 327) v.x += s * (s > 0 ? 2.4 : 0.5) * bell(v.y, 327, 11);
      // Compress only the hidden deltoid under a set-in sleeve.
      if (blue || moto || sailor) {
        const seam = clamp((v.y - 350) / 32);
        const inside = bell(v.y, 401, 37) * Math.abs(s) ** 4 * seam * seam * (3 - 2 * seam);
        v.x -= s * inside * 22;
        v.z -= c * inside * 11;
      }
    },
    128,
    1.5,
  );
  if (blue)
    loft(crop(chest, 565, 707), skin, 0, (v, s) => {
      v.u -= s * 10;
      v.detailY = 1;
    });
  const neckline = blue ? 445 : wine ? 443 : moto || sailor ? 362 : 447;
  loft(
    crop(chest, neckline, waist),
    top,
    0,
    (v, s, c, a) => {
      const f = clamp((waist - v.y) / (waist - neckline)),
        forward = Math.max(c, 0);
      if (blue) {
        const dip = 35 * (1 - Math.exp(-Math.abs((s - 0.226) * 4.1)));
        v.y += (34 - dip + 4 * s) * forward * f ** 2;
        v.y -= 8 * bell(Math.abs(s), 0.78, 0.2) * Math.max(0, c) * f ** 3;
        v.y += Math.min(0, c) * (14 - 16 * c * c) * f * f;
        v.y += 9 * s * s * (1 - f) ** 3;
      }
      if (wine) v.y += (forward * (14 * s - 8) + 5 * c) * f ** 4;
      if (gown) v.y += (forward * 11 - bell(Math.abs(s), 0.55, 0.29) * 12) * f ** 3;
      if (moto || sailor) {
        v.y += (forward * (sailor ? 26 : 21) - 6) * f ** 4;
        v.y -= 6 * bell(Math.abs(s), 0.62, 0.29) * f ** 4;
      }
      const [, left, right, d, z] = sample(chest, v.y);
      const pad = (moto ? 14 : sailor ? 10 : 5) * (1 - 0.72 * f ** 16);
      v.x = (left + right) * 0.5 + ((right - left) * 0.5 + pad) * s;
      v.z = z + (d + pad + (moto ? 8 * (1 - f ** 9) : 0)) * c;
      if (moto || sailor || wine) v.z += c * (2 + 4 * (1 - f));
      v.z +=
        Math.max(0, c) *
        bell(v.y, 499, 55) *
        (7 * bell(Math.abs(s), 0.42, 0.27) - 4 * bell(s, 0, 0.2));
      if (blue) {
        v.u = 504 + s * 90;
        v.bv = 492 + (v.y - 441) * 0.63;
      }
      if (wine) v.x -= 20 * bell(v.y, 670, 65) * (1 - s) * 0.5;
      if (pin || sailor || wine) v.bu = clamp(451 + s * 24, 429, 476);
      if (gown) v.bu = 520 + s * 52;
      if (moto) v.bu = 449 + Math.abs(s) * 23;
      if (sailor || moto) v.u = v.x;
      if (blue) v.bu = 480 + s * 53;
      v.v = blue ? v.y + 16 * f ** 3 - 15 * (1 - f) ** 3 : v.y;
    },
    112,
    2,
  );
  if (pin) {
    // Follow the shoulder all the way from the bodice to the back.
    for (const side of [-1, 1]) {
      loft(
        [
          [0, -1, 1, 1],
          [1, -1, 1, 1],
        ],
        top,
        0,
        (v, s, c) => {
          const t = 2 * v.y - 1;
          const x = 476 + side * (78 + 8 * t * t) + s * 15;
          let lo = 349,
            hi = 396;
          for (let j = 0; j < 12; j++) {
            const mid = (hi + lo) / 2;
            const [, l, r] = sample(chest, mid);
            if (x < l || x > r) lo = mid;
            else hi = mid;
          }
          const y = hi + (459 - hi) * t * t;
          const [, l, r, d, z] = sample(chest, y);
          const u = (2 * x - r - l) / (r - l);
          const depth = Math.sqrt(Math.max(0, 1 - u * u)) * d;
          v.x = v.u = x;
          v.y = v.v = y - (1.3 + c * 1.15) * Math.exp(-t * t * 11);
          v.z = z + Math.sign(t) * (depth + (2 + c * 1.1) * Math.min(1, Math.abs(t) * 5));
          v.detailY = 3;
        },
        44,
        0.01,
      );
    }
  }
  if (wine) {
    loft(
      [
        [324, 431, 523, 50],
        [364, 418, 533, 55],
        [382, 431, 522, 50],
      ],
      top,
    );
    loft(
      [
        [333, 432, 450, 13, 33],
        [357, 417, 460, 23, 40],
        [444, 395, 451, 21, 92],
        [554, 402, 465, 21, 101],
        [670, 394, 459, 21, 95],
        [810, 409, 465, 10, 117],
      ],
      top,
    );
  }
  for (let i = 0; i < 2; i++) {
    const arm = arms[i].map(([y, l, r, d, z]) => {
        const out = i ? 16 * bell(y, 508, 101) : -3 * bell(y, 531, 73);
        return [y, l + out, r + out, d, z || 0];
      }),
      rig = i ? 3 : 1;
    armAndHand(loft, skin, rig, crop(arm, sailor ? 490 : arm[0][0], 845), blue || moto);
    if (blue || moto || sailor) {
      const rows = crop(arm, arm[0][0], sailor ? 553 : 845);
      const sleeve = rows.map(([y, l, r, d, z]) => {
        const extra = blue ? 5 + 16 * bell(y, 778, 71) : sailor ? 9 + 14 * bell(y, 481, 50) : 5;
        return [y, l - extra, r + extra, d + extra, z || 0];
      });
      if (blue) {
        // Round the cap before the fabric starts to gather.
        const cap = i
          ? [
              [370, 592, 599, 4],
              [374, 576, 612, 17],
              [386, 578, 624, 27],
              [412, 583, 633, 39],
              [442, 584, 638, 46],
              [465, 567, 639, 44],
            ]
          : [
              [360, 350, 357, 4],
              [365, 333, 379, 17],
              [377, 319, 386, 31],
              [396, 312, 391, 40],
              [430, 306, 392, 45],
              [456, 303, 390, 45],
            ];
        sleeve.splice(
          0,
          sleeve.findIndex((row) => row[0] > 466),
          ...cap,
        );
      } else {
        const x = i ? 586 : 356;
        sleeve.splice(
          0,
          2,
          [371, x - 15, x + 15, 14],
          [375, x - 26, x + 26, 25],
          [380, x - 33, x + 33, 33],
        );
      }
      if (blue) sleeve.push([850, i ? 711 : 237, i ? 759 : 287, 25, 26]);
      if (blue || moto) {
        const end = sleeve.at(-1);
        const wrist = i ? 735 : 262;
        end[1] = wrist - 25;
        end[2] = wrist + 25;
        end[3] = 26;
        sleeve.push([end[0] + 7, wrist - 23, wrist + 23, 23, 26]);
      }
      loft(
        sleeve,
        top,
        rig,
        (v, s, c) => {
          const gather = blue ? clamp((v.y - 401) / 82) : 1;
          v.y += (i ? -1 : 1) * s * 8 * gather;
          if (blue || sailor) {
            v.y += 4 * Math.sin(6 * Math.asin(s)) * bell(v.y, 413, 55) * gather;
            v.z += c * 3 * Math.sin(s * 11) * gather;
          }
          if (blue) {
            v.detailY = 4;
            const puff = clamp((v.y - 442) / 69);
            v.z += c * (14 * bell(v.y, 414, 61) + (i ? 11 : 3) * bell(v.y, 445, 33));
            v.x += (i ? -1 : 1) * 12 * bell(v.y, 426, 62) * puff;
            v.x += s * 6 * bell(v.y, 789, 50);
            // Sample across the gathered sleeve without pulling in the bodice.
            const [, l, r] = sample(arm, v.y);
            v.u = (l + r) * 0.5 + s * (r - l) * 0.38 - (i ? 1 : -1) * bell(v.y, 520, 102) * 9;
            v.v = Math.max(381, v.y);
            // Anchor the painted gathers along the top of each sleeve.
            const cap = 1 - clamp((v.y - 455) / 74);
            const seam = i
              ? Math.min(604, 580 + 0.46 * (v.y - 376))
              : Math.min(396, 381 + 0.29 * (v.y - 369));
            const inset = i
              ? mix(seam + 2, Math.max(seam + 18, Math.min(637, v.y * 0.38 + 470)), (1 + s) / 2)
              : Math.min(seam - 2, v.x);
            v.u = mix(v.u, inset, cap);
            v.v = mix(v.v, v.y, cap);
          }
          v.bu = v.u;
          v.bv = v.v;
        },
        64,
        blue ? 2 : 5,
      );
    }
  }
  if (denim) {
    loft(
      [
        [659, 404, 595, 78],
        [710, 381, 618, 94],
        [790, 348, 643, 110],
        [841, 345, 645, 109],
        [857, 348, 641, 105],
        [877, 357, 635, 97],
        [899, 378, 618, 85],
        [922, 420, 578, 62],
        [934, 468, 532, 29],
      ],
      bottom,
      0,
      (v, s) => {
        v.bu = 449 + Math.abs(s) * 23;
      },
    );
  } else {
    const end = gown ? 1618 : pin ? 1173 : sailor ? 954 : 983;
    const rows = gown
      ? [
          [649, 400, 604, 91],
          [737, 339, 657, 133],
          [858, 245, 749, 196],
          [1000, 173, 811, 250],
          [1177, 124, 869, 309],
          [1370, 39, 902, 380],
          [1480, 18, 923, 398],
          [1568, 22, 913, 393],
          [end, 48, 891, 361],
        ]
      : pin
        ? [
            [649, 410, 595, 85],
            [743, 347, 647, 114],
            [979, 265, 728, 190],
            [end, 192, 786, 263],
          ]
        : [
            [654, 409, 595, 82],
            [705, 382, 620, 104],
            [783, 345, 652, 137],
            [881, 303, 694, 172],
            [end, 284, 708, 188],
          ];
    const tier = skirt === "pink-tiered-mini";
    loft(
      rows,
      bottom,
      2,
      (v, s, c, a) => {
        const t = clamp((v.y - 680) / (end - 680));
        const fold = (gown ? 15 : 8) * t * Math.cos(a * (gown ? 19 : 26));
        const flounce = tier ? 12 * bell((v.y - 700) % 86, 77, 33) : 0;
        v.x += (fold + flounce) * s;
        v.z += (fold + flounce) * c;
        v.y -= (gown ? 68 : 29) * s * s * t ** 3;
        v.y += (gown ? 9 : 3) * Math.sin(a * (gown ? 19 : 26)) * t ** 4;
        v.u = v.x;
        v.v = Math.min(v.y, end - 20 - 35 * s * s);
        v.bv = v.v;
        if (pin) v.bu = 441 - Math.abs(s) * (40 + t * 143);
        if (gown) {
          v.bu = 480 + s * (48 + t * 210);
          v.bv = 810 + (v.y - 649) * 0.74;
        }
      },
      156,
    );
  }
  for (let i = 0; i < 2; i++) {
    const leg = legs[i];
    if (denim) {
      const end = i ? [1585, 416, 585, 86, -4] : [1570, 243, 404, 87, 52];
      const rows = pad(crop(leg, 820, 1190), 8);
      rows.push(
        ...(i
          ? [[1324, 432, 561, 68, -44], [1480, 424, 578, 81, -30], end]
          : [[1330, 312, 437, 67, 29], [1490, 227, 418, 86, 15], end]),
      );
      loft(rows, bottom, 0, (v, s) => {
        v.bu = v.u;
        // Start the thigh inside the hip, then ease out below the pocket.
        const blend = clamp((v.y - 820) / 101);
        const hidden = 0.32 * (1 - blend) ** 2.5;
        const [, l, r] = sample(leg, v.y);
        v.x = mix(v.x, (l + r) * 0.5, hidden);
        v.u = mix(v.x, (l + r) * 0.5, 0.14 * bell(v.y, 916, 64));
        v.z *= 1 - hidden;
        v.bv = Math.max(v.y, 931);
        v.detailY = 2;
      });
    } else {
      const fish = socks?.id === "black-fishnet-tights",
        ruffle = socks?.id === "white-ruffle-cuff-knee-socks";
      const start = gown ? 1410 : pin ? 1070 : 840;
      const cuff = socks ? (fish ? start : ruffle ? 1190 : 995) : 1516;
      if (start < cuff) loft(crop(leg, start, cuff), skin, 0, legContour, 72, 3);
      if (socks) {
        loft(pad(crop(leg, Math.max(start, cuff - 4), 1516), 2), sock, 0, (v, s, c) => {
          legContour(v, s, c);
          v.detailY = 0;
          const [, l, r] = sample(leg, v.y);
          v.u = (l + r) * 0.5 + s * (r - l) * 0.34;
          v.bu = v.u;
          if (ruffle) v.detailY = -1;
        });
        if (ruffle && !gown)
          loft(
            pad(crop(leg, cuff - 11, cuff + 39), 10),
            sock,
            0,
            (v, s, c, a) => {
              const t = (v.y - cuff + 11) / 50;
              const fold = 3.5 * Math.sin(16 * a);
              v.y += fold + (i ? 3 : 10) * s;
              v.x += (fold + 9 * t - 4) * s;
              v.z += (fold + 9 * t - 4) * c;
              v.u = (i ? 515 : 419) + s * 36;
              v.v = 1190 + t * 33;
              v.bu = v.u;
              v.bv = v.v;
              v.detailX = t;
              v.detailY = 1;
            },
            100,
            2,
          );
      }
    }
    // A shared last for the foot, strap, heel counter and vamp. Every layer
    // samples the same ankle ring as the stocking and follows the arch.
    const trainers = shoes?.id === "burgundy-sneakers";
    const join = 1514;
    const start = sample(leg, join),
      ankle = (start[1] + start[2]) * 0.5;
    const depth = start[4],
      toeX = i ? 78 : 30;
    const foot = [start];
    function ring(y, shift, width, back, front) {
      const x = ankle + shift;
      foot.push([y, x - width, x + width, (front - back) / 2, depth + (front + back) / 2]);
    }
    ring(1534, i ? -2 : -6, 34, -36, 37);
    ring(1559, i ? -1 : -9, 35, -41, 49);
    ring(1578, 2, 38, -42, 68);
    ring(1593, 9, 41, -38, 91);
    ring(1607, toeX * 0.32, 45, -16, 122);
    ring(1621, toeX * 0.67, 48, 28, 158);
    ring(1638, toeX * 0.91, 49, 66, 174);
    ring(1652, toeX, 44, 80, 164);
    ring(1661, toeX, 32, 97, 145);
    function fit(v, s, c, y, thickness) {
      const [, l, r, d, z] = sample(foot, y);
      v.x = (l + r) / 2 + ((r - l) / 2 + thickness) * s;
      v.y = y;
      v.z = z + (d + thickness) * c;
      v.u = v.x;
      v.v = y;
      v.bu = v.u;
      v.bv = v.v;
    }
    if (!trainers) {
      loft(
        crop(foot, join, shoes ? 1628 : 1661),
        socks ? sock : skin,
        0,
        (v, s, c) => {
          fit(v, s, c, v.y, socks ? 2 : 0);
          // Use the ankle knit all the way down inside the shoe opening.
          if (socks && shoes) {
            if (socks.id === "white-ruffle-cuff-knee-socks") v.detailY = -1;
            const amount = clamp((v.y - 1514) / 31);
            v.u = mix(v.u, (i ? 479 : 301) + s * 18, amount);
            v.v = mix(v.v, 1460 + (v.y - 1514) * 0.35, amount);
            v.bu = v.u;
            v.bv = v.v;
          }
        },
        72,
        2,
      );
    } else loft(crop(foot, join, 1550), socks ? sock : skin);
    if (!shoes) continue;
    const heel = depth - 16;
    const lastX = ankle + toeX;
    function leather(v, s, c) {
      const t = v.y / 100;
      const edge = trainers ? 1526 + 12 * c : 1587 + 32 * c - 8 * c * c;
      const y = mix(edge, 1650, t);
      fit(v, s, c, y, (trainers ? 10 : 6) + 4 * Math.sin(t * PI));
      v.z += clamp((v.y - 1593) / 32) * Math.max(0, c) * 9;
      if (trainers) {
        const heelWeight = clamp((y - 1559) / 82);
        const radius = 39 + 15 * heelWeight;
        const back = -41 - 11 * heelWeight;
        const forward = 44 + 143 * Math.sin(heelWeight * PI * 0.5) ** 1.6;
        const dist = mix(back, forward, 0.5 + c * 0.5);
        v.z = depth + dist;
        v.x = ankle + s * (radius + 5 * c) + toeX * clamp((dist - 13) / 132);
        v.u = lastX + s * 40;
        v.v = y;
        v.detailY = 3;
        v.detailX = t;
        return;
      }
      v.u = lastX + s * 34;
      v.v = clamp(y, trainers ? 1525 : 1618, 1648);
      v.bu = v.u;
      v.bv = v.v;
      v.detailX = t;
      v.detailY = 1;
    }
    loft(
      [
        [0, -1, 1, 1],
        [100, -1, 1, 1],
      ],
      shoe,
      0,
      leather,
      96,
      2,
    );
    if (!trainers) {
      // The narrow band follows the instep, including on the inside of the ankle.
      loft(
        [
          [0, -1, 1, 1],
          [15, -1, 1, 1],
        ],
        shoe,
        0,
        (v, s, c) => {
          const t = v.y / 15;
          fit(v, s, c, (i ? 1554 : 1541) + 4 * c + (i ? -1 : 1) * 7 * s + 15 * t, 6);
          v.detailX = t;
          v.detailY = 2;
          v.bu = i ? 1 : -1;
        },
        80,
        2,
      );
      loft(
        [
          [1574, ankle - 36, ankle + 34, 33, heel + 11],
          [1599, ankle - 34, ankle + 31, 32, heel + 10],
          [1614, ankle - 26, ankle + 24, 26, heel + 4],
          [1656, ankle - 18, ankle + 18, 18, heel],
          [1662, ankle - 16, ankle + 16, 17, heel],
        ],
        sole,
      );
    }
    // Continuous outsole, rising from the toe pad towards the heel.
    const height = trainers ? 1650 : 1596;
    const baseX = ankle + toeX * 0.53;
    loft(
      [
        [0, -1, 1, 1],
        [15, -1, 1, 1],
      ],
      sole,
      0,
      (v, s, c) => {
        const t = v.y / 15;
        const along = (c + 1) * 0.5;
        const arch = clamp((along - 0.15) / 0.55);
        const rise = arch * arch * (3 - 2 * arch);
        v.y = mix(height, 1648, rise) + t * 15 - 3 * Math.max(0, c) ** 8;
        v.x = baseX + toeX * 0.54 * c + s * (53 + 8 * c - 4 * t * t);
        if (trainers) {
          v.y -= 3;
          v.x = ankle + s * (55 + 5 * c - 3 * t * t) + toeX * clamp((69 + 121 * c - 13) / 132);
          v.detailY = 3;
        }
        v.z = depth + 68 + c * (trainers ? 121 : 118) - c * 4 * t * t;
      },
      96,
      2,
    );
  }
  return {
    faceCount,
    vertices: new Float32Array(data),
    indices: new Uint32Array(triangles),
  };
}
const vertex = `#version 300 es
layout(location=4) in vec2 surfaceData;
out vec2 detail;
layout(location=0) in vec3 pos;
layout(location=1) in vec4 coords;
layout(location=2) in vec3 part;
layout(location=3) in vec4 paint;
uniform vec2 size;
uniform float yaw,clothWidth,blink;
uniform bool ink;
uniform vec4 bones,body,cloth;
out vec3 world,base,rest;
out vec2 radial;
out vec4 uv;
flat out int mat;
vec2 pivot(vec2 p,vec2 o,float a){
 float c=cos(a),s=sin(a);
 return o+mat2(c,s,-s,c)*(p-o);
}
void main(){
 vec3 p=pos;
 rest=vec3(pos.x-5.5,836.-pos.y,pos.z);
 if(part.x==8.){
   p=mix(p,vec3(coords.x-470.5,836.-coords.y,coords.z),blink);
   // Let the far lash tips disappear progressively behind the bridge.
   float farEye=surfaceData.y*sin(yaw+cloth.z+.349066);
   p.z-=smoothstep(.55,.98,farEye)*surfaceData.x*7.;
 }
 // The front texture already contains the painted brows and lashes. Let
 // the fibers emerge from that surface progressively as the head turns.
 if(part.x>=8.)p.z-=(1.-smoothstep(.0,.31,abs(sin(yaw+cloth.z))))*(part.x==8.?18.:4.);
 float y=836.-p.y;
 if(ink){
   // Taper the contour into the hair behind the visible ear.
   float behindEar=smoothstep(205.,237.,rest.y)*(1.-smoothstep(-65.,-49.,rest.x));
   float contour=1.-behindEar*(1.-smoothstep(39.,64.,surfaceData.y));
   // Grow the profile stroke as the painted jawline leaves view.
   float stroke=smoothstep(.00004,.0068,1.-cos(yaw+cloth.z)*cos(body.w));
   p+=vec3(.011,.009,.011)*(p-vec3(-5.,669.,0.))*smoothstep(56.,81.,length(rest.xz))*contour*stroke;
 }
 // Let hands clear the wider layers of tulle and the pinafore.
 if((part.y==1.||part.y==3.) && clothWidth>0.){
 float reach=smoothstep(608.,973.,y)*clothWidth;
 p.x+=(part.y==1.?-1.:1.)*reach;
 p.z+=reach*1.18;
 }
 if(part.y==3.){
 p.xy=pivot(p.xy,vec2(259.,-8.),.31*smoothstep(814.,892.,y));
 }
 if(part.y==1.){
 p.xy=pivot(p.xy,vec2(-204.,-9.),-bones.z*smoothstep(807.,874.,y));
 float flex=smoothstep(580.,664.,y);
 p.yz=pivot(p.yz,vec2(213.,24.),-cloth.x*flex);
 p.xy=pivot(p.xy,vec2(-147.,213.),-bones.y*flex);
 p.xy=pivot(p.xy,vec2(-115.,407.),-bones.x*smoothstep(377.,476.,y));
 }
 if(part.y==2.)p.x+=cloth.y*smoothstep(694.,1080.,y);
 float torso=1.-smoothstep(638.,964.,y);
 bool arm=part.y==1.||part.y==3.;
 if(arm)torso=1.;
 p.xy=pivot(p.xy,vec2(10.,490.),bones.w*(1.-smoothstep(319.,374.,y)));
 p.xy=pivot(p.xy,vec2(16.,96.),body.x*torso);
 // Arms hang from the shoulders while the spine bends. Applying the
 // waist weight down the forearm would bend the wrist in a bow.
 if(arm)p.yz=pivot(p.yz,vec2(422.,0.),-body.w*.74);
 p.yz=pivot(p.yz,vec2(96.,0.),body.w*torso);
 p.xy+=vec2(body.y,-body.z)*(1.-smoothstep(790.,1510.,y));
 p.xz=pivot(p.xz,vec2(15.,0.),-yaw-cloth.z*torso);
 if(ink)p.z-=5.;
 world=p;
 base=paint.xyz;
 mat=int(part.x);
 radial=vec2(paint.w,part.z);
 uv=coords;
 if(part.x==0.){
  vec3 n=coords.xyz;
  if(part.y==3.)n.xy=pivot(n.xy,vec2(0.),.31*smoothstep(814.,892.,y));
  if(part.y==1.){
    float w=smoothstep(580.,664.,y);
    n.xy=pivot(n.xy,vec2(0.),-bones.z*smoothstep(807.,874.,y));
    n.yz=pivot(n.yz,vec2(0.),-cloth.x*w);
    n.xy=pivot(n.xy,vec2(0.),-bones.y*w-bones.x*smoothstep(377.,476.,y));
  }
  n.xy=pivot(n.xy,vec2(0.),bones.w*(1.-smoothstep(319.,374.,y))+body.x*torso);
  n.yz=pivot(n.yz,vec2(0.),body.w*(torso-(arm?.74:0.)));
  n.xz=pivot(n.xz,vec2(0.),-yaw-cloth.z*torso);
  uv.xyz=n;
 }
 detail=surfaceData;
 gl_Position=vec4(p.xy/size,-p.z/1400.,1.);
}`;
const fragment = `#version 300 es
precision highp float;
in vec2 detail;
in vec3 world,base,rest;
in vec2 radial;
in vec4 uv;
flat in int mat;
${portraitLight}
uniform bool ink;
uniform sampler2D atlas;

vec4 portraitAt(vec2 point){
 return texture(portraitMap,(point-vec2(288.,0.))/vec2(352.,352.),-.55);
}
// Use the same diffuse base, soft key and reflected room light across
// the underside of the jaw, the throat and the rest of the body.
vec3 complexion(vec3 p,vec3 n,vec3 albedo){
 float y=p.y,x=abs(p.x),z=p.z;
 float key=dot(n,normalize(vec3(-.44,.56,.73)));
 float fill=dot(n,normalize(vec3(.77,.29,-.51)));
 float soft=.5+.5*key;
 float fresnel=pow(clamp(1.-n.z,0.,1.),3.);
 float gloss=pow(max(0.,dot(n,normalize(vec3(-.24,.31,.92)))),24.);
 vec3 light=vec3(.581,.498,.471)+soft*vec3(.445,.511,.54)+max(0.,fill)*vec3(.136,.124,.121);
 vec3 tone=albedo*light+vec3(1.,.86,.81)*(.028*gloss+.023*fresnel);
 if(y<420.){
   float q=length(p.xz);
   float shadow=1.-smoothstep(280.+.35*z,365.+.21*z,y);
   float contact=(1.-smoothstep(38.,79.,q))*shadow;
   tone*=1.-vec3(.059,.135,.135)*shadow-vec3(.081,.095,.084)*contact;
   float tend=lobe(vec2(x,y),vec2(39.-.26*(y-306.),337.),vec2(9.,28.));
   float hollow=lobe(vec2(x,y),vec2(51.,370.-.12*x),vec2(39.,9.));
   float ridge=lobe(vec2(x,y),vec2(52.,383.-.169*x+3.*sin(.054*x)),vec2(40.,4.3));
   float throat=lobe(vec2(x,y),vec2(0.,379.),vec2(14.,9.));
   tone*=1.+smoothstep(3.,41.,z)*(.038*ridge-.081*hollow-.05*tend-.12*throat);
   float spine=lobe(vec2(x,y),vec2(0.,384.),vec2(8.,32.));
   tone*=1.-.055*spine*smoothstep(21.,45.,-z);
   tone*=1.-.11*(1.-smoothstep(31.,66.,x))*smoothstep(28.,49.,-z)*(1.-smoothstep(310.,374.,y));
 }
 // Grazing light from the warm room, with a little skin grain locked
 // to the surface. Keep fine detail out of the distant silhouette.
 float edge=pow(clamp(1.-n.z,0.,1.),4.)*mix(.27,1.,smoothstep(296.,336.,y));
 tone*=1.-vec3(.16,.225,.23)*edge;
 float grain=fract(52.982*fract(dot(floor(p*1.7),vec3(.0671,.00584,.039))));
 tone+=.012*(grain-.5);
 return tone;
}
uniform ivec3 flags;
out vec4 color;
vec4 panel(vec2 xy,int index){
 vec2 offset=vec2(index%3,index/3);
 return texture(atlas,(offset+clamp(xy/vec2(941.,1672.),.002,.998))/vec2(3.,2.));
}
// The painted front is registered in bind space. Carry that texture with
// the head when it moves, including the original ear, jaw ink and neck shadow.
vec3 studioPortrait(vec3 lit,vec3 n,float facing){
   vec2 point=vec2(rest.x+476.,rest.y);
   // Reduce the contribution of the painted contour where the surface
   // turns away from the original camera or was hidden behind the chin.
   float departure=1.-facing;
   vec3 refNormal=normalize(cross(dFdy(rest),dFdx(rest)));
   float exposed=smoothstep(.05,.52,refNormal.z)*smoothstep(.05,.45,n.z);
   if(mat==0){
      // Avoid projecting the overhanging chin onto the throat.
      float dx=max(0.,513.-point.x);
      float limit=321.4-.052*dx-.0048*dx*dx;
      point.y=max(point.y,limit);
      float flank=abs(point.x-476.);
      float throat=smoothstep(0.,.15,departure);
      exposed=(1.-smoothstep(28.,39.,flank))*(1.-throat);
   }
   else if(mat==6){
     // The lock under the ear meets the throat. Do not let the throat
     // travel on the back of the haircut as it comes into view.
     point.x=min(point.x,429.);
     exposed=smoothstep(262.,278.,point.y)*(1.-smoothstep(420.,441.,rest.x+476.));
   }
   else {
     exposed*=smoothstep(18.,62.,rest.z);
     exposed*=1.-smoothstep(553.,574.,point.x)*smoothstep(195.,238.,point.y);
     float jaw=smoothstep(248.,275.,point.y)*(1.-smoothstep(259.,305.,detail.x)*smoothstep(110.,130.,rest.z));
     exposed*=mix(1.,smoothstep(.26,.68,refNormal.z)*smoothstep(.21,.60,n.z),jaw);
     float lobe=(1.-smoothstep(421.,438.,point.x))*smoothstep(202.,221.,point.y);
     exposed=mix(exposed,smoothstep(-.25,.21,refNormal.z),lobe);
     exposed*=1.-smoothstep(268.,293.,point.y)*smoothstep(421.,435.,point.x)*(1.-smoothstep(456.,482.,point.x));
     exposed*=1.-smoothstep(268.,307.,point.y)*smoothstep(451.,484.,point.x);
   }
   // The portrait tile stops at row 352. The atlas continues into
   // the shoulders and contains the original head/body overlap.
   vec4 painted=portraitAt(vec2(point.x,min(point.y,350.)));
   float w=smoothstep(.81,.998,facing)*(1.-smoothstep(337.,359.,rest.y));
   w*=mix(1.,exposed,smoothstep(.00004,.0068,departure));
   // Match the original premultiplied color over opaque skin. Let the
   // mesh supply the silhouette instead of darkening translucent texels.
   float opacity=mix(1.,painted.a,smoothstep(.94,.99,painted.a));
   vec3 pigment=illuminate(painted.rgb*opacity,point);
   if(mat==0){
     vec4 throat=panel(point,0);
     pigment=mix(pigment,illuminate(throat.rgb,point),smoothstep(319.,325.,point.y)*smoothstep(.1,.8,throat.a));
     painted.a=max(painted.a,throat.a);
   }
   return mix(lit,pigment,w*smoothstep(.25,.94,painted.a));
}
void main(){
 if(mat>=8){

  color=vec4(mix(base,vec3(.19,.10,.095),detail.x*.19),1.);
  return;
 }
 if(ink){
   color=vec4(mix(vec3(.32,.2,.17),base*.385+vec3(.13,.022,.025),smoothstep(160.,230.,detail.x)),1.);
   return;
 }
 vec3 n=normalize(cross(dFdx(world),dFdy(world)));
 if(mat==0&&dot(uv.xyz,uv.xyz)>.01)n=normalize(uv.xyz);
 vec3 dye=base;
 float c=radial.y;
 float f=smoothstep(-.17,.20,c);
 if(mat==1||mat==6){
 float lateral=atan(radial.x,-c)/2.55;
 if(mat==6 && detail.y>0.)lateral=(detail.x+radial.x*.14)/2.4;
 vec2 xy=vec2(.5-clamp(lateral,-1.,1.)*.44,clamp((uv.y-5.)/318.,.055,.944));
 xy.x=mix(.5,xy.x,.26+.74*sin(xy.y*3.14159));
 vec4 rear=panel(xy*vec2(941.,1672.),5);
 vec3 hair=mix(vec3(.36,.227,.174),rear.rgb*vec3(.84,.88,.94),rear.a);
 dye=hair;
 if(mat==6 && detail.y>0.)dye*=.84+.17*c;
 if(mat==1){
 vec2 feature=uv.xy;
 feature.x=min(feature.x,574.-2.*smoothstep(218.,242.,uv.y));
 vec4 face=portraitAt(feature);
 vec4 other=portraitAt(uv.zw);
 // Light the two samples separately. Interpolating the texture coordinates
 // would sweep the highlight on the nose right across the cheek.
 float cheekFeather=smoothstep(209.,235.,detail.x);
 float mirror=smoothstep(.76-.19*cheekFeather,.84+.015*cheekFeather,radial.x)*smoothstep(119.,153.,uv.y);
 face.rgb=illuminate(face.rgb,feature);
 other.rgb=illuminate(other.rgb,uv.zw);
 face=mix(face,other,mirror);
 float side=smoothstep(.0,.14,c);

 float y=detail.x,z=detail.y;
 float under=smoothstep(248.+max(0.,z)*.16,259.+max(0.,z)*.16,y)*(1.-smoothstep(46.,90.,z));
 float edge=smoothstep(250.,260.,y)*(1.-smoothstep(429.,446.,uv.z));
 edge=max(edge,smoothstep(235.,246.,y)*smoothstep(412.,419.,uv.z)*(1.-smoothstep(423.,444.,uv.z)));
 float chin=smoothstep(258.,280.,y)*(1.-smoothstep(0.1,.62,c));
 vec3 skin=portraitAt(vec2(449.,259.)).rgb;
 float shade=smoothstep(247.,305.,y)*(1.-smoothstep(45.,100.,z));
 skin*=mix(vec3(1.),vec3(.96,.895,.875),shade);
 float brow=1.-smoothstep(166.,194.,y);
 side*=mix(1.,smoothstep(.34,.69,c),brow);
 dye=mix(hair,mix(hair,face.rgb,face.a),side);
 // Keep the lobe and its painted border in front of the nape.
 float lobeMask=(1.-smoothstep(412.,424.,uv.x))*smoothstep(.0,.19,c)*(1.-smoothstep(267.,277.,rest.y));
 float nape=smoothstep(0.,7.,z-36.+clamp(y-245.,0.,55.)*1.12+1.8*sin(.33*y));
 nape*=smoothstep(401.,419.,rest.x+476.);
 dye=mix(dye,mix(hair,skin,nape),max(under,max(edge,chin))*(1.-lobeMask));
 // Diffuse occlusion along the mandible, tucked behind the cheek.
 float jawEdge=267.+.56*(z-10.)-.0009*(z-30.)*(z-30.);
 float jawMask=smoothstep(252.,277.,y)*smoothstep(-9.,22.,z)*(1.-smoothstep(77.,109.,z));
 float shadow=smoothstep(-5.,6.,y-jawEdge);
 dye*=1.-vec3(.09,.126,.12)*shadow*jawMask;

 }
 }else if(mat>=2&&mat<=5){
 vec4 front=panel(uv.xy,mat-1);
 vec4 back=panel(uv.zw,mat-1);
 vec3 cloth=mix(mix(base,back.rgb,back.a*.84),mix(base,front.rgb,front.a),f);
 dye=cloth;
 if(mat==2){
 float rear=1.-smoothstep(-.48,.09,c);
 float seam=1.-smoothstep(0.,.024,abs(radial.x));
 vec3 plain=base*(.98+.04*sin(uv.y*.066)+.08*seam);
 if(flags.x==4&&uv.y<454.&&abs(uv.x-476.)<93.){
 float border=min(454.-uv.y,93.-abs(uv.x-476.));
 if(border<6.||(border>11.&&border<17.))plain=vec3(.98,.94,.88);
 }
 if(flags.x==2)plain=base*(1.+.17*cos(uv.y*.054)+.13*sin(uv.x*.1)+.42*seam+.52*exp(-pow(abs(uv.y-462.)/10.,2.)));
 if(flags.x==1||flags.x==2||flags.x==4||flags.x==5)dye=mix(dye,plain,rear);
 }
 if(mat==2&&abs(detail.y-3.)<.1)dye=base*(1.-.19*smoothstep(.77,.99,abs(radial.x)));
 if(mat==2&&detail.y>3.5){
 dye=mix(dye,base*(.86+.13*cos(uv.y*.058)),(1.-smoothstep(.13,.55,abs(c)))*.68);
 }
 if(mat==3&&flags.y==1){
 float rear=1.-smoothstep(-.34,.15,c);
 float seam=1.-smoothstep(.0,.018,abs(radial.x));
 vec3 denim=base*(.92+.09*sin(uv.x*.021)+.06*cos(uv.y*.091)-.18*seam);
 if(uv.y<707.)denim*=.8;
 denim*=1.+.04*sin(uv.x*1.8)*cos(uv.y*1.8);
 if(detail.y<1.&&uv.y>734.&&uv.y<808.-abs(abs(radial.x)-.48)*54.&&abs(abs(radial.x)-.48)<.275)denim*=.86;
 float side=(1.-smoothstep(.0,.68,abs(c)))*smoothstep(860.,990.,uv.y);
 denim=mix(denim,base*(.93+.04*sin(uv.y*.038)+.12*cos(radial.x*4.5)*smoothstep(896.,993.,uv.y)),max(step(1.,detail.y),smoothstep(817.,897.,uv.y)));
 float hip=smoothstep(788.,853.,uv.y)*(1.-smoothstep(925.,981.,uv.y));
 float backWeight=mix(rear,1.-smoothstep(-20.,65.,rest.z),hip);
 dye=mix(dye,mix(front.rgb,denim,1.-smoothstep(.4,.98,front.a)),hip*smoothstep(-25.,15.,rest.z));
 dye=mix(dye,denim,max(side,backWeight*(1.-smoothstep(890.,984.,uv.y))));
 }
 if(mat==3&&flags.x==3)dye=mix(dye,base*(1.+.06*cos(radial.x*33.)),(1.-f)*.88*(1.-smoothstep(803.,1128.,uv.y)));
 if(mat==3 && flags.x==3){
 float side=1.-smoothstep(.09,.72,abs(c));
 dye=mix(dye,base*(1.+.098*cos(c*26.+uv.y*.005)),side*.91);
 }
 if(mat==5){
 float arc=smoothstep(.41,.9,c)*smoothstep(1597.,1626.,uv.y);
 if(detail.y>1.5)arc=0.;
 float shine=.12*exp(-pow(abs(radial.x-.41)/.23,2.))+.10*exp(-pow(abs(detail.x-.65)/.09,2.));
 dye=mix(base*(.90+.14*cos(uv.y*.136))+shine,dye,arc*.83);
 if(detail.y>.5){
 dye*=.73+.27*smoothstep(.0,.11,detail.x);
 dye+=vec3(.09)*exp(-pow(abs(detail.x-.15)/.048,2.));
 }
 }
 if(mat==5&&detail.y>1.5&&detail.y<2.5&&c>.0&&base.g<.3){
 float frame=max(abs(radial.x*uv.z-.54)*4.5,abs(detail.x-.5)*2.2);
 if(frame<1.1&&frame>.72)dye=vec3(.88,.66,.39);
 }
 if(mat==5&&detail.y>2.5){
  float t=detail.x;
  float side=abs(radial.x);
  float heel=smoothstep(-.69,-.57,c+.36*t);
  vec3 canvas=vec3(.98,.926,.932);
  vec3 wine=base*(.95+.15*cos(t*13.));
  float panel=step(.11,t)*step(t,.79)*heel;
  float stripe=1.-smoothstep(.09,.12,abs(c+.42*t-.58));
  dye=mix(wine,canvas,panel*(1.-stripe));
  if(c>.52 && t>.14 && t<.78){
   // Burgundy criss-cross laces over an ivory tongue.
   float laces=abs(sin(27.*t+2.8*side));
   if((t<.56&&side<.7&&laces<.56)||abs(t-.66-side*.14)<.018)dye=wine*.91;
  }
  if(t>.81)dye=canvas*(.925+.07*cos(t*78.));
 }
 if(mat==7){
  dye=detail.y>2.5?vec3(.39,.083,.144):vec3(.105,.083,.098)*(.91+.23*radial.x);
 }
 if(mat==4 && flags.z!=1){
 float side=1.-smoothstep(.06,.64,abs(c));
 vec3 knit=base;
 if(base.g<.85 && mod(uv.y,100.)<50.)knit=vec3(.995,.958,.989);
 dye=mix(dye,knit,side*.94);
 }
 if(mat==4&&detail.y<-.5){
  float stocking=smoothstep(1258.,1314.,uv.y);
  dye=mix(dye,base*(.98+.022*cos(radial.x*3.)),stocking*.96);
 }
 if(mat==4&&detail.y>.5){
  float fold=cos(16.*atan(radial.x,c));
  dye*=.94+.045*fold;
  if(detail.x<.12 || detail.x>.94)dye*=.9;
 }
 if(mat==4&&flags.z==1){
 float arc=atan(radial.x,c)*52.;
 float line=min(abs(sin(.21*(arc+uv.y))),abs(sin(.21*(arc-uv.y))));
 dye=mix(base*.43,base,smoothstep(.05,.33,line));
 }
 }
 float diffuse=dot(n,normalize(vec3(-.44,.51,.74)));
 float rim=pow(clamp(1.-n.z,0.,1.),3.);
 float light=.855+.22*diffuse+.045*rim;
 if(mat==1){
 // Keep painted highlights in the portrait, shade the skull and the contour.
 float ear=paintedEar(uv.xy);
 light=mix(light,1.,f)-.12*rim*(1.-ear)-.18*f*abs(sin(yaw))*max(0.,.57-diffuse);
 }
 if(mat==0||mat==1){
    float radius=length(rest.xz);
    float join=mat==0?1.:smoothstep(225.,254.,rest.y)*(1.-smoothstep(64.,84.,radius));
    if(join>0.){
      vec3 skin=textureLod(portraitMap,vec2(161.,259.)/352.,0.).rgb;
      // Both surfaces share the same curved shading normal as they meet.
      // This keeps a grazing light from tracing the edge of the neck.
      float junction=smoothstep(231.,263.,rest.y)*(1.-smoothstep(308.,327.,rest.y))
          *smoothstep(40.,52.,radius)*(1.-smoothstep(60.,80.,radius));
      if(junction>0.){
        vec3 neck=normalize(vec3(rest.x,-.73*(radius-32.),rest.z-25.));
        float turn=yaw+cloth.z;
        float tilt=body.x+bones.w;
        neck.xy=mat2(cos(tilt),sin(tilt),-sin(tilt),cos(tilt))*neck.xy;
        neck.yz=mat2(cos(body.w),sin(body.w),-sin(body.w),cos(body.w))*neck.yz;
        neck.xz=mat2(cos(turn),-sin(turn),sin(turn),cos(turn))*neck.xz;
        n=normalize(mix(n,neck,junction));
      }
      vec3 bodyColor=complexion(rest,n,skin);
      if(mat==0){
       float y=rest.y;
       if(detail.y==1.){
          // Preserve the soft neck values and contour of the drawing.
          float frontSkin=smoothstep(-.15,.85,cos(yaw+cloth.z))*smoothstep(283.,329.,y)*(1.-smoothstep(374.,443.,y));
          bodyColor=mix(bodyColor,skin,frontSkin*.52);
          float edge=(1.-smoothstep(.07,.41,abs(n.z)))*(1.-smoothstep(350.,385.,y)*.56);
          bodyColor*=1.-vec3(.38,.49,.47)*edge*frontSkin;
         float lateral=abs(rest.x);
         float belly=lobe(vec2(rest.x,y),vec2(22.,653.),vec2(4.,7.));
         float waist=lobe(vec2(lateral,y),vec2(70.,638.),vec2(20.,57.));
         float midriff=smoothstep(565.,604.,y)*smoothstep(10.,61.,rest.z);
         bodyColor*=1.-midriff*(.064*waist+.18*belly);
         float armhole=smoothstep(60.,135.,lateral)*smoothstep(363.,439.,y);
         if(flags.x==0||flags.x==2||flags.x==4)bodyColor*=1.-.16*armhole;
         if(flags.x==5)bodyColor*=1.-.14*lobe(vec2(lateral,y),vec2(77.,407.),vec2(20.,50.));
         float collar=flags.x==0?445.+32.*exp(-abs((rest.x-28.)*.045))*smoothstep(0.,57.,rest.z):445.;
         float occlusion=exp(-abs(y-collar)/9.)*smoothstep(348.,409.,y);
         bodyColor*=1.-.108*occlusion;
         if(flags.x==0)bodyColor*=1.-.12*lobe(vec2(y,0.),vec2(611.,0.),vec2(13.,1.));
       }
       if(detail.y==2.){
        float joint=lobe(vec2(y,c),vec2(622.,-.5),vec2(26.,.85));
        float hand=smoothstep(836.,915.,y);
        float inner=smoothstep(.25,.95,-sign(rest.x)*radial.x);
        float fold=exp(-abs(y-626.-radial.x*3.)*.48)*max(0.,c);
        bodyColor*=1.-vec3(.024,.085,.082)*(joint+.48*hand)-.085*fold;
        bodyColor*=1.-.155*inner*(1.-smoothstep(501.,684.,y));
       }
       if(detail.y==3.||detail.y==4.){
         float t=detail.x;
         float joint=exp(-abs(t-.52)*18.)+.7*exp(-abs(t-.763)*23.);
         float crease=exp(-abs(t-.515+.02*radial.x)*106.)+exp(-abs(t-.75)*118.);
         bodyColor*=1.-vec3(.012,.065,.062)*(.67*joint+.73*t)-.026*crease*(.2+.8*max(0.,-c));
         bodyColor*=1.-.087*(1.-smoothstep(.19,.65,t))*(.45+.55*abs(radial.x));
         float nail=length(vec2(radial.x/.65,(t-.886)/.084));
         float polish=smoothstep(.58,.85,c)*(1.-smoothstep(.87,1.13,nail));
         bodyColor=mix(bodyColor,bodyColor*vec3(.967,.805,.8)+vec3(.042,.052,.052)+.12*lobe(vec2(radial.x,t),vec2(-.27,.913),vec2(.172,.066)),polish);
       }
       if(detail.y==5.){
        float knee=exp(-pow(abs(y-1132.)/36.,2.));
        bodyColor*=1.-vec3(.022,.096,.09)*knee;
        bodyColor*=1.-.122*(1.-smoothstep(974.,1105.,y));
       }
      }
      dye=mix(dye*light,bodyColor,join);
      light=1.;
    }
 }
 if(mat==2)light-=.05*rim;
 vec3 lit=dye*light+vec3(.025,.016,.013)*rim;
 float facing=cos(yaw+cloth.z)*cos(body.w);
 if(facing>.81 && (mat==1||mat==6||(mat==0&&detail.y==1.&&rest.y<360.)))
    lit=studioPortrait(lit,n,facing);
 color=vec4(lit,1.);
}`;
export function makeOrbit(gl) {
  const program = gl.createProgram();
  for (const [type, src] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ]) {
    const stage = gl.createShader(type);
    gl.shaderSource(stage, src);
    gl.compileShader(stage);
    if (!gl.getShaderParameter(stage, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(stage));
    gl.attachShader(program, stage);
    gl.deleteShader(stage);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
  const vao = gl.createVertexArray(),
    vbo = gl.createBuffer(),
    ibo = gl.createBuffer(),
    texture = gl.createTexture();
  const portraitTexture = gl.createTexture();
  const portraitMap = gl.getUniformLocation(program, "portraitMap");
  const anisotropy = gl.getExtension("EXT_texture_filter_anisotropic");
  let lastPortrait;
  function setPortrait({ source, scale }) {
    if (source === lastPortrait) return;
    // Preserve the native painted detail. Atlas cells are sized for full garments.
    const tile = document.createElement("canvas");
    tile.width = tile.height = 352 * scale;
    tile.getContext("2d").drawImage(source, -288 * scale, 0);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, portraitTexture);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, tile);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    if (anisotropy)
      gl.texParameterf(
        gl.TEXTURE_2D,
        anisotropy.TEXTURE_MAX_ANISOTROPY_EXT,
        Math.min(8, gl.getParameter(anisotropy.MAX_TEXTURE_MAX_ANISOTROPY_EXT)),
      );
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.activeTexture(gl.TEXTURE0);
    lastPortrait = source;
  }
  const flags = gl.getUniformLocation(program, "flags");
  let outfit;
  const loc = Object.fromEntries(
    ["blink", "yaw", "size", "body", "bones", "cloth", "clothWidth"].map((k) => [
      k,
      gl.getUniformLocation(program, k),
    ]),
  );
  const zero = new Float32Array(4);
  let count = 0,
    faceCount = 0;
  const ink = gl.getUniformLocation(program, "ink");
  function wear(parts, look, tone) {
    const mesh = build(look, tone);
    setPortrait(parts.find((p) => p.kind === "head"));
    outfit = [
      [
        "blue-puff",
        "wine-wrap",
        "black-moto-jacket",
        "pink-gown",
        "navy-sailor-pleated-dress",
        "black-button-pinafore",
      ].indexOf((look.dresses || look.tops).id),
      !look.dresses && look.bottoms.id === "denim-flares" ? 1 : 0,
      look.socks?.id === "black-fishnet-tights" ? 1 : 0,
    ];
    count = mesh.indices.length;
    faceCount = mesh.faceCount;
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    gl.bufferData(gl.ARRAY_BUFFER, mesh.vertices, gl.STATIC_DRAW);
    for (const [i, n, offset] of [
      [0, 3, 0],
      [1, 4, 3],
      [2, 3, 7],
      [3, 4, 10],
      [4, 2, 14],
    ]) {
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i, n, gl.FLOAT, false, 64, offset * 4);
    }
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibo);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, mesh.indices, gl.STATIC_DRAW);
    const atlas = document.createElement("canvas");
    atlas.width = W * 3;
    atlas.height = H * 2;
    const g = atlas.getContext("2d");
    const skinMap = parts.find((p) => p.kind === "body").map;
    g.drawImage(skinMap, 0, 0);
    if (rearHair.naturalWidth) g.drawImage(rearHair, 2 * W, H, W, H);
    const slots = [
      "head",
      look.dresses ? "dresses" : "tops",
      look.dresses ? "dresses" : "bottoms",
      "socks",
      "shoes",
    ];
    slots.forEach((key, i) => {
      const p = parts.find((x) => x.kind === key);
      if (p) g.drawImage(p.map, (i % 3) * W, Math.floor(i / 3) * H);
    });
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, atlas);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.generateMipmap(gl.TEXTURE_2D);
    atlas.width = atlas.height = 1;
  }
  const hairMotion = createHair(gl);
  function draw(degrees, h, pose, now = 0, reduced = false) {
    gl.useProgram(program);
    gl.bindVertexArray(vao);
    gl.viewport(0, 0, gl.canvas.width, gl.canvas.height);
    gl.depthRange(0, 1);
    gl.disable(gl.CULL_FACE);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniform1f(loc.clothWidth, outfit[0] === 3 ? 72 : outfit[0] === 5 ? 25 : 0);
    gl.uniform3iv(flags, outfit);
    gl.uniform1i(portraitMap, 1);
    gl.uniform1f(loc.blink, blinkAt(now, reduced));
    gl.uniform1f(loc.yaw, (degrees * PI) / 180);
    gl.uniform2f(loc.size, (H * 0.5 * gl.canvas.width) / h, (H * 0.5 * gl.canvas.height) / h);
    for (const k of ["body", "bones", "cloth"]) gl.uniform4fv(loc[k], pose?.[k] || zero);
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, portraitTexture);
    gl.activeTexture(gl.TEXTURE0);
    gl.uniform1i(ink, 0);
    gl.drawElements(gl.TRIANGLES, count, gl.UNSIGNED_INT, 0);
    // One thin outline around the jaw, visible only beyond the outer contour.
    gl.enable(gl.CULL_FACE);
    gl.cullFace(gl.FRONT);
    gl.uniform1i(ink, 1);
    gl.drawElements(gl.TRIANGLES, faceCount, gl.UNSIGNED_INT, 0);
    gl.cullFace(gl.BACK);
    gl.uniform1i(ink, 0);
    hairMotion.draw(degrees, h, pose, now, reduced);
  }
  return { wear, draw };
}
