// Distances along the bank are measured from the waterline, with positive
// values pointing onto land. Only the exit action does a shoreline search.
const Shoreline = (() => {
  const { clamp, lerp, smoothstep } = THREE.MathUtils;
  const duration = 2.18;
  const palmWidth = 0.295;
  // Reuse the geometry and instance transform from the scenery. Only
  // stones on a swimmable bank need to participate in the contact test.
  const rocks = new Map();
  function stone(geometry, transform) {
    const { 12: x, 13: y, 14: z } = transform.elements;
    for (const b of Swimming.basins) {
      if (b.channel || b.park || b.inner || Math.abs(y - b.y) > 0.3) continue;
      if (Math.abs(Math.hypot((x - b.x) / b.w, (z - b.z) / b.h) - 1) > 0.001) continue;
      if (!rocks.has(b)) rocks.set(b, []);
      rocks.get(b).push({ x, z, geometry, transform });
    }
  }
  const probe = new THREE.Mesh(undefined, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }));
  const ray = new THREE.Raycaster(new THREE.Vector3(), new THREE.Vector3(0, -1, 0), 0, 2);
  const hits = [];
  function grip(b, edge) {
    const { x, z, nx, nz, ground } = edge;
    if (!rocks.has(b)) {
      if (b.channel) return { inset: 0.17, left: 0.24, right: 0.24, top: 0.28, penalty: 0 };
      const inset = b.park ? 0.145 : b.inner ? 0.24 : 0.4;
      const rim = ground + (b.park ? (b.rect ? 0.253 : 0.257) : b.inner ? 0.685 : 0.48);
      return { inset, left: rim, right: rim, top: rim, penalty: 0 };
    }
    const nearby = rocks.get(b).filter((r) => (r.x - x) ** 2 + (r.z - z) ** 2 < 5.76);
    const height = (u, side) => {
      ray.ray.origin.set(x + nx * u + nz * side, ground + 2, z + nz * u - nx * side);
      hits.length = 0;
      for (const r of nearby) {
        probe.geometry = r.geometry;
        probe.matrixWorld.copy(r.transform);
        probe.raycast(ray, hits);
      }
      let y = ground;
      for (const hit of hits) y = Math.max(y, hit.point.y);
      return y;
    };
    // Prefer a pair of handholds that support both hands at a similar
    // height. If a stone has a steep face, reach slightly further over it.
    let best = null;
    for (const inset of [0.45, 0.33, 0.21, 0.1]) {
      const left = height(-inset, -palmWidth),
        right = height(-inset, palmWidth);
      const low = Math.min(left, right);
      const top = Math.max(height(0, 0), height(0.26 - inset, 0.13), left, right);
      const difference = Math.abs(left - right);
      const penalty =
        Math.max(0, b.y + 0.05 - low) * 6 +
        Math.max(0, difference - 0.1) * 4 +
        Math.max(0, difference - 0.15) * 25 +
        Math.max(0, top - low - 0.24) * 3;
      if (!best || penalty < best.penalty) best = { inset, left, right, top, penalty };
      if (!penalty) break;
    }
    return best;
  }
  function landing(s) {
    const { b, resume } = s.swim;
    const dx = s.x - b.x,
      dz = s.z - b.z;
    const radius = resume.riding ? 0.88 : 0.39;
    const step = resume.riding ? 1.48 : b.park ? 0.97 : 1.19;
    let best = null;
    function consider(x, z, nx, nz) {
      const distance = Math.hypot(x - s.x, z - s.z);
      // Facing breaks ties at the middle of a round pond.
      const score = distance - 0.001 * (nx * Math.sin(s.facing) + nz * Math.cos(s.facing));
      if (best && best.score <= score) return;
      if (b.channel) {
        // Reject shortcuts through the shell cottage on the way to a bank.
        const dx = x - s.x,
          dz = z - s.z;
        const ax = s.x - b.x + 8,
          az = s.z - b.z;
        const t = clamp(-(ax * dx + az * dz) / Math.max(0.001, dx * dx + dz * dz), 0, 1);
        if (Math.hypot(ax + dx * t, az + dz * t) < 4.52) return;
      }
      const endX = x + step * nx,
        endZ = z + step * nz;
      if (
        !Town.canStand(endX, endZ, radius) ||
        !Town.canStand(x + 0.57 * nx, z + 0.57 * nz, 0.44, b) ||
        !Town.canStand(x, z, 0.4, b)
      )
        return;
      const edge = { x, z, nx, nz, step, ground: StarPark.height(endX, endZ) };
      const hands = grip(b, edge);
      if (!best || score + hands.penalty < best.score)
        best = { ...edge, ...hands, score: score + hands.penalty };
    }
    if (b.channel) {
      for (let z = -b.span; z <= b.span; z += 0.25) {
        for (const side of [-1, 1]) {
          const x = b.x + Swimming.bend(z) + side * b.w;
          const { nx, nz } = Swimming.bank(x, b.z + z);
          consider(x, b.z + z, nx, nz);
        }
      }
      for (let j = 0; j <= 180; j++) {
        const a = (j * Math.PI) / 180;
        for (const sign of [-1, 1]) {
          const nx = Math.cos(a),
            nz = sign * Math.sin(a);
          consider(
            b.x + Swimming.bend(sign * b.span) + nx * b.w,
            b.z + b.span * sign + nz * b.w,
            nx,
            nz,
          );
        }
      }
    } else if (b.rect) {
      // Project onto each open wall and check along it if a ladder or sign
      // blocks the nearest point. The far end contains the slide outlets.
      const side = (z) => {
        z = b.z + clamp(z, 4.65 - b.h, b.h - 0.85);
        for (const sign of [-1, 1]) consider(b.x + sign * b.w, z, sign, 0);
      };
      const ends = (x) => {
        x = clamp(x, 0.85 - b.w, b.w - 0.85);
        if (Math.abs(Math.abs(x) - (b.w - 3)) > 1.03) consider(b.x + x, b.z + b.h, 0, 1);
        // Use the gaps between slide outlets only when the entire
        // approach stays on one side of each channel.
        const clear = WavePark.rides.every((ride) => {
          if (!ride.curve) return true;
          const near = s.x - ride.x,
            far = b.x + x - ride.x;
          return near * far > 0 && Math.min(Math.abs(near), Math.abs(far)) > 2.9;
        });
        if (clear) consider(b.x + x, b.z - b.h, 0, -1);
      };
      side(dz);
      ends(dx);
      for (let z = 4.65 - b.h; z < b.h; z += 0.24) side(z);
      for (let x = -b.w; x < b.w; x += 0.24) ends(x);
    } else {
      const a = Math.atan2(dx / b.w, dz / b.h);
      const count = Math.ceil((2 * Math.PI * Math.max(b.w, b.h)) / 0.23);
      for (let i = 0; i < count; i++) {
        const angle = a + (Math.PI * 2 * Math.ceil(i / 2) * (i % 2 ? 1 : -1)) / count;
        const u = Math.sin(angle),
          v = Math.cos(angle);
        if ((b.falls && v < -0.27) || (b.boats && v < -0.89)) continue;
        const length = Math.hypot(u / b.w, v / b.h);
        consider(b.x + b.w * u, b.z + b.h * v, u / b.w / length, v / b.h / length);
      }
    }
    return best;
  }

  function plan(s) {
    // Leave a covered passage through its nearer mouth before rising.
    const { b } = s.swim;
    const z0 = s.z - b.z;
    const cave = b.channel && Swimming.tunnelAt(z0, 1.38);
    const inside = cave && Swimming.section(cave, s.x - b.x, z0, s.swim.depth).inner > 0;
    const exitZ = inside
      ? cave.side * (cave.side * z0 < (cave.from + cave.to) / 2 ? cave.from - 2.4 : cave.to + 2.4)
      : z0;
    const origin = inside ? { ...s, x: b.x + Swimming.axis(cave, exitZ), z: b.z + exitZ } : s;
    const edge = landing(origin);
    if (!edge) return null;
    const { depth } = s.swim;
    const { nx, nz, inset } = edge;
    const x = edge.x - nx * inset,
      z = edge.z - nz * inset;
    const distance = Math.hypot(x - nx * 0.63 - origin.x, z - nz * 0.63 - origin.z);
    // Aim down the open passage before turning towards the handholds.
    const bearing = inside ? Math.atan2(s.x - origin.x, s.z - origin.z) : s.yaw;
    const exitYaw = s.yaw + Math.atan2(Math.sin(bearing - s.yaw), Math.cos(bearing - s.yaw));
    const turn = Math.atan2(nx, nz) - Math.PI - exitYaw;
    const angle = Math.atan2(Math.sin(turn), Math.cos(turn));
    const approach = Math.max(
      0.48,
      Math.abs(angle) / 3.8,
      distance / 4.4,
      depth / (b.channel ? 6.1 : 3.45),
    );
    const passage = inside ? Math.max(1.6, Math.hypot(origin.x - s.x, exitZ - z0) / 4.3) : 0;
    return {
      ...edge,
      x,
      z,
      end: edge.step + inset,
      start: { x: s.x, y: s.y, z: s.z, depth, yaw: s.yaw, pitch: s.pitch },
      angle,
      approach,
      passage,
      exitYaw,
      cave,
      originX: origin.x,
      exitZ,
      time: -approach - passage,
    };
  }

  function step(s, dt) {
    const f = s.swim,
      c = f.climb;
    const t = (c.time = Math.min(duration, c.time + dt));
    const { start, nx, nz } = c;
    if (t < -c.approach) {
      const b = f.b,
        q = smoothstep(t, -c.approach - c.passage, -c.approach);
      const z0 = start.z - b.z,
        z = lerp(z0, c.exitZ, q);
      const a = Swimming.axis(c.cave, z0);
      const elapsed = t + c.approach + c.passage;
      s.yaw = lerp(start.yaw, c.exitYaw, smoothstep(elapsed, 0, 0.88));
      s.facing = s.yaw + Math.PI;
      const dx = s.x,
        dz = s.z;
      s.x = b.x + Swimming.axis(c.cave, z) + (start.x - b.x - a) * (1 - q);
      s.z = b.z + z;
      f.depth = Swimming.floorDepth(z) - lerp(Swimming.floorDepth(z0) - start.depth, 5, q);
      s.y = s.ground = b.y - 0.46 - f.depth;
      s.speed = Math.hypot(s.x - dx, s.z - dz) / dt;
      f.pace = THREE.MathUtils.damp(f.pace, 1, 6, dt);
      f.stroke += dt * 5;
      return;
    }
    const turn = smoothstep(t + c.approach, 0, Math.min(0.86, c.approach));
    s.yaw = c.exitYaw + c.angle * turn;
    if (!s.firstPerson) s.pitch = lerp(start.pitch, 0.14, turn);
    s.facing = s.yaw + Math.PI;
    s.turn = THREE.MathUtils.damp(s.turn, 0, 9, dt);
    const progress = smoothstep(t, -c.approach, 0);
    // Rise clear of the vault before crossing toward the bank.
    const depth = c.passage ? Swimming.floorDepth(c.exitZ) - 5 : start.depth;
    const rising = f.b.channel && c.cave && depth > 1;
    f.depth = depth * (1 - (rising ? smoothstep(progress, 0, 0.64) : progress));
    const prevX = s.x,
      prevZ = s.z;
    if (t < 0) {
      // Swim to the handholds and surface from the actual depth, even when
      // the exit was requested in the middle of a dive.
      const drift = rising ? smoothstep(progress, 0.58, 1) : progress;
      s.x = lerp(c.originX, c.x - nx * 0.63, drift);
      s.z = lerp(f.b.z + c.exitZ, c.z - nz * 0.63, drift);
      s.y = rising ? f.b.y - 0.46 - f.depth : lerp(start.y, f.b.y - 0.46, progress);
      s.speed = Math.hypot(s.x - prevX, s.z - prevZ) / dt;
      f.rate = THREE.MathUtils.damp(f.rate, 0, 8, dt);
      f.pace = THREE.MathUtils.damp(f.pace, smoothstep(s.speed, 0, 3.5), 8, dt);
      f.stroke += dt * (2.68 + 3.46 * f.pace);
    } else {
      // Reach, load the bent arms, press up, bring a knee over, then step
      // down onto the clear landing. The root is the hip until touchdown.
      const reach = smoothstep(t, 0, 0.32),
        dip = smoothstep(t, 0.32, 0.45);
      const push = smoothstep(t, 0.45, 0.94),
        knee = smoothstep(t, 0.83, 1.36);
      const stand = smoothstep(t, 1.26, 1.64),
        down = smoothstep(t, 1.53, 2.12);
      c.u =
        -0.63 +
        0.06 * reach +
        0.25 * push +
        0.54 * knee +
        (c.end - 0.22) * smoothstep(t, 1.22, duration);
      c.lean = 0.43 + 0.12 * dip + 0.67 * push - 0.55 * knee - 0.48 * stand - 0.19 * down;
      const brace = Math.min(c.left, c.right);
      const lift = lerp(f.b.y - 0.46, brace - 0.32, reach) - 0.07 * dip + 0.68 * push;
      s.y = lerp(lerp(lift, c.top + 0.62, knee) + 0.16 * stand, c.ground + 0.87, down);
      s.x = c.x + nx * c.u;
      s.z = c.z + nz * c.u;
      f.pace *= Math.exp(-dt * 9);
      f.rate = s.speed = 0;
    }
    s.ground = s.y;
    if (t >= duration) {
      s.ground = s.y = c.ground;
      Swimming.cancel(s);
    }
  }
  return { stone, plan, step, duration, palmWidth };
})();
