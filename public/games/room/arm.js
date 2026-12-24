import { wrist as tile } from "./hand.js?v=arm5";

// All positions are in the studio's original coordinate space. Concentrate
// vertices around the elbow and the narrow gap between sleeve and bodice.
const range = (a, end, by) =>
  Array.from({ length: Math.ceil((end - a) / by) }, (_, i) => a + by * i);
export const xs = [
  ...range(0, 160, 16),
  ...range(160, 280, 8),
  ...range(280, 404, 4),
  ...range(404, 448, 11),
  ...range(448, 941, 12),
  941,
];
export const ys = [
  ...range(0, 352, 8),
  ...range(352, 512, 5),
  ...range(512, 716, 3),
  ...range(716, 1016, 6),
  ...range(1016, 1672, 12),
  1672,
];

const smooth = (a, b, v) => {
  const u = Math.max(0, Math.min(1, (v - a) / (b - a)));
  return u * u * (3 - 2 * u);
};
const mix = (a, b, t) => a + (b - a) * t;
// Underarm contact height, inner seam, inside elbow half-width.
const cuts = {
  body: [517, 378, 37],
  "blue-puff": [527, 378, 43],
  "black-moto-jacket": [540, 381, 40],
  "navy-sailor-pleated-dress": [534, 385, 37],
};
// Probe the painted sleeve after applying the studio clip path. Long ribbons,
// flared skirts and side bows can cross the wrist, so test at the shoulder
// and elbow instead. The featured pieces keep their tuned seams.
export function sleeveFor(item, g) {
  if (item.group === "dresses") {
    if (item.sleeve) return item.sleeve;
    if (item.id === "navy-sailor-pleated-dress") return "short";
    if (item.id === "opal-gown") return "puff";
    if (item.id === "midnight-sheer-gown") return "ribbon";
    if (item.id === "lavender-fur-gown" || item.id === "rose-fur-collar-coat-dress") return "long";
    return null;
  }
  if (item.group !== "tops" || item.id === "pastel-pink-black-ribbon-lace-up-corset") return null;
  const w = 106;
  const samples = g.getImageData(244, 400, w, 251).data;
  const fabric = (y) => {
    let solid = 0;
    for (let x = 0; x < w; x++) if (samples[((y - 400) * w + x) * 4 + 3] > 65) solid++;
    return solid >= 14;
  };
  if ([590, 610, 630, 650].filter(fabric).length >= 3) return "long";
  if ([400, 420, 440, 460, 480, 500, 520, 540].filter(fabric).length >= 2)
    return fabric(590) ? "puff" : "short";
  return null;
}

const forearmAngle = 0.215;
const ct = Math.cos(forearmAngle),
  st = Math.sin(forearmAngle);

// The inside contours meet at the intersection of two lines offset
// from the bones by the half-width of the elbow. Follow that point
// through the bend, with the forearm passing in front of the upper arm.
export function elbowFrame([swing, bend]) {
  const a = swing + forearmAngle;
  const half = cuts.body[2];
  const run = half * Math.tan(bend / 2);
  const x = 361 - 36 * Math.cos(swing) - 206 * Math.sin(swing);
  const y = 416 - 36 * Math.sin(swing) + 206 * Math.cos(swing);
  return [
    x - half * Math.cos(a) + run * Math.sin(a),
    y - half * Math.sin(a) - run * Math.cos(a),
    -Math.cos(a + bend),
    -Math.sin(a + bend),
  ];
}

// The Opal puff hangs from the flower, with a fitted panel on the other
// side of the seam. Keep both meshes coincident above the underarm, then
// swing the entire scalloped cuff clear of the waist as a single piece.
function opalPoint(x, y, sleeve) {
  const rise = smooth(362, 445, y);
  const gather = smooth(455, 555, y);
  const relax = 1 - smooth(507, 595, y);
  const free = sleeve ? smooth(512, 664, y) : 0;
  const side = 1 - smooth(388, 448, x);
  const seamX = -(14 + 13 * gather) * side * rise * relax;
  const seamY = -(15 + 14 * gather) * side * rise * relax;
  const drape = (1 - smooth(310, 390, x)) * (sleeve ? 1 : 1 - smooth(512, 560, y));
  const follow = mix(drape, 1, free) * rise;
  // Rotate the loose folds about the flower with a little vertical
  // compression where the fabric bunches over the bent elbow.
  const dx = -26 - 0.43 * (y - 441) - 0.09 * (x - 345);
  const dy = -17 + 0.38 * (x - 312) - 0.22 * (y - 441);
  return [mix(seamX, dx, follow), mix(seamY, dy, follow), follow];
}

// The gingham cuff ends above the elbow. Separate its motion from the
// side panel across the unpainted gap between the ruffle and the waist.
function peplumPoint(x, y) {
  const cap = smooth(352, 464, y);
  const crease = smooth(352, 531, y) * (1 - smooth(530, 603, y)) * (1 - smooth(375, 442, x));
  const free = 1 - smooth(322 + 47 * smooth(522, 560, y), 382, x);
  const dx = -0.465 * (y - 409) - 0.1 * (x - 352) - 15;
  const dy = 0.56 * (x - 350) - 0.18 * (y - 409) - 3;
  const cuff = free * cap * (1 - smooth(570, 604, y));
  return [mix(-15 * crease, dx, cuff), mix(-41 * crease, dy, cuff), 0];
}

function fittedMesh(point, sleeve = false) {
  const field = new Float32Array(xs.length * ys.length * 3);
  const points = [];
  for (let j = ys.indexOf(352); ys[j] < (sleeve ? 680 : 600); j++) {
    const y = ys[j];
    if (sleeve && y < 500) continue;
    for (let i = xs.indexOf(160); xs[i] < 448; i++) {
      const x = xs[i],
        k = 3 * (j * xs.length + i);
      const [dx, dy, follow] = point(x, y, sleeve);
      field[k + 2] = follow;
      points.push([k, dx, dy]);
    }
  }
  return ([swing], lift = 0) => {
    const amount = swing / (Math.PI / 5);
    for (const [k, dx, dy] of points) {
      field[k] = amount * dx;
      field[k + 1] = amount * dy + 11 * lift * field[k + 2];
    }
    return field;
  };
}

// Measure the cuff along the forearm, ignoring isolated tassels and
// transparent pixels. A short cuff stays put when the palm turns.
function cuffTravel(part) {
  if (part.sleeve !== "long" || part.split) return 0;
  const band = part.map.getContext("2d").getImageData(212, 822, 80, 130).data;
  const ends = [];
  for (let x = 0; x < 80; x += 4) {
    for (let y = 129; y >= 0; y--) {
      if (band[(y * 80 + x) * 4 + 3] < 128) continue;
      ends.push(822 + y - 0.27 * (212 + x - 263));
      break;
    }
  }
  if (ends.length < 5) return 0;
  ends.sort((a, b) => a - b);
  return Math.max(0, Math.min(80, ends[Math.floor(ends.length * 0.7)] - 853));
}

export function armMesh(part) {
  const name = part.id ?? part.kind;
  if (name === "opal-gown") return fittedMesh(opalPoint, part.kind === "sleeve");
  if (name === "lavender-peplum") return fittedMesh(peplumPoint);
  const tuned = Object.hasOwn(cuts, name);
  if (!tuned && !part.sleeve) return null;
  const ribbon = part.sleeve === "ribbon";
  const short =
    part.sleeve === "short" || part.sleeve === "puff" || name === "navy-sailor-pleated-dress";
  const end = part.sleeve === "puff" ? 689 : 602;
  const [pit, seam, inside] = cuts[name] ?? [537, 385, 43];
  const cuff = tuned ? (name === "blue-puff" ? 335 : 308) : 357;
  const travel = cuffTravel(part);
  const skin = part.kind === "body";
  const field = new Float32Array(xs.length * ys.length * 3);
  const rows = [];
  const strip = part.map.getContext("2d").getImageData(208, 516, 132, 228).data;
  // Bell cuffs can extend past the fingertips. Carry the entire separated piece.
  const sleeveEnd = part.kind === "sleeve" ? 1112 : 1016;
  for (let j = ys.indexOf(352); ys[j] < (short ? end : sleeveEnd); j++) {
    const y = ys[j],
      d = y - pit;
    const edge = mix(seam + Math.min(6, Math.max(0, d * 0.14)), cuff, smooth(626, 832, y));
    const border = mix(29, 2, smooth(-70, 0, d));
    const rise = Math.max(0, y - 366),
      pull = 8 * smooth(410, 535, y) * (1 - smooth(535, 613, y));
    // Read the painted contour once. The width along a bent elbow should
    // not oscillate as the narrower, straight elbow rolls into a crease.
    let correction = 0;
    if (y >= 519 && y < 744 && !short) {
      let i = 0;
      const a = (y - 516) * 132 * 4 + 3;
      while (i < 132 && strip[a + i * 4] < 128) i++;
      const alpha = strip[a + i * 4],
        prev = strip[a + i * 4 - 4];
      const x = 208 + i - 0.5 + (128 - prev) / Math.max(1, alpha - prev);
      const shift = -inside - (x - 325) * ct - (y - 622) * st;
      if (i > 0 && i < 132)
        correction =
          (tuned ? shift : Math.max(-12, Math.min(14, shift))) *
          smooth(519, 562, y) *
          (1 - smooth(687, 742, y));
    }
    // Lifting the shoulder otherwise spreads the two edges apart.
    // Offset each along the arm normal, fading out before the forearm.
    const outerTaper = 9 * smooth(368, 446, y) * (1 - smooth(446, 559, y));
    const innerTaper = 12 * smooth(452, 545, y) * (1 - smooth(550, 655, y));
    if (part.split && y > 609) break;
    const points = [];
    for (let i = ribbon || part.kind === "sleeve" ? 0 : xs.indexOf(96); xs[i] < 448; i++) {
      const x = xs[i],
        k = 3 * (j * xs.length + i);
      let weight =
        (1 - smooth(edge - border, edge + border, x)) *
        (short ? 1 - smooth(end - 32, end - 2, y) : 1);
      if (part.split) weight *= 1 - smooth(512, 534, y);
      if (part.kind === "sleeve") weight = mix(weight, 1, smooth(512, 535, y));
      const inner = smooth(308, seam, x + 0.16 * (y - 510));
      const flex = mix(smooth(437, 553, y), smooth(pit, pit + 93, y), inner);
      const socketX = -0.38 * rise * (1 - inner) - pull;
      const socketY = -0.32 * rise;
      const torsoX = -pull * (1 - smooth(seam, seam + 35, x));
      const torsoY = socketY * (1 - smooth(pit, pit + 63, y)) * (1 - smooth(seam, seam + 43, x));
      let dx = mix(torsoX, socketX * (1 - flex), weight);
      let dy = mix(torsoY, socketY * (1 - flex), weight);
      if (ribbon) {
        // The sash hangs from the shoulder bow. Lift its knot with the
        // upper arm and let the tail fall freely, clear of the wrist.
        const drape = (1 - smooth(547, 920, y)) * (1 - smooth(342, 407, x)) * smooth(360, 532, y);
        field[k + 2] = drape;
        points.push({ k, x, dx: -94 * drape, dy: -58 * drape, follow: 0, taper: 0 });
        continue;
      }
      if (short && part.sleeve !== "puff") {
        const band = smooth(421, 525, y) * weight;
        dy += band * (x - 340) * 0.24;
        dx -= band * (1 - inner) * 8;
        dy += band * (1 - inner) * 10;
        dx -= band * inner * 10;
      }
      if (!weight && !dx && !dy) continue;
      field[k + 2] = weight;
      // Carry the inner edge into the socket so the painted crease stays
      // continuous where the arm meets the torso.
      const socket = (1 - smooth(seam, seam + 43, x)) * (1 - smooth(pit, pit + 29, y));
      const taper = Math.max(weight, socket) * mix(outerTaper, -innerTaper, inner);
      points.push({ k, x, dx, dy, follow: weight * flex, taper });
    }
    rows.push({ y, points, correction, reach: smooth(665, 840, y), wrist: smooth(808, 881, y) });
  }
  function solve([swing, bend, hand], lift, palm) {
    const c = Math.cos(swing),
      s = Math.sin(swing),
      a = swing / 0.63;
    const cb = Math.cos(bend),
      sb = Math.sin(bend),
      tan = Math.tan(0.5 * bend);
    const raised = 1 - Math.pow(1 - Math.min(1, Math.max(0, swing / 0.55)), 2.5);
    // The painted arm is already inclined about ten degrees at rest.
    const axis = swing + Math.atan2(361 - 325, 622 - 416);
    const normalX = raised * Math.cos(axis),
      normalY = raised * Math.sin(axis);
    const round = smooth(0.2, 1.7, bend);
    const fold = skin ? smooth(1.05, 1.95, bend) : 0;
    const midCos = Math.cos(bend * 0.5),
      midSin = Math.sin(bend * 0.5);
    for (const { y, points, correction, reach, wrist } of rows) {
      // Gather excess fabric above the wrist, before rotating it with
      // the hand. The hem keeps its shape and returns on the downbeat.
      const slide = travel * (palm?.[0] ?? 0) * smooth(640, 816, y);
      const flex = slide ? smooth(808, 881, y - slide) : wrist;
      const extension = slide ? smooth(665, 840, y - slide) : reach;
      const cw = Math.cos(hand * flex),
        sw = Math.sin(hand * flex);
      for (const { k, x, dx, dy, follow, taper } of points) {
        // The sleeve and the hand share the wrist transform.
        const wx = x - 264 + slide * 0.27,
          wy = y - 841 - slide;
        let px = 264 + cw * wx - sw * wy + 19 * lift * extension;
        let py = 841 + sw * wx + cw * wy - 62 * lift * extension;
        // Oversized tees stop just above the elbow. Gather the hem on
        // the upper arm so the wrist can rise past the sleeve opening.
        if (part.looseTee) py -= 37 * round * smooth(512, 615, y);
        if (bend > 0 && y > 490 && part.sleeve !== "puff") {
          // Rotate into the forearm axis. Replace the corner between bones
          // with a tangent arc. The outside rounds over the elbow tip, while
          // the inside follows a smaller, continuous fold with no crossed UVs.
          let u = ct * (px - 325) + st * (py - 622),
            v = ct * (py - 622) - st * (px - 325);
          u += correction * round * (1 - smooth(-30, 0, u));
          // Taper only the outside of a bent, uncovered elbow. Leave
          // the sleeve's fullness and the straight-arm silhouette alone.
          const outer = smooth(-6, 27, u);
          const onForearm = v > 0;
          const along = Math.abs(v);
          const narrowing = 1 - smooth(0, v < 0 ? 92 : 125, along);
          const r = mix(inside + 7 - 3.25 * fold, 18 - 7 * fold, smooth(-18, 35 - 14 * fold, u));
          u -= 12.5 * fold * outer * narrowing;
          const run = r * tan;
          if (v >= run) {
            const dx = u * cb - v * sb;
            v = u * sb + v * cb;
            u = dx;
          } else if (v > -run) {
            const angle = bend * 0.5 * (1 + v / run);
            // Excess transparent vertices mustn't fold back across the
            // inner border and pull stray texels into the opening.
            const radius = skin && fold ? Math.max(0, u + r) : u + r;
            v = radius * Math.sin(angle) - run;
            u = radius * Math.cos(angle) - r;
          }
          if (fold && outer) {
            const side = -u * midSin + v * midCos;
            // The reference slopes gently into a short rounded tip.
            // Measure along the elbow bisector so this asymmetric contour
            // follows the joint even as the wave changes direction.
            const upper = 1 - smooth(0, 42, Math.abs(side + 25));
            const forearm = 1 - smooth(0, 49, Math.abs(side - 30));
            const offset = fold * outer * (5.4 * upper - 8.7 * forearm);
            const tip = fold * outer * (1 - smooth(0, 25, Math.abs(side)));
            u += offset * midCos - 4 * tip * midSin;
            v += offset * midSin + 4 * tip * midCos;
          }
          if (fold && outer && onForearm) {
            // Keep the fullness next to the fold. Its widest point sits
            // closer to the elbow than the bump on the painted arm.
            // Both curves end before the wrist and follow the arm axis.
            const distance = v * cb - u * sb;
            const fullness = smooth(-9, 54, distance) * (1 - smooth(64, 176, distance));
            const bulge = smooth(26, 98, distance) * (1 - smooth(98, 192, distance));
            const offset = fold * outer * (6.25 * fullness - 7.5 * bulge);
            u += offset * cb;
            v += offset * sb;
          }
          px = 325 + ct * u - st * v;
          py = 622 + st * u + ct * v;
        }
        // The shoulder cap stays continuous with the collar. The inside
        // seam reaches the arm at a different height on each sleeve.
        field[k] = taper * normalX + dx * a + follow * (361 + c * (px - 361) - s * (py - 416) - x);
        field[k + 1] =
          taper * normalY + dy * a + follow * (416 + s * (px - 361) + c * (py - 416) - y);
      }
    }
    return field;
  }
  return solve;
}

// Canvas 2D has no textured mesh primitive. Rasterize just the arm patch
// using the same grid and joint positions as WebGL. Pixel centres use
// half-open spans so there are no antialiasing cracks between triangles.
export function softwareArm(map, solve, hand) {
  const margin = 96,
    right = 448,
    top = 352,
    bottom = 1016,
    width = right + margin;
  const layer = document.createElement("canvas");
  layer.width = map.width + margin;
  layer.height = map.height;
  const g = layer.getContext("2d", { willReadFrequently: true });
  g.drawImage(map, margin, 0);
  const pixels = g.getImageData(0, 0, width, bottom);
  // Include a border texel for bilinear reads on the last row and column.
  const src = g.getImageData(0, 0, width + 1, bottom + 1).data,
    dst = pixels.data;
  const still = pixels.data.slice(0, width * top * 4);
  const points = [],
    cells = [],
    stride = xs.length;
  for (let j = ys.indexOf(top); ys[j] <= bottom; j++) {
    for (let i = 0; xs[i] <= right; i++) {
      const u = xs[i] + margin,
        v = ys[j],
        id = j * stride + i;
      points[id] = { u, v, x: u, y: v, id };
      if (u === width || v === bottom) continue;
      // Transparent quads cover the empty space between arm and waist.
      // An open palm reaches beyond the original curled fingers.
      let visible =
        hand &&
        xs[i + 1] >= tile.x &&
        xs[i] <= tile.x + tile.width &&
        ys[j + 1] >= tile.y &&
        v <= tile.y + tile.height;
      for (let y = v - 1; y <= ys[j + 1] && !visible; y++)
        for (let x = u - 1; x <= xs[i + 1] + margin; x++)
          if (src[((width + 1) * y + x) * 4 + 3]) {
            visible = true;
            break;
          }
      if (visible) cells.push(id);
    }
  }
  const vertices = points.filter(Boolean);
  // Preserve the visible side of the lifted forearm for use in front of hair.
  // Select in sleeve coordinates, before its contour bends around the elbow.
  let raisedArm, raisedPixels, crossing;
  function triangle(a, b, c) {
    const bx = b.x - a.x,
      by = b.y - a.y,
      cx = c.x - a.x,
      cy = c.y - a.y;
    const det = bx * cy - by * cx;
    if (Math.abs(det) < 0.0001) return;
    const du = ((b.u - a.u) * cy - (c.u - a.u) * by) / det;
    const dv = ((b.v - a.v) * cy - (c.v - a.v) * by) / det;
    const eu = ((c.u - a.u) * bx - (b.u - a.u) * cx) / det;
    const ev = ((c.v - a.v) * bx - (b.v - a.v) * cx) / det;
    let lo = a,
      mid = b,
      hi = c;
    if (lo.y > mid.y) [lo, mid] = [mid, lo];
    if (mid.y > hi.y) [mid, hi] = [hi, mid];
    if (lo.y > mid.y) [lo, mid] = [mid, lo];
    const end = Math.min(bottom, Math.ceil(hi.y - 0.5));
    for (let y = Math.max(0, Math.ceil(lo.y - 0.5)); y < end; y++) {
      const scan = y + 0.5,
        l = scan < mid.y ? lo : mid,
        h = scan < mid.y ? mid : hi;
      const x0 = lo.x + ((hi.x - lo.x) * (scan - lo.y)) / (hi.y - lo.y);
      const x1 = l.x + ((h.x - l.x) * (scan - l.y)) / (h.y - l.y);
      const start = Math.max(0, Math.ceil(Math.min(x0, x1) - 0.5));
      const stop = Math.min(width, Math.ceil(Math.max(x0, x1) - 0.5));
      let u = a.u + (start + 0.5 - a.x) * du + (scan - a.y) * eu - 0.5;
      let v = a.v + (start + 0.5 - a.x) * dv + (scan - a.y) * ev - 0.5;
      for (let x = start; x < stop; x++, u += du, v += dv) {
        const i = Math.floor(u),
          j = Math.floor(v),
          fx = u - i,
          fy = v - j;
        const k = (j * (width + 1) + i) * 4,
          m = k + 4 * (width + 1);
        const tl = (1 - fx) * (1 - fy) * src[k + 3],
          tr = fx * (1 - fy) * src[k + 7];
        const bl = (1 - fx) * fy * src[m + 3],
          br = fx * fy * src[m + 7];
        const alpha = tl + tr + bl + br;
        if (alpha < 0.5) continue;
        const target = (y * width + x) * 4;
        for (let channel = 0; channel < 3; channel++) {
          const p = k + channel,
            q = m + channel;
          dst[target + channel] =
            (src[p] * tl + src[p + 4] * tr + src[q] * bl + src[q + 4] * br) / alpha;
        }
        dst[target + 3] = alpha;
        if (crossing && v > 550 && u < margin + 379 - (v - 495) * 0.17) {
          const top = raisedPixels.data;
          top[target] = dst[target];
          top[target + 1] = dst[target + 1];
          top[target + 2] = dst[target + 2];
          top[target + 3] = alpha;
        }
      }
    }
  }
  return (bones, lift, palm, foreground) => {
    crossing = !!foreground;
    if (crossing) {
      if (!raisedArm) {
        raisedArm = document.createElement("canvas").getContext("2d");
        raisedArm.canvas.width = width;
        raisedArm.canvas.height = bottom;
        raisedPixels = raisedArm.createImageData(width, bottom);
      }
      raisedPixels.data.fill(0);
    }
    if (hand?.update(palm)) {
      const { x, y, width: w, height: h } = tile;
      const data = hand.canvas.getContext("2d").getImageData(0, 0, w, h).data;
      for (let row = 0; row < h; row++)
        src.set(
          data.subarray(row * w * 4, (row + 1) * w * 4),
          ((row + y) * (width + 1) + x + margin) * 4,
        );
    }
    const field = solve(bones, lift, palm);
    dst.fill(0);
    dst.set(still);
    for (const p of vertices) {
      p.x = p.u + field[p.id * 3];
      p.y = p.v + field[p.id * 3 + 1];
    }
    for (const k of cells) {
      const a = points[k],
        b = points[k + stride],
        c = points[k + 1],
        d = points[k + stride + 1];
      triangle(a, b, c);
      triangle(c, b, d);
    }
    if (hand && bones[1] > 1.2) {
      const [x, y, nx, ny] = elbowFrame(bones);
      const strength = smooth(1.2, 1.95, bones[1]);
      // Same tapered crease and warm cast shadow as the WebGL skin.
      for (let j = Math.floor(y) - 52; j <= y + 52; j++) {
        for (let i = Math.floor(x) - 52; i <= x + 52; i++) {
          const dx = i + 0.5 - x,
            dy = j + 0.5 - y;
          const v = dy * nx - dx * ny;
          if (v < -8 || v > 39) continue;
          const across = dx * nx + dy * ny;
          const k = 4 * (j * width + i + margin);
          const u = across + 0.005 * v * v;
          if (Math.abs(u) > 18) continue;
          const fade = strength * (1 - smooth(0, 39, v)) * smooth(-8, -2, v);
          const shade =
            fade * (0.54 * Math.exp((-u * u) / 1.1) + 0.17 * Math.exp(-((u - 3) ** 2) / 57));
          dst[k] *= 1 - 0.66 * shade;
          dst[k + 1] *= 1 - shade;
          dst[k + 2] *= 1 - 0.95 * shade;
        }
      }
    }
    if (crossing) {
      raisedArm.putImageData(raisedPixels, 0, 0);
      foreground.push({ map: raisedArm.canvas, x: -margin });
    }
    g.putImageData(pixels, 0, 0);
    return { map: layer, bounds: [-margin, 0, layer.width, layer.height] };
  };
}
