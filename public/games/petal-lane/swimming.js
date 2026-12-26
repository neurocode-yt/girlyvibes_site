// Bounds are shared by the swimmer, the underwater scenery and the fish.
// The surface stays in world coordinates, including below the mountain.
const Swimming = (() => {
  const { clamp, damp, smoothstep } = THREE.MathUtils;
  const basins = [];
  function lake(x, z, w, h = w, y = 0.078, options = {}) {
    const b = { x, z, w, h, y, deep: clamp(Math.min(w, h) * 0.61, 4.7, 12.8), inner: 0, ...options };
    basins.push(b);
    return b;
  }
  for (const [x, z, r] of Valley.ponds) lake(x, z, r, r, 0.081, { inner: x === 0 ? 3.65 : 0 });
  lake(58, -30, 12.55, 14.04, 0.091);
  lake(0, -29.8, 5, 4.1, 0.076);
  const surface = 0.169 - Cavern.drop;
  for (const { x, d, r } of Cavern.pools) lake(x, Cavern.zAt(d), r, r, surface, { falls: true });
  for (const [x, d, w, h] of WavePark.pools)
    lake(x, Cavern.zAt(d), w, h, surface, { rect: true, park: true });
  const river = lake(0, Cavern.zAt(252), 23, 23, surface, { inner: 15, park: true, deep: 6.4 });
  lake(0, Cavern.zAt(304), 20, 20, surface, { park: true, boats: true });
  // The same curved centreline and rounded ends drive rendering, the map,
  // land collisions, swimmer bounds, camera clearance and hand placement.
  const span = 200,
    halfWidth = 27;
  const pearl = lake(-313, -24, halfWidth, span + halfWidth, 0.12, { deep: 108, channel: true, span });
  const meander = 4,
    frequency = Math.PI / 80;
  // Share the same dimensions with both water shaders.
  const riverShape = new THREE.Vector4(span, halfWidth, meander, frequency);
  function bend(z) {
    return meander * Math.sin(clamp(z, -span, span) * frequency);
  }
  // A flat nursery, a long descending shelf, then an abyssal plain.
  // All river coordinates here are relative to the cottage's reach.
  function floorDepth(z) {
    const d = clamp(Math.abs(z) - 10, 0, 190);
    const slope = d < 16 ? (d * d) / 32 : d > 174 ? 174 - (190 - d) ** 2 / 32 : d - 8;
    return 9 + ((pearl.deep - 9) * slope) / 174;
  }
  const tunnels = [];
  for (const side of [-1, 1]) {
    for (const [tier, from, to, radius, names] of [
      [0, 29, 76, 7.1, ['Pearl Passage', 'Coral Arcade']],
      [1, 90, 141, 8.4, ['Sapphire Grotto', 'Sunset Caverns']],
      [2, 155, 207, 9.6, ['Starlight Vault', 'Moon Jelly Hall']],
    ])
      tunnels.push({ side, tier, from, to, radius, wall: 4.1, name: names[side === 1 ? 1 : 0] });
  }
  function tunnelAt(z, pad = 0) {
    let nearest = null, gap = Infinity;
    for (const c of tunnels) {
      const d = z * c.side;
      const distance = Math.max(c.from - d, d - c.to);
      if (distance <= pad && distance < gap) {
        nearest = c;
        gap = distance;
      }
    }
    return nearest;
  }
  function axis(c, z) {
    const t = clamp((z * c.side - c.from) / (c.to - c.from), 0, 1);
    const turn = Math.PI * t;
    return bend(z) + c.side * Math.sin(turn) ** 2 *
      (2.7 * Math.sin(2 * turn + c.tier) + 1.1 * Math.cos(5 * turn));
  }
  // Ribbed narrows open into chambers. Ease back to the portal profile at both ends.
  function vault(c, z) {
    const t = clamp((z * c.side - c.from) / (c.to - c.from), 0, 1);
    const phase = c.tier * 1.73 + c.side;
    const swell = Math.sin(Math.PI * t) ** 2;
    return c.radius + swell * (2.3 + 1.48 * Math.cos(t * 10 + phase)
      + 0.62 * Math.sin(t * 21 - phase) + 0.23 * Math.cos(t * 42));
  }
  function section(c, x, z, depth) {
    const d = c.side * z;
    const dx = x - axis(c, z),
      up = Math.max(0, floorDepth(z) - depth - 2);
    const radius = Math.hypot(dx, up), bore = vault(c, z);
    return {
      dx,
      up,
      radius,
      inner: bore - radius,
      outer: radius - bore - c.wall,
      end: Math.max(c.from - d, d - c.to),
    };
  }
  // Positive in the water, negative inside stone. The same arched section
  // is used by the mesher, swimmer, wildlife, shore routing and camera.
  function waterRoom(x, z, depth) {
    const floor = floorDepth(z) - depth;
    const c = tunnelAt(z, 3);
    if (!c) return floor;
    const h = section(c, x, z, depth);
    return Math.min(floor, Math.max(h.end, h.inner, h.outer));
  }
  function reefStep(s, oldZ) {
    const f = s.swim,
      z = s.z - pearl.z,
      c = tunnelAt(z, 1.4);
    if (c) {
      const pad = 1.37;
      const h = section(c, s.x - pearl.x, z, f.depth);
      // Follow the slope through the passage without taking away Dive/Up.
      if (h.inner > 0 && h.end <= 0) f.depth += floorDepth(z) - floorDepth(oldZ);
      const q = section(c, s.x - pearl.x, z, f.depth);
      if (Math.max(q.inner, q.outer, q.end) < pad) {
        if (q.end >= Math.max(q.inner, q.outer)) {
          s.z = pearl.z + c.side * (z * c.side < c.from ? c.from - pad : c.to + pad);
        } else {
          const delta = (q.inner > q.outer ? q.inner - pad : pad - q.outer) / q.radius;
          s.x += delta * q.dx;
          f.depth -= delta * q.up;
        }
      }
    }
    const maxDepth = floorDepth(s.z - pearl.z) - 1.78;
    f.depth = clamp(f.depth, 0, maxDepth);
    if (f.depth === maxDepth && f.rate > 0) f.rate = 0;
  }
  function area(s) {
    const z = s.z - pearl.z,
      c = tunnelAt(z, 10);
    if (c) {
      const h = section(c, s.x - pearl.x, z, s.swim.depth);
      if (h.end <= 0) return h.inner > 0 ? c.name : 'Above ' + c.name;
      const lip = THREE.MathUtils.clamp(Math.abs(z), c.from, c.to);
      const target = Math.round(floorDepth(lip) - 5);
      return s.swim.depth < target - 1 ? c.name + ' ↓ ' + target + ' m' : c.name;
    }
    if (Math.abs(z) < 15) return 'Mermaid River';
    if (Math.abs(z) < 38) return 'Dolphin Shoals';
    if (Math.abs(z) < 99) return 'Manta Gardens';
    return Math.abs(z) < 165 ? 'Lantern Reef' : 'Midnight Deep';
  }
  function bank(x, z) {
    const dz = z - pearl.z,
      end = dz - clamp(dz, -span, span);
    const dx = x - pearl.x - bend(dz);
    const slope = Math.abs(dz) < span ? meander * frequency * Math.cos(dz * frequency) : 0;
    const length = Math.hypot(dx, end);
    const nx = length ? dx / length : 1,
      nz = length ? end / length - slope * nx : 0;
    const scale = Math.hypot(nx, nz);
    return { gap: length - pearl.w, nx: nx / scale, nz: nz / scale };
  }
  function gap(b, x, z) {
    if (b.channel) return bank(x, z).gap;
    const a = Math.abs(x - b.x),
      c = Math.abs(z - b.z);
    if (b.rect) return Math.max(a - b.w, c - b.h);
    return (Math.hypot(a / b.w, c / b.h) - 1) * Math.min(b.w, b.h);
  }
  // Positive inside navigable water. Include the island and the ends
  // occupied by falling water and slide mouths, even on a grazing ray.
  function clearance(b, x, z) {
    let room = -gap(b, x, z);
    if (b.channel) room = Math.min(room, Math.hypot(x - b.x + 8, z - b.z) - 3.95);
    if (b.inner) room = Math.min(room, Math.hypot(x - b.x, z - b.z) - b.inner);
    if (b.rect) room = Math.min(room, z - b.z + b.h - 4.65);
    if (b.falls) room = Math.min(room, z - b.z + b.h * 0.27 + 0.95);
    return room;
  }
  function nearby(s, reach = 5.2) {
    if (s.ride || s.swim) return null;
    let chosen = null;
    for (const b of basins) {
      if (
        Math.abs(s.x - b.x) > b.w + (b.channel ? meander : 0) + reach ||
        Math.abs(s.z - b.z) > b.h + reach
      )
        continue;
      const dist = gap(b, s.x, s.z);
      if (dist < reach) {
        chosen = b;
        reach = dist;
      }
    }
    return chosen;
  }
  function confine(b, p, pad = 0.91) {
    if (b.channel) {
      const edge = bank(p.x, p.z);
      const push = Math.max(0, edge.gap + pad);
      p.x -= edge.nx * push;
      p.z -= edge.nz * push;
      const x = p.x - b.x + 8,
        z = p.z - b.z;
      const radius = 3.95 + Math.min(pad, 0.91);
      const distance = Math.hypot(x, z);
      if (distance < radius) {
        p.x = b.x - 8 + (distance ? (radius * x) / distance : radius);
        p.z = b.z + (distance ? (radius * z) / distance : 0);
      }
      return p;
    }
    let dx = p.x - b.x,
      dz = p.z - b.z;
    if (b.rect) {
      dx = clamp(dx, pad - b.w, b.w - pad);
      dz = clamp(dz, pad - b.h, b.h - pad);
    } else {
      const u = Math.hypot(dx / (b.w - pad), dz / (b.h - pad));
      if (u > 1) {
        dx /= u;
        dz /= u;
      }
      if (b.inner) {
        const length = Math.hypot(dx, dz);
        if (length < b.inner + pad) {
          if (length < 0.001) dz = b.inner + pad;
          else {
            dx *= (b.inner + pad) / length;
            dz *= (b.inner + pad) / length;
          }
        }
      }
    }
    // The rock ledges and the raised slide run-outs occupy the north end.
    if (b.falls) dz = Math.max(dz, -b.h * 0.27 + Math.max(0, pad - 0.95));
    if (b.rect) dz = Math.max(dz, -b.h + 4.65 + pad);
    p.x = b.x + dx;
    p.z = b.z + dz;
    return p;
  }
  function enter(s, b = nearby(s)) {
    if (!b || s.swim || s.ride) return;
    if (b === river && gap(b, s.x, s.z) > 5.2) {
      Town.travel('waterpark');
      s.z = Cavern.zAt(226);
    }
    const resume = { riding: s.riding };
    const f = (s.swim = {
      b,
      resume,
      depth: 0,
      rate: 0,
      pace: 0,
      stroke: 0,
      age: 0,
      travelX: 0,
      travelZ: 0,
    });
    const atPier = b.channel && Math.abs(s.z - b.z) < 1.3 && s.x > b.x;
    if (atPier) s.x = b.x + b.w - 2.6;
    confine(b, s, Math.min(2.6, b.w * 0.39, b.inner ? 1.8 : 3));
    const yaw = s.firstPerson
      ? s.yaw
      : atPier
        ? Math.PI / 2
        : b.channel
          ? Math.atan2(bank(s.x, s.z).nx, bank(s.x, s.z).nz)
          : Math.atan2(s.x - b.x, s.z - b.z) + (b.inner ? -0.5 * Math.PI : 0);
    Object.assign(s, {
      yaw,
      pitch: s.firstPerson || s.pitch < 0 ? s.pitch : b.channel ? 0.035 : 0.14,
      facing: yaw + Math.PI,
      riding: false,
      vx: 0,
      vy: 0,
      vz: 0,
      moveYaw: null,
      gait: 0,
      turn: 0,
      landing: 0,
      dash: 0,
      speed: 0,
      looking: false,
      approach: 0,
      ground: b.y - 0.46,
      y: b.y - 0.46,
    });
    f.stroke = s.time * 2;
  }
  function exit(s) {
    if (!s.swim || s.swim.climb) return;
    s.swim.climb = Shoreline.plan(s);
    s.swim.travelX = s.swim.travelZ = 0;
  }
  // Travel and ride selection can interrupt a swim or a climb. Restore
  // equipment here and let the caller supply its own destination.
  function cancel(s) {
    if (!s.swim) return;
    const { resume } = s.swim;
    Object.assign(s, resume, {
      swim: null,
      moveYaw: null,
      speed: 0,
      vx: 0,
      vy: 0,
      vz: 0,
      approach: 0,
      looking: false,
      lastLook: -Infinity,
      turn: 0,
      gait: 0,
      dash: 0,
      landing: 0,
      bike: Cycling.create(),
      radius: resume.riding ? 0.88 : 0.39,
    });
    s.facing = s.yaw + Math.PI;
  }
  function wade(s, dt, dx, dz) {
    const b = !s.riding && s.y === s.ground && nearby(s, 1.24);
    if (b && gap(b, s.x + dx, s.z + dz) < gap(b, s.x, s.z) - dt * 0.08 && s.speed < 0.55)
      s.approach += dt;
    else s.approach = 0;
    if (s.approach > 0.33) enter(s, b);
  }
  function step(s, dt, input) {
    const f = s.swim;
    f.age += dt;
    input.jump = false;
    if (f.climb) return Shoreline.step(s, dt);
    const { b } = f,
      m = input.motion();
    const steer = clamp((m.steer || 0) + m.right, -1, 1);
    s.turn = damp(s.turn, steer, 8, dt);
    s.yaw -= s.turn * dt * 2.18;
    s.facing = s.yaw + Math.PI;
    const forward = clamp(m.forward, -1, 1);
    const boost = b.channel ? smoothstep(Math.abs(s.z - b.z), 12, 34) : 0;
    const v = forward * (m.sprint ? 5.4 + 2.55 * boost : 3.45 + 1.69 * boost);
    const vertical = clamp(m.vertical || 0, -1, 1);
    f.rate = damp(f.rate, vertical * (3.45 + 2.61 * boost), 7.4, dt);
    f.depth = clamp(f.depth + f.rate * dt, 0, b.deep - 1.78);
    if (f.depth === 0 || f.depth === b.deep - 1.78) f.rate = 0;
    const x = s.x,
      z = s.z;
    s.vx = damp(s.vx, -Math.sin(s.yaw) * v, 4.2, dt);
    s.vz = damp(s.vz, -Math.cos(s.yaw) * v, 4.2, dt);
    s.x += s.vx * dt;
    s.z += s.vz * dt;
    if (b.boats && f.depth < 1.03) {
      for (let i = 0; i < 4; i++) {
        const boat = WavePark.traffic(i, s.time);
        const dx = s.x - boat.x,
          dz = s.z - Cavern.zAt(boat.d),
          len = Math.hypot(dx, dz);
        if (len < 2.03) {
          const a = Math.atan2(dx, dz);
          s.x = boat.x + 2.03 * Math.sin(a);
          s.z = Cavern.zAt(boat.d) + 2.03 * Math.cos(a);
        }
      }
    }
    confine(b, s);
    if (b.channel) reefStep(s, z - b.z);
    // Predict camera contacts from actual movement along the bank.
    // Held input into a solid wall should not keep pulling the lens in.
    f.travelX = damp(f.travelX, (s.x - x) / dt, 12, dt);
    f.travelZ = damp(f.travelZ, (s.z - z) / dt, 12, dt);
    s.speed = damp(s.speed, Math.hypot(s.x - x, s.z - z) / dt, 6, dt);
    f.pace = damp(f.pace, smoothstep(Math.hypot(s.speed, f.rate), 0, 3.5), 5.5, dt);
    f.stroke += dt * (2.68 + f.pace * 3.46);
    s.y = s.ground = b.y - 0.46 - f.depth + 0.048 * Math.sin(f.stroke * 1.4);
  }
  // Shorten the complete sight line at a rock vault, including its vertical
  // component. Release more slowly when the swimmer clears the lip.
  function clipReef(s, eye, dt) {
    const f = s.swim,
      b = f.b;
    if (f.depth < 1 && !f.reefReach) return;
    const dx = eye.x - s.x,
      dz = eye.z - s.z,
      dy = eye.y - b.y + f.depth;
    const length = Math.hypot(dx, dy, dz),
      steps = Math.max(1, Math.ceil(length / 0.105));
    let reach = 1;
    for (let j = 1; j <= steps; j++) {
      const a = j / steps;
      const room = waterRoom(s.x - b.x + a * dx, s.z - b.z + a * dz, f.depth - a * dy);
      if (room < 0.62) {
        reach = (j - 1) / steps;
        break;
      }
    }
    f.reefReach = Math.min(reach, damp(f.reefReach ?? 1, reach, 6, dt));
    eye.set(s.x + dx * f.reefReach, b.y - f.depth + dy * f.reefReach, s.z + dz * f.reefReach);
  }
  function camera(s, view, portrait, waterArm, dt) {
    const { b, depth, climb } = s.swim;
    const under = smoothstep(depth, 0, 1.64);
    const back = 4.6 + 0.85 * under + portrait * 0.025;
    const sx = Math.sin(s.yaw),
      sz = Math.cos(s.yaw);
    if (s.firstPerson) {
      // Use the swimmer's bearing and look angle, independent of any
      // offset the chase camera needed to avoid the bank.
      const t = climb?.time ?? -1;
      const lift = smoothstep(t, 0, 0.25) * (1 - smoothstep(t, 1.2, 2.12));
      const ahead = 0.12 + 0.21 * under + 0.17 * lift;
      const bob = 0.012 * Math.sin(s.swim.stroke * 1.4) * smoothstep(Math.abs(depth - 0.46), 0.14, 0.47);
      const y = t >= 0 ? s.y + 1 - 0.27 * lift : b.y + 0.54 - depth - 0.38 * under + bob;
      view.position.set(s.x - sx * ahead, y, s.z - sz * ahead);
      const pitch = THREE.MathUtils.lerp(
        s.pitch,
        1.04,
        smoothstep(t, -0.32, 0.4) * (1 - smoothstep(t, 1.08, 2.15)),
      );
      view.rotation.set(-pitch, s.yaw, 0, 'YXZ');
      return 72 + portrait;
    }
    // Keep the lens on its collision-tested arm and tilt the view
    // independently, so looking up cannot take it through the pool bed.
    const tilt = clamp(s.pitch - 0.14, -0.18, 0.57);
    const up = clamp((-s.pitch - 0.04) / 0.9, 0, 1);
    const eye = view.position.set(
      s.x + sx * back,
      b.y + 2.33 - depth - under * (1.5 - 1.16 * smoothstep(depth, 1.64, 4.3)) + tilt * 2.02,
      s.z + sz * back,
    );
    eye.y = clamp(eye.y, b.y - b.deep + 0.78, b.y + 3.8);
    const close = waterArm(s, eye, back, dt);
    if (b.channel) clipReef(s, eye, dt);
    // Ease around her shoulder for the press-up, keeping the camera on
    // the water side. Leave room for her head as she straightens up.
    const side = climb
      ? smoothstep(climb.time, -0.42, 0.51) *
        (1 - smoothstep(climb.time, 1.28, 2.18)) *
        smoothstep(eye.y - b.y, 0.95, 1.84)
      : 0;
    if (side > 0) {
      const arc = b.w < 8 ? 1.26 : 1.52;
      const angle = s.yaw + (climb.angle < -0.45 ? arc : -arc) * side;
      const distance = THREE.MathUtils.lerp(back, 3.02 + 0.054 * portrait, side);
      const blend = smoothstep(side, 0, 0.3);
      eye.x = THREE.MathUtils.lerp(eye.x, s.x + Math.sin(angle) * distance, blend);
      eye.z = THREE.MathUtils.lerp(eye.z, s.z + Math.cos(angle) * distance, blend);
      eye.y = THREE.MathUtils.lerp(eye.y, climb.top + 1.23 + 0.4 * (s.y - climb.top), side);
    }
    const ahead = 0.99 - 0.66 * side - 0.46 * close;
    view.lookAt(
      s.x - sx * ahead,
      s.y + 0.45 - 0.24 * under - tilt * (1.62 - 1.1 * close) - 0.1 * side,
      s.z - sz * ahead,
    );
    const verticalSpace = eye.y - b.y + depth + 0.46;
    const tight = close * (1 - smoothstep(verticalSpace, 1.5, 2.68));
    const look = up * (1 - close);
    view.rotateX(look * (0.435 - 0.105 * under));
    return 58 + portrait + 2.2 * s.swim.pace + 7 * close + 23 * tight + 17 * look;
  }
  return {
    pearl,
    riverShape,
    floorDepth,
    tunnels,
    tunnelAt,
    section,
    axis,
    vault,
    waterRoom,
    area,
    bend,
    bank,
    basins,
    river,
    enter,
    exit,
    cancel,
    wade,
    step,
    nearby,
    confine,
    clearance,
    camera,
  };
})();
