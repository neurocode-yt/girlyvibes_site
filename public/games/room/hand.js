// The doll's right hand in the same 941 × 1672 space as the arm mesh.
// Only this tile changes. The cuff, forearm and hand still share the
// wrist pivot and the layer order of the original outfit.
export const wrist = { x: 160, y: 816, width: 144, height: 192 };

// Each finger has a base, middle joint and fingertip. The four poses
// are the resting curl, the edge-on turn, a relaxed palm and a full wave.
// In palm space y runs toward the fingers and +x toward the thumb.
const fingers = [
  [
    7.1,
    [30, 70, 34, 114, 20, 129],
    [-9, 60, -14, 94, -23, 111],
    [-22.6, 62, -24, 84, -23, 110],
    [-22.6, 62, -29.6, 84, -38, 110],
  ],
  [
    8.5,
    [16, 76, 20, 121, -2, 136],
    [-3, 68, -3, 110, -20, 132],
    [-10.6, 68, -10.5, 95, -9, 133],
    [-10.6, 68, -15.9, 95, -24, 134],
  ],
  [
    8.9,
    [1, 76, 7, 129, -19, 142],
    [4, 70, 10, 116, -12, 142],
    [3.4, 71, 3, 104, 5, 146],
    [4, 71, -1.2, 104, -7.7, 147],
  ],
  [
    8.6,
    [-11, 77, -10, 130, -37, 152],
    [10, 69, 18, 112, 2, 134],
    [19.6, 72, 19.4, 102, 20, 140],
    [19.6, 72, 19.6, 102, 18, 141],
  ],
  [
    10.7,
    [-31, 51, -32, 108, -39, 128],
    [7, 35, 15, 65, 8, 99],
    [36, 38, 43, 65, 49, 88],
    [36, 38, 52, 65, 66, 87],
  ],
];

const mix = (a, b, t) => a + (b - a) * t;
const color = (rgb, a = 1) => `rgba(${rgb.join(",")},${a})`;

// Flex the proximal, middle and distal bones in depth. Their lengths
// stay fixed, but each projects to a shorter distance as it curls toward
// us. A small sideways follow-through keeps the tips behind the wrist.
function articulate([x, y, j, k, u, v], bend, trail, n) {
  const thumb = n === 4;
  const drift = trail * (thumb ? 2 : 5) + bend * (thumb ? -7 : 2 - n);
  const a = 0.37 * bend;
  const b = (thumb ? 0.76 : 1.2) * bend;
  const c = (thumb ? 1.1 : 1.35) * bend;
  const jointX = x + (j - x) * Math.cos(a) + drift * 0.24;
  const jointY = y + (k - y) * Math.cos(a);
  const midX = jointX + (u - j) * 0.56 * Math.cos(b) + drift * 0.34;
  const midY = jointY + (v - k) * 0.56 * Math.cos(b);
  const tipX = midX + (u - j) * 0.44 * Math.cos(c) + drift * 0.42;
  const tipY = midY + (v - k) * 0.44 * Math.cos(c);
  return [x, y, jointX, jointY, tipX, tipY, midX, midY];
}

function finger(shape, r, [x, y, j, k, u, v, m, l], thumb, face) {
  // Normal to the distal phalanx. Round the tip along the finger axis
  // so the thumb and little finger can fan out independently.
  const len = Math.hypot(v - k, u - j);
  const dx = (u - j) / len,
    dy = (v - k) / len;
  const a = r * (0.57 + face * (thumb ? -0.03 : 0.086));
  const cx = u - dx * a,
    cy = v - dy * a;
  const digit = new Path2D();
  digit.moveTo(x * 0.58, y * 0.6);
  digit.quadraticCurveTo(x - r, y - 12, x - r, y);
  if (thumb) {
    digit.bezierCurveTo(x - r + 3, y + 9, j - r * 0.82, k - 5, j - r * 0.82, k + 1);
    digit.bezierCurveTo(j - r * 0.84, k + 6, m - r * 0.98, l + 3, cx - dy * a, cy + dx * a);
  } else {
    digit.bezierCurveTo(
      x - r + (j - x) * 0.45,
      mix(y, k, 0.35),
      j - r * 0.89,
      k - 5,
      j - r * 0.84,
      k,
    );
    digit.bezierCurveTo(j - r * 0.78, k + 5, m - r * 0.74, l, cx - dy * a, cy + dx * a);
  }
  // Soft oval pads instead of a nail edge.
  const cap = a * (1.33 + face * (thumb ? 0.49 : 0.26));
  digit.bezierCurveTo(
    cx - dy * a + dx * cap,
    cy + dx * a + dy * cap,
    cx + dy * a + dx * cap,
    cy - dx * a + dy * cap,
    cx + dy * a,
    cy - dx * a,
  );
  if (thumb) {
    digit.bezierCurveTo(cx + dy * a - dx * 6, cy - dx * a - dy * 6, j + r * 0.65, k + 1, x + r, y);
  } else {
    digit.bezierCurveTo(m + r * 0.77, l, j + r * 0.79, k + 6, j + r * 0.86, k);
    digit.bezierCurveTo(j + r * 0.86, k - 5, x + r + (j - x) * 0.6, mix(y, k, 0.5), x + r, y);
  }
  digit.quadraticCurveTo(x + r, y - 15, x * 0.58, y * 0.6);
  shape.addPath(digit);
  return digit;
}

function paint(g, skin, ink, turn, spread, trail, flex) {
  const angle = Math.cos(turn * Math.PI);
  const back = Math.max(0, angle),
    face = Math.max(0, -angle);
  const blend = (rest, edge, open) => edge + back * (rest - edge) + face * (open - edge);
  const hand = new Path2D();
  const edge = 1 - back - face;
  const curl = 4 * back * (1 - back);
  const left = blend(-42, -16, -28) + 3 * curl,
    right = blend(37, 17, 27) - 3 * curl;
  hand.moveTo(-21, -12);
  hand.bezierCurveTo(-20, 16, left - 1 + 4 * face, 30, left, 59);
  // When seen edge-on the thumb overlaps the knuckles. Carry the
  // silhouetted palm under that overlap until the thumb swings free.
  hand.quadraticCurveTo(left, 73 - 9 * face + 17 * edge, left + 11, 73 - 5 * face + 20 * edge);
  const knuckles = 77 + 3 * face + 15 * edge;
  hand.quadraticCurveTo(0, knuckles, right - 10, knuckles);
  hand.quadraticCurveTo(right, 77 + 3 * face, right, 56 + 17 * face);
  hand.bezierCurveTo(right, 33 + 14 * face, 20, 19, 21, -12);
  const joints = [];
  const contours = [];
  for (const [n, [radius, rest, profile, relaxed, wave]] of fingers.entries()) {
    const digit = rest.map((value, i) =>
      blend(value, profile[i], mix(relaxed[i], wave[i], spread)),
    );
    // Follow the arc through the turn rather than crossing all five
    // knuckles at once as the thumb moves behind the palm.
    const offset = [9, 4, 0, -3, -7][n] * curl;
    digit[0] += offset;
    digit[2] += offset * 0.77;
    digit[4] += offset * 0.65;
    const joint = articulate(digit, face * (flex[n] ?? 0), face * trail, n);
    joints.push(joint);
    const width = mix(radius, [5.85, 6.88, 7.29, 7.45, 8.95][n], face);
    contours.push(finger(hand, width, joint, n === 4, face));
  }
  // Thenar pad and curved web joining the thumb to the index finger.
  if (face > 0) {
    const pad = new Path2D(
      "M20 -8 L6 46 L26 77 Q27 57 34 51 Q39 51 43 60 L46 49 Q47 36 41 26 C35 12 21 6 21 -6 Z",
    );
    const matrix = new DOMMatrix().scale(0.45 + 0.55 * face, 1);
    hand.addPath(pad, matrix);
  }

  g.lineJoin = "round";
  g.lineCap = "round";
  g.lineWidth = 3.4 - 0.92 * face;
  g.strokeStyle = color(ink);
  g.stroke(hand);
  g.fillStyle = color(skin);
  g.fill(hand);
  g.save();
  g.clip(hand);
  // A digit on the near side of the turning hand hides the outlines
  // of the ones behind it. Fade each crease where it meets the palm.
  for (let i = 4; i >= 0; i--) {
    const base = joints[i][1];
    const rim = g.createLinearGradient(0, base, 0, base + 28);
    rim.addColorStop(0, "transparent");
    rim.addColorStop(1, color(ink, 0.46 * back + 0.39 * edge + 0.2 * face));
    g.lineWidth = 2;
    g.strokeStyle = rim;
    g.stroke(contours[i]);
    const [x, y, , , u, v] = joints[i];
    g.fillStyle = color(skin);
    g.fill(contours[i]);
    const soft = g.createLinearGradient(x, y - 4, u, v);
    soft.addColorStop(0, "transparent");
    soft.addColorStop(0.22, color(ink, 0.055));
    soft.addColorStop(0.55, "rgba(255,225,205,.05)");
    soft.addColorStop(0.75, color(ink, 0.04 + face * (flex[i] ?? 0) * 0.18));
    soft.addColorStop(0.93, "rgba(255,240,237,.13)");
    soft.addColorStop(1, color(ink, 0.13));
    g.fillStyle = soft;
    g.fill(contours[i]);
    // Feather each side shadow into the pad at the base of the finger.
    g.save();
    g.clip(contours[i]);
    const edgeShade = g.createLinearGradient(0, y, 0, y + 20);
    edgeShade.addColorStop(0, "transparent");
    edgeShade.addColorStop(1, color(ink, 0.23));
    g.strokeStyle = edgeShade;
    g.lineWidth = 3.25;
    g.stroke(contours[i]);
    g.restore();
  }
  const shade = g.createLinearGradient(left, 0, right, 0);
  shade.addColorStop(0, color(ink, 0.16));
  shade.addColorStop(0.24, color(ink, 0.012));
  shade.addColorStop(0.65, "rgba(255,235,219,.035)");
  shade.addColorStop(1, color(ink, 0.065));
  g.fillStyle = shade;
  g.fillRect(-90, -12, 180, 180);
  const blush = (x, y, r, alpha) => {
    const glow = g.createRadialGradient(x, y, 0, x, y, r);
    glow.addColorStop(0, `rgba(232,109,98,${alpha})`);
    glow.addColorStop(1, "rgba(232,109,98,0)");
    g.fillStyle = glow;
    g.fillRect(x - r, y - r, r * 2, r * 2);
  };
  blush(29, 38, 27, face * 0.13);
  blush(-19, 48, 29, face * 0.145);
  for (const [x, y, j, k, u, v] of joints) {
    blush(u, v, 19, 0.21);
    blush(x, y + 7, 14, 0.095);
    const dx = (u - j) * 0.095,
      dy = (v - k) * 0.095;
    g.lineWidth = 0.85;
    g.strokeStyle = color(ink, face * 0.32);
    g.beginPath();
    g.moveTo(j - dy, k + dx);
    g.quadraticCurveTo(j, k - 2, j + dy, k - dx);
    g.moveTo(j - dy * 0.7, k + dx + 2);
    g.quadraticCurveTo(j, k + 3, j + dy * 0.9, k - dx + 2);
    if (x < 30) {
      const midX = mix(j, u, 0.53),
        midY = mix(k, v, 0.53);
      g.moveTo(midX - dy * 0.7, midY + dx);
      g.quadraticCurveTo(midX, midY - 0.7, midX + dy * 0.7, midY - dx);
    }
    g.stroke();
  }
  // Reflected shadow along the heel of the palm, web and wrist.
  g.fillStyle = color(ink, 0.22 * face);
  g.fill(
    new Path2D(
      "M-30 69L-24 62Q-25 53 -21 48L-18 50L-22 46Q-21 9 -13 5L-6 1Q-15 2 -22 -6ZM18 -8C20 5 31 10 39 28L47 48L51 33L30 -7ZM25 55Q33 50 39 54L34 46L31 50L26 49Z",
    ),
  );
  // Creases on the palm and at the base of the thumb. They rotate
  // away with the palm, leaving the relaxed back of the hand unmarked.
  g.strokeStyle = color(ink, 0.27 * face);
  g.lineWidth = 0.85;
  g.stroke(
    new Path2D(
      "M-25 45Q-2 52 9 66M-7 38Q5 53 22 63M17 57Q6 42 6 24M-3 37Q3 29 4 17M26 53Q32 52 36 45M34 51Q31 51 28 49M-18 6Q-12 -1 -1 1M-22 63L-16 68M-12 70L-6 73M-2 76L6 78M15 79L23 78",
    ),
  );
  g.restore();
}

export function handTile(map) {
  const { x, y, width, height } = wrist;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const g = canvas.getContext("2d", { willReadFrequently: true });
  g.drawImage(map, -x, -y);
  const original = g.getImageData(0, 0, width, height);
  const sample = (u, v) => {
    const start = ((v - y) * width + u - x) * 4;
    return Array.from(original.data.subarray(start, start + 3));
  };
  const skin = sample(265, 830);
  const ink =
    [242, 243, 244, 245, 246]
      .map((u) => sample(u, 830))
      .filter((c) => c[0] > 0)
      .sort((a, b) => a[1] - b[1])[0] ?? skin.map((c) => Math.round(c * 0.45));
  const layer = document.createElement("canvas");
  layer.width = width;
  layer.height = height;
  const h = layer.getContext("2d");
  let last;
  return {
    canvas,
    update(pose = [0, 0]) {
      if (last?.length === pose.length && pose.every((v, i) => v === last[i])) return false;
      last = pose.slice();
      const [turn, spread, trail = 0, ...flex] = pose;
      g.putImageData(original, 0, 0);
      if (!turn) return true;
      h.clearRect(0, 0, width, height);
      h.save();
      h.translate(263 - x, 840 - y);
      h.rotate(0.265);
      h.scale(-1, 1);
      paint(h, skin, ink, turn, spread, trail, flex);
      h.restore();
      // Complementary masks keep the wrist opaque through the turn.
      const join = g.createLinearGradient(106, 14, 103, 25);
      join.addColorStop(0, "transparent");
      join.addColorStop(1, color(ink, Math.min(1, turn * 16)));
      for (const ctx of [g, h]) {
        ctx.save();
        ctx.globalCompositeOperation = ctx === g ? "destination-out" : "destination-in";
        ctx.fillStyle = join;
        ctx.fillRect(0, 0, width, height);
        ctx.restore();
      }
      g.save();
      g.globalCompositeOperation = "lighter";
      g.drawImage(layer, 0, 0);
      g.restore();
      return true;
    },
  };
}
