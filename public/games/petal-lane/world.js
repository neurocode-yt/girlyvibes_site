function buildWorld(scene, meadow) {
  const art = Art.scenery(scene);
  const { ball, box, beam, cone, post, heart, ring, local, shade, detail } = art;
  const windows = buildShops(art, meadow);
  scene.add(windows);
  const lamps = [];
  const warmGlass = new THREE.Color(2.9, .84, .27);
  const pi = Math.PI;
  const rng = Art.random(972);
  const gold = 0xffba56,
    ivory = 0xfff4db,
    iron = 0x4e394c;

  function tree(x, z, size, pink) {
    meadow.tree(x, z, size, pink, true);
    shade(x, z, 3.8, 3.8);
  }

  function planter(x, z, length, turn = 0) {
    local(x, 0, z, turn, () => {
      shade(0, 0, 2.6, length + 1.6);
      box(0, 0.25, 0, 1.29, 0.47, length, 0xffdbbe);
      box(0, 0.48, 0, 1.41, 0.13, length + 0.12, ivory);
      box(0, 0.16, 0, 1.36, 0.09, length + 0.06, ivory);
      for (let i = 0; i < length * 2; i++) {
        const p = art.point(rng() * 0.36 - 0.18, 0.64, (i + 0.5) * 0.5 - length * 0.5);
        meadow.hedge(p.x, p.y, p.z, 0.52, 0.37 + rng() * 0.1, 0.49);
        for (const s of [-1, 1]) {
          const f = art.point(s * 0.41, 0.55, (i + 0.5) * 0.5 - length * 0.5);
          meadow.plant(i % 3 === 0 ? 0 : 3, f.x, f.y, f.z, 0.78, 0.59 + rng() * 0.21);
        }
      }
    });
    Town.barrier(x, z, turn ? length - 0.23 : 1, turn ? 1 : length - 0.23, 0.2, 1.4);
  }
  function lamp(x, z, side) {
    lamps.push(x, 3.56, z);
    shade(x, z, 1.45, 1.45);
    local(x, 0, z, 0, () => {
      post(0, 0.15, 0, 0.27, 0.3, iron);
      post(0, 0.46, 0, 0.16, 0.62, iron);
      post(0, 1.82, 0, 0.084, 2.7, iron);
      for (const h of [0.28, 0.74, 2.72, 2.9, 3.09]) post(0, h, 0, 0.134, 0.068, gold);
      post(0, 3.16, 0, 0.28, 0.12, iron);
      detail(
        new THREE.BoxGeometry(0.46, 0.74, 0.46),
        new THREE.MeshBasicMaterial({ color: 0xffefac }),
        0,
        3.56,
        0,
        0,
        pi / 4,
      );
      post(0, 3.26, 0, 0.29, 0.03, gold);
      post(0, 3.85, 0, 0.29, 0.03, gold);
      for (let i = 0; i < 4; i++) {
        const a = (i * pi) / 2;
        post(0.32 * Math.sin(a), 3.56, 0.32 * Math.cos(a), 0.033, 0.82, iron);
      }
      post(0, 3.96, 0, 0.46, 0.12, iron);
      cone(0, 4.19, 0, 0.51, 0.42, iron);
      ball(0, 4.48, 0, 0.102, 0.147, 0.102, gold);
      beam(0, 2.84, 0, -0.99 * side, 2.84, 0, 0.04, iron);
      ball(-1.02 * side, 2.84, 0, 0.077, 0.077, 0.077, gold);
      box(-0.57 * side, 2.34, 0, 0.64, 0.92, 0.052, 0xec467b);
      box(-0.57 * side, 2.67, 0, 0.65, 0.03, 0.064, 0xffd89e);
      box(-0.57 * side, 1.97, 0, 0.65, 0.03, 0.064, 0xffd89e);
      heart(-0.57 * side, 2.33, 0, 0.36, ivory);
    });
    Town.barrier(x, z, 0, 0, 0.53, 4.4);
  }

  function bench(x, z, turn) {
    local(x, 0, z, turn, () => {
      shade(0, 0, 3.7, 1.75);
      for (let i = 0; i < 4; i++) {
        box(0, 0.52, -0.294 + i * 0.196, 2.38, 0.095, 0.175, 0xc87943);
        box(0, 0.64 + i * 0.178, -0.34 - i * 0.035, 2.38, 0.158, 0.07, 0xe99658, 0.16);
      }
      for (const s of [-1, 1]) {
        for (const j of [-1, 1]) post(s, 0.25, 0.29 * j, 0.053, 0.5, iron);
        beam(s, 0.12, -0.27, s, 1.27, -0.52, 0.046, iron);
        post(s, 0.59, 0.28, 0.044, 0.56, iron);
        box(s, 0.86, -0.045, 0.105, 0.085, 0.84, iron);
        ball(s, 1.29, -0.52, 0.06, 0.06, 0.06, gold);
      }
    });
    Town.barrier(x, z, 0.62, 2.06, 0.18, 1.5);
  }
  for (const side of [-1, 1]) {
    for (const [z, size, pink] of [
      [0.5, 1.15, true],
      [9, 0.92, false],
      [16.9, 1, true],
      [26, 1.16, side === -1],
      [34, 1, false],
    ]) {
      tree(side * (z < 2 ? 10 : 9.2), z, size, pink);
      planter(side * (z < 2 ? 10 : 9.2), z, 3.75);
    }
    for (const z of [5.25, 13.76, 22.54, 31.4]) lamp(side * 8.47, z, side);
    for (const z of [11.98, 20.54, 29.24]) bench(side * 9.34, z, (-side * pi) / 2);
    planter(side * 10.8, -4.6, 5);
  }
  for (const z of [37.18]) {
    for (let i = -3; i <= 3; i++) {
      if (Math.abs(i) < 2) continue;
      planter(i * 3.74, z, 3.69, pi / 2);
      if (i !== 0) tree(i * 3.74, z + (z > 0 ? 1 : -1), 0.78 + rng() * 0.28, i % 2 === 0);
    }
    for (let x = -14; x <= 14; x += 0.57) {
      if (Math.abs(x) < 5.6) continue;
      post(x, 1.15, z, 0.049, 2.3, iron);
      cone(x, 2.39, z, 0.12, 0.37, gold);
      if (Math.abs(x) > 2 && Math.abs(x % 1.71) < 0.56)
        meadow.hedge(x, 0.85, z + 1.51, 1.34, 1.27 + rng() * 0.53, 1.31);
    }
    for (const side of [-1, 1]) {
      Town.barrier(side * 10, z, 8.8, 0.12, 0.05, 2.6);
      for (const h of [1.4, 1.89, 2.05]) box(side * 10, h, z, 8.8, 0.065, 0.065, iron);
    }
  }

  for (const side of [-1, 1]) {
    Town.cameraBarrier(side * 12.2, -5.1, 0.12, 6.6, 2.6);
    local(side * 12.2, 0, -5.1, pi / 2, () => {
      for (const h of [1.4, 1.89, 2.05]) box(0, h, 0, 6.6, 0.065, 0.065, iron);
      for (let i = -6; i <= 6; i++) {
        post(i * 0.54, 1.15, 0, 0.049, 2.3, iron);
        cone(i * 0.54, 2.39, 0, 0.12, 0.37, gold);
        if (i % 2 === 0)
          meadow.hedge(side * 13.45, 0.92, -5.1 - i * 0.54, 1.16, 1.22 + rng() * 0.43, 1.18);
      }
    });
    tree(side * 13.5, -5, 1.1, false);
  }

  // Porcelain basins, an enamel heart and parabolic jets.
  // The broad lower basin is below the camera. Keep the boom clear of the jets.
  Town.barrier(0, 0, 0, 0, 2.72, 4, 0, { radius: 1.86 });
  shade(0, 0, 7.7, 7.7);
  const water = 0x5addf2;
  const splashes = [];
  const drops = new THREE.InstancedMesh(
    new THREE.SphereGeometry(0.063, 6, 5),
    new THREE.MeshBasicMaterial({ color: 0xe3ffff }),
    10 * 6,
  );
  drops.userData.dynamic = true;
  scene.add(drops);
  for (const [r, h] of [
    [2.7, 0.58],
    [1.44, 1.94],
    [0.72, 3.05],
  ]) {
    const base = new THREE.CylinderGeometry(r, r * 0.75, 0.39, 48);
    detail(base, new THREE.MeshLambertMaterial({ color: ivory }), 0, h - 0.23, 0);
    ring(0, h - 0.05, 0, r, ivory);
    ring(0, h - 0.22, 0, r * 0.89, 0xf8b96c);
    post(0, h - 0.024, 0, r, 0.08, water);
    if (h < 3) post(0, h + 0.55, 0, 0.265, 1.15, ivory);
    ball(0, h + 0.34, 0, 0.44, 0.25, 0.44, gold);
  }
  heart(0, 4, 0, 1.1, gold);
  heart(0, 4, 0.096, 0.87, 0xff4d84);
  heart(0, 4, -0.096, 0.87, 0xff4d84);
  const stream = new THREE.MeshBasicMaterial({ color: 0x9ceaff, transparent: true, opacity: 0.76 });
  for (let j = 0; j < 10; j++) {
    const a = (j * pi) / 5;
    const jet = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(Math.sin(a) * 0.44, 3.1, Math.cos(a) * 0.44),
      new THREE.Vector3(Math.sin(a) * 1.72, 4.18, Math.cos(a) * 1.72),
      new THREE.Vector3(Math.sin(a) * 2.3, 0.57, Math.cos(a) * 2.3),
    );
    detail(new THREE.TubeGeometry(jet, 18, 0.031, 5, false), stream, 0, 0, 0);
    splashes.push(jet);
  }
  // The lanterns share a single glow pass. Extra point lights would affect
  // every tree, shop and flower in the scene even when the street is hidden.
  const halos = new THREE.BufferGeometry();
  halos.setAttribute('position', new THREE.Float32BufferAttribute(lamps, 3));
  const glow = new THREE.ShaderMaterial({
    uniforms: { night: { value: 0 } },
    depthWrite: false,
    transparent: true,
    blending: THREE.AdditiveBlending,
    vertexShader: `
      varying float fade;
      void main(){
        vec4 eye=modelViewMatrix*vec4(position,1.);
        fade=1.-smoothstep(28.,60.,-eye.z);
        gl_PointSize=clamp(1250./max(.1,-eye.z),1.,220.);
        gl_Position=projectionMatrix*eye;
      }`,
    fragmentShader: `
      uniform float night;
      varying float fade;
      void main(){
        float radius=length(gl_PointCoord-.5)*2.;
        gl_FragColor=vec4(1.,.67,.25,night*fade*pow(max(0.,1.-radius),2.3));
      }`,
  });
  const lanterns = new THREE.Points(halos, glow);
  scene.add(lanterns);
  art.finish();
  const drop = new THREE.Vector3(),
    matrix = new THREE.Matrix4();
  return (t, night) => {
    windows.material.color.set(0xffffff).lerp(warmGlass, night);
    lanterns.visible = night > .01;
    glow.uniforms.night.value = night;
    splashes.forEach((jet, j) => {
      for (let i = 0; i < 6; i++) {
        jet.getPoint((t * 0.68 + i / 6 + j * 0.31) % 1, drop);
        drops.setMatrixAt(j * 6 + i, matrix.makeTranslation(drop.x, drop.y, drop.z));
      }
    });
    drops.instanceMatrix.needsUpdate = true;
  };
}
