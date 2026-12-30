function createCamera() {
  const view = new THREE.PerspectiveCamera(50, 1, 0.055, 190);
  view.rotation.order = 'YXZ';
  const { damp, smoothstep, clamp, lerp } = THREE.MathUtils;
  let lastX,
    lastZ,
    pace = 0,
    ride = 0,
    jump = 0;
  let reach = 0,
    lift = 0,
    elevation = 0;
  let shoulder = 0,
    following = false;
  const nearby = [];

  function resize(w, h) {
    view.aspect = w / h;
    view.updateProjectionMatrix();
  }

  function projection(fov) {
    if (Math.abs(view.fov - fov) < 0.01) return;
    view.fov = fov;
    view.updateProjectionMatrix();
  }

  // Shared by the dry and submerged chase cameras. Ease away from a
  // wall more slowly than we approach it, without crossing its hard limit.
  function adjustReach(desired, allowed, reset, dt) {
    const extension = damp(reach, desired, desired < reach ? 13 : 4, dt) - reach;
    reach = reset ? desired : reach + clamp(extension, -11 * dt, 5.2 * dt);
    reach = Math.min(reach, allowed);
  }
  function adjustShoulder(offset, reset, dt) {
    const nudge = damp(shoulder, offset, offset ? 6 : 4, dt) - shoulder;
    shoulder = reset ? offset : shoulder + clamp(nudge, -1.65 * dt, 1.65 * dt);
  }

  // Favor one shoulder as a trunk or post crosses the sight line. Keep the
  // current side until it's clear, so a grazing contact cannot flip the view.
  function orbit(s, yaw, distance, reset, dt) {
    const sx = Math.sin(yaw),
      sz = Math.cos(yaw);
    let offset = 0;
    nearby.length = 0;
    for (const o of Town.cameraNear(s.x, s.z)) {
      const x = s.x - o.x,
        z = s.z - o.z;
      const margin = distance + o.radius + o.w + o.d + (o.canopy || 0) + 2;
      if (Math.abs(x) > margin || Math.abs(z) > margin) continue;
      nearby.push(o);
      // On foot the camera can shorten or rise, but never drift to a
      // shoulder. Keep collecting obstacles for the full arm sweep.
      if (!s.riding) continue;
      if (o.bottom || o.height < 3) continue;
      if (o.w || o.d || o.radius > 0.8) {
        // Ease around an exposed corner when there is a clearly better view
        // on one side. A flat wall gives the two samples the same clearance.
        const px = x * o.c - z * o.s,
          pz = x * o.s + z * o.c;
        const dx = sx * o.c - sz * o.s,
          dz = sx * o.s + sz * o.c;
        const clearance = (back, side) => {
          const u = Math.abs(px + back * dx + side * dz) - o.w;
          const v = Math.abs(pz + back * dz - side * dx) - o.d;
          return Math.sqrt(Math.max(0, u) ** 2 + Math.max(0, v) ** 2) - o.radius;
        };
        // Start following the open side before the end of the arm
        // reaches a corner. The inner probe takes over near the player.
        const bias = (back) =>
          smoothstep(clearance(back, 1.45), 0, 1.5) - smoothstep(clearance(back, -1.45), 0, 1.5);
        const inner = 1 - smoothstep(clearance(2.5, 0), 0, 1.45);
        const outer = distance * 0.82;
        const lead = 1 - smoothstep(clearance(outer, 0), 0, 1.6);
        const shift = lerp(0.32 * lead * bias(outer), 0.52 * bias(2.5), inner);
        if (Math.abs(shift) > Math.abs(offset)) offset = shift;
        continue;
      }
      const depth = -x * sx - z * sz;
      const side = x * sz - z * sx;
      const width = o.radius + 0.6;
      const weight = smoothstep(depth, 0, 0.65) * (1 - smoothstep(depth, distance, distance + 1.4));
      const sign =
        !reset && Math.abs(side) < width && Math.abs(shoulder) > 0.06
          ? Math.sign(shoulder)
          : Math.sign(side) || 1;
      const shift = clamp(Math.atan2(width - sign * side, Math.max(0.1, depth)), 0, 0.48);
      const amount = shift * weight * (1 - smoothstep(Math.abs(side), width * 0.55, width));
      if (amount > Math.abs(offset)) offset = amount * sign;
    }
    if (!s.riding) {
      shoulder = 0;
      return yaw;
    }
    adjustShoulder(offset, reset, dt);
    return yaw + shoulder;
  }

  // Sweep the horizontal arm in each obstacle's own coordinates. A soft outer
  // margin starts the approach before the lens reaches the solid inner margin.
  function placeArm(s, yaw, distance, tilt, up, reset, dt) {
    const sx = Math.sin(yaw),
      sz = Math.cos(yaw);
    const flat = distance * Math.cos(tilt);
    let allowed = flat,
      desired = flat,
      rise = 0;
    if (s.z < Valley.bounds.north + distance) {
      for (let t = 0; t <= flat + 0.16; t += 0.16) {
        const gap = Cavern.clearance(s.x + sx * t, s.z + sz * t);
        if (gap < 1.4) desired = Math.min(desired, lerp(t, flat, smoothstep(gap, 0.25, 1.4)));
        if (gap < 0.23) {
          allowed = Math.min(allowed, Math.max(0.12, t - 0.16));
          break;
        }
      }
    }
    for (const o of nearby) {
      if (o.bottom) continue;
      const x = s.x - o.x,
        z = s.z - o.z;
      const px = x * o.c - z * o.s,
        pz = x * o.s + z * o.c;
      const dx = sx * o.c - sz * o.s,
        dz = sx * o.s + sz * o.c;
      const low = o.height <= 2.8;
      const slim = !o.w && !o.d && o.radius <= 0.8 && !low;
      // Don't pull forward when leaving a wall or walking parallel to it.
      const normalX = px - clamp(px, -o.w, o.w);
      const normalZ = pz - clamp(pz, -o.d, o.d);
      const outward = (normalX * dx + normalZ * dz) / Math.max(0.01, Math.hypot(normalX, normalZ));
      const leaving = smoothstep(outward, -0.45, 0.35);
      const aheadX = (s.vx * o.c - s.vz * o.s) * 0.19;
      const aheadZ = (s.vx * o.s + s.vz * o.c) * 0.19;
      const startAt = slim ? Math.max(0, flat - 1.5) : 0;
      for (let t = startAt; t <= flat + 0.16; t += 0.16) {
        const u = Math.max(0, Math.abs(px + dx * t) - o.w);
        const v = Math.max(0, Math.abs(pz + dz * t) - o.d);
        const gap = Math.sqrt(u * u + v * v) - o.radius;
        if (gap >= 4) continue;
        if (low) {
          // Look over planters and hedges without changing the orbit or zoom.
          const weight = 1 - smoothstep(gap, 0.12, 1.8);
          const slope = (o.height + 0.48 - 1.48) / Math.max(0.85, t);
          rise = Math.max(rise, weight * Math.atan(slope));
        } else {
          const start = Math.max(0.08, t - 0.16);
          const relief = leaving * Math.max(0, 1 - t);
          allowed = Math.min(allowed, lerp(start, flat, smoothstep(gap + relief, 0.06, 0.3)));
          // Anticipate the next section of a wall rather than reacting to a
          // corner only once the lens is already touching it.
          const ax = Math.max(0, Math.abs(px + dx * t + aheadX) - o.w);
          const az = Math.max(0, Math.abs(pz + dz * t + aheadZ) - o.d);
          const predicted = Math.sqrt(ax * ax + az * az) - o.radius;
          const buffer = Math.min(1.4, 0.58 + t * 0.24);
          const space = Math.min(gap, predicted + 0.07) + relief;
          desired = Math.min(desired, lerp(start, flat, smoothstep(space, 0.16, buffer)));
        }
      }
    }
    const change = damp(lift, rise, rise > lift ? 8 : 3.2, dt) - lift;
    lift = reset ? rise : lift + clamp(change, -1.3 * dt, 1.55 * dt);
    const angle = Math.max(tilt, lift);
    desired = Math.min(desired, distance * Math.cos(angle));
    adjustReach(desired, allowed, reset, dt);
    const x = s.x + sx * reach,
      z = s.z + sz * reach;
    const target = 1.22 + jump;
    // When backing up to a wall, pivot upward to keep her full body in shot.
    const close = 1 - smoothstep(reach, 0, 3.8);
    // Lower the camera towards shoulder height in clear space. Keep
    // the collision lift at walls instead of orbiting below the ground.
    const height = Math.max(distance * Math.sin(angle), 2.4 * close + 1.45 - 1.16 * up * (1 - close));
    let top = 9;
    for (const o of nearby) {
      if (o.canopy) {
        const edge = Math.hypot(x - o.x, z - o.z) - o.canopy;
        top = Math.min(top, 3.03 + 6 * smoothstep(edge, -0.2, 4.2));
      } else if (o.bottom) {
        const gap = Math.max(Math.abs(x - o.x) - o.w, Math.abs(z - o.z) - o.d);
        top = Math.min(top, o.bottom - 0.45 + 6 * smoothstep(gap, 0, 1.8));
      }
    }
    const deck = StarPark.height(x, z);
    const grade = Math.min(0, deck) - Math.min(0, s.ground);
    const goal = Math.max(
      deck + 0.65 - target,
      Math.min(height + grade, Math.max(top - target, 3.6 * Math.sqrt(close))),
    );
    elevation = reset ? goal : damp(elevation, goal, 10, dt);
    const y = target + elevation;
    view.position.set(x, y, z);
    return Math.atan2(y - target, reach);
  }

  // Sweep the whole arm. Clamping just the endpoint can put the lens
  // across the centre island, or jump between two faces of a pool corner.
  function waterSweep(s, yaw, distance) {
    const b = s.swim.b,
      sx = Math.sin(yaw),
      sz = Math.cos(yaw);
    const stride = distance / Math.ceil(distance / 0.14);
    let desired = distance,
      allowed = distance;
    const ax = s.swim.travelX * 0.14,
      az = s.swim.travelZ * 0.14;
    let previous = Swimming.clearance(b, s.x, s.z);
    for (let t = stride; t < distance + 0.001; t += stride) {
      const x = s.x + sx * t,
        z = s.z + sz * t;
      const gap = Swimming.clearance(b, x, z);
      if (gap < 0.24) {
        allowed = t - stride + stride * clamp((previous - 0.24) / (previous - gap), 0, 1);
        desired = Math.min(desired, allowed);
        break;
      }
      previous = gap;
      const predicted = Swimming.clearance(b, x + ax, z + az);
      const space = Math.min(gap, predicted + 0.1);
      const buffer = Math.min(1.35, 0.65 + 0.14 * t);
      desired = Math.min(desired, lerp(t, distance, smoothstep(space, 0.34, buffer)));
    }
    return { desired, allowed };
  }
  let lastSwim = null;
  function waterArm(s, eye, distance, dt) {
    const reset = lastSwim !== s.swim;
    lastSwim = s.swim;
    const height = eye.y - s.swim.b.y;
    // Start folding the arm in while the eye is still above the rim.
    // A fast dive can traverse the waterline in just a few frames.
    const predicted = height - Math.max(0, s.swim.rate) * 0.19;
    const weight = 1 - smoothstep(predicted, 1.26, 2.85);
    // Keep damping through the last centimetres of ascent. Resetting
    // here would snap a retracted arm back to full length in one frame.
    const centre = weight ? waterSweep(s, s.yaw, distance) : { desired: distance, allowed: distance };
    let offset = 0;
    if (centre.desired < distance - 0.15) {
      const left = waterSweep(s, s.yaw - 0.78, distance).desired;
      const right = waterSweep(s, s.yaw + 0.78, distance).desired;
      const bias = !reset && Math.abs(shoulder) > 0.06 ? 0.6 * Math.sign(shoulder) : 0;
      const sign = right - left + bias > 0 ? 1 : -1;
      const gain = (sign > 0 ? right : left) - centre.desired;
      offset = sign * 0.78 * smoothstep(gain, 0.16, 2.3) * weight;
    }
    adjustShoulder(offset, reset, dt);
    const yaw = s.yaw + shoulder;
    const arm = weight && Math.abs(shoulder) > 0.0001 ? waterSweep(s, yaw, distance) : centre;
    const allowed = lerp(arm.allowed, distance, smoothstep(height, 0.87, 2.92));
    adjustReach(lerp(distance, arm.desired, weight), allowed, reset, dt);
    eye.x = s.x + Math.sin(yaw) * reach;
    eye.z = s.z + Math.cos(yaw) * reach;
    // Pivot upward in tight spots without surfacing the lens just because
    // the swimmer brushed against a wall.
    const close = 1 - smoothstep(reach, 0, 3.8);
    const rise = close * Math.max(0, 2.7 - s.swim.depth - height);
    eye.y += Math.min(rise, Math.max(0, -0.24 - height)) + rise * smoothstep(height, 0.24, 1.93);
    return close;
  }

  // Ease into the ordinary collision-tested chase view when her feet
  // touch down. A ride or map jump always gets its own view immediately.
  let landing = null;
  function follow(s, dt = 0) {
    positionCamera(s, dt);
    if (s.swim?.climb?.time > 1.9) {
      landing ??= { eye: new THREE.Vector3(), rotation: new THREE.Quaternion() };
      landing.eye.copy(view.position);
      landing.rotation.copy(view.quaternion);
      Object.assign(landing, { x: s.x, z: s.z, fov: view.fov, elapsed: 0 });
    } else if (landing) {
      landing.elapsed += dt;
      if (
        s.swim ||
        s.ride ||
        landing.elapsed >= 0.44 ||
        Math.hypot(s.x - landing.x, s.z - landing.z) > 3
      ) {
        landing = null;
        return;
      }
      const amount = 1 - smoothstep(landing.elapsed, 0, 0.44);
      view.position.lerp(landing.eye, amount);
      view.quaternion.slerp(landing.rotation, amount);
      projection(lerp(view.fov, landing.fov, amount));
    }
  }
  function positionCamera(s, dt) {
    const portrait = Math.max(0, 1.28 - view.aspect) * 15;
    if (!s.swim || s.firstPerson) lastSwim = null;
    if (s.tower) {
      lastX = undefined;
      const t = s.tower;
      const water = t.phase === 'glide';
      const a = water ? t.time : 0;
      const launch = smoothstep(t.distance, HighDive.run - 2, HighDive.lip);
      const arc = smoothstep(t.progress || 0, 0, 0.6);
      const offset = launch * (1 - smoothstep(a, 0.28, 2.3));
      const follow = smoothstep(a, 1.3, 2.5);
      const targetY = s.y + (t.phase === 'stairs' ? 1.08 : 0);
      const dx = lerp(5.4, 1.7, offset) + 0.04 * portrait;
      const dz = (1.35 + 5.75 * launch + 0.6 * arc) * (1 - smoothstep(a, 0.3, 2.4));
      // Hold the impact in frame for a beat before passing through the foam.
      const lag = 2.05 * smoothstep(t.progress || 0, 0.73, 1) * (1 - smoothstep(a, 0.14, 0.73));
      const y = targetY + 2.85 + 1.55 * launch - 2.4 * arc - smoothstep(a, 0, 0.6) + lag;
      view.position.set(s.x + dx, y, s.z + dz);
      view.lookAt(s.x - 1.2, targetY + (1 - launch) * 0.95 - 0.82 * arc, s.z);
      projection(59 + 8 * launch + portrait);
      if (follow > 0) {
        const eye = view.position.clone(), rotation = view.quaternion.clone(), fov = view.fov;
        const end = Swimming.camera(s, view, portrait, waterArm, dt);
        view.position.lerp(eye, 1 - follow);
        view.quaternion.slerp(rotation, 1 - follow);
        projection(lerp(fov, end, follow));
      }
      return;
    }

    if (s.swim) {
      lastX = undefined;
      projection(Swimming.camera(s, view, portrait, waterArm, dt));
      return;
    }
    if (s.ride) {
      lastX = undefined;
      const r = s.ride;
      const nose = new THREE.Vector3(Math.sin(s.facing), 0, Math.cos(s.facing));
      const aim = new THREE.Vector3(s.x, s.y + 1.06, s.z);
      if (r.spec.curve) {
        // Let the camera trace the channel through switchbacks. Looking through
        // the next section anticipates a drop without snapping at its crest.
        const trail = 5.14;
        const rear = WavePark.profile(r.spec, r.distance - trail);
        const front = WavePark.profile(r.spec, r.distance + 3.1);
        view.position.copy(rear.pos).addScaledVector(rear.dir, Math.min(0, r.distance - trail));
        view.position.y += 3.09;
        aim.lerp(front.pos, 0.48);
        aim.y += 0.61;
        view.lookAt(aim);
        view.rotateZ(r.roll * 0.18);
      } else {
        let back = 5.72;
        if (r.spec.id === 'boats') {
          // Intersect the boom with the pool rim before it meets a sign or falling water.
          const z = s.z - Cavern.zAt(304),
            dot = nose.x * s.x + nose.z * z;
          const limit = dot + Math.sqrt(Math.max(0, dot * dot + 19.8 ** 2 - s.x * s.x - z * z));
          back = Math.min(6.35, limit);
        }
        view.position
          .set(s.x, s.y + 3.64 + 0.25 * Math.max(0, 5 - back), s.z)
          .addScaledVector(nose, -back);
        aim.addScaledVector(nose, 1.87);
        view.lookAt(aim);
      }
      // Keep the raft in frame as the player tilts away from the channel.
      const look = r.lookPitch;
      view.rotateX(-0.28 * look);
      projection(56 + portrait + Math.min(10, s.speed * 0.56) + 16 * Math.abs(look));
      return;
    }
    if (s.firstPerson) {
      const bob = s.riding
        ? 0.18 -
          0.105 * s.bike.support -
          0.03 * s.landing +
          0.009 * s.bike.effort * Math.cos(2 * s.bike.crank)
        : Math.cos(2 * s.stride) * 0.024 * s.gait * (1 - Math.min(1, s.y - s.ground));
      view.position.set(s.x, s.y + 1.86 + bob, s.z);
      const grade =
        s.z < Valley.bounds.north
          ? Math.atan(
              (StarPark.height(s.x, s.z - 1) - StarPark.height(s.x, s.z + 1)) * 0.5 * Math.cos(s.yaw),
            )
          : 0;
      view.rotation.set(grade - s.pitch, s.yaw, s.riding ? -0.12 * s.bike.lean : 0, 'YXZ');
      projection(72 + portrait);
      lastX = undefined;
      return;
    }
    const reset = lastX === undefined || Math.hypot(s.x - lastX, s.z - lastZ) > 1.5;
    lastX = s.x;
    lastZ = s.z;
    // Follow the rider's heading, including a foot-down U-turn. Stunt spins
    // are visual only and obstacle offsets stay local to the camera arm.
    const speed = smoothstep(s.speed, 0.2, 10);
    if (reset || s.looking) following = false;
    if (!s.looking && (s.moveYaw !== null || s.speed > 0.2)) following = true;
    if (following && s.riding) {
      const delta = s.facing - Math.PI - s.yaw;
      const error = Math.atan2(Math.sin(delta), Math.cos(delta));
      const turnTime = dt * (s.sensitivity / 100);
      const step = damp(0, error, 10, turnTime);
      const limit = 5.8 * turnTime;
      s.yaw += clamp(step, -limit, limit) * smoothstep(s.time - s.lastLook, 0.16, 0.56);
    }
    pace = reset ? speed : damp(pace, speed, 4, dt);
    ride = reset ? Number(s.riding) : damp(ride, Number(s.riding), 6, dt);
    const followY = s.ground + (s.y - s.ground) * (s.stunt.launch ? 0.83 : 0.62);
    jump = reset ? followY : damp(jump, followY, 13, dt);
    const gallery = smoothstep(Valley.bounds.north - s.z, 53, 78);
    const up = clamp(0.06 - s.pitch, 0, 1);
    const distance = 5.65 + 0.33 * ride + 0.96 * pace + gallery * 0.88 + up * 0.6;
    const tilt = Math.max(0, s.pitch + 0.17 + 0.045 * ride + 0.054 * pace - gallery * 0.096);
    const yaw = orbit(s, s.yaw, distance, reset, dt);
    const angle = placeArm(s, yaw, distance, tilt, up, reset, dt);
    // Leave room for the rear tire above the controls near walls and gates.
    const framing =
      0.098 - 0.065 * ride * (1 - smoothstep(reach, 3.8, 5.8)) + 0.08 * (1 - smoothstep(reach, 0, 2.7));
    const look = up * smoothstep(reach, 1.5, 5.6);
    view.rotation.set(framing + lerp(0.086 * gallery, 0.17, look) - angle, yaw, 0, 'YXZ');
    const widen = 16 * up * smoothstep(reach, 0.9, 3.8);
    // Compensate for wall retraction without changing deliberate overhead views.
    const compression = 1 - smoothstep(reach / (distance * Math.cos(tilt)), 0.25, 0.96);
    const relief = Math.max(9 * (1 - smoothstep(reach, 1, 4.8)), 17 * compression);
    projection(50 + 3 * ride + 3 * pace + portrait + 7 * gallery + widen + relief);
  }
  return { view, resize, follow };
}
