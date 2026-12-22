function createCamera() {
  const view = new THREE.PerspectiveCamera(50, 1, 0.055, 190);
  const distance = 7.35;
  const { damp, smoothstep } = THREE.MathUtils;
  let reach = 0;
  let offset = 0;
  let yaw = 0;
  const shoulder = 2.62;
  const nearby = [];
  let lastX, lastZ;

  function resize(w, h) {
    view.aspect = w / h;
    view.updateProjectionMatrix();
  }

  // Sweep from the player towards the requested camera, in each prop's local
  // coordinates. A widening margin eases the camera in as it grazes a corner.
  function clearance(s, yaw, flat, rise) {
    const sin = Math.sin(yaw);
    const cos = Math.cos(yaw);
    let limit = flat;
    for (const o of nearby) {
      const x = s.x - o.x;
      const z = s.z - o.z;
      const px = x * o.c - z * o.s;
      const pz = x * o.s + z * o.c;
      const dx = sin * o.c - cos * o.s;
      const dz = sin * o.s + cos * o.c;
      const margin = o.radius + 1.3;
      if (Math.abs(px) > o.w + limit + margin || Math.abs(pz) > o.d + limit + margin) continue;
      for (let t = 0.1; t < limit + 0.1; t += 0.2) {
        const gapX = Math.max(0, Math.abs(px + dx * t) - o.w);
        const gapZ = Math.max(0, Math.abs(pz + dz * t) - o.d);
        const gap = Math.sqrt(gapX * gapX + gapZ * gapZ) - o.radius;
        const y = 1.45 + (t * rise) / flat;
        const buffer = Math.max(gap, y - o.height, (o.bottom || 0) - y - s.y * 0.58);
        const weight = smoothstep(buffer, 0.19, Math.min(1.3, 0.29 + t * 0.24));
        limit = Math.min(limit, t - 0.1 + weight * (flat - t + 0.1));
      }
    }
    return limit;
  }

  // Check both shoulders first. When the path crosses a trunk, stay on
  // the clear side of it instead of turning the camera up over her head.
  function slide(s, flat, rise) {
    const straight = clearance(s, s.yaw, flat, rise);
    if (straight >= 2.8) return 0;
    let best = 0;
    let score = -Infinity;
    for (let i = 0; i <= 44; i++) {
      const angle = ((i % 2 ? 1 : -1) * Math.ceil(i / 2) * Math.PI) / 22;
      const length = clearance(s, s.yaw + angle, flat, rise);
      const value =
        Math.min(length, 3.4) -
        Math.abs(angle) * 0.56 -
        Math.abs(angle - offset) * 0.32 -
        Math.max(0, shoulder - length) * 1.8;
      if (value > score) {
        best = angle;
        score = value;
      }
      if (3.4 - Math.abs(angle) * 0.56 < score) break;
    }
    return best;
  }

  function projection(fov) {
    if (view.fov === fov) return;
    view.fov = fov;
    view.updateProjectionMatrix();
  }

  function follow(s, dt) {
    const portrait = Math.max(0, 1.28 - view.aspect) * 15;
    if (s.firstPerson) {
      const bob = Math.cos(2 * s.stride) * 0.024 * s.gait * (1 - Math.min(1, s.y));
      view.position.set(s.x, s.y + 1.86 + bob, s.z);
      view.rotation.set(-s.pitch, s.yaw, 0, 'YXZ');
      projection(72 + portrait);
      lastX = undefined;
      return;
    }
    nearby.length = 0;
    for (const o of Town.cameraObstacles) {
      const margin = distance + o.radius + o.w + o.d + (o.canopy || 0) + 1.5;
      if (Math.abs(s.x - o.x) < margin && Math.abs(s.z - o.z) < margin) nearby.push(o);
    }
    const lift = smoothstep(-s.z, 11, 22) * 0.087;
    const tilt = s.pitch + 0.122 + lift;
    const flat = distance * Math.cos(tilt);
    const rise = distance * Math.sin(tilt);
    const travel = lastX === undefined || Math.hypot(s.x - lastX, s.z - lastZ) > 1.5;
    if (travel) offset = 0;
    const angle = slide(s, flat, rise);
    const delta = s.yaw + angle - yaw;
    const step = THREE.MathUtils.clamp(Math.atan2(Math.sin(delta), Math.cos(delta)), -5 * dt, 5 * dt);
    const candidate = travel ? s.yaw + angle : yaw + step;
    const available = clearance(s, candidate, flat, rise);
    // Never interpolate through a blocked arc, even on a fast swipe.
    yaw = available >= shoulder ? candidate : s.yaw + angle;
    offset = Math.atan2(Math.sin(yaw - s.yaw), Math.cos(yaw - s.yaw));
    const limit = clearance(s, yaw, flat, rise);
    reach = travel ? limit : Math.min(limit, damp(reach, limit, 7, dt));
    lastX = s.x;
    lastZ = s.z;

    const x = s.x + reach * Math.sin(yaw);
    const z = s.z + reach * Math.cos(yaw);
    let ceiling = 9;
    for (const tree of nearby) {
      if (!tree.canopy) continue;
      const gap = Math.hypot(tree.x - x, tree.z - z) - tree.canopy;
      ceiling = Math.min(ceiling, 1.55 + smoothstep(gap, -0.6, 1.4) * 6);
    }
    const height = Math.min(ceiling, reach * Math.tan(tilt));
    view.position.set(x, 1.23 + s.y * 0.65 + height, z);
    view.rotation.set(0.122 - Math.atan2(height, Math.max(0.01, reach)), yaw, 0, 'YXZ');
    projection(50 + portrait + 32 * (1 - smoothstep(reach, 1.7, 6)));
  }
  return { view, resize, follow };
}
