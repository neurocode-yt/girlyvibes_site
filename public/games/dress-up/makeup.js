import { byId, regions } from "./looks.js?v=1";

// Coordinates are local to the unscaled face crop. The five drawings
// have small registration differences at the lids and corners of the smile.
export const makeupX = 1240,
  makeupY = 400;
export const offsets = {
  "skin-1": [0, 0],
  "skin-2": [-4, 0],
  "skin-3": [-4, 0],
  "skin-4": [-1, 3],
  "skin-5": [-2, 0],
};
const paths = {
  left: "M57 246 C118 254 196 146 265 264 C208 268 169 308 106 265 Q87 260 57 246Z",
  right: "M400 245 Q422 146 498 170 Q532 190 550 181 L522 202 Q498 247 400 245Z",
  brows:
    "M66 185 Q102 143 167 137 Q253 120 276 161 Q116 154 66 185Z M385 146 Q395 105 467 98 Q511 89 541 113 Q487 104 385 146Z",
  lips: "M264 448 C303 447 325 422 350 426 Q360 425 371 430 Q390 415 410 424 Q426 430 441 424 C427 439 436 476 388 489 Q337 502 310 480 Q287 458 264 452Z",
};
function fill(g, d, color, opacity = 1) {
  g.save();
  g.globalAlpha *= opacity;
  g.fillStyle = color;
  g.fill(new Path2D(d));
  g.restore();
}
function line(g, d, color, size = 2) {
  g.strokeStyle = color;
  g.lineWidth = size;
  g.lineCap = "round";
  g.stroke(new Path2D(d));
}
function glow(g, x, y, w, h, color, opacity = 1, angle = 0) {
  g.save();
  g.translate(x, y);
  g.rotate(angle);
  g.scale(w, h);
  const grad = g.createRadialGradient(0, 0, 0, 0, 0, 1);
  grad.addColorStop(0, color);
  grad.addColorStop(0.5, color + "99");
  grad.addColorStop(1, color + "00");
  g.globalAlpha *= opacity;
  g.fillStyle = grad;
  g.fillRect(-1, -1, 2, 2);
  g.restore();
}
function dot(g, x, y, r, color) {
  g.fillStyle = color;
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.fill();
}
function star(g, x, y, r, c = "#ffffff") {
  g.save();
  g.translate(x, y);
  g.scale(r, r);
  fill(g, "M0 -1.3 Q.1 -.12 1 0 Q.1 .12 0 1.3 Q-.1 .12 -1 0 Q-.1 -.12 0 -1.3", c);
  g.restore();
}
function heart(g, x, y, r, c) {
  g.save();
  g.translate(x, y);
  g.scale(r, r);
  g.rotate(-0.14);
  fill(g, "M0 1 C-2 -.4 -.6 -1.45 0 -.48 C.6 -1.45 2 -.4 0 1", c);
  g.restore();
}
function shadow(g, p) {
  // The color fades into the crease. Keep the whites and the lashes clear.
  const clip = new Path2D();
  clip.rect(0, 0, 600, 540);
  clip.addPath(new Path2D(paths.left + paths.right));
  g.clip(clip, "evenodd");
  const depth = ["smoke", "onyx", "ocean", "dusk", "plum", "crown"].includes(p.id);
  for (const [x, y, w, a] of [
    [156, 227, 114, -0.24],
    [473, 188, 79, -0.33],
  ]) {
    const dir = x < 300 ? -1 : 1;
    glow(g, x, y, w, depth ? 75 : 60, p.shadow, depth ? 0.96 : 0.76, a);
    glow(g, x + dir * w * 0.41, y - dir * 11, w * 0.56, 47, p.shadow, 0.78, a);
    glow(g, x - dir * 10, y - 17, w * 0.57, 23, p.light, 0.82, a);
    glow(g, x + dir * 10, y + 54, w * 0.81, 26, p.shadow, depth ? 0.62 : 0.34, a);
  }
  glow(g, 259, 259, 23, 17, p.light, 0.91);
  glow(g, 404, 240, 20, 18, p.light, 0.91);
  if (p.id === "melon") {
    glow(g, 108, 193, 76, 30, "#95c62e", 0.9, -0.3);
    glow(g, 493, 147, 56, 25, "#95c62e", 0.9, -0.3);
  }
}
function liner(g, p) {
  const color = p.liner;
  const bold = [
    "onyx",
    "smoke",
    "heart",
    "ruby",
    "berry",
    "crown",
    "plum",
    "cherry",
    "spark",
  ].includes(p.id);
  fill(
    g,
    "M53 239 Q77 254 132 220 Q224 174 259 257 Q218 194 136 237 Q94 272 53 239 M403 236 Q424 146 496 165 Q533 187 548 162 Q535 203 497 181 Q435 155 403 236",
    color,
    bold ? 0.9 : 0.55,
  );
  const lashes = [
    "M107 236Q87 236 73 213Q91 231 122 227",
    "M132 224Q111 221 104 199Q117 217 146 219",
    "M161 216Q144 207 144 183Q151 208 168 213",
    "M522 179Q543 172 545 150Q534 171 513 173",
    "M499 169Q519 164 521 138Q509 161 490 167",
    "M473 167Q488 157 486 139Q479 159 464 167",
  ];
  if (bold) for (const d of lashes) fill(g, d, color);
  if (
    [
      "lagoon",
      "tide",
      "berry-leaf",
      "melon",
      "cherry",
      "nile",
      "crystal",
      "frost",
      "lilac",
      "ribbon",
    ].includes(p.id)
  ) {
    const pigment = ["lilac", "nile", "frost"].includes(p.id) ? "#fff8ff" : color;
    line(
      g,
      "M58 241 Q75 255 132 222 Q208 182 249 240 M411 208 Q439 143 502 167 Q533 183 546 166",
      pigment,
      5,
    );
    line(g, "M104 260 Q137 300 212 276 M403 244 Q497 247 521 207", pigment, 3);
  }
  if (bold) {
    fill(
      g,
      "M98 257 Q125 285 174 285 Q130 288 108 270 L81 277 L101 263 M530 194 Q512 232 465 240 Q514 234 535 207 L547 205Z",
      color,
    );
  }
}
function blush(g, p) {
  const strong = ["sorbet", "berry-leaf", "cherry", "melon", "ribbon", "heart"].includes(p.id);
  glow(g, 157, 346, 125, 74, p.blush, strong ? 0.58 : 0.38, -0.13);
  glow(g, 481, 302, 75, 65, p.blush, strong ? 0.57 : 0.37, -0.19);
  glow(g, 361, 356, 53, 34, p.blush, strong ? 0.47 : 0.19);
  if (strong) glow(g, 301, 323, 218, 39, p.blush, 0.13, -0.13);
}
function lips(g, p) {
  const shape = new Path2D(paths.lips);
  g.clip(shape);
  const grad = g.createLinearGradient(340, 425, 350, 493);
  grad.addColorStop(0, p.lips);
  grad.addColorStop(0.34, p.lips);
  grad.addColorStop(0.74, p.lips + "ce");
  grad.addColorStop(1, p.lips + "a0");
  g.globalAlpha *= p.id === "onyx" ? 0.99 : 0.76;
  g.fillStyle = grad;
  g.fillRect(249, 400, 210, 110);
  glow(g, 356, 451, 130, 13, p.id === "onyx" ? "#090114" : "#51092f", 0.62, -0.13);
  glow(g, 362, 476, 59, 17, p.id === "onyx" ? "#776e94" : "#fff0eb", 0.32, -0.14);
  line(
    g,
    "M259 449 C297 463 335 446 367 453 C396 441 425 444 443 423",
    p.id === "onyx" ? "#06040b" : "#5a1725",
    3,
  );
  if (p.finish === "matte") return;
  const shine = p.finish === "vinyl";
  glow(g, 348, 468, 25, 6, "#fff8fd", shine ? 0.95 : 0.56);
  glow(g, 392, 461, 17, 6, "#fff8fd", 0.89, -0.2);
  if (shine || p.finish === "gloss") {
    line(g, "M330 435 Q351 425 366 431 M339 467 L349 468 M388 462 L395 460", "#fff7eeaa", 3);
    if (shine)
      for (const [x, y, r] of [
        [316, 467, 2],
        [326, 463, 1],
        [363, 470, 2],
        [383, 468, 1.6],
        [404, 460, 2.4],
        [375, 430, 1.8],
      ])
        dot(g, x, y, r, "#fffaff");
  }
}
function brows(g, p) {
  fill(g, paths.brows, p.brows, 0.53);
}
// Seeded points keep freckles and glitter still when changing clothes or singing.
function details(g, p, moving) {
  let seed = 73;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const a = p.accent;
  function glitter(x, y, w, h, count, palette, onLid = false) {
    for (let i = 0; i < count; i++) {
      const u = rand() - 0.5,
        v = rand() - 0.5;
      if (u * u + v * v > 0.25) continue;
      const color = palette[Math.floor(rand() * palette.length)];
      const px = x + u * w,
        py = y + v * h - u * w * 0.18;
      const sparkle = i % 13 === 0,
        draw = sparkle ? star : dot;
      const radius = sparkle ? rand() * 6 + 3 : rand() * 2.5 + 0.8;
      if (onLid && moving)
        moving.push({ x: px, y: py, draw: (ctx, x, y) => draw(ctx, x, y, radius, color) });
      else draw(g, px, py, radius, color);
    }
  }
  const pearl = (x, y, r, ctx = g) => {
    glow(ctx, x, y, r * 1.6, r * 1.6, "#aa476a", 0.42);
    dot(ctx, x, y, r, "#ffdfce");
    dot(ctx, x - 1, y - 1, r * 0.8, "#fff8eb");
    dot(ctx, x - r * 0.29, y - r * 0.32, r * 0.32, "#ffffff");
  };
  const gems = ["#fff7f6", "#ffe199", "#fb88db", "#a6ebff", "#f9b9f6"];
  const white = ["#fffcfa", "#fff0e6", "#ffe2e7"];
  const cheekStars = () => {
    for (const [x, y, r] of [
      [102, 308, 12],
      [153, 337, 7],
      [199, 314, 6],
      [476, 278, 10],
      [509, 301, 7],
      [448, 300, 5],
    ])
      star(g, x, y, r);
  };
  const freckles = () => {
    for (const [x, y, w, h] of [
      [163, 333, 164, 55],
      [464, 292, 133, 61],
      [331, 322, 108, 28],
    ]) {
      for (let i = 0; i < 32; i++) {
        const dx = rand() - 0.5;
        dot(g, x + dx * w, y + (rand() - 0.5) * h - dx * 14, rand() * 1.8 + 0.6, "#802d2877");
      }
    }
  };
  const lids = (colors) => {
    glitter(152, 197, 148, 20, 48, colors, true);
    glitter(478, 150, 105, 19, 36, colors, true);
  };
  switch (a) {
    case "dew":
    case "kiss":
      glitter(166, 322, 117, 35, 15, white);
      glitter(486, 286, 76, 40, 10, white);
      star(g, 357, 344, 9);
      if (a === "kiss") lids(white);
      break;
    case "freckles":
      freckles();
      break;
    case "tiny-star":
      star(g, 106, 305, 11, "#49263b");
      dot(g, 123, 300, 2, "#301c26");
      break;
    case "gold":
    case "violet":
    case "amethyst":
      lids(a === "gold" ? ["#ffe681", "#fff7db", "#e6a049"] : ["#b66dea", "#ffe6ff", "#df92ff"]);
      star(g, 254, 258, 7);
      star(g, 405, 239, 6);
      break;
    case "foam":
    case "scales":
      lids(["#6dfff4", "#ffffff", "#70dfff"]);
      cheekStars();
      if (a === "scales")
        for (const [x, y] of [
          [106, 320],
          [472, 293],
        ]) {
          for (let j = 0; j < 3; j++)
            for (let i = 0; i < 4 - j; i++) {
              const dx = x + i * 14 + j * 7,
                dy = y + j * 10 - i * 2;
              line(g, `M${dx} ${dy}q8 13 14 -2`, "#85ffef", 2.3);
            }
        }
      break;
    case "moon":
    case "moonstars":
    case "crown": {
      const crown = a === "crown",
        x = crown ? 319 : 114,
        y = crown ? 86 : 100;
      const size = crown ? 1.25 : 0.92;
      glow(g, x, y, 70, 70, "#f7adfb", 0.7);
      g.save();
      g.translate(x, y);
      g.scale(size, size);
      const moon = "M10 -29 A30 30 0 1 0 29 7 A26 26 0 0 1 10 -29";
      fill(g, moon, crown ? "#ffe490" : "#fffaff");
      line(g, moon, crown ? "#ba668a" : "#bb91ec", 1.6);
      g.restore();
      glitter(x, y, 105, 86, 24, gems);
      cheekStars();
      if (crown) {
        for (let i = -8; i <= 8; i++)
          pearl(x + i * 21, 139 - Math.abs(i) * 6 - i * 4, i === 0 ? 9 : 4);
        glitter(x, 116, 309, 54, 110, gems);
      }
      if (a !== "moon") {
        glitter(155, 330, 160, 76, 85, gems);
        glitter(480, 285, 103, 67, 59, gems);
        lids(gems);
      }
      break;
    }
    case "fawn":
      for (const [x, y, r] of [
        [104, 108, 9],
        [139, 73, 6],
        [166, 89, 11],
        [212, 63, 7],
        [250, 95, 5],
        [303, 75, 8],
        [350, 98, 5],
        [93, 331, 8],
        [166, 356, 6],
        [126, 369, 11],
        [213, 324, 7],
        [245, 346, 4],
        [458, 291, 5],
        [507, 309, 10],
        [474, 328, 6],
        [429, 308, 6],
      ])
        dot(g, x, y, r, "#ffefd7");
      fill(
        g,
        "M327 356 C318 337 387 325 390 344 Q385 365 361 375 Q337 374 327 356",
        "#784028",
        0.9,
      );
      line(g, "M360 371 Q367 393 367 414", "#733322", 3);
      glow(g, 350, 348, 17, 7, "#ffddba", 0.8);
      break;
    case "heart":
      heart(g, 484, 294, 24, "#f52c92");
      break;
    case "teardrop":
      line(g, "M107 267 Q94 278 80 308 M510 218 Q507 252 526 261", "#1f1a32", 3);
      dot(g, 79, 309, 8, "#38607a");
      star(g, 81, 306, 4);
      pearl(96, 281, 4);
      break;
    case "crystal":
      for (const [x, y, r] of [
        [444, 284, 8],
        [465, 294, 14],
        [489, 275, 8],
      ]) {
        fill(g, `M${x} ${y - r}l${r * 0.67} ${r}l-${r * 0.67} ${r}l-${r * 0.67} -${r}Z`, "#289fea");
        star(g, x - 2, y - 3, r * 0.5);
      }
      star(g, 105, 291, 8);
      break;
    case "flower":
      for (const [x, y] of [
        [112, 311],
        [489, 281],
      ]) {
        for (let i = 0; i < 5; i++)
          dot(g, x + 9 * Math.cos(i * 1.257), y + 9 * Math.sin(i * 1.257), 6, "#fff4ff");
        pearl(x, y, 5);
      }
      break;
    case "pearls":
    case "sunset":
      lids(a === "sunset" ? gems : white);
      for (const [x, y] of [
        [112, 298],
        [491, 266],
      ])
        for (let i = -2; i <= 2; i++) pearl(x + i * 14, y - 3 * i, i === 0 ? 5 : 3);
      star(g, 364, 345, 8);
      break;
    case "berry":
      freckles();
      for (const [x, y] of [
        [111, 317],
        [503, 290],
      ]) {
        g.save();
        g.translate(x, y);
        g.rotate(0.31);
        heart(g, 0, 0, 17, "#f94b6c");
        fill(g, "M0 -6L-15 -14L-4 -13L1 -21L5 -13L16 -16L3 -4", "#789a2d");
        for (const dx of [-7, 0, 7]) dot(g, dx, 1, 1.6, "#ffe4ae");
        g.restore();
      }
      heart(g, 362, 347, 7, "#fff9f1");
      break;
    case "bows":
      freckles();
      for (const [x, y] of [
        [110, 194],
        [489, 143],
      ]) {
        const draw = (ctx, cx, cy) => {
          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate(-0.2);
          const bow = "M0 0Q-37 -29 -26 -3Q-35 15 0 0Q34 18 27 -5Q32 -26 0 0";
          fill(ctx, bow, "#fff3f1");
          line(ctx, bow, "#df5272", 3);
          pearl(0, 0, 5, ctx);
          ctx.restore();
        };
        if (moving) moving.push({ x, y, draw });
        else draw(g, x, y);
      }
      heart(g, 131, 316, 10, "#fff6f3");
      heart(g, 490, 284, 9, "#fff6f3");
      break;
    case "glitter":
      lids(white);
      glitter(160, 323, 145, 59, 57, white);
      glitter(477, 281, 106, 55, 39, white);
      cheekStars();
      break;
    case "hearts":
      freckles();
      heart(g, 148, 326, 10, "#b51232");
      heart(g, 473, 286, 10, "#b51232");
      break;
    case "melon":
      freckles();
      line(g, "M72 225 Q90 176 165 182 M443 152 Q502 118 535 153", "#fff7df", 3);
      for (const [x, y] of [
        [123, 323],
        [491, 292],
      ]) {
        heart(g, x, y, 13, "#fffcba");
        heart(g, x, y, 9, "#ef7991");
        star(g, x + 19, y - 12, 6);
      }
      break;
  }
}
const paint = { shadow, blush, liner, lips, brows, details };
export function makeupLayer(tone, state, moving) {
  if (!state) return null;
  const c = document.createElement("canvas");
  c.width = 600;
  c.height = 540;
  const output = c.getContext("2d");
  let scratch;
  const [dy, dx] = offsets[tone.id] || [0, 0];
  for (const key of regions) {
    const choice = state[key],
      p = byId.get(choice?.id);
    if (!p) continue;
    // Fade the entire feature uniformly, including overlapping brush strokes.
    if (choice.amount < 100 && !scratch) scratch = c.cloneNode().getContext("2d");
    const g = choice.amount < 100 ? scratch : output;
    if (g !== output) g.clearRect(0, 0, c.width, c.height);
    g.save();
    g.translate(0, dy);
    if (dx && ["shadow", "liner", "brows"].includes(key)) {
      g.save();
      g.beginPath();
      g.rect(0, 0, 330, 540);
      g.clip();
      paint[key](g, p);
      g.restore();
      g.beginPath();
      g.rect(330, 0, 270, 540);
      g.clip();
      g.translate(dx, 0);
    }
    paint[key](g, p, moving);
    g.restore();
    if (g !== output) {
      output.save();
      output.globalAlpha = choice.amount / 100;
      output.drawImage(g.canvas, 0, 0);
      output.restore();
    }
  }
  return c;
}
