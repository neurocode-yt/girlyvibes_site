// Render the hands in camera space, with their own depth buffer so a wall
// cannot cut through a fingertip. This scene contains no full-body mesh.
function createHands() {
  const scene = new THREE.Scene();
  const view = new THREE.PerspectiveCamera(50, 1, 0.01, 4);
  const ambient = new THREE.HemisphereLight(0xfff3f8, 0xffc8af, 1.92);
  scene.add(ambient);
  const sun = new THREE.DirectionalLight(0xffedd3, 1.87);
  sun.position.set(-2, 5, 2);
  scene.add(sun);
  const skin = 0xffbb91;
  const bars = new THREE.Group();
  scene.add(bars);
  const bike = Art.scenery(bars);
  bike.beam(0, -0.19, 0.14, 0, 0, -0.07, 0.049, 0x27b9ab);
  bike.ball(0, 0, -0.07, 0.06, 0.053, 0.06, 0x27b9ab);
  bike.heart(0, 0.008, -0.013, 0.056, 0xffedbb);
  for (const side of [-1, 1]) {
    bike.beam(0, 0, -0.07, side * 0.285, 0.047, 0, 0.022, 0xffb438);
    bike.beam(side * 0.27, 0.047, 0, side * 0.52, 0.047, 0, 0.037, 0x993e3d);
    bike.ball(side * 0.52, 0.047, 0, 0.018, 0.039, 0.039, 0xffb438);
    bike.beam(side * 0.46, -0.18, 0.24, side * 0.39, 0.048, 0.045, 0.069, skin);
    bike.ball(side * 0.39, 0.066, 0.017, 0.091, 0.073, 0.086, skin);
    for (let i = -1.5; i <= 1.5; i++)
      bike.ball(side * 0.39 + i * 0.04, 0.079, -0.037, 0.023, 0.052, 0.044, skin, 0.4);
    bike.ball(side * 0.31, 0.052, 0.04, 0.032, 0.049, 0.048, skin);
  }
  bike.ball(0.219, 0.087, -0.015, 0.056, 0.051, 0.056, 0xffb438);
  bike.ball(0.219, 0.137, -0.015, 0.014, 0.011, 0.014, 0x197b82);
  bike.finish();
  const hands = [-1, 1].map((side) => {
    const wrist = new THREE.Group();
    scene.add(wrist);
    const { ball, finish } = Art.scenery(wrist);
    // Local Y runs along each finger, Z points towards the back of the hand.
    ball(0, 0.035, 0, 0.105, 0.118, 0.054, skin);
    ball(0, -0.073, 0, 0.072, 0.132, 0.052, skin);
    for (let i = 0; i < 4; i++) {
      const dx = side * (i - 1.5);
      const length = [0.107, 0.122, 0.11, 0.086][i];
      ball(
        dx * 0.046,
        0.115 + length * 0.29,
        -0.009,
        0.026,
        length * 0.68,
        0.026,
        skin,
        -0.24,
        0,
        -dx * 0.078,
      );
      ball(
        dx * 0.05,
        0.114 + length * 0.78,
        -0.018,
        0.016,
        0.021,
        0.009,
        0xff829b,
        -0.24,
        0,
        -dx * 0.078,
      );
    }
    ball(-side * 0.098, 0.051, -0.011, 0.037, 0.074, 0.038, skin, -0.12, 0, side * 0.64);
    ball(-side * 0.131, 0.092, 0.012, 0.017, 0.021, 0.009, 0xff879f, 0, 0, side * 0.64);
    for (let j = 0; j < 14; j++) {
      const a = (j * Math.PI) / 7;
      ball(
        0.074 * Math.sin(a),
        -0.056,
        0.052 * Math.cos(a),
        0.016,
        0.016,
        0.016,
        j % 3 ? 0xfff4d6 : 0xf9b141,
      );
    }
    for (const d of [-1, 1])
      ball(d * 0.028, -0.057, 0.068, 0.031, 0.024, 0.013, 0xf34879, 0, 0, d * 0.29);
    ball(0, -0.057, 0.077, 0.014, 0.015, 0.014, 0xffce53);
    finish();
    const arm = new THREE.Mesh(
      new THREE.CylinderGeometry(0.064, 0.093, 1, 12),
      new THREE.MeshLambertMaterial({ color: skin }),
    );
    scene.add(arm);
    return { wrist, side, arm };
  });
  const up = new THREE.Vector3(0, 1, 0),
    joint = new THREE.Vector3(),
    axis = new THREE.Vector3();
  function forearm(wrist, arm, side) {
    const scale = wrist.scale.x;
    joint
      .set(0, -0.09 * scale, 0)
      .applyQuaternion(wrist.quaternion)
      .add(wrist.position);
    const z = Math.min(-0.28, joint.z * 0.7);
    const y = z * Math.tan(THREE.MathUtils.degToRad(view.fov / 2)) - 0.2 * scale;
    axis.set(-side * 0.08 * scale, joint.y - y, joint.z - z);
    arm.position.copy(joint).addScaledVector(axis, -0.5);
    arm.scale.set(scale, axis.length(), scale);
    arm.quaternion.setFromUnitVectors(up, axis.normalize());
  }
  const { smoothstep, lerp } = THREE.MathUtils;
  const palm = new THREE.Vector3();
  const daylight = ambient.color.clone(),
    aqua = new THREE.Color(0x81faff);
  const warm = sun.color.clone(),
    blue = new THREE.Color(0x78ceff);
  function paddle(s, camera, wrist, side, scale) {
    const { stroke, pace, climb } = s.swim;
    const sweep = 0.5 + 0.5 * Math.cos(stroke + side * 0.08);
    const power = 0.56 + 0.44 * pace;
    const width = Math.min(1.65, camera.aspect);
    wrist.scale.setScalar(scale);
    wrist.rotation.set(-1.09 + 0.36 * sweep, -side * 0.18, side * (0.22 - 0.72 * sweep));
    wrist.position.set(
      side * width * (0.24 + power * 0.3 * sweep),
      -0.48 - 0.07 * Math.sin(stroke) - 0.09 * sweep,
      -1.15 + power * 0.25 * sweep,
    );
    if (!climb || climb.time <= 0) return;
    // Project the same two handholds as the full body into the overlay.
    // The swimmer faces local +Z, so her right is the camera's left here.
    const t = climb.time;
    const hold = smoothstep(t, 0, 0.28) * (1 - smoothstep(t, 0.89, 1.23));
    const spread = side * Shoreline.palmWidth;
    palm.set(
      climb.x - climb.nz * spread,
      (side > 0 ? climb.left : climb.right) + 0.05,
      climb.z + climb.nx * spread,
    );
    palm.applyMatrix4(camera.matrixWorldInverse);
    const limit = Math.max(0.02, -palm.z * width * 0.51);
    palm.x = side * Math.min(limit, Math.abs(palm.x));
    wrist.position.lerp(palm, hold);
    wrist.position.y -= 0.38 * smoothstep(t, 0.97, 1.45);
    wrist.rotation.x = lerp(wrist.rotation.x, -Math.PI * 0.5 - camera.rotation.x, hold);
    wrist.rotation.y *= 1 - hold;
    wrist.rotation.z *= 1 - hold;
    wrist.scale.setScalar(lerp(scale, Math.min(scale, 0.71), hold));
  }
  function draw(renderer, s, camera) {
    const { aspect } = camera;
    const fov = s.swim ? camera.fov : 50;
    if (view.aspect !== aspect || view.fov !== fov) {
      view.aspect = aspect;
      view.fov = fov;
      view.updateProjectionMatrix();
    }
    const submerged = s.swim ? smoothstep(s.swim.b.y - camera.position.y, -0.32, 0.56) : 0;
    ambient.color.copy(daylight).lerp(aqua, submerged);
    sun.color.copy(warm).lerp(blue, submerged);
    const scale = Math.min(1, Math.pow(aspect, 0.81));
    bars.visible = s.riding;
    if (s.riding) {
      const size = Math.min(1, aspect * 0.8);
      bars.scale.setScalar(size);
      const b = s.bike;
      const stroke = Math.sin(b.crank) * b.effort;
      bars.position.set(
        -size * (0.036 * b.steer + 0.006 * stroke),
        -0.45 + size * (0.071 + 0.012 * b.brake - 0.024 * s.landing + 0.004 * stroke),
        -1,
      );
      bars.rotation.set(0.05 * b.brake, 0.58 * b.steer, 0.41 * b.lean + 0.012 * stroke, 'YXZ');
    }
    const spacing = THREE.MathUtils.lerp(0.224, 0.325, THREE.MathUtils.smoothstep(aspect, 0.55, 1.1));
    for (const { wrist, side, arm } of hands) {
      arm.visible = !!s.swim;
      wrist.visible = !s.riding;
      if (s.riding) continue;
      if (s.swim) {
        paddle(s, camera, wrist, side, scale);
        forearm(wrist, arm, side);
        continue;
      }
      const swing = Math.sin(s.stride) * side * s.gait;
      const jump = THREE.MathUtils.smoothstep(s.y - s.ground, 0, 1.2);
      const breathe = 0.007 * Math.sin(s.time * 2.6);
      wrist.scale.setScalar(scale);
      wrist.rotation.set(-0.72 + 0.16 * swing + 0.25 * jump, -side * 0.39, side * (0.48 + 0.1 * swing));
      wrist.position.set(
        side * (Math.min(aspect * spacing, 0.63) - 0.024 * scale * swing),
        -0.471 + scale * (0.009 + 0.041 * swing + breathe + 0.052 * jump),
        -1 - 0.054 * swing,
      );
    }
    renderer.autoClear = false;
    renderer.clearDepth();
    renderer.render(scene, view);
    renderer.autoClear = true;
  }
  return { draw };
}
