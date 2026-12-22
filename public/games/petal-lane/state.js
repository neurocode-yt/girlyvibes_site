const Town = (() => {
  const coins = [
    [-1.35, 25],
    [-2.31, 21.5],
    [-1.8, 18.15],
    [-0.55, 15.1],
    [0.65, 11.8],
    [1.35, 8.5],
    [0, 5.1],
    [-4.42, 2.55],
    [-4.42, -2.55],
    [-2.25, -3.98],
    [4.42, -2.55],
    [4.42, 2.55],
    [1.5, -9.7],
    [2.39, -13.3],
    [2.25, -17.1],
    [1.4, -21],
    [-4.1, -23.2],
    [-7.4, -26.6],
    [-8.3, -31],
    [-6.4, -35.1],
    [-2.4, -37.6],
    [2.4, -37.6],
    [6.4, -35.1],
    [8.3, -31],
    [7.4, -26.6],
    [4.1, -23.2],
    [-13.8, -22.7],
    [-19.4, -26],
    [-19.5, -33.4],
    [-14.8, -39.8],
    [-9, -43.1],
    [9, -43.1],
    [14.8, -39.8],
    [19.5, -33.4],
    [19.4, -26],
    [13.8, -22.7],
    ...Valley.trail,
  ].map(([x, z]) => ({ x, z }));
  const saveKey = 'petal-lane.street.v1';
  function readSave() {
    try {
      return JSON.parse(localStorage.getItem(saveKey)) || {};
    } catch {
      return {};
    }
  }
  const saved = readSave();
  const collected = new Set(
    Array.isArray(saved.coins) ? saved.coins.filter((id) => Number.isInteger(id) && coins[id]) : [],
  );
  const opened = new Set(
    Array.isArray(saved.opened)
      ? saved.opened.filter((id) => Number.isInteger(id) && Valley.secrets[id])
      : [],
  );
  const total = coins.length + Valley.secrets.length * Valley.reward;
  const entrance = { x: 0, z: -5.4, yaw: 0, pitch: 0.108 };
  const state = {
    ...entrance,
    y: 0,
    vy: 0,
    vx: 0,
    vz: 0,
    facing: Math.PI,
    turn: 0,
    gait: 0,
    dash: 0,
    landing: 0,
    time: 0,
    stride: 0,
    speed: 0,
    running: true,
    firstPerson: false,
    opened,
    get amount() {
      return collected.size + opened.size * Valley.reward;
    },
    sound: saved.sound !== false,
    collected,
  };
  function save() {
    try {
      localStorage.setItem(
        saveKey,
        JSON.stringify({
          coins: [...collected],
          opened: [...opened],
          sound: state.sound,
        }),
      );
    } catch {
      /* Continue playing when browser storage is unavailable. */
    }
  }
  function restart() {
    collected.clear();
    opened.clear();
    travel(false);
    save();
  }
  function travel(lane) {
    Object.assign(state, {
      ...(lane ? { x: 0, z: 28, yaw: 0, pitch: 0.148 } : entrance),
      facing: Math.PI,
      vx: 0,
      vz: 0,
      y: 0,
      vy: 0,
      speed: 0,
      turn: 0,
      gait: 0,
      dash: 0,
      landing: 0,
      stride: 0,
    });
  }

  // Each obstacle is a rounded rectangle. A circle uses zero half-extents.
  const obstacles = [];
  const cameraObstacles = [];
  function shape(x, z, width, depth, radius, height, turn) {
    return {
      x,
      z,
      w: width / 2,
      d: depth / 2,
      radius,
      height,
      c: Math.cos(turn),
      s: Math.sin(turn),
    };
  }
  function cameraBarrier(x, z, width, depth, height, bottom = 0) {
    cameraObstacles.push({ ...shape(x, z, width, depth, 0, height, 0), bottom });
  }
  function barrier(x, z, width, depth, radius = 0, height = 6, turn = 0, camera = {}) {
    const obstacle = shape(x, z, width, depth, radius, height, turn);
    obstacles.push(obstacle);
    // Share the player's collision shape unless the view clears it or meets an overhang.
    if (camera && height > 1.5) cameraObstacles.push({ ...obstacle, ...camera });
  }
  const clamp = THREE.MathUtils.clamp;
  function separate() {
    for (const o of obstacles) {
      if (state.y >= o.height) continue;
      const x = state.x - o.x,
        z = state.z - o.z;
      const dx = x * o.c - z * o.s,
        dz = x * o.s + z * o.c,
        r = o.radius + 0.36;
      if (Math.abs(dx) >= o.w + r || Math.abs(dz) >= o.d + r) continue;
      const nx = dx - clamp(dx, -o.w, o.w),
        nz = dz - clamp(dz, -o.d, o.d);
      const dist = Math.hypot(nx, nz);
      if (dist <= 0.00001 || dist >= r) continue;
      state.x += (nx * o.c + nz * o.s) * (r / dist - 1);
      state.z += (nz * o.c - nx * o.s) * (r / dist - 1);
    }
    const { west, east, north, south } = Valley.bounds;
    state.x = clamp(state.x, west, east);
    state.z = clamp(state.z, north, south);
  }
  function update(dt, input, onCollect, viewYaw = state.yaw) {
    const s = state;
    s.time += dt;
    const { right, forward, sprint } = input.motion();
    const speed = (sprint ? 6.6 : 3.35) / Math.max(1, Math.hypot(right, forward));
    const sin = Math.sin(viewYaw),
      cos = Math.cos(viewYaw);
    const ease = 1 - Math.exp(-15 * dt);
    s.vx += ((right * cos - forward * sin) * speed - s.vx) * ease;
    s.vz += ((-right * sin - forward * cos) * speed - s.vz) * ease;
    if (input.jump && s.y === 0) s.vy = 7;
    input.jump = false;
    const x = s.x,
      z = s.z;
    s.vy -= dt * 18;
    s.y = Math.max(0, s.y + s.vy * dt);
    s.landing *= Math.exp(-12 * dt);
    if (s.y === 0) {
      if (s.vy < -3) s.landing = 1;
      s.vy = 0;
    }
    s.x += s.vx * dt;
    s.z += s.vz * dt;
    separate();
    const distance = Math.hypot(s.x - x, s.z - z);
    s.speed = THREE.MathUtils.damp(s.speed, distance / dt, 15, dt);
    const smooth = THREE.MathUtils.smoothstep;
    s.gait = THREE.MathUtils.damp(s.gait, smooth(s.speed, 0, 2.4), 16, dt);
    s.dash = THREE.MathUtils.damp(s.dash, smooth(s.speed, 3.3, 6.4), 10, dt);
    const stepLength = 0.79 + 0.55 * s.dash;
    s.stride += ((distance * Math.PI) / stepLength) * (1 - THREE.MathUtils.smoothstep(s.y, 0, 0.7));
    let spin = 0;
    if (distance > 0.0005) {
      const delta = Math.atan2(s.x - x, s.z - z) - s.facing;
      spin = clamp(Math.atan2(Math.sin(delta), Math.cos(delta)) * 13, -11, 11);
      s.facing += spin * dt;
    }
    s.turn = THREE.MathUtils.damp(s.turn, spin / 11, 8, dt);
    coins.forEach(({ x, z }, i) => {
      if (!collected.has(i) && (s.x - x) ** 2 + (s.z - z) ** 2 < 1.05 ** 2) {
        collected.add(i);
        save();
        onCollect(i);
      }
    });
    Valley.secrets.forEach(({ x, z }, id) => {
      if (opened.has(id) || Math.hypot(s.x - x, s.z - z) > 1.85) return;
      opened.add(id);
      save();
      onCollect(coins.length + id);
    });
  }
  // Keep the lane enclosed, with a wide, continuous crossing through the garden gate.
  for (const side of [-1, 1]) {
    barrier(side * 15, 14.6, 7.1, 49, 0, 6, 0, null);
    barrier(side * 14.8, -10, 20.3, 0.52, 0, 6, 0, { height: 1.78 });
  }
  return { state, coins, total, restart, save, barrier, cameraBarrier, cameraObstacles, update, travel };
})();
