const Town = (() => {
  const footPace = 0.92;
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
  for (const { x } of StarPark.lanes) {
    coins.push({ x, z: 115 }, { x, z: x === 0 ? 99.5 : 97, hoop: x === 0 }, { x, z: 80 });
  }
  // The pickup radius, minimap and sparkle range all fit a one-cell margin.
  // Reuse the local list between physics steps and the renderer.
  const coinCells = new Map();
  const coinCell = (v) => Math.floor(v / 32);
  coins.forEach(({ x, z }, id) => {
    const key = coinCell(x) * 1024 + coinCell(z);
    if (!coinCells.has(key)) coinCells.set(key, []);
    coinCells.get(key).push(id);
  });
  let lastCell;
  const nearby = [];
  function nearbyCoins() {
    const key = coinCell(state.x) * 1024 + coinCell(state.z);
    if (key !== lastCell) {
      lastCell = key;
      nearby.length = 0;
      for (let i = -1; i <= 1; i++)
        for (let j = -1; j <= 1; j++) {
          const bin = coinCells.get(key + i * 1024 + j);
          if (bin) nearby.push(...bin);
        }
    }
    return nearby;
  }
  const saveKey = 'petal-lane.street.v1';
  let previousSave,saveIssue=false;
  function readSave() {
    try {
      previousSave=localStorage.getItem(saveKey);
      return JSON.parse(previousSave) || {};
    } catch {
      saveIssue=true;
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
  const entrance = {
    x: Valley.destinations.home.x,
    z: Valley.destinations.home.z,
    yaw: 0,
    pitch: -0.34,
  };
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
    sky: ValleyClock.restore(saved.sky),
    style: Wardrobe.restore(saved.style, collected.size + opened.size * Valley.reward, opened.size),
    lastLook: -Infinity,
    looking: false,
    moveYaw: null,
    stride: 0,
    speed: 0,
    riding: false,
    ride: null,
    swim: null,
    approach: 0,
    bike: Cycling.create(),
    ground: 0,
    stunt: StarPark.create(),
    radius: 0.39,
    running: true,
    firstPerson: false,
    opened,
    get amount() {
      return collected.size + opened.size * Valley.reward;
    },
    sensitivity: Number.isFinite(saved.sensitivity)
      ? THREE.MathUtils.clamp(saved.sensitivity, 35, 150) : 75,
    sound: saved.sound !== false,
    music: saved.music !== false,
    collected,
  };
  function save() {
    try {
      // An old tab closing must not roll back a newer hunt or outfit.
      if(localStorage.getItem(saveKey)!==previousSave){saveIssue=true;return false;}
      const next=JSON.stringify({
        coins: [...collected],
        opened: [...opened],
        sensitivity: state.sensitivity,
        sky: state.sky,
        style: state.style,
        sound: state.sound,
        music: state.music,
      });
      if(next!==previousSave)localStorage.setItem(saveKey,next);
      previousSave=next;
      saveIssue=false;
      return true;
    } catch {
      saveIssue=true;
      return false;
    }
  }
  function restart() {
    if (state.swim) Swimming.cancel(state);
    collected.clear();
    opened.clear();
    if (state.ride) state.firstPerson = state.ride.first;
    state.ride = null;
    state.riding = false;
    travel(false);
    save();
  }
  function travel(lane) {
    HighDive.cancel(state);
    if (state.swim) Swimming.cancel(state);
    state.approach = 0;
    const target = Valley.destinations[lane];
    const level = target ? StarPark.height(target.x, target.z) : 0;
    if (state.ride) {
      state.riding = state.ride.riding;
      state.firstPerson = state.ride.first;
      state.ride = null;
    }
    if (lane === 'park') state.riding = true;
    Object.assign(state, {
      ...(target
        ? { x: target.x, z: target.z, yaw: target.yaw || 0, pitch: lane === 'house' ? -.105 : 0.13 }
        : lane
          ? { x: 0, z: 28, yaw: 0, pitch: 0.148 }
          : entrance),
      facing: Math.PI + (target?.yaw || 0),
      lastLook: -Infinity,
      looking: false,
      moveYaw: null,
      tapTurn: 0,
      walkRate: 0,
      walkRemaining: 0,
      vx: 0,
      vz: 0,
      y: level,
      vy: 0,
      speed: 0,
      turn: 0,
      gait: 0,
      dash: 0,
      landing: 0,
      stride: 0,
      bike: Cycling.create(),
      ground: level,
      stunt: { ...StarPark.create(), record: state.stunt.record },
      radius: state.riding ? bikeRadius : 0.39,
    });
    if (lane === 'tower') HighDive.begin(state);
  }

  // Each obstacle is a rounded rectangle. A circle uses zero half-extents.
  // Put each static shape in every cell its expanded bounds touch. A physics step
  // then checks just the player's cell, including at the edge of a rotated wall.
  const obstacles = new Map();
  const cell = (v) => Math.floor(v / 6);
  const bikeRadius = 0.88;
  const cameraObstacles = [];
  const cameraCells = new Map();
  const cameraCell = (v) => Math.floor(v / 24);
  function indexCamera(o) {
    cameraObstacles.push(o);
    // Include the longest follow arm and its buffer, even at cell boundaries.
    const reach = 10 + o.w + o.d + o.radius + (o.canopy || 0);
    for (let x = cameraCell(o.x - reach); x <= cameraCell(o.x + reach); x++) {
      for (let z = cameraCell(o.z - reach); z <= cameraCell(o.z + reach); z++) {
        const key = x * 1024 + z;
        if (!cameraCells.has(key)) cameraCells.set(key, []);
        cameraCells.get(key).push(o);
      }
    }
  }
  const cameraNear = (x, z) => cameraCells.get(cameraCell(x) * 1024 + cameraCell(z)) || [];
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
    indexCamera({ ...shape(x, z, width, depth, 0, height, 0), bottom });
  }
  function barrier(x, z, width, depth, radius = 0, height = 6, turn = 0, camera = {}) {
    const obstacle = shape(x, z, width, depth, radius, height, turn);
    const { c, s, w, d } = obstacle;
    const rx = Math.abs(c) * w + Math.abs(s) * d + radius + bikeRadius;
    const rz = Math.abs(s) * w + Math.abs(c) * d + radius + bikeRadius;
    for (let i = cell(x - rx); i <= cell(x + rx); i++) {
      for (let j = cell(z - rz); j <= cell(z + rz); j++) {
        const key = i * 1024 + j;
        if (!obstacles.has(key)) obstacles.set(key, []);
        obstacles.get(key).push(obstacle);
      }
    }
    // Share the player's collision shape unless the view clears it or meets an overhang.
    if (camera && height > 1.5) indexCamera({ ...obstacle, ...camera });
  }
  const clamp = THREE.MathUtils.clamp;
  // Test the same footprint as separate() without moving the player. Only
  // ignore the water barrier while testing the step across the rim itself.
  function canStand(x, z, radius, water = null) {
    const { west, east, south } = Valley.bounds;
    if (x < west || x > east || z > south || Cavern.clearance(x, z) < radius) return false;
    if (x < -277 && water !== Swimming.pearl && Swimming.bank(x, z).gap < radius) return false;
    const nearby = obstacles.get(cell(x) * 1024 + cell(z));
    if (!nearby) return true;
    for (const o of nearby) {
      if (water && o.x === water.x && o.z === water.z) continue;
      const dx = x - o.x,
        dz = z - o.z;
      const a = Math.max(0, Math.abs(dx * o.c - dz * o.s) - o.w);
      const b = Math.max(0, Math.abs(dx * o.s + dz * o.c) - o.d);
      if (a * a + b * b < (radius + o.radius) ** 2) return false;
    }
    return true;
  }
  function separate() {
    const s = state;
    // A single rotation-independent footprint prevents the ends of the bike
    // pushing each other back and forth when turning in a narrow space.
    const radius = s.radius;
    const { west, east, north, south } = Valley.bounds;
    for (let pass = 0; pass < 3; pass++) {
      if ((s.x < west && s.vx < 0) || (s.x > east && s.vx > 0)) s.vx = 0;
      if (s.z < north) Cavern.constrain(s);
      if (s.z > south && s.vz > 0) s.vz = 0;
      s.x = clamp(s.x, west, east);
      s.z = Math.min(s.z, south);
      if (s.x < -277) {
        const { gap, nx, nz } = Swimming.bank(s.x, s.z);
        if (gap < radius) {
          s.x += nx * (radius - gap);
          s.z += nz * (radius - gap);
          const inward = Math.min(0, s.vx * nx + s.vz * nz);
          s.vx -= inward * nx;
          s.vz -= inward * nz;
        }
      }
      const nearby = obstacles.get(cell(s.x) * 1024 + cell(s.z));
      if (!nearby) return true;
      let moved = false;
      for (const o of nearby) {
        if (s.y >= o.height) continue;
        const x = s.x - o.x,
          z = s.z - o.z;
        const dx = x * o.c - z * o.s,
          dz = x * o.s + z * o.c;
        const r = o.radius + radius;
        const gapX = Math.abs(dx) - o.w,
          gapZ = Math.abs(dz) - o.d;
        if (gapX >= r || gapZ >= r) continue;
        let nx = dx - clamp(dx, -o.w, o.w),
          nz = dz - clamp(dz, -o.d, o.d);
        let dist = Math.sqrt(nx * nx + nz * nz);
        if (dist >= r - 1e-7) continue;
        if (dist > 1e-7) {
          nx /= dist;
          nz /= dist;
        } else {
          // Landed on or inside a solid edge. Exit through its nearest face.
          nx = gapX > gapZ ? Math.sign(dx) || 1 : 0;
          nz = gapX > gapZ ? 0 : Math.sign(dz) || 1;
          dist = Math.max(gapX, gapZ);
        }
        const tx = nx * o.c + nz * o.s,
          tz = nz * o.c - nx * o.s;
        s.x += tx * (r - dist);
        s.z += tz * (r - dist);
        // Remove the inward velocity only, preserving travel along the edge.
        const inward = Math.min(0, s.vx * tx + s.vz * tz);
        s.vx -= tx * inward;
        s.vz -= tz * inward;
        moved = true;
      }
      if (!moved) return true;
    }
    return false;
  }
  function update(dt, input, onCollect) {
    const s = state;
    s.time += dt;
    if (s.tower) {
      HighDive.step(s, dt, input);
      return;
    }
    if (s.swim) {
      Swimming.step(s, dt, input);
      return;
    }
    if (s.ride) {
      WavePark.step(s, dt, input);
      input.jump = false;
      return;
    }
    const { right, forward, sprint, steer = 0, stick = false } = input.motion();
    const pace = s.riding ? (sprint ? 11 : 7.8) : (sprint ? 6.6 : 3.35) * footPace;
    const strength = Math.hypot(right, forward);
    const speed = strength < 0.04 ? 0 : pace / Math.max(1, strength);
    const turnRate = s.riding && s.y > s.ground ? 0 : -steer * (s.riding ? 1.95 : 2.45);
    const walking = !s.riding && !s.firstPerson;
    let motion;
    if (walking) {
      motion = Valley.walkDirection(s, right, forward, dt, stick);
      s.facing = s.yaw + Math.PI;
    } else {
      if (!speed || s.firstPerson) s.moveYaw = null;
      else s.moveYaw ??= s.yaw;
      if (s.firstPerson) s.yaw += turnRate * dt;
      else if (s.moveYaw !== null) s.moveYaw += turnRate * dt;
      motion = Valley.direction(s.moveYaw ?? s.yaw, right, forward);
    }
    const targetX = motion.x * speed;
    const targetZ = motion.z * speed;
    if (s.riding) {
      Cycling.drive(s, dt, targetX, targetZ, turnRate);
    } else {
      const ease = 1 - Math.exp(-15 * dt);
      s.vx += (targetX - s.vx) * ease;
      s.vz += (targetZ - s.vz) * ease;
    }
    const x = s.x,
      z = s.z;
    // Grow the footprint gradually on mounting. If there isn't room between
    // two props, keep the last safe size until she moves out of the gap.
    const previousRadius = s.radius;
    s.radius = s.riding ? Math.min(bikeRadius, previousRadius + 1.6 * dt) : 0.39;
    const dx = s.vx * dt,
      dz = s.vz * dt;
    s.x += dx;
    s.z += dz;
    // Check the open end of the staircase before its collision wall
    // stops the player. Passing alongside it must leave movement alone.
    if (HighDive.approach(s, targetX, targetZ, forward, right)) {
      input.jump = false;
      return;
    }
    const resolved = separate();
    if (s.radius > previousRadius && !resolved) {
      s.radius = previousRadius;
      s.x = x + dx;
      s.z = z + dz;
      s.vx = dx / dt;
      s.vz = dz / dt;
      separate();
    }
    // Corrections (for example when mounting beside a wall) aren't steps.
    StarPark.advance(s, dt, z, input.jump);
    input.jump = false;
    const distance = Math.min(Math.hypot(s.x - x, s.z - z), Math.hypot(s.vx, s.vz) * dt);
    s.speed = THREE.MathUtils.damp(s.speed, distance / dt, 15, dt);
    const smooth = THREE.MathUtils.smoothstep;
    // Keep the walk/run poses at the same stick positions. Footfalls below
    // still advance by actual distance, including on slopes and after jumps.
    const gaitSpeed = s.riding ? s.speed : s.speed / footPace;
    s.gait = THREE.MathUtils.damp(s.gait, smooth(gaitSpeed, 0, 2.4), 16, dt);
    s.dash = THREE.MathUtils.damp(s.dash, smooth(gaitSpeed, 3.3, 6.4), 10, dt);
    if (s.riding) {
      Cycling.roll(s, dt, distance);
    } else {
      const stepLength = 0.79 + 0.55 * s.dash;
      s.stride += ((distance * Math.PI) / stepLength) * (1 - smooth(s.y - s.ground, 0, 0.7));
      let spin = 0;
      if (walking) {
        spin = s.walkRate;
      } else if (distance > dt * 0.14) {
        const delta = Math.atan2(s.vx, s.vz) - s.facing;
        spin = clamp(Math.atan2(Math.sin(delta), Math.cos(delta)) * 13, -11, 11);
        s.facing += spin * dt * (s.sensitivity / 100);
      }
      s.turn = THREE.MathUtils.damp(s.turn, spin / 11, 8, dt);
    }
    if (typeof Swimming !== 'undefined') Swimming.wade(s, dt, dx, dz);
    for (const i of nearbyCoins()) {
      const { x, z, hoop } = coins[i];
      if (hoop && (!s.stunt.launch || s.y < 2)) continue;
      if (!collected.has(i) && (s.x - x) ** 2 + (s.z - z) ** 2 < 1.05 ** 2) {
        collected.add(i);
        const rewards = Wardrobe.earn(s.style, s.amount, opened.size);
        save();
        onCollect(i, rewards);
      }
    }
    Valley.secrets.forEach(({ x, z }, id) => {
      if (opened.has(id) || Math.hypot(s.x - x, s.z - z) > 1.85) return;
      opened.add(id);
      const rewards = Wardrobe.earn(s.style, s.amount, opened.size);
      save();
      onCollect(coins.length + id, rewards);
    });
  }
  // Keep the lane enclosed, with a wide, continuous crossing through the garden gate.
  for (const side of [-1, 1]) {
    barrier(side * 15, 14.6, 7.1, 49, 0, 6, 0, null);
    barrier(side * 14.8, -10, 20.3, 0.52, 0, 6, 0, { height: 1.78 });
  }
  return {
    state,
    coins,
    nearbyCoins,
    total,
    restart,
    save,
    get saveIssue(){return saveIssue;},
    barrier,
    canStand,
    cameraBarrier,
    cameraObstacles,
    cameraNear,
    update,
    travel,
  };
})();
