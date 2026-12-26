// The bike and rider share a local frame, facing +Z. Distances are in world units.
function createBicycle(parent) {
  const mint = 0x27b9ab,
    teal = 0x197b82,
    ivory = 0xfff2ce,
    gold = 0xffb438;
  const leather = 0x993e3d,
    tire = 0x443146,
    rose = 0xf44378;
  const radius = Cycling.radius,
    axle = Cycling.wheelbase / 2;
  const crankLength = 0.155,
    pedalSpacing = 0.184;
  const bike = new THREE.Group();
  parent.add(bike);
  // Rotate the front assembly about the sloped steering column. Geometry is
  // authored in the same rest frame as the rear triangle and saddle.
  const fork = new THREE.Group(),
    hardware = new THREE.Group();
  const axis = new THREE.Vector3(0, 0.9, -0.17).normalize();
  fork.position.set(0, radius, axle);
  hardware.position.copy(fork.position).negate();
  bike.add(fork);
  fork.add(hardware);
  hardware.name = 'kitten-basket';
  const front = Art.scenery(hardware);
  const frame = Art.scenery(bike);
  const { beam, ball, box, heart } = frame;
  const wheels = [];
  const pedals = [];
  const pi = Math.PI;
  function ring(group, r, width, color, start = 0, arc = 2 * pi) {
    const geometry = new THREE.TorusGeometry(r, width, 10, 48, arc);
    geometry.rotateZ(start);
    geometry.rotateY(pi / 2);
    group.add(new THREE.Mesh(geometry, new THREE.MeshPhongMaterial({ color })));
  }

  for (const side of [-1, 1]) {
    const z = side * axle;
    const hub = new THREE.Group();
    hub.position.set(0, radius, z);
    const mount = side > 0 ? front : frame;
    (side > 0 ? hardware : bike).add(hub);
    const wheel = new THREE.Group();
    hub.add(wheel);

    ring(wheel, 0.345, 0.045, tire);
    ring(wheel, 0.324, 0.042, ivory);
    ring(wheel, 0.284, 0.014, gold);
    // Widen the moving spokes by their angular exposure. A full spoke interval
    // blends to an even veil instead of flickering or appearing to run backwards.
    const blur = { value: 0 };
    const disc = new THREE.Mesh(
      new THREE.CircleGeometry(0.286, 48),
      new THREE.ShaderMaterial({
        side: THREE.DoubleSide,
        transparent: true,
        depthWrite: false,
        forceSinglePass: true,
        uniforms: { blur },
        vertexShader: `
        varying vec2 spoke;
        void main() {
          spoke = position.xy;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.);
        }`,
        fragmentShader: `
        varying vec2 spoke;
        uniform float blur;
        void main() {
          float phase = atan(spoke.y,spoke.x) * 2.546479;
          float d = abs(fract(phase+.5)-.5);
          float line = min(.4,.011/max(.02,length(spoke)));
          float spread = clamp(blur + length(fwidth(spoke))*.8/max(.02,length(spoke)),.01,1.);
          float a = line * (1.-smoothstep(.0,spread*.55+line*.5,d)) / (.5*spread + line);
          gl_FragColor = vec4(1.,.77,.54,mix(a,line,smoothstep(.15,.95,spread)));
          #include <colorspace_fragment>
        }`,
      }),
    );
    disc.rotation.y = pi / 2;
    wheel.add(disc);
    wheels.push({ wheel, blur, back: side < 0 });
    const trim = Art.scenery(wheel);
    // Paired tread marks make rotation visible from behind as well as in profile.
    for (let k = 0; k < 20; k++) {
      const a = (k * pi) / 10;
      for (const edge of [-1, 1]) {
        const t = a + 0.022;
        trim.beam(
          0,
          0.389 * Math.cos(a),
          0.389 * Math.sin(a),
          0.025 * edge,
          0.383 * Math.cos(t),
          0.383 * Math.sin(t),
          0.004,
          0x674954,
        );
      }
    }
    trim.ball(0, 0.23, 0, 0.014, 0.04, 0.021, rose);
    trim.ball(0, -0.258, 0, 0.012, 0.024, 0.011, teal);
    trim.beam(-0.084, 0, 0, 0.084, 0, 0, 0.047, gold);
    trim.finish();
    ring(hub, 0.41, 0.031, mint, side < 0 ? -0.18 : 0.72, 2.6);
    mount.beam(-0.11, radius, z, 0.11, radius, z, 0.044, teal);

    beam(side * 0.075, radius, -axle, side * 0.075, 0.39, 0, 0.029, mint);
    beam(side * 0.075, radius, -axle, side * 0.055, 0.91, -0.15, 0.025, mint);
    front.beam(side * 0.075, radius, axle, side * 0.045, 0.91, 0.515, 0.032, mint);
    for (const end of [-1, 1]) mount.ball(end * 0.115, radius, z, 0.034, 0.044, 0.044, gold);
    beam(side * 0.09, radius, -axle, side * 0.09, 0.875, -0.81, 0.016, gold);
    // Curved-back grips.
    front.beam(0, 1.29, 0.45, side * 0.22, 1.34, 0.37, 0.026, gold);
    front.beam(side * 0.21, 1.34, 0.37, side * 0.445, 1.34, 0.32, 0.041, leather);
    front.ball(side * 0.447, 1.34, 0.32, 0.022, 0.045, 0.045, gold);
  }
  beam(0, 0.39, 0, 0, 0.97, -0.18, 0.041, teal);
  beam(0, 0.39, 0, 0, 0.59, 0.35, 0.053, mint);
  beam(0, 0.59, 0.35, 0, 0.95, 0.51, 0.053, mint);
  beam(0, 0.65, -0.08, 0, 0.59, 0.35, 0.032, mint);
  front.beam(0, 0.87, 0.52, 0, 1.29, 0.45, 0.041, gold);
  beam(0, 0.89, 0.52, 0, 1.1, 0.483, 0.054, mint);
  ball(0, 0.954, -0.164, 0.154, 0.052, 0.158, leather);
  front.ball(-0.2, 1.39, 0.37, 0.061, 0.052, 0.061, gold);
  front.ball(-0.2, 1.443, 0.37, 0.018, 0.015, 0.018, teal);
  // Rear carrier and heart reflector.
  box(0, 0.89, -0.706, 0.293, 0.045, 0.48, mint);
  for (let i = -1; i <= 1; i++) box(i * 0.091, 0.917, -0.706, 0.078, 0.02, 0.46, ivory);
  heart(0, 0.836, -0.947, 0.215, gold, pi);
  heart(0, 0.836, -0.972, 0.162, 0xee2256, pi);
  frame.finish();

  // A woven basket of daisies.
  front.beam(0, 1.02, 0.49, 0, 1.02, 0.74, 0.035, leather);
  for (let i = 0; i < 7; i++) {
    const w = 0.34 + i * 0.015;
    front.ball(0, 0.95 + i * 0.042, 0.746, w * 0.73, 0.052, w * 0.5, i % 2 ? 0xe3904d : 0xffc373);
  }
  for (let i = -2; i <= 2; i++) {
    const x = 0.119 * i,
      y = 1.29 + 0.052 * Math.cos(i * 4),
      z = 0.76 + 0.04 * Math.sin(i * 4);
    front.ball(x, y - 0.05, z, 0.076, 0.112, 0.09, 0x599d55, 0, 0, i * -0.43);
    for (let k = 0; k < 5; k++) {
      const a = (2 * pi * k) / 5;
      front.ball(
        x + 0.057 * Math.sin(a),
        y + 0.057 * Math.cos(a),
        z + 0.073,
        0.043,
        0.059,
        0.043,
        i % 2 ? rose : ivory,
        0,
        0,
        -a,
      );
    }
    front.ball(x, y, z + 0.111, 0.043, 0.043, 0.038, gold);
  }
  front.heart(0, 1.09, 0.947, 0.137, rose);
  front.finish();

  const crank = new THREE.Group();
  crank.position.y = 0.39;
  bike.add(crank);
  const arms = Art.scenery(crank);
  // Chainring and freewheel share the pitch radii used by the gearing.
  const large = 0.115,
    small = large / Cycling.gear;
  const chainring = new THREE.Group(),
    sprocket = new THREE.Group();
  chainring.position.x = sprocket.position.x = 0.104;
  sprocket.position.z = -axle;
  sprocket.position.y = radius;
  crank.add(chainring);
  bike.add(sprocket);
  ring(chainring, large, 0.014, gold);
  ring(sprocket, small, 0.012, gold);
  for (let k = 0; k < 5; k++) {
    const a = (k * 2 * pi) / 5;
    arms.beam(0.104, 0, 0, 0.104, large * Math.cos(a), large * Math.sin(a), 0.013, teal);
  }
  arms.beam(-0.141, 0, 0, 0.141, 0, 0, 0.035, gold);
  const chain = Art.scenery(bike);
  const slope = Math.asin((large - small) / axle);
  const run = axle * Math.cos(slope);
  const links = new THREE.InstancedMesh(
    new THREE.SphereGeometry(0.009, 6, 4),
    new THREE.MeshLambertMaterial({ color: gold }),
    32,
  );
  const linkMatrix = new THREE.Matrix4();
  bike.add(links);
  for (const side of [-1, 1]) {
    chain.beam(
      0.104,
      radius + side * small * Math.cos(slope),
      -axle - small * Math.sin(slope),
      0.104,
      radius + side * large * Math.cos(slope),
      -large * Math.sin(slope),
      0.009,
      tire,
    );
  }
  chain.finish();
  for (const side of [-1, 1]) {
    arms.beam(side * 0.136, 0, 0, side * 0.136, side * crankLength, 0, 0.021, gold);
    const pedal = new THREE.Mesh(
      new THREE.BoxGeometry(0.17, 0.033, 0.126),
      new THREE.MeshLambertMaterial({ color: leather }),
    );
    pedal.position.set(side * pedalSpacing, side * crankLength, 0);
    crank.add(pedal);
    pedals.push({ pedal, side });
  }
  arms.finish();
  // Sun shadows are baked once. The moving bike shares the rider's contact shadow.
  bike.traverse((object) => {
    object.castShadow = false;
  });

  function update(s) {
    bike.visible = s.riding;
    if (!s.riding) return;
    const b = s.bike;
    fork.quaternion.setFromAxisAngle(axis, b.steer);
    for (const { wheel, blur, back } of wheels) {
      wheel.rotation.x = back ? b.rear : b.front;
      blur.value = Math.min(1, (back ? b.rearRate : b.frontRate) * 0.052);
    }
    crank.rotation.x = b.crank;
    for (const { side, pedal } of pedals) pedal.rotation.x = shoePitch(side, b) - b.crank;
    // The upper and lower runs travel in opposite directions. Only the crank
    // drives the chain, so the freewheel can keep rolling on a downhill coast.
    const pitch = (2 * pi * large) / 19;
    const travel = (b.crank * large) % pitch;
    for (let i = 0; i < links.count; i++) {
      const side = i < 16 ? 1 : -1;
      const along = ((i % 16) * pitch + (side > 0 ? travel : pitch - travel)) / run;
      const r = small + (large - small) * along;
      links.setMatrixAt(
        i,
        linkMatrix.makeTranslation(
          0.112,
          radius + side * r * Math.cos(slope),
          (along - 1) * axle - r * Math.sin(slope),
        ),
      );
    }
    links.instanceMatrix.needsUpdate = true;
    return b.crank;
  }

  function shoePitch(side, b) {
    return 0.055 - side * 0.17 * Math.sin(b.crank - 0.55);
  }
  const pedalOffset = new THREE.Vector3(),
    grip = new THREE.Vector3();
  function pedalPosition(side) {
    return pedalOffset
      .set(side * pedalSpacing, side * crankLength, 0)
      .applyQuaternion(crank.quaternion)
      .add(crank.position);
  }
  function gripPosition(side) {
    return grip
      .set(side * 0.327, 1.34, 0.345)
      .sub(fork.position)
      .applyQuaternion(fork.quaternion)
      .add(fork.position);
  }
  return { update, pedalPosition, gripPosition, shoePitch };
}
