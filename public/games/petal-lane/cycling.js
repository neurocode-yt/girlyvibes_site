// Kinematic bicycle model. The player position is midway between the wheels.
// Cadence is tied to the rear tire, and the front wheel follows a longer
// arc when steering. The chain drives the rear hub through a freewheel.
const Cycling = (() => {
  const { clamp, damp, smoothstep } = THREE.MathUtils;
  const radius = 0.39,
    wheelbase = 1.24,
    gear = 2.75;
  const tau = 2 * Math.PI;
  // Once moving, even a gentle push of the joystick should lift her foot.
  const footDown = (speed) => 1 - smoothstep(speed, 0.05, 0.65);
  function create(speed = 0) {
    const support = footDown(speed);
    return {
      steer: 0,
      lean: 0.145 * support,
      effort: 0,
      brake: 0,
      support,
      crank: Math.PI + 0.88,
      rear: 0,
      front: 0.42,
      rearRate: 0,
      frontRate: 0,
      throttle: 0,
      coast: 0,
      headingStep: 0,
      driveSpeed: 0,
      blocked: false,
    };
  }

  function drive(s, dt, x, z, turnRate = 0) {
    const b = s.bike;
    const input = Math.hypot(x, z);
    const throttle = input > 0.08 ? input : 0;
    b.throttle = throttle;
    b.headingStep = 0;
    if (s.y > s.ground) return;
    const speed = Math.hypot(s.vx, s.vz);
    const delta = Math.atan2(x, z) - s.facing;
    const error = throttle ? Math.atan2(Math.sin(delta), Math.cos(delta)) : 0;
    const corner = smoothstep(Math.abs(error), 0.22, 1.9);
    const target = Math.min(throttle, 11 - 8.1 * corner);
    b.coast = throttle ? 0 : b.coast + dt;
    // Roll briefly when released, then brake progressively. Slow down for a
    // tight bend rather than swinging the frame around at cruising speed.
    const braking = throttle ? 13 + 6 * corner : 4 + 15 * smoothstep(b.coast, 0.06, 0.38);
    const acceleration = 9.6 + 3.4 * smoothstep(target, 7, 11);
    const rolling = speed + clamp(target - speed, -braking * dt, acceleration * dt);
    // Anticipate the curve while a key is down, letting the fork straighten
    // into the chosen heading when it is released.
    const yawRate = clamp(error * 4.8 + 0.72 * turnRate, -3.1, 3.1);
    const lock = 0.86 - 0.51 * smoothstep(speed, 2.3, 10);
    const desired = clamp(Math.atan2(wheelbase * yawRate, Math.max(1.5, rolling)), -lock, lock);
    b.steer = damp(b.steer, desired, 12, dt);
    b.brake = damp(b.brake, smoothstep(speed - target, 0.2, 3) * Math.min(1, braking / 16), 9, dt);

    // At a standstill she can put a foot down and point away from a wall.
    // This also lets a reverse command start a U-turn without riding backwards.
    if (speed < 0.3 && Math.abs(error) > (b.blocked ? 0.4 : 1.05)) {
      s.facing += clamp(error, -3.2 * dt, 3.2 * dt);
      s.vx = s.vz = b.driveSpeed = 0;
      return;
    }
    const curvature = Math.tan(b.steer) / wheelbase;
    const rearSpeed = rolling / Math.hypot(1, (curvature * wheelbase) / 2);
    b.headingStep = rearSpeed * curvature * dt;
    b.driveSpeed = rolling;
    const heading = s.facing + b.headingStep / 2 + Math.atan((curvature * wheelbase) / 2);
    s.vx = rolling * Math.sin(heading);
    s.vz = rolling * Math.cos(heading);
  }

  function roll(s, dt, distance) {
    const b = s.bike;
    const ground = s.y === s.ground;
    const speed = distance / dt;
    let rate = 0;
    if (ground) {
      const rearTravel = distance / Math.hypot(1, Math.tan(b.steer) * 0.5);
      b.rearRate = rearTravel / (radius * dt);
      b.frontRate = b.rearRate / Math.cos(b.steer);
      const progress = Math.min(1, speed / Math.max(0.01, b.driveSpeed));
      if (b.driveSpeed > 0.01) b.blocked = progress < 0.2;
      rate = (b.headingStep * progress) / dt;
      // Follow a glancing contact along a wall, without using the collision
      // correction itself to spin the wheels or advance the pedals.
      if (progress < 0.995 && speed > 0.2) {
        const tangent = Math.atan2(s.vx, s.vz) - s.facing;
        rate = clamp(Math.atan2(Math.sin(tangent), Math.cos(tangent)) * 6, -3.5, 3.5);
      }
      s.facing += rate * dt;
    } else {
      b.rearRate *= Math.exp(-0.17 * dt);
      b.frontRate *= Math.exp(-0.17 * dt);
      b.steer = damp(b.steer, 0, 4, dt);
    }
    b.rear = (b.rear + b.rearRate * dt) % tau;
    b.front = (b.front + b.frontRate * dt) % tau;
    const pushing =
      ground && b.throttle >= speed - 0.12 && b.throttle > 0.08 && speed > 0.06 && b.brake < 0.35;
    if (pushing) b.crank = (b.crank + (b.rearRate * dt) / gear) % tau;
    b.effort = damp(b.effort, pushing ? 1 : 0, 10, dt);
    b.support = damp(b.support, ground ? footDown(speed) : 0, 13, dt);
    const bank = Math.atan((speed * rate) / 18);
    b.lean = damp(b.lean, clamp(bank, -0.4, 0.4) + 0.145 * b.support, 8, dt);
    s.turn = damp(s.turn, rate / 3.5, 8, dt);
  }
  return { create, drive, roll, radius, wheelbase, gear };
})();
