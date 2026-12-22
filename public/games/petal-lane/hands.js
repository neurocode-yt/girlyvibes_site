// Render the hands in camera space, with their own depth buffer so a wall
// cannot cut through a fingertip. This scene contains no full-body mesh.
function createHands() {
  const scene = new THREE.Scene();
  const view = new THREE.PerspectiveCamera(50, 1, 0.01, 4);
  scene.add(new THREE.HemisphereLight(0xfff3f8, 0xffc8af, 1.92));
  const sun = new THREE.DirectionalLight(0xffedd3, 1.87);
  sun.position.set(-2, 5, 2);
  scene.add(sun);
  const skin = 0xffbb91;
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
    return { wrist, side };
  });
  function draw(renderer, s, aspect) {
    if (view.aspect !== aspect) {
      view.aspect = aspect;
      view.updateProjectionMatrix();
    }
    const scale = Math.min(1, Math.pow(aspect, 0.81));
    const spacing = THREE.MathUtils.lerp(0.224, 0.325, THREE.MathUtils.smoothstep(aspect, 0.55, 1.1));
    for (const { wrist, side } of hands) {
      const swing = Math.sin(s.stride) * side * s.gait;
      const jump = THREE.MathUtils.smoothstep(s.y, 0, 1.2);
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
