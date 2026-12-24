// Arc-length sampling is shared by the flume, raft, splash particles and
// chase camera. All offsets are measured in metres along the cave floor.
const WavePark = (() => {
  const { damp, clamp, smoothstep } = THREE.MathUtils;
  const at = (x, h, d) => new THREE.Vector3(x, h - Cavern.drop, Cavern.zAt(d));
  const inside = (z) => Cavern.depth(z) > 183;
  const pools = [
    [-40, 236, 12, 13],
    [40, 236, 14, 13],
  ];
  const rides = [
    {
      id: 'spiral',
      title: 'Coral Spiral',
      hint: 'A banked 360° turn',
      color: 0xff497f,
      x: -40,
      d: 220,
      points: [
        [-39, 21, 307],
        [-39, 21, 301],
        [-35, 19.5, 294],
        [-28, 18, 288],
        [-26, 16.8, 278],
        [-31, 15.6, 269],
        [-39, 14.6, 266],
        [-48, 13.4, 270],
        [-52, 12, 278],
        [-49, 10.9, 287],
        [-39, 9.6, 291],
        [-30, 8.7, 287],
        [-27, 8.1, 278],
        [-30, 7.6, 268],
        [-38, 6.4, 259],
        [-40, 2, 252],
        [-40, 0.22, 246],
        [-40, 0.22, 236],
        [-40, 0.22, 229],
      ],
    },
    {
      id: 'drop',
      title: 'Azure Drop',
      hint: 'A 23 m high-speed plunge',
      color: 0x12c2fc,
      x: 34,
      d: 220,
      points: [
        [34, 23, 310],
        [34, 23, 303],
        [34, 22.2, 299],
        [34, 19, 295],
        [34, 7.4, 286],
        [34, 3.7, 279],
        [34, 3.25, 274],
        [34, 4.8, 266],
        [34, 4.42, 260],
        [34, 1.1, 252],
        [34, 0.22, 246],
        [34, 0.22, 236],
        [34, 0.22, 229],
      ],
    },
    {
      id: 'twist',
      title: 'Sunburst Run',
      hint: 'Rolling drops and slalom gates',
      color: 0xffab25,
      x: 46,
      d: 220,
      points: [
        [47, 17, 310],
        [47, 17, 304],
        [53, 14.6, 295],
        [55, 11, 289],
        [51, 9, 282],
        [44, 8, 277],
        [42, 7, 271],
        [48, 4.5, 262],
        [50, 4, 257],
        [47, 1.3, 250],
        [46, 0.22, 246],
        [46, 0.22, 236],
        [46, 0.22, 229],
      ],
    },
    {
      id: 'river',
      title: 'Lagoon Drift',
      hint: 'Float or paddle around the island',
      color: 0x1fddba,
      x: 0,
      d: 226,
    },
    {
      id: 'boats',
      title: 'Bumper Boats',
      hint: 'Pilot a boat across the wave pool',
      color: 0xad83ff,
      x: 0,
      d: 280,
    },
  ];
  for (const ride of rides) {
    if (ride.points) {
      ride.curve = new THREE.CatmullRomCurve3(ride.points.map((a) => at(...a)));
      ride.curve.arcLengthDivisions = 720;
      ride.length = ride.curve.getLength();
    }
  }
  function profile(ride, distance) {
    const u = clamp(distance / ride.length, 0, 1);
    const pos = ride.curve.getPointAt(u);
    const dir = ride.curve.getTangentAt(u);
    const right = new THREE.Vector3(-dir.z, 0, dir.x).normalize();
    const up = right.clone().cross(dir);
    const diff = 2 / ride.length;
    const bend =
      ride.curve
        .getTangentAt(Math.min(1, u + diff))
        .sub(ride.curve.getTangentAt(Math.max(0, u - diff)))
        .dot(right) / 4;
    const bank = clamp(bend * 3.45, -0.48, 0.48);
    right.applyAxisAngle(dir, bank);
    up.applyAxisAngle(dir, bank);
    return { pos, dir, up, right, bank };
  }
  function traffic(i, time) {
    const a = i * 1.57 + time * (i % 2 ? 0.27 : -0.32);
    const r = 4.66 + i * 3.22 + 0.87 * Math.sin(time * 0.67);
    const dr = 0.67 * 0.87 * Math.cos(time * 0.67);
    const speed = (i % 2 ? 0.27 : -0.32) * r;
    const vx = dr * Math.sin(a) + speed * Math.cos(a),
      vz = -dr * Math.cos(a) + speed * Math.sin(a);
    return { x: r * Math.sin(a), d: 304 + r * Math.cos(a), yaw: Math.atan2(vx, vz), vx, vz };
  }
  function step(s, dt, input) {
    const r = s.ride,
      ride = r.spec;
    r.age += dt;
    const motion = input.motion();
    const steer = clamp((motion.steer || 0) + motion.right, -1, 1);
    let pos;
    if (ride.curve) {
      const distanceLeft = ride.length - r.distance;
      const { dir } = profile(ride, r.distance);
      if (distanceLeft > 16) {
        const gravity = -9.81 * dir.y,
          flow = r.speed < 5 ? 3.6 : 1.25;
        r.speed = clamp(r.speed + (gravity + flow - 0.009 * r.speed * r.speed) * dt, 2.4, 22);
      } else {
        r.splash += dt;
        r.speed = Math.max(0, r.speed * Math.exp(-1.43 * dt) - 0.82 * dt);
      }
      r.distance = Math.min(ride.length, r.distance + r.speed * dt);
      const frame = profile(ride, r.distance);
      r.lane = damp(r.lane, 0.75 * steer, 4.4, dt);
      pos = frame.pos
        .addScaledVector(frame.right, r.lane)
        .addScaledVector(frame.up, r.lane * r.lane * 0.23);
      s.facing = Math.atan2(frame.dir.x, frame.dir.z);
      r.pitch = -Math.asin(frame.dir.y);
      r.roll = frame.bank - r.lane * 0.43;
      if (r.splash > 2.55) {
        leave(s);
        return;
      }
    } else if (ride.id === 'river') {
      r.speed = damp(r.speed, 4.3 + 3.9 * motion.forward, 2.1, dt);
      r.lane = damp(r.lane, steer * 1.89, 2.2, dt);
      const radius = 19 + r.lane;
      r.distance += (dt * r.speed) / radius;
      const a = r.distance;
      pos = at(radius * Math.sin(a), 0.11, 252 - radius * Math.cos(a));
      s.facing = a + Math.PI / 2;
      r.roll = steer * 0.13;
    } else {
      r.speed = damp(r.speed, 8 * motion.forward, 1.95, dt);
      r.turn = damp(r.turn, -steer * 2.3, 6, dt);
      s.facing += r.turn * dt;
      r.roll = r.turn * r.speed * 0.008;
      r.vx = damp(r.vx, Math.sin(s.facing) * r.speed, 3, dt);
      r.vz = damp(r.vz, Math.cos(s.facing) * r.speed, 3, dt);
      pos = at(s.x + r.vx * dt, 0.118, Cavern.depth(s.z) - r.vz * dt);
      function bounce(x, d, limit, edge, vx = 0, vz = 0) {
        const dx = pos.x - x,
          dz = pos.z - Cavern.zAt(d);
        const dist = Math.hypot(dx, dz) || 0.001;
        if (edge ? dist <= limit : dist >= limit) return;
        const nx = dx / dist,
          nz = dz / dist;
        pos.x += nx * (limit - dist);
        pos.z += nz * (limit - dist);
        const v = (r.vx - vx) * nx + (r.vz - vz) * nz;
        if (edge ? v > 0 : v < 0) {
          r.vx -= 1.69 * v * nx;
          r.vz -= 1.69 * v * nz;
          r.kick = 0.18;
        }
      }
      for (let i = 0; i < 4; i++) {
        const b = traffic(i, s.time);
        bounce(b.x, b.d, 2.96, false, b.vx, b.vz);
      }
      bounce(0, 304, 18.4, true);
      r.kick *= Math.exp(-4 * dt);
      r.pitch = 0.024 * Math.sin(s.time * 2.4) + r.kick;
    }
    const floating = ride.curve ? smoothstep(r.splash, 0, 0.45) : 1;
    pos.y +=
      floating *
      (0.055 * Math.sin(s.time * 3.4) + 0.038 * Math.sin(pos.x * 0.63 + pos.z * 0.48 + s.time * 2.5));
    if (ride.curve) pos.y -= floating * 0.11;
    s.x = pos.x;
    s.z = pos.z;
    s.ground = s.y = pos.y;
    s.speed = Math.abs(r.speed);
    s.yaw = s.facing - Math.PI;
    s.stride += dt * s.speed;
  }
  function board(s, spec) {
    if (s.ride || !inside(s.z)) return;
    if (s.swim) Swimming.cancel(s);
    s.ride = {
      spec,
      riding: s.riding,
      first: s.firstPerson,
      age: 0,
      distance: 0,
      lane: 0,
      speed: spec.curve ? 2.7 : 0,
      vx: 0,
      vz: 0,
      turn: 0,
      kick: 0,
      roll: 0,
      pitch: 0,
      lookPitch: 0,
      splash: 0,
    };
    Object.assign(s, {
      x: 0,
      z: Cavern.zAt(289),
      facing: Math.PI,
      riding: false,
      firstPerson: false,
      gait: 0,
      dash: 0,
      landing: 0,
      turn: 0,
      moveYaw: null,
      vx: 0,
      vz: 0,
      vy: 0,
      looking: false,
      lastLook: -Infinity,
    });
    step(s, 0, { motion: () => ({ right: 0, steer: 0, forward: 0 }) });
  }
  function leave(s) {
    if (!s.ride) return;
    const { spec, riding, first } = s.ride;
    Town.travel('waterpark');
    Object.assign(s, {
      x: spec.x,
      z: Cavern.zAt(spec.d),
      riding,
      firstPerson: first,
      radius: riding ? 0.88 : 0.39,
    });
  }
  return { rides, pools, at, inside, profile, traffic, board, leave, step };
})();
