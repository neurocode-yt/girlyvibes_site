// A short, side-parted groom. Control points give azimuth around the
// skull, height from the crown, and clearance from the scalp in art units.
import { scalp } from "./portrait.js";
export const segments = 18;
const tau = 2 * Math.PI;
const clamp = (x, min, max) => Math.max(min, Math.min(max, x));
const mix = (a, b, t) => a + (b - a) * t;
function spline(path, t, axis) {
  const u = t * (path.length - 1),
    i = Math.min(Math.floor(u), path.length - 2),
    f = u - i;
  const a = path[Math.max(0, i - 1)][axis],
    b = path[i][axis],
    c = path[i + 1][axis],
    d = path[Math.min(path.length - 1, i + 2)][axis];
  return b + 0.5 * f * (c - a + f * (2 * a - 5 * b + 4 * c - d + f * (3 * (b - c) + d - a)));
}
export function groom(density = 1) {
  let seed = 38721;
  function rand() {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  const signed = () => 2 * rand() - 1;
  const strands = [],
    properties = [],
    motions = [];
  function section(n, locks, style, shape, front = false) {
    for (let i = 0; i < locks; i++) {
      const u = (i + 0.5) / locks;
      const groupPhase = tau * rand(),
        tone = signed() * 0.125;
      const length = signed() * (front ? 6 : 13),
        twist = signed() * 0.12;
      const bounce = 1 + 0.14 * signed();
      for (let f = 0; f < Math.round((n * density) / locks); f++) {
        const part = ((rand() - 0.5) * 1.21) / locks;
        const path = shape(clamp(u + part, 0, 1));
        const loose = rand() < 0.037;
        const phase = groupPhase + signed() * 0.5;
        const offset = part * locks;
        const flutter = loose ? 2.1 : 1;
        const curl = twist + signed() * 0.09 * flutter;
        const end = length + signed() * (loose ? 15 : 6);
        const puff = signed() * 4.8 + (loose ? 6 : -2);
        const shade = (1 + tone + signed() * 0.16) * (loose ? 1.09 : 1);
        const diameter = loose ? 0.55 : 0.77 + rand() * 0.84;
        const softness =
          (style === 0 ? 0.83 : style === 1 ? 0.97 : 1.09) *
          bounce *
          flutter ** 0.46 *
          (1 + 0.14 * signed());
        const curve = [];
        for (let j = 0; j <= segments; j++) {
          const t = j / segments;
          const wave = Math.sin(t * Math.PI);
          const angle = spline(path, t, 0) + curl * t * t + 0.024 * Math.sin(6 * t + phase) * wave;
          const y =
            spline(path, t, 1) +
            end * t * t +
            offset * 4 * wave +
            (style === 2 ? 15 * Math.sin(phase) * (1 - t) ** 3 : 0);
          const lift = spline(path, t, 2) + puff * wave + 2.5 * Math.cos(3 * t + phase) * wave;
          let p;
          if (front) {
            const x = angle + 5 * offset * wave + curl * 69 * t * t;
            const h = y + (angle > 480 ? -5 : 0) * t * t;
            const r = (x - 457) / 145;
            const depth =
              Math.sqrt(Math.max(0, 1 - r * r - Math.max(0, (126 - h) / 118) ** 2)) * 126;
            p = [x - 470.5, 836 - h, depth + lift + 3 - 7 * t * t];
          } else p = scalp(angle + 0.09 * Math.sin(5 * t + phase) * wave, y, lift);
          curve.push(p);
        }
        const tip = curve[segments];
        motions.push(softness, phase, tip[0], tip[1] - 675, tip[2]);
        properties.push(shade, diameter, rand(), style);
        for (const point of curve) strands.push(...point, 1);
      }
    }
  }
  // Side part and swept bangs traced in the supplied portrait's coordinates.
  // Each path arcs in depth around the brow or a temple.
  section(
    680,
    17,
    0,
    (u) => [
      [445 - 50 * u, 99 - 45 * u, 0],
      [449 - 26 * u, 78 - 52 * u, 8],
      [469 + 12 * u, 68 - 54 * u, 14],
      [493 + 48 * u, 78 - 42 * u, 16],
      [510 + 58 * u, 103 - 18 * u, 14],
      [516 + 54 * u, 140 + 5 * u, 6],
    ],
    true,
  );
  section(
    390,
    9,
    0,
    (u) => [
      [436 - 27 * u, 93 - 37 * u, -2],
      [435 - 10 * u, 71 - 29 * u, 11],
      [454 + 19 * u, 61 - 35 * u, 15],
      [481 + 35 * u, 76 - 29 * u, 18],
      [498 + 49 * u, 116 + 25 * u, 9],
    ],
    true,
  );
  section(
    530,
    14,
    0,
    (u) => [
      [449 - 51 * u, 102 - 46 * u, -1],
      [427 - 46 * u, 77 - 18 * u, 9],
      [397 - 46 * u, 96 - 11 * u, 15],
      [368 - 43 * u, 151 - 21 * u, 14],
      [337 - 11 * u, 186 + 8 * u, 3],
    ],
    true,
  );
  section(
    270,
    7,
    0,
    (u) => [
      [437 - 22 * u, 86 - 13 * u, 1],
      [429 - 32 * u, 106 - 11 * u, 8],
      [404 - 38 * u, 157 - 22 * u, 14],
      [375 - 39 * u, 178 - 9 * u, 10],
      [341 - 14 * u, 184 + 20 * u, 5],
    ],
    true,
  );
  // Comb from a narrow part over the crown, down to each temple.
  section(600, 14, 0, (u) => [
    [-0.5 + 0.74 * u, 22 + 14 * u, -2],
    [-0.21 + 0.68 * u, 34 + 20 * u, 8],
    [0.06 + 0.72 * u, 58 + 23 * u, 13],
    [0.18 + 0.76 * u, 90 + 17 * u, 12],
    [0.28 + 0.74 * u, 123 + 16 * u, 12],
    [0.28 + 0.81 * u, 137 + 20 * u, 5],
  ]);
  for (const side of [-1, 1]) {
    section(260, 6, 1, (u) => [
      [side * (0.06 + u * 2.9), 10, -2],
      [side * (0.45 + u * 2.55), 14, 8],
      [side * (1.04 + 1.95 * u), 25, 9],
      [side * (1.27 + 1.79 * u), 57, 14],
      [side * (1.44 + 1.61 * u), 101 + 34 * u, 8],
    ]);
    section(220, 7, 2, (u) => [
      [side * (1.39 + 1.61 * u), 211, -5],
      [side * (1.59 + 1.64 * u), 247, 7],
      [side * (1.87 + 1.41 * u), 275, 11],
      [side * (2.14 + 1.14 * u), 296 + 9 * u, 6],
      [side * (2.22 + 0.97 * u), 295 + 7 * u, 10],
    ]);
    section(880, 21, 1, (u) => [
      [side * (0.37 + 2.39 * u), 11 + 6 * u, -4],
      [side * (0.4 + 2.57 * u), 21 + 11 * u, 9],
      [side * (0.55 + 2.58 * u), 44 + 13 * u, 11],
      [side * (0.78 + 2.14 * u), 87 + 20 * u, 14],
      [side * (1.02 + 1.83 * u), 140 + 30 * u, 11],
      [side * (1.28 + 1.15 * u), 177 + 57 * u, 6],
    ]);
    section(330, 9, 1, (u) => [
      [side * (0.35 + 0.35 * u), 36 + 22 * u, -4],
      [side * (0.46 + 0.39 * u), 57 + 22 * u, 7],
      [side * (0.68 + 0.41 * u), 87 + 24 * u, 12],
      [side * (0.88 + 0.41 * u), 123 + 24 * u, 11],
      [side * (1.04 + 0.34 * u), 169 + 22 * u, 5],
    ]);
    section(480, 14, 1, (u) => [
      [side * (0.61 + u * 2), 26 + 34 * u, -4],
      [side * (1.04 + 1.18 * u), 53 + 25 * u, 10],
      [side * (1.31 + u * 0.93), 105 + 15 * u, 11],
      [side * (1.44 + u * 0.72), 157 + 31 * u, 8],
      [side * (1.58 + u * 0.54), 208 + 60 * u, 6],
    ]);
    section(240, 6, 1, (u) => [
      [side * (0.75 + 0.39 * u), 88, -6],
      [side * (0.93 + 0.32 * u), 120, 5],
      [side * (1.04 + 0.29 * u), 165, 9],
      [side * (1.14 + 0.24 * u), 183 + 15 * u, 8],
      [side * (1.05 + 0.16 * u), 216 + 14 * u, 5],
    ]);
    section(660, 21, 2, (u) => [
      [side * (2.4 + u * 0.81), 22, 0],
      [side * (1.82 + u * 1.36), 45, 5],
      [side * (1.74 + u * 1.72), 112, 10],
      [side * (1.93 + u * 1.52), 171, 9],
      [side * (2.16 + u * 1.09), 237, 15],
      [side * (2.27 + u * 0.88), 279 + 14 * u, 10],
    ]);
    section(410, 10, 2, (u) => [
      [side * (1.58 + u * 1.73), 118, -9],
      [side * (1.74 + u * 1.46), 191, 9],
      [side * (1.83 + u * 1.42), 245, 13],
      [side * (1.91 + u * 1.22), 275, 10],
      [side * (1.89 + u * 1.22), 286 + 14 * u, 9],
    ]);
  }
  return {
    count: properties.length / 4,
    points: new Float32Array(strands),
    properties: new Float32Array(properties),
    motions: new Float32Array(motions),
  };
}

// Two damped masses per strand. Forces are expressed in the character's
// local frame, with the resting style already balanced under gravity.
export function dynamics({ count, motions }) {
  const bends = new Float32Array(count * 6),
    speed = new Float32Array(count * 6);
  const input = new Float64Array(6),
    last = new Float64Array(6),
    velocity = new Float64Array(6),
    acceleration = new Float64Array(6);
  let previous = null,
    remaining = 0;
  function advance(time, angle, pose, reduce = false) {
    const body = pose?.body,
      bones = pose?.bones;
    const roll = (bones?.[3] || 0) + (body?.[0] || 0),
      pitch = body?.[3] || 0;
    const turn = (angle * Math.PI) / 180 + (pose?.cloth?.[2] || 0);
    input[0] = (body?.[1] || 0) - 190 * Math.sin(roll) - 350 * Math.sin(body?.[0] || 0);
    input[1] = -(body?.[2] || 0) + 540 * (Math.cos(pitch) - 1);
    input[2] = 540 * Math.sin(pitch);
    input[3] = turn;
    input[4] = roll;
    input[5] = pitch;
    const gap = previous == null ? 0 : (time - previous) / 1000;
    if (reduce || previous == null || gap > 0.45 || gap < 0) {
      last.set(input);
      velocity.fill(0);
      speed.fill(0);
      bends.fill(0);
      previous = time;
      remaining = 0;
      return bends;
    }
    if (gap <= 0) return bends;
    previous = time;
    const dt = clamp(gap, 1 / 120, 0.09);
    for (let k = 0; k < 6; k++) {
      let delta = input[k] - last[k];
      if (k === 3) delta = Math.atan2(Math.sin(delta), Math.cos(delta));
      const cap = k < 3 ? 1200 : 6;
      const next = mix(velocity[k], clamp(delta / dt, -cap, cap), 1 - Math.exp(-dt * 16));
      acceleration[k] = (next - velocity[k]) / dt;
      velocity[k] = next;
    }
    last.set(input);
    const step = 1 / 90;
    remaining += Math.min(gap, 0.09);
    const steps = Math.floor(remaining / step);
    remaining -= steps * step;
    if (!steps) return bends;
    const t = time * 0.001;
    const air = 1.1 * Math.sin(2.3 * t) + 0.63 * Math.sin(4.53 * t);
    const yaw = velocity[3],
      centrifugal = yaw * yaw;
    const spin = 0.7 * acceleration[3] + 9 * yaw;
    const tilt = acceleration[4],
      nod = acceleration[5];
    const gx = -1380 * Math.sin(roll) - acceleration[0] * 1.25;
    const gy = 1380 * (1 - Math.cos(pitch) * Math.cos(roll)) - acceleration[1];
    const gz = 1380 * Math.sin(pitch) - acceleration[2];
    for (let i = 0; i < count; i++) {
      const m = i * 5,
        k = i * 6;
      const flex = motions[m],
        phase = motions[m + 1],
        x = motions[m + 2],
        y = motions[m + 3],
        z = motions[m + 4];
      const gust = air + Math.sin(phase + 3.4 * t + x * 0.006 + 0.005 * z) * 0.47;
      const fx = gx + y * tilt - z * spin + x * centrifugal + gust * 810;
      const fy = gy - x * tilt + z * nod + Math.sin(phase + t * 4.1) * 155;
      const fz = gz + x * spin - y * nod + z * centrifugal + gust * 220;
      for (let axis = 0; axis < 3; axis++) {
        const j = k + axis;
        const force = clamp(axis === 0 ? fx : axis === 1 ? fy : fz, -9800, 9800);
        let mid = bends[j],
          tip = bends[j + 3],
          v = speed[j],
          w = speed[j + 3];
        const stiffness = 155 / (flex * flex),
          damp = 9.2 / flex;
        for (let n = 0; n < steps; n++) {
          v +=
            step *
            (force * 0.63 -
              mid * stiffness * 2.05 -
              v * damp * 1.6 +
              (tip - mid) * stiffness * 0.16);
          w += step * (force - (tip - mid * 0.68) * stiffness - w * damp);
          mid = clamp(mid + v * step, -23 * flex, 23 * flex);
          tip = clamp(tip + w * step, -53 * flex, 53 * flex);
        }
        bends[j] = mid;
        bends[j + 3] = tip;
        speed[j] = v;
        speed[j + 3] = w;
      }
    }
    return bends;
  }
  return { advance };
}
