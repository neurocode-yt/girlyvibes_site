// The same run, rise and board length drive the model, stair gait and takeoff.
const HighDive = (() => {
  const { clamp, smoothstep, lerp, damp } = THREE.MathUtils;
  const { x, z } = Valley.destinations.tower;
  const b = Swimming.pearl, count = 50, tread = 0.4, rise = 0.2;
  const run = count * tread, height = count * rise, lip = run + 7;
  const styles = [
    { name: 'Swan dive', speed: 5.2, lift: 4.6, drag: 1.12 },
    { name: 'Front flip', speed: 4.5, lift: 5.5, drag: 1.36 },
    { name: 'Spiral dive', speed: 5.8, lift: 5, drag: 0.98 },
  ];
  function build(art) {
    const { box, beam, post, ball, heart } = art;
    const jade = 0x167889, mint = 0x75e3d9, brass = 0xf5ad52, cream = 0xffefd0;
    const rose = 0xee708e, dark = 0x38546d;
    // Leave a clear landing below the cantilever for swimmers.
    Town.barrier(x - run / 2, z, run - 0.4, 2.58, 0.1, height, 0, null);
    for (let j = 0; j < count; j++) {
      const u = x - (j + 0.5) * tread, y = (j + 1) * rise;
      box(u, y - 0.11, z, tread, 0.21, 2.62, j % 2 ? 0xe79769 : 0xffbe81);
      box(u + 0.16, y + 0.005, z, 0.065, 0.012, 2.62, cream);
      if (j % 5 === 4) box(u, y + 0.013, z, 0.1, 0.018, 1.22, mint);
    }
    for (const k of [-1, 1]) {
      const v = z + 1.26 * k;
      beam(x, -0.15, v, x - run, height - 0.15, v, 0.19, jade);
      for (const h of [0.56, 1.06]) {
        beam(x, h, v, x - run, height + h, v, 0.063, h > 1 ? brass : cream);
        beam(x - run, height + h, v, x - lip + 3, height + h, v, 0.063, brass);
      }
      for (let j = 0; j <= 12; j++) {
        const u = x - j * 2, y = Math.min(j, height);
        post(u, y + 0.51, v, 0.075, 1.13, jade);
        ball(u, y + 1.11, v, 0.119, 0.12, 0.119, cream);
        if (j % 2 === 0 && j > 0 && j <= 10) {
          post(u, y / 2, v, 0.18, y, dark);
          post(u, 0.27, v, 0.28, 0.54, brass);
          beam(u, y - 0.34, v, u + 4, 0.15, v, 0.09, jade);
          beam(u, 0.13, v, u + 4, y - 2, v, 0.09, mint);
        }
      }
      beam(x - run, height - 3.6, v, x - run - 4, height - 0.3, v, 0.16, jade);
      for (let j = 0; j < 13; j++) {
        const u = x - run - j / 3, y = height - 0.5 - 0.5 * Math.sin(Math.PI * j / 12);
        ball(u, y, v, 0.11, 0.14, 0.11, [cream, rose, mint][j % 3]);
        if (j % 3 === 0) post(u, (height + y) / 2, v, 0.019, height - y, brass);
      }
      post(x - run - 1, height + 1.5, v, 0.065, 3, brass);
      heart(x - run - 1, height + 3.05, v, 0.59, rose, Math.PI / 2);
      for (let j = 0; j < 7; j++)
        box(x - run - 1, height + 2.77 - 0.093 * j, v + k * (0.65 - j * 0.074),
          0.054, 0.096, 1.3 - j * 0.148, j % 2 ? cream : rose);
    }
    box(x - run - 2, height - 0.16, z, 4, 0.32, 2.85, jade);
    for (let j = 0; j < 12; j++)
      box(x - run - (j + 0.5) / 3, height - 0.02, z, 0.32, 0.045, 2.72, j % 2 ? cream : 0xffd19d);
    box(x - lip + 1.5, height - 0.096, z, 3, 0.19, 1.56, mint);
    for (let j = 0; j < 4; j++) box(x - lip + 0.13 + j * 0.22, height, z, 0.09, 0.015, 1.55, cream);
    for (const k of [-1, 1]) {
      post(x + 0.5, 1.22, z + 1.66*k, 0.09, 2.44, jade);
      ball(x + 0.5, 2.45, z + 1.66*k, 0.25, 0.32, 0.25, cream);
      for (let i = 0; i < 4; i++)
        beam(x + 1 + 0.59*i, 0.075, z, x + 1.36 + 0.59*i, 0.075, z + k*0.55, 0.062, jade);
    }
  }
  function approach(s, targetX, targetZ, forward, right) {
    if (s.x < x - 0.1 || s.x > x + s.radius || Math.abs(s.z - z) > 1.06 ||
        s.y > s.ground + 0.05 || s.stunt.launch || targetX >= -0.12 ||
        -targetX < Math.abs(targetZ) * 0.8 || s.vx >= 0) return false;
    begin(s);
    // Keep the original stick direction working as the camera turns to face
    // the steps. Once released, forward and back follow the new camera.
    const length = Math.hypot(forward, right);
    s.tower.entry = { forward: forward / length, right: right / length };
    return true;
  }
  function begin(s) {
    if (s.swim || s.ride || s.tower) return;
    s.tower = { distance: 0, first: s.firstPerson, phase: 'stairs', style: 0, time: 0,
      apron: Math.max(0, s.x - x), offset: s.z - z };
    Object.assign(s, { y: 0, ground: 0, yaw: Math.PI / 2, facing: -Math.PI / 2,
      firstPerson: false, riding: false, radius: 0.39, vx: 0, vy: 0, vz: 0,
      moveYaw: null, speed: 0, turn: 0, stride: 0, dash: 0, gait: 0, landing: 0 });
  }
  function cancel(s) {
    if (s.tower) s.firstPerson = s.tower.first;
    s.tower = null;
  }
  function step(s, dt, input) {
    const t = s.tower;
    input.jump = false;
    s.yaw = Math.PI / 2;
    s.pitch = 0.13;
    const spec = styles[t.style];
    if (t.phase === 'stairs') {
      const m = input.motion();
      let f = m.forward;
      if (t.entry) {
        const along = m.forward * t.entry.forward + m.right * t.entry.right;
        if (along > 0.1) f = Math.max(f, along);
        else t.entry = null;
      }
      f = clamp(f, -1, 1);
      const old = t.distance;
      if (old <= 0 && f < -0.2) {
        cancel(s);
        s.x = x + 0.96;
        s.y = s.ground = 0;
        return;
      }
      const travel = dt * f * (m.sprint ? 3.45 : 2.16);
      const approach = Math.min(t.apron, Math.max(0, travel));
      t.apron -= approach;
      t.distance = clamp(old + travel - approach, 0, lip);
      const n = Math.min(count, t.distance / tread);
      s.x = x + t.apron - t.distance;
      s.z = z + t.offset * (1 - smoothstep(t.distance, 0, 2.4));
      s.y = s.ground = rise * (Math.floor(n) + smoothstep(n % 1, 0, 1));
      s.speed = (approach + Math.abs(t.distance - old)) / dt;
      s.gait = damp(s.gait, Math.min(1, s.speed / 2), 17, dt);
      s.stride = Math.PI * (n + Math.max(0, t.distance - run) / 0.72);
      if (t.distance >= lip) {
        t.phase = 'air';
        t.time = -0.22;
        t.coil = t.progress = 0;
        t.duration = (spec.lift + Math.sqrt(spec.lift ** 2 + 19.62 * (height + 0.86 - b.y))) / 9.81;
        t.entryX = x - lip - spec.speed * t.duration;
        s.x = x - lip;
        s.y = height + 0.86;
        s.gait = 0;
      }
      return;
    }
    t.time += dt;
    if (t.phase === 'air') {
      // Load the knees before takeoff, then extend into the ballistic arc.
      t.coil = Math.sin(Math.PI * clamp(-t.time / 0.22, 0, 1)) ** 2;
      if (t.time < 0) {
        s.y = height + 0.86 - 0.19 * t.coil;
        return;
      }
      const a = Math.min(t.time, t.duration);
      t.progress = a / t.duration;
      s.x = x - lip - spec.speed * a;
      s.y = height + 0.86 + spec.lift * a - 4.905 * a * a;
      s.vy = spec.lift - 9.81 * a;
      if (t.time < t.duration) return;
      t.impact = -s.vy;
      t.time -= t.duration;
      t.phase = 'glide';
      Swimming.enter(s, b);
      s.y = s.ground = b.y;
      s.swim.depth = 0;
    }
    // Integrate velocity-dependent water resistance analytically so the
    // entry velocity is continuous at the surface, even on slower devices.
    const a = t.time, drag = spec.drag;
    const depth = t.impact * (1 - Math.exp(-drag * a)) / drag;
    s.x = t.entryX - spec.speed * (1 - Math.exp(-1.35 * a)) / 1.35;
    s.swim.depth = depth;
    s.y = s.ground = b.y - depth - 0.46 * smoothstep(a, 0, 0.6);
    s.swim.stroke += dt * 3.8;
    s.swim.pace = 1 - smoothstep(a, 1.15, 2.5);
    s.speed = spec.speed * Math.exp(-1.35 * a);
    if (a >= 2.5) {
      s.swim.retryUntil = s.time + 12;
      s.vx = -s.speed;
      s.swim.rate = t.impact * Math.exp(-drag * a);
      cancel(s);
    }
  }
  return { build, begin, approach, cancel, step, styles, lip, run, height, tread };
})();
