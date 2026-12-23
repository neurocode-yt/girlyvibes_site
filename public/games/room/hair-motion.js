// Positions in wardrobe units. One continuous field drives all trimmed layers,
// including the overlap behind the jaw. A row is a cross-section of the locks.
const cols = 9,
  rows = 21,
  dx = 110,
  dy = 72,
  left = 470 - 4 * dx;
const clamp = (x, hi = 1) => Math.max(0, Math.min(hi, x));
const ease = (x) => clamp(x) ** 2 * (3 - 2 * clamp(x));
const mix = (a, b, t) => a + (b - a) * t;

export const hairShader = `
uniform vec2 locks[${cols * rows}];
vec2 hairOffset(vec2 p){
  vec2 q=clamp((p-vec2(${left}.,0.))/vec2(${dx}.,${dy}.),vec2(0.),vec2(${cols - 1}.,${rows - 1}.)-.0001);
  int i=int(q.x)+int(q.y)*${cols};
  vec2 f=fract(q);
  return mix(mix(locks[i],locks[i+1],f.x),mix(locks[i+${cols}],locks[i+${cols + 1}],f.x),f.y);
}`;

// Roots of tied hair, the weight of braids and the spring of curls differ.
// Cut numbers in the wardrobe are 1-based. Length comes from both layers.
const tied = new Set([2, 6, 12, 20, 30, 31, 44, 57, 58, 59, 62]);
const braids = new Set([7, 9, 25, 32, 41, 51, 54, 60, 63, 65, 71, 76]);
const curls = new Set([8, 10, 19, 23, 27, 29, 35, 36, 37, 38, 39, 46, 47, 49, 57, 67, 68, 75]);
const tails = new Set([14, 18, 19, 25, 28, 40, 42, 43, 47, 48, 49, 66, 67]);

// A damped spring tracks the moving attachment. The residual is the inertia
// relative to the character, whose pose is already applied by the renderer.
function spring(node, target, dt, omega, damping) {
  node.v += (target - node.x) * omega * omega * dt;
  node.v /= 1 + 2 * damping * omega * dt;
  node.x += node.v * dt;
}
function axis() {
  return { x: 0, v: 0 };
}

export function hairMotion(parts, previous) {
  const layers = parts.filter((p) => p.kind === "hair" && p.id);
  if (!layers.length) return null;
  const cut = Number(layers[0].id.split("-")[1]);
  // Keep momentum through recoloring, makeup and wardrobe changes.
  if (previous?.cut === cut) return previous;
  const bottom = Math.max(...layers.map((p) => p.bounds[1] + p.bounds[3]));
  const length = clamp((bottom - 180) / 730);
  const swing = tied.has(cut) ? 0.48 : braids.has(cut) ? 0.69 : tails.has(cut) ? 1.15 : 1;
  const bounce = curls.has(cut) ? 1.45 : braids.has(cut) ? 0.54 : 0.88;
  const damping = curls.has(cut) ? 0.55 : braids.has(cut) ? 0.78 : 0.63;
  // Long loose styles can slip past a shoulder. Ties and braids keep their
  // strands together, and curls spring back a little faster after contact.
  const coupling = tied.has(cut) ? 0.12 : braids.has(cut) ? 0.22 : 0.32;
  const contactLift = axis();
  const field = new Float32Array(cols * rows * 2);
  const guides = Array.from({ length: cols }, (_, c) => {
    const side = (c - 4) / 4;
    const phase = 1.73 * c + cut * 0.61;
    return Array.from({ length: rows }, (_, r) => {
      const y = dy * r;
      const fall = clamp((y - 145) / Math.max(215, bottom - 145));
      const outer = ease((Math.abs(side) - 0.04) * 4);
      const loose = ease((y - 85) / 220) * outer;
      const free = ease((y - 220) / 230);
      const freedom = Math.max(loose * 0.34, free * 0.55) + fall * 0.45;
      const speed = (1 + 0.075 * Math.sin(phase)) * (20 - 5.6 * length - 6.5 * fall);
      // The inner two locks rest on the ears, jaw and shoulders. Release
      // them below the collar while the outer layers can swing past it.
      const contact = (1 - ease((Math.abs(side) - 0.25) * 4)) * (1 - ease((y - 350) / 135));
      const weight = swing * (0.53 + 0.47 * length) * freedom * (1 - contact);
      const shoulder = ease((y - 315) / 122) * (1 - ease((y - 490) / 340));
      const arm = ease((-side - 0.08) * 4) * (1 - ease((-side - 0.52) * 3));
      return {
        horizontal: axis(),
        vertical: axis(),
        side,
        weight,
        speed,
        load: shoulder * arm * Math.min(1, swing),
        follow: coupling * ease((y - 150) / 300),
        // Keep the inside lock on the shoulder quieter than the free tips.
        slip: ease((y - 350) / 350) * (0.62 + 0.38 * outer),
        phase: phase - fall * 2.4,
        delay: 0.36 * side - fall * 1.36,
        // A light, fast response around the fringe, with almost no travel at the scalp.
        fringe: r === 2 ? 0.5 + 0.5 * outer : r === 3 ? 0.12 + 0.4 * (1 - contact) : 0,
      };
    });
  });
  const state = { cut, field, update, sample, time: 0, active: false };
  let last, rootX, rootY, rootTurn, lastLift;
  function update(now, bones, body, reduced) {
    state.active = !reduced;
    state.time = now * 0.001;
    // Track (480,191) through the same neck and torso pivots as the
    // vertex shader. No knowledge of the current emote or its duration.
    const rx = 480 - 487 - 155 * Math.sin(bones[3]);
    const ry = 346 - 739 - 155 * Math.cos(bones[3]);
    const c = Math.cos(body[0]),
      s = Math.sin(body[0]);
    const x = body[1] + rx * c + ry * s;
    const y = body[2] + ry * c - rx * s;
    // Two sides of a tilted head have opposite vertical velocities. Use
    // the actual rotation of the attachments, even if translation is zero.
    const turn = Math.sin(bones[3] + body[0]);
    const liftTarget = ease((bones[0] - 0.06) / 0.57) * (0.66 + 0.34 * ease(bones[1] / 1.65));
    const elapsed = (now - last) * 0.001;
    if (reduced || last === undefined || elapsed > 0.32) {
      for (const chain of guides)
        for (const p of chain) {
          p.horizontal.x = x;
          p.vertical.x = y - 122 * p.side * turn;
          p.horizontal.v = p.vertical.v = 0;
        }
      rootX = x;
      rootY = y;
      rootTurn = turn;
      contactLift.x = lastLift = liftTarget;
      contactLift.v = 0;
      field.fill(0);
      last = reduced ? undefined : now;
      if (reduced) return;
    } else if (elapsed <= 0) return;
    const delta = Math.max(0, (now - last) * 0.001);
    const steps = Math.max(1, Math.ceil(delta * 120 - 1e-6));
    const dt = delta / steps;
    const t = now * 0.001;
    // Integrate from root to tip each substep, so a change of direction
    // travels through the intervening locks before it reaches the ends.
    for (let k = 1; k <= steps; k++) {
      const f = k / steps;
      const tx = mix(rootX, x, f);
      const ty = mix(rootY, y, f);
      const roll = mix(rootTurn, turn, f);
      spring(contactLift, mix(lastLift, liftTarget, f), dt, 16, 0.63);
      for (const chain of guides) {
        const anchorY = ty - 122 * chain[0].side * roll;
        let parentX = tx,
          parentY = anchorY;
        for (const p of chain) {
          spring(p.horizontal, mix(tx, parentX, p.follow), dt, p.speed, damping);
          spring(p.vertical, mix(anchorY, parentY, p.follow), dt, p.speed * 1.34, damping);
          parentX = p.horizontal.x;
          parentY = p.vertical.x;
        }
      }
    }
    const gust = 0.68 + 0.22 * Math.sin(0.73 * t + 0.7) + 0.1 * Math.cos(1.07 * t);
    const drift = 1.64 * t + 0.46 * Math.sin(t * 0.77);
    for (let c = 0; c < cols; c++) {
      let prev = 0,
        lift = 0;
      for (let r = 0; r < rows; r++) {
        const p = guides[c][r];
        const i = 2 * (r * cols + c);
        // Air travels across the head and down each lock. Small disturbances
        // decorrelate the ends without changing their painted curl pattern.
        const air =
          gust *
          (11.8 * Math.sin(drift + p.delay) +
            4.2 * Math.sin(2.88 * t + 1.3 * p.delay + 0.65) +
            2.4 * Math.sin(3.85 * t + p.phase) +
            1.1 * Math.sin(5.63 * t + p.phase * 1.65));
        const lag = 74 * Math.tanh((p.horizontal.x - x) / 74);
        const bob = 38 * Math.tanh((p.vertical.x - y + 122 * p.side * turn) / 38);
        const fringe = p.fringe * (0.17 * air + 0.09 * lag - 4.5 * turn);
        const raised = p.load * contactLift.x;
        const gravity = (18 + 45 * p.slip) * body[0] + 22 * turn;
        let shift =
          p.weight * (air + (0.82 + 0.2 * p.slip) * lag - gravity + 0.25 * p.side * bob) +
          fringe -
          14 * raised;
        // Limit inter-segment shear and shorten the vertical projection as
        // a segment arcs sideways. This keeps long styles from stretching.
        const bend = 0.29 * dy * Math.tanh((shift - prev) / (0.29 * dy));
        shift = prev + bend;
        lift += dy - Math.sqrt(dy * dy - bend * bend);
        field[i] = shift;
        field[i + 1] =
          p.weight *
            (0.48 * bounce * bob + 1.4 * Math.sin(2.73 * t + p.phase) - 0.15 * p.side * air) -
          19 * raised -
          lift +
          0.14 * fringe;
        prev = shift;
      }
    }
    rootX = x;
    rootY = y;
    rootTurn = turn;
    lastLift = liftTarget;
    last = now;
  }
  function sample(x, y, channel = 0) {
    const u = clamp((x - left) / dx, cols - 1.0001),
      v = clamp(y / dy, rows - 1.0001);
    const a = Math.floor(u),
      b = Math.floor(v);
    const i = (b * cols + a) * 2 + channel,
      j = i + cols * 2;
    return mix(mix(field[i], field[i + 2], u - a), mix(field[j], field[j + 2], u - a), v - b);
  }
  return state;
}
