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
  [334, 446, 514, 40],
  [355, 425, 532, 46],
  [371, 347, 580, 58],
  [400, 337, 599, 68],
  [438, 351, 603, 79],
  [469, 369, 618, 93, 6],
  [488, 375, 623, 98, 9],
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
    [375, 351, 381, 15],
    [389, 327, 388, 31],
    [417, 314, 389, 39],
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
    [382, 562, 589, 15],
    [404, 552, 614, 32],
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
  return [
    y,
    mix(a[1], b[1], t),
    mix(a[2], b[2], t),
    mix(a[3], b[3], t),
    mix(a[4] || 0, b[4] || 0, t),
  ];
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
  ];
  const data = [],
    triangles = [];
  function loft(profile, mat, rig = 0, adjust = null, N = 64) {
    const start = data.length / 14;
    const low = profile[0][0],
      high = profile.at(-1)[0],
      steps = Math.max(5, Math.ceil((high - low) / 5));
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
        );
        if (j) {
          const k = start + j * N + i,
            q = start + j * N + ((i + 1) % N);
          triangles.push(k - N, k, q, q, q - N, k - N);
        }
      }
    }
    // Fan caps close the cut ends of collars, cuffs, and soles.
    const end = start + steps * N;
    for (let i = 1; i < N - 1; i++)
      triangles.push(start, start + i, start + i + 1, end, end + i + 1, end + i);
  }
  // Original portrait on the facial hemisphere, brunette hair on the rear.
  loft(
    [
      [10, 452, 488, 19],
      [17, 423, 514, 50],
      [31, 393, 545, 79],
      [57, 362, 574, 107],
      [82, 343, 591, 122],
      [110, 329, 602, 136],
      [148, 321, 604, 141],
      [183, 326, 596, 134],
      [227, 345, 579, 114],
      [260, 379, 568, 94],
      [285, 414, 551, 69, 13],
      [305, 455, 532, 46, 34],
      [315, 488, 516, 19, 54],
    ],
    head,
    0,
    (v, s, c) => {
      // Form the nose, cheeks and chin without altering front coordinates.
      v.z +=
        Math.max(0, c) *
        (18 * bell(v.x, 488, 19) * bell(v.y, 220, 12) +
          14 * bell(v.y, 251, 48) -
          8 * bell(v.y, 188, 19) +
          9 * bell(v.y, 297, 10));
      v.bu = 367 + s * 37;
      v.bv = clamp(v.y, 90, 191);
    },
    96,
  );
  loft(
    [
      [245, 428, 521, 41],
      [326, 435, 518, 43],
      [379, 419, 536, 52],
    ],
    skin,
  );
  loft(
    [
      [170, 345, 579, 81, -42],
      [238, 364, 564, 77, -47],
      [274, 388, 541, 62, -47],
      [298, 422, 512, 39, -52],
      [312, 450, 491, 17, -52],
    ],
    hair,
    0,
    (v, s, c, a) => {
      v.y += 6 * Math.sin(a * 19) * clamp((v.y - 271) / 38);
    },
  );
  const waist = blue ? 610 : wine ? 730 : moto ? 713 : 671;
  // Skin ends inside the bodice. No hidden bare torso can poke through it.
  loft(crop(chest, 334, moto || sailor ? 415 : 485), skin);
  if (blue) loft(crop(chest, 571, 709), skin);
  const neckline = blue ? 441 : wine ? 443 : moto || sailor ? 362 : 447;
  loft(pad(crop(chest, neckline, waist), moto ? 13 : sailor ? 9 : 4), top, 0, (v, s, c, a) => {
    const f = clamp((waist - v.y) / (waist - neckline)),
      front = Math.max(0, c);
    if (blue || gown) v.y += front * (blue ? 27 : 11) * f ** 3;
    if (blue) v.y -= bell(Math.abs(s), 0.55, 0.37) * 16 * f ** 4;
    if (wine) v.y += front * (14 * s - 8) * f ** 4;
    if (blue) v.y += Math.sin(3 * a) * 7 * f ** 5;
    if (gown) v.y -= bell(Math.abs(s), 0.55, 0.29) * 12 * f ** 3;
    if (moto || sailor) v.z += c * 9 * f;
    if (moto || sailor) v.y += (front * 28 - 11) * f ** 4;
    if (moto || sailor || wine) v.z += Math.sign(c) * Math.max(0, 1 - Math.abs(s)) * 8;
    if (moto) v.z += c * 10;
    if (blue) v.y += Math.sin(a * 2) * 6 * f;
    if (wine) v.x -= 20 * bell(v.y, 670, 65) * (1 - s) * 0.5;
    if (pin || sailor || wine) v.bu = clamp(451 + s * 24, 429, 476);
    if (gown) v.bu = 520 + s * 52;
    if (moto) v.bu = 449 + Math.abs(s) * 23;
    if (blue) v.bu = 480 + s * 53;
    v.v = v.y;
  });
  if (moto || sailor)
    loft(
      [
        [347, 428, 522, 50],
        [355, 415, 541, 59],
        [374, 391, 557, 67],
      ],
      top,
      0,
      (v, s, c) => {
        v.y += Math.max(0, c) * 18;
        v.v = v.y;
      },
    );
  if (pin)
    for (const x of [405, 560])
      loft(
        [
          [365, x - 11, x + 11, 49],
          [384, x - 18, x + 18, 63],
          [410, x - 18, x + 18, 77],
          [462, x - 14, x + 24, 89],
        ],
        top,
      );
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
        [339, 404, 445, 22, 48],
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
    if (!blue && !moto) loft(crop(arm, sailor ? 490 : arm[0][0], 845), skin, rig);
    if (blue || moto || sailor) {
      const rows = crop(arm, arm[0][0], sailor ? 553 : 845);
      const sleeve = rows.map(([y, l, r, d, z]) => {
        const extra = blue ? 5 + 16 * bell(y, 778, 71) : sailor ? 9 + 14 * bell(y, 481, 50) : 5;
        return [y, l - extra, r + extra, d + extra, z || 0];
      });
      {
        const x = i ? 586 : 356;
        sleeve[0] = [380, x - 33, x + 33, 33];
        sleeve.unshift(
          [blue ? 363 : 371, x - 15, x + 15, 14],
          [blue ? 370 : 375, x - 26, x + 26, 25],
        );
      }
      if (blue) sleeve.push([850, i ? 714 : 239, i ? 754 : 284, 22, 26]);
      if (blue || moto) {
        const end = sleeve.at(-1);
        const wrist = i ? 735 : 262;
        end[1] = wrist - 25;
        end[2] = wrist + 25;
        end[3] = 26;
        sleeve.push([end[0] + 7, wrist - 23, wrist + 23, 23, 26]);
      }
      loft(sleeve, top, rig, (v, s, c) => {
        v.y += (i ? -1 : 1) * s * 8;
        if (blue || sailor) v.y += 4 * Math.sin(6 * Math.asin(s)) * bell(v.y, 413, 55);
        if (blue || sailor) v.z += c * 3 * Math.sin(s * 11);
        v.bu = v.u;
        v.bv = v.v;
      });
    }
    // Taper hands from the original wrist position with distinct fingertips.
    const palm = i
      ? [
          [829, 697, 744, 23, 22],
          [867, 716, 789, 22, 31],
          [897, 745, 798, 18, 36],
          [907, 752, 795, 13, 38],
        ]
      : [
          [832, 243, 288, 22, 23],
          [872, 224, 286, 24, 33],
          [906, 207, 288, 20, 37],
          [923, 205, 287, 15, 37],
        ];
    loft(palm, skin, rig);
    const thumb = i
      ? [
          [864, 714, 735, 12, 40],
          [896, 719, 739, 9, 56],
          [916, 728, 734, 4, 60],
        ]
      : [
          [869, 268, 289, 12, 41],
          [903, 274, 295, 10, 57],
          [926, 277, 287, 5, 65],
        ];
    loft(thumb, skin, rig, null, 24);
    for (let f = 0; f < 4; f++) {
      const x = i ? 758 + 11 * f : 214 + 15 * f,
        y = i ? 895 : 909,
        len = (i ? 61 : 71) - Math.abs(2 - f) * 8;
      const shift = i ? 4 : 8;
      loft(
        [
          [y, x - 10, x + 10, 13, 37],
          [y + len * 0.66, x - 9 + shift, x + 9 + shift, 9, 44],
          [y + len - 6, x + shift - 7, x + shift + 6, 7, 50],
          [y + len, x + shift - 2, x + shift + 2, 2, 50],
        ],
        skin,
        rig,
        null,
        18,
      );
    }
  }
  if (denim) {
    loft(
      [
        [659, 404, 595, 78],
        [710, 381, 618, 94],
        [790, 348, 643, 110],
        [854, 345, 645, 110],
        [899, 355, 640, 99],
      ],
      bottom,
      0,
      (v, s) => {
        v.bu = 449 + Math.abs(s) * 23;
      },
    );
  } else {
    const end = gown ? 1595 : pin ? 1173 : sailor ? 954 : 983;
    const rows = gown
      ? [
          [649, 400, 604, 91],
          [737, 339, 657, 133],
          [858, 245, 749, 196],
          [1000, 173, 811, 250],
          [1177, 124, 869, 309],
          [1400, 14, 927, 394],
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
        v.y -= (gown ? 90 : 39) * s * s * t ** 3;
        v.u = v.x;
        v.v = Math.min(v.y, end - 20 - 35 * s * s);
        v.bv = v.v;
        if (pin) v.bu = 441 - Math.abs(s) * (40 + t * 143);
        if (gown) {
          v.bu = 480 + s * (48 + t * 210);
          v.bv = clamp(v.y + 40, 810, 1510);
        }
      },
      156,
    );
  }
  for (let i = 0; i < 2; i++) {
    const leg = legs[i];
    if (denim) {
      const end = i ? [1585, 416, 585, 86, -4] : [1570, 243, 404, 87, 52];
      const rows = pad(crop(leg, 832, 1190), 8);
      rows.push(
        ...(i
          ? [[1324, 432, 561, 68, -44], [1480, 424, 578, 81, -30], end]
          : [[1330, 312, 437, 67, 29], [1490, 227, 418, 86, 15], end]),
      );
      loft(rows, bottom, 0, (v, s) => {
        v.bu = v.u;
        v.bv = Math.max(v.y, 931);
      });
    } else if (!gown) {
      const fish = socks?.id === "black-fishnet-tights",
        ruffle = socks?.id === "white-ruffle-cuff-knee-socks";
      const start = pin ? 1070 : 840;
      const cuff = socks ? (fish ? start : ruffle ? 1190 : 995) : 1545;
      if (start < cuff) loft(crop(leg, start, cuff), skin);
      if (socks) {
        loft(pad(crop(leg, Math.max(start, cuff - 4), 1540), 2), sock);
        if (ruffle)
          loft(pad(crop(leg, cuff - 12, cuff + 38), 12), sock, 0, (v, s, c, a) => {
            v.y += 5 * Math.cos(12 * a);
          });
      }
    }
    const foot = i
      ? [
          [1520, 447, 503, 35, -23],
          [1576, 428, 513, 55, -5],
          [1615, 439, 557, 84, 34],
          [1648, 473, 580, 76, 68],
          [1661, 499, 561, 43, 89],
        ]
      : [
          [1519, 256, 333, 39, 18],
          [1568, 249, 340, 56, 41],
          [1610, 267, 350, 89, 83],
          [1647, 279, 365, 92, 105],
          [1660, 300, 356, 52, 130],
        ];
    const trainers = shoes?.id === "burgundy-sneakers";
    if (!trainers) loft(shoes ? crop(foot, 1519, 1613) : foot, socks ? sock : skin);
    else loft(crop(foot, 1519, 1560), socks ? sock : skin);
    if (shoes) {
      const toe = pad(crop(foot, trainers ? 1525 : 1600, 1659), trainers ? 12 : 5);

      // Carry the heel of the sneaker to the floor. Keep a rounded toe box.
      if (trainers) {
        toe.splice(
          2,
          toe.length - 2,
          ...(i
            ? [
                [1614, 411, 568, 110, 48],
                [1644, 410, 590, 117, 53],
                [1658, 414, 588, 116, 53],
              ]
            : [
                [1614, 237, 370, 114, 84],
                [1644, 234, 386, 122, 88],
                [1658, 236, 382, 121, 88],
              ]),
        );
      } else {
        toe.splice(
          1,
          toe.length - 1,
          ...(i
            ? [
                [1616, 438, 565, 79, 48],
                [1640, 459, 586, 73, 90],
                [1657, 470, 581, 69, 91],
              ]
            : [
                [1616, 262, 359, 86, 86],
                [1640, 272, 380, 81, 128],
                [1657, 279, 379, 78, 127],
              ]),
        );
      }
      loft(toe, shoe, 0, (v, s, c) => {
        if (trainers) {
          v.y += c * 20 * clamp((1590 - v.y) / 72);
          return;
        }
        v.y -= Math.abs(s) * 5 * clamp((1640 - v.y) / 26);
      });
      const [, l, r, d, z] = toe.at(-1);
      loft(
        [
          [1648, l - 1, r + 1, d + 1, z],
          [1658, l, r, d, z],
          [1664, l + 5, r - 5, d - 5, z],
        ],
        sole,
        0,
        (v, s, c) => {
          v.y -= Math.max(0, -c) ** 2 * (trainers ? 0 : 24);
        },
      );
      if (!trainers) {
        loft(pad(crop(foot, 1561, 1577), 4), shoe, 0, (v, s, c) => {
          v.y += s * 5 + c * 6;
        });
        const x = i ? 460 : 271;
        const cz = i ? -39 : -5;
        loft(
          [
            [1550, x - 11, x + 21, 16, cz + 9],
            [1578, x - 23, x + 26, 34, cz + 12],
            [1600, x - 16, x + 19, 29, cz + 23],
            [1634, x + 7, x + 32, 18, cz + 67],
          ],
          shoe,
        );
        loft(
          [
            [1580, x - 17, x + 17, 22, cz],
            [1600, x - 12, x + 13, 14, cz],
            [1661, x - 7, x + 7, 9, cz],
          ],
          sole,
        );
      }
    }
  }
  return { vertices: new Float32Array(data), indices: new Uint32Array(triangles) };
}
const vertex = `#version 300 es
layout(location=0) in vec3 pos;
layout(location=1) in vec4 coords;
layout(location=2) in vec3 part;
layout(location=3) in vec4 paint;
uniform vec2 size;
uniform float yaw,clothWidth;
uniform vec4 bones,body,cloth;
out vec3 world,base;
out vec2 radial;
out vec4 uv;
flat out int mat;
vec2 pivot(vec2 p,vec2 o,float a){
 float c=cos(a),s=sin(a);
 return o+mat2(c,s,-s,c)*(p-o);
}
void main(){
 vec3 p=pos;
 float y=836.-p.y;
 // Let hands clear the wider layers of tulle and the pinafore.
 if((part.y==1.||part.y==3.) && clothWidth>0.){
 float reach=smoothstep(608.,973.,y)*clothWidth;
 p.x+=(part.y==1.?-1.:1.)*reach;
 p.z+=reach*1.18;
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
 p.xy=pivot(p.xy,vec2(10.,490.),bones.w*(1.-smoothstep(319.,374.,y)));
 p.xy=pivot(p.xy,vec2(16.,96.),body.x*torso);
 p.yz=pivot(p.yz,vec2(96.,0.),body.w*torso);
 p.xy+=vec2(body.y,-body.z)*(1.-smoothstep(790.,1510.,y));
 p.xz=pivot(p.xz,vec2(15.,0.),-yaw-cloth.z*torso);
 world=p;
 base=paint.xyz;
 mat=int(part.x);
 radial=vec2(paint.w,part.z);
 uv=coords;
 // The portrait is drawn at a three-quarter angle. Recenter the
 // projection on the bridge of the nose as the camera moves to profile.
 if(mat==1){
 float weight=smoothstep(.18,1.33,abs(yaw));
 uv.x+=weight*max(0.,part.z)*42.*smoothstep(66.,173.,y);
 }
 gl_Position=vec4(p.xy/size,-p.z/1400.,1.);
}`;
const fragment = `#version 300 es
precision highp float;
in vec3 world,base;
in vec2 radial;
in vec4 uv;
flat in int mat;
uniform sampler2D atlas;
uniform ivec3 flags;
out vec4 color;
vec4 panel(vec2 xy,int index){
 vec2 offset=vec2(index%3,index/3);
 return texture(atlas,(offset+clamp(xy/vec2(941.,1672.),.002,.998))/vec2(3.,2.));
}
void main(){
 vec3 n=normalize(cross(dFdx(world),dFdy(world)));
 vec3 dye=base;
 float c=radial.y;
 float f=smoothstep(-.17,.20,c);
 if(mat==1||mat==6){
 vec4 face=panel(uv.xy,0);
 float strand=sin(atan(radial.x,radial.y)*43.+uv.y*.029);
 vec3 hair=vec3(.376,.236,.187)*(.94+.055*strand+.035*sin(strand*11.)+.13*sin(strand*2.+uv.y*.032));
 hair+=vec3(.14,.095,.068)*exp(-pow(abs(uv.y-117.)/52.,2.));
 float lateral=atan(radial.x,-c)/1.98;
 vec2 xy=vec2(.5-clamp(lateral,-1.,1.)*.44,clamp((uv.y-5.)/318.,.055,.944));
 xy.x=mix(.5,xy.x,.26+.74*sin(xy.y*3.14159));
 vec4 rear=panel(xy*vec2(941.,1672.),5);
 hair=mix(hair,rear.rgb*vec3(.82,.88,.95),rear.a);
 dye=hair;
 if(mat==1){
 float fringe=smoothstep(.17,.49,c);
 // Feather the silhouette where the cheek meets the side hair.
 if(radial.x>0.)fringe*=smoothstep(.45,.73,c);
 dye=mix(hair,mix(hair,face.rgb,face.a),fringe);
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
 if(mat==3&&flags.y==1){
 float rear=1.-smoothstep(-.34,.15,c);
 float seam=1.-smoothstep(.0,.018,abs(radial.x));
 vec3 denim=base*(.92+.09*sin(uv.x*.021)+.06*cos(uv.y*.091)-.18*seam);
 if(uv.y<707.)denim*=.8;
 denim*=1.+.04*sin(uv.x*1.8)*cos(uv.y*1.8);
 if(uv.y>734.&&uv.y<808.-abs(abs(radial.x)-.48)*54.&&abs(abs(radial.x)-.48)<.275)denim*=.86;
 float side=(1.-smoothstep(.0,.68,abs(c)))*smoothstep(860.,990.,uv.y);
 if(uv.y>890.)denim=base*(.93+.12*cos(radial.x*4.5)+.04*sin(uv.y*.038));
 dye=mix(dye,denim,max(side,rear*(1.-smoothstep(850.,980.,uv.y))));
 }
 if(mat==3&&flags.x==3)dye=mix(dye,base*(1.+.06*cos(radial.x*33.)),(1.-f)*.88*(1.-smoothstep(803.,1128.,uv.y)));
 if(mat==3 && flags.x==3){
 float side=1.-smoothstep(.09,.72,abs(c));
 dye=mix(dye,base*(1.+.098*cos(c*26.+uv.y*.005)),side*.91);
 }
 if(mat==5){
 float arc=smoothstep(.1,.74,c);
 float shine=.13*exp(-pow(abs(radial.x-.41)/.23,2.));
 dye=mix(base*(.90+.14*cos(uv.y*.136))+shine,dye,arc);
 }
 if(mat==4 && flags.z!=1){
 float side=1.-smoothstep(.06,.64,abs(c));
 vec3 knit=base;
 if(base.g<.85 && mod(uv.y,100.)<50.)knit=vec3(.995,.958,.989);
 dye=mix(dye,knit,side*.94);
 }
 if(mat==4&&flags.z==1){
 float arc=atan(radial.x,c)*52.;
 float line=min(abs(sin(.21*(arc+uv.y))),abs(sin(.21*(arc-uv.y))));
 dye=mix(base*.43,base,smoothstep(.05,.33,line));
 }
 }
 float diffuse=dot(n,normalize(vec3(-.44,.51,.74)));
 float rim=pow(max(0.,1.-n.z),3.);
 float light=.855+.22*diffuse+.045*rim;
 if(mat==1)light=mix(light,1.,f*.88);
 if(mat==0)light=.878+.137*diffuse-.065*rim;
 color=vec4(dye*light+vec3(.025,.016,.013)*rim,1.);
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
  const flags = gl.getUniformLocation(program, "flags");
  let outfit;
  const loc = Object.fromEntries(
    ["yaw", "size", "body", "bones", "cloth", "clothWidth"].map((k) => [
      k,
      gl.getUniformLocation(program, k),
    ]),
  );
  const zero = new Float32Array(4);
  let count = 0;
  function wear(parts, look, tone) {
    const mesh = build(look, tone);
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
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    gl.bufferData(gl.ARRAY_BUFFER, mesh.vertices, gl.STATIC_DRAW);
    for (const [i, n, offset] of [
      [0, 3, 0],
      [1, 4, 3],
      [2, 3, 7],
      [3, 4, 10],
    ]) {
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i, n, gl.FLOAT, false, 56, offset * 4);
    }
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibo);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, mesh.indices, gl.STATIC_DRAW);
    const atlas = document.createElement("canvas");
    atlas.width = W * 3;
    atlas.height = H * 2;
    const g = atlas.getContext("2d");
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
  function draw(degrees, h, pose) {
    gl.useProgram(program);
    gl.bindVertexArray(vao);
    gl.viewport(0, 0, gl.canvas.width, gl.canvas.height);
    gl.depthRange(0, 1);
    gl.disable(gl.CULL_FACE);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniform1f(loc.clothWidth, outfit[0] === 3 ? 72 : outfit[0] === 5 ? 25 : 0);
    gl.uniform3iv(flags, outfit);
    gl.uniform1f(loc.yaw, (degrees * PI) / 180);
    gl.uniform2f(loc.size, (H * 0.5 * gl.canvas.width) / h, (H * 0.5 * gl.canvas.height) / h);
    for (const k of ["body", "bones", "cloth"]) gl.uniform4fv(loc[k], pose?.[k] || zero);
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.drawElements(gl.TRIANGLES, count, gl.UNSIGNED_INT, 0);
    gl.enable(gl.CULL_FACE);
  }
  return { wear, draw };
}
