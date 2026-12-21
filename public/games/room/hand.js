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
    [-25, 59, -31, 98, -28, 112],
    [-25, 59, -39, 97, -41, 117],
  ],
  [
    8.5,
    [16, 76, 20, 121, -2, 136],
    [-3, 68, -3, 110, -20, 132],
    [-10, 66, -14, 113, -10, 132],
    [-10, 66, -17, 111, -17, 140],
  ],
  [
    8.9,
    [1, 76, 7, 129, -19, 142],
    [4, 70, 10, 116, -12, 142],
    [7, 69, 9, 113, 8, 141],
    [7, 69, 10, 117, 8, 149],
  ],
  [
    8.6,
    [-11, 77, -10, 130, -37, 152],
    [10, 69, 18, 112, 2, 134],
    [23, 65, 29, 114, 26, 132],
    [23, 65, 34, 114, 34, 138],
  ],
  [
    10.7,
    [-31, 51, -32, 108, -39, 128],
    [7, 35, 15, 65, 8, 99],
    [15, 26, 44, 55, 46, 91],
    [15, 26, 51, 54, 64, 90],
  ],
];

const mix = (a, b, t) => a + (b - a) * t;
const color = (rgb, a = 1) => `rgba(${rgb.join(",")},${a})`;

function finger(shape, r, [x, y, j, k, u, v]) {
  // Normal to the distal phalanx. Round the tip along the finger axis
  // so the thumb and little finger can fan out independently.
  const len = Math.hypot(v - k, u - j);
  const dx = (u - j) / len,
    dy = (v - k) / len;
  const a = r * 0.63;
  const cx = u - dx * a,
    cy = v - dy * a;
  const digit = new Path2D();
  digit.moveTo(x * 0.58, y * 0.6);
  digit.quadraticCurveTo(x - r, y - 12, x - r, y);
  digit.bezierCurveTo(
    x - r + (j - x) * 0.5,
    mix(y, k, 0.5),
    j - r * 0.88,
    k,
    cx - dy * a,
    cy + dx * a,
  );
  digit.arc(cx, cy, a, Math.atan2(dx, -dy), Math.atan2(-dx, dy), true);
  digit.quadraticCurveTo(j + r, k, x + r, y);
  digit.quadraticCurveTo(x + r, y - 15, x * 0.58, y * 0.6);
  shape.addPath(digit);
  return digit;
}

function paint(g, skin, ink, turn, spread) {
  const angle = Math.cos(turn * Math.PI);
  const back = Math.max(0, angle),
    face = Math.max(0, -angle);
  const blend = (rest, edge, open) => edge + back * (rest - edge) + face * (open - edge);
  const hand = new Path2D();
  const edge = 1 - back - face;
  const curl = 4 * back * (1 - back);
  const left = blend(-42, -16, -32) + 3 * curl,
    right = blend(37, 17, 32) - 3 * curl;
  hand.moveTo(-21, -12);
  hand.bezierCurveTo(-20, 16, left - 1, 30, left, 54);
  hand.quadraticCurveTo(left, 73, left + 12, 73);
  hand.quadraticCurveTo(0, 77, right - 10, 77);
  hand.quadraticCurveTo(right, 77, right, 56);
  hand.bezierCurveTo(right, 33, 20, 19, 21, -12);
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
    joints.push(digit);
    contours.push(finger(hand, radius, digit));
  }
  // Thenar pad and curved web joining the thumb to the index finger.
  if (face > 0) {
    const pad = new Path2D("M17 8 L9 48 L30 72 Q31 47 46 65 L47 44 Q33 22 17 8 Z");
    const matrix = new DOMMatrix().scale((0.48 + 0.52 * face) * (0.78 + 0.22 * spread), 1);
    hand.addPath(pad, matrix);
  }

  g.lineJoin = "round";
  g.lineCap = "round";
  g.lineWidth = 3.4;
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
    g.fillStyle = color(skin);
    g.fill(contours[i]);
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
  blush(21, 32, 25, face * 0.22);
  blush(-19, 48, 29, face * 0.145);
  for (const [x, y, j, k, u, v] of joints) {
    blush(u, v, 19, 0.21);
    blush(x, y + 7, 14, 0.095);
    const dx = (u - j) * 0.19,
      dy = (v - k) * 0.19;
    g.lineWidth = 1.05;
    g.strokeStyle = color(ink, face * 0.24);
    g.beginPath();
    g.moveTo(j - dy, k + dx);
    g.quadraticCurveTo(j, k - 2, j + dy, k - dx);
    g.stroke();
  }
  // Creases on the palm and at the base of the thumb. They rotate
  // away with the palm, leaving the relaxed back of the hand unmarked.
  g.strokeStyle = color(ink, 0.32 * face);
  g.lineWidth = 1.15;
  g.stroke(new Path2D("M-27 58Q-13 53 10 61M-12 47Q3 46 18 53M26 54Q10 46 9 23"));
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
  let last = -1;
  return {
    canvas,
    update([roll, fan] = [0, 0]) {
      const turn = Math.round(roll * 120) / 120;
      const spread = turn > 0.5 ? Math.round(fan * 60) / 60 : 0;
      const key = Math.round(turn * 120) * 61 + Math.round(spread * 60);
      if (key === last) return false;
      last = key;
      g.putImageData(original, 0, 0);
      if (!turn) return true;
      h.clearRect(0, 0, width, height);
      h.save();
      h.translate(263 - x, 840 - y);
      h.rotate(0.265);
      h.scale(-1, 1);
      paint(h, skin, ink, turn, spread);
      h.restore();
      // Complementary masks keep the wrist opaque through the turn.
      const join = g.createLinearGradient(103, 20, 99, 36);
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
