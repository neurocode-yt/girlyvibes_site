// The outer gardens and farmland share the town's flower atlas. Keep large
// plantings instanced and group them by neighbourhood, like the town scenery.
function buildCountryside(scene, art, meadow) {
  const { local, shade, box, beam, post, cone, ball, clump, ring, heart, detail } = art;
  const pi = Math.PI,
    tau = pi * 2,
    rng = Art.random(8173);
  const ivory = 0xfff3ce,
    rose = 0xef527f,
    gold = 0xffba34,
    oak = 0xa9654a,
    teal = 0x308891;
  const disk = (x, z, r, y, color) =>
    detail(new THREE.CircleGeometry(r, 64), new THREE.MeshLambertMaterial({ color }), x, y, z, -pi / 2);
  const noPlant = [];
  function reserve(x, z, r) {
    noPlant.push({ x, z, r });
  }
  // Reserve the same destinations for the seeded scatter pass in either mode.
  for (const p of [...Valley.secrets, ...Object.values(Valley.destinations)]) {
    if (p !== Valley.destinations.house) reserve(p.x, p.z, 5);
  }
  reserve(-276, -107, 11);
  const clear = (x, z, d = 0) =>
    (x > -278 || Swimming.bank(x, z).gap > d + 3) &&
    !meadow.isPath(x, z) &&
    !noPlant.some((p) => (p.x - x) ** 2 + (p.z - z) ** 2 < (p.r + d) ** 2);
  const mat = (color) => new THREE.MeshLambertMaterial({ color });
  const petals = Art.random(18042);
  function border(x, z, r, n, kind = 0) {
    for (let i = 0; i < n; i++) {
      const a = (tau * i) / n;
      meadow.plant(
        i % 5 ? kind : 3,
        x + Math.sin(a) * r,
        0,
        z + Math.cos(a) * r,
        1.18,
        0.69 + rng() * 0.48,
      );
    }
  }

  // Circular water gardens. All physical shores use the same radius as the chart.
  for (const [x, z, r] of Valley.ponds) {
    reserve(x, z, r + 2);
    Town.barrier(x, z, 0, 0, r + 0.05, 6, 0, null);
    disk(x, z, r, 0.063, 0x42c7ce);
    disk(x, z, r * 0.88, 0.066, 0x30b6cb);
    for (let j = 0; j < r * 5; j++) {
      const a = (tau * j) / (r * 5),
        px = x + r * Math.sin(a),
        pz = z + r * Math.cos(a);
      if (x === 0) {
        box(px, 0.34, pz, 1.35, 0.69, 0.62, ivory, 0, a);
        box(px, 0.62, pz, 1.36, 0.13, 0.8, gold, 0, a);
      } else {
        clump(px, 0.14, pz, 0.99, 0.4 + rng() * 0.3, 0.76, j % 2 ? 0xd7b7a0 : 0x9f9385, 0, a);
        if (j % 3 === 0) meadow.reeds(px, pz, 1.52);
      }
      if (j % 2 === 0)
        meadow.plant(j % 3, x + (r + 0.55) * Math.sin(a), 0, z + (r + 0.55) * Math.cos(a), 1.56, 1.04);
      const u = r * (0.27 + rng() * 0.64),
        dx = x + Math.sin(a) * u,
        dz = z + Math.cos(a) * u;
      ball(dx, 0.085, dz, 0.26 + rng() * 0.76, 0.01, 0.05, j % 3 ? 0x95ebeb : ivory);
      if (j % 4) continue;
      post(dx, 0.095, dz, 0.64, 0.038, 0x72bb5a);
      for (let k = 0; k < 7; k++)
        local(dx, 0.13, dz, (k * tau) / 7, () => {
          ball(0, 0.12, 0.2, 0.125, 0.11, 0.23, k % 2 ? 0xffc5cf : 0xff749e, -0.46);
        });
      ball(dx, 0.31, dz, 0.13, 0.13, 0.13, gold);
    }
  }
  function rotunda(x, z, r, paint) {
    meadow.mow(x, z, r + 0.35, r + 0.35, true);
    reserve(x, z, r + 2);
    disk(x, z, r, 0.024, 0xffccac);
    disk(x, z, r - 0.4, 0.026, ivory);
    for (let i = 0; i < 12; i++) {
      const a = (i * pi) / 6,
        dx = x + Math.sin(a) * r * 0.84,
        dz = z + Math.cos(a) * r * 0.84;
      Town.barrier(dx, dz, 0, 0, 0.24, 6.2);
      post(dx, 2.82, dz, 0.17, 5.64, ivory);
      for (const y of [0.36, 5.34]) {
        post(dx, y, dz, 0.29, 0.72, ivory);
        post(dx, y + 0.33, dz, 0.34, 0.1, gold);
      }
      local(x, 0, z, a + pi / 12, () => {
        box(0, 5.38, r * 0.81, r * 0.46, 0.48, 0.26, paint);
        heart(0, 5.37, r * 0.81 + 0.16, 0.35, ivory);
        ball(0, 4.97, r * 0.81, 0.25, 0.32, 0.25, gold);
      });
    }
    Town.cameraBarrier(x, z, r * 1.83, r * 1.83, 12.8, 5);
    post(x, 5.9, z, r, 0.46, ivory);
    post(x, 6.17, z, r * 0.9, 0.16, gold);
    const dome = detail(
      new THREE.SphereGeometry(r * 0.87, 36, 14, 0, tau, 0, pi / 2),
      mat(paint),
      x,
      6.21,
      z,
    );
    dome.scale.y = 0.82;
    for (let j = 0; j < 12; j++) {
      const a = (j * pi) / 6;
      for (let i = 0; i < 8; i++) {
        const p = (i * pi) / 16,
          q = p + pi / 16;
        const rib = (t) => [
          x + r * 0.88 * Math.sin(a) * Math.cos(t),
          6.22 + r * 0.73 * Math.sin(t),
          z + r * 0.88 * Math.cos(a) * Math.cos(t),
        ];
        beam(...rib(p), ...rib(q), 0.061, ivory);
      }
    }
    const high = 6.21 + r * 0.73;
    post(x, high + 0.42, z, 0.41, 0.91, ivory);
    cone(x, high + 1.47, z, 0.65, 1.68, paint);
    ball(x, high + 2.42, z, 0.21, 0.32, 0.21, gold);
  }
  for (const sign of [-1, 1]) {
    rotunda(sign * 32, -175, 5.7, sign === 1 ? 0x78c4c1 : 0xef819e);
    rotunda(sign * 60, -236, 4.5, 0xf58fa5);
  }
  rotunda(237, -41, 5.75, 0x64b1cc);
  rotunda(157, 64, 5, 0xef819e);
  // A gilt lotus crowns the rose garden's three-tier fountain.
  const sprays = [];
  for (let i = 0; i < 3; i++) {
    const y = 1.65 + i * 2.13,
      r = 3.3 - 0.82 * i;
    post(0, y - 1.09, -187, 0.69, 2.23, ivory);
    detail(new THREE.CylinderGeometry(r, 0.9, 1.3, 36), mat(ivory), 0, y - 0.65, -187);
    ring(0, y, -187, r, gold);
    post(0, y, -187, r, 0.1, 0x82efee);
    for (let j = 0; j < 8; j++) {
      const a = (j * pi) / 4 + i * 0.33;
      const path = new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(0, y, -187),
        new THREE.Vector3(Math.sin(a) * (r + 1), y + 3.5, -187 + Math.cos(a) * (r + 1)),
        new THREE.Vector3(Math.sin(a) * (r + 2), i ? y - 2.1 : 0.1, -187 + Math.cos(a) * (r + 2)),
      );
      detail(new THREE.TubeGeometry(path, 14, 0.053, 5, false), mat(0xb4ffff), 0, 0, 0);
      sprays.push(path);
    }
  }
  for (let i = 0; i < 10; i++)
    local(0, 6, -187, (i * pi) / 5, () => {
      ball(0, 0.95, 0.84, 0.51, 1.58, 0.38, i % 2 ? 0xff7da0 : gold, 0.55);
    });
  ball(0, 7.9, -187, 0.94, 0.94, 0.94, gold);
  const drops = new THREE.InstancedMesh(
    new THREE.SphereGeometry(0.118, 6, 5),
    new THREE.MeshBasicMaterial({ color: 0xf3ffff }),
    sprays.length * 3,
  );
  drops.userData.dynamic = true;
  drops.frustumCulled = false;
  const bead = new THREE.Vector3(),
    matrix = new THREE.Matrix4();
  // A rose trellis on both ends of the long central avenue.
  function arch(z) {
    for (const side of [-1, 1]) {
      const x = 4.42 * side;
      post(x, 2.16, z, 0.23, 4.32, ivory);
      post(x, 0.44, z, 0.48, 0.88, ivory);
      for (const y of [0.9, 3.7, 4.22]) post(x, y, z, 0.37, 0.14, gold);
      Town.barrier(x, z, 0, 0, 0.4, 4.5);
      for (let i = 0; i < 8; i++) meadow.plant(i % 3, x, 0.51 * i, z + 0.25, 0.89, 0.82);
    }
    for (const dz of [-0.43, 0.43]) {
      detail(new THREE.TorusGeometry(4.42, 0.127, 7, 40, pi), mat(ivory), 0, 4.28, z + dz);
    }
    for (let j = 0; j <= 30; j++) {
      const a = (j * pi) / 30,
        x = 4.42 * Math.cos(a),
        y = 4.28 + 4.42 * Math.sin(a);
      beam(x, y, z - 0.43, x, y, z + 0.43, 0.067, gold);
      meadow.hedge(x, y, z, 0.58, 0.49, 0.62);
      for (const dz of [-0.42, 0.42]) meadow.plant(j % 3 ? 0 : 3, x, y - 0.26, z + dz, 1.12, 0.97, 0);
    }
    heart(0, 8.65, z + 0.77, 1.64, gold);
    heart(0, 8.65, z + 0.98, 1.32, rose);
    Town.cameraBarrier(0, z, 8.9, 1.1, 9.6, 6.5);
  }
  for (const z of [-140, -160, -220, -245]) arch(z);
  // Paired parterres, each planted in a six-lobed rosette.
  for (const sign of [-1, 1]) {
    for (const [cx, cz, r, kind] of [
      [54, -208, 13, 3],
      [52, -166, 12, 0],
      [26, -223, 9, 1],
      [23, -145, 9, 2],
      [14, -241, 7, 0],
      [85, -205, 6, 1],
    ]) {
      const x = sign * cx;
      reserve(x, cz, r + 1);
      for (let j = 0; j < 6; j++)
        for (let i = 0; i < 32; i++) {
          const a = (tau * i) / 32 + (j * pi) / 3,
            b = (j * pi) / 3;
          const u = r * (0.52 + 0.36 * Math.cos(a - b)),
            v = r * 0.21 * Math.sin(a - b);
          const px = x + u * Math.cos(b) - v * Math.sin(b),
            pz = cz + u * Math.sin(b) + v * Math.cos(b);
          if (!clearBed(px, pz)) continue;
          meadow.plant(i % 7 ? kind : 3, px, 0, pz, 1.44, 0.86 + rng() * 0.36);
          if (i % 3 === 0) meadow.hedge(px, 0.19, pz, 0.78, 0.34, 0.76);
        }
      border(x, cz, r * 0.18, 14, 0);
    }
    for (let i = 0; i < 19; i++) {
      const z = -132 - i * 6.5,
        x = sign * 7.5;
      if (Math.abs(z + 187) < 23 || meadow.isPath(x, z)) continue;
      meadow.tree(x, z, 1.05 + (i % 2) * 0.14, true);
      for (let k = 0; k < 81; k++) {
        const px = x - sign * (3.5 + 4.2 * petals()),
          pz = z + 7 * (petals() - 0.5);
        art.put(
          'petal',
          px,
          0.009,
          pz,
          0.034 + 0.027 * petals(),
          0.078,
          1,
          k % 3 ? 0xffb7ca : 0xffe2da,
          -pi / 2,
          0,
          tau * petals(),
        );
      }
      shade(x, z, 6, 6);
      reserve(x, z, 3);
      border(x, z, 1.55, 14, 0);
    }
    for (let i = 0; i < 22; i++) {
      const z = -135 - i * 5;
      if (Math.abs(z + 187) < 23) continue;
      const x = sign * 4.64;
      if (i % 2 === 0 && Math.abs(z + 140) > 2 && Math.abs(z + 160) > 2) {
        post(x, 1.36, z, 0.084, 2.72, teal);
        post(x, 0.35, z, 0.21, 0.7, teal);
        ball(x, 2.86, z, 0.33, 0.42, 0.33, ivory);
        cone(x, 3.35, z, 0.47, 0.43, teal);
        for (const [y, r] of [
          [0.71, 0.21],
          [2.47, 0.18],
          [3.15, 0.44],
        ])
          post(x, y, z, r, 0.071, gold);
        for (let k = 0; k < 4; k++) {
          const a = (k * pi) / 2 + pi / 4;
          const dx = Math.sin(a),
            dz = Math.cos(a);
          beam(x + dx * 0.16, 2.47, z + dz * 0.16, x + dx * 0.39, 3.15, z + dz * 0.39, 0.026, teal);
        }
        ball(x, 3.6, z, 0.095, 0.14, 0.095, gold);
        Town.barrier(x, z, 0, 0, 0.17, 3.66);
      }
      for (let j = 0; j < 7; j++) meadow.plant(j % 3 ? 0 : 3, x * 1.09, 0, z - 0.68 * j, 1.2, 0.89);
    }
  }
  function clearBed(x, z) {
    return !meadow.isPath(x, z) && Valley.secrets.every((p) => (x - p.x) ** 2 + (z - p.z) ** 2 > 10);
  }
  function barn(x, z, color) {
    reserve(x, z, 12);
    Town.barrier(x, z, 11.6, 8.6, 0.24, 8.6);
    shade(x, z, 19, 17);
    local(x, 0, z, 0, () => {
      box(0, 2.7, 0, 11.6, 5.4, 8.6, color);
      for (const s of [-1, 1]) {
        for (const end of [-1, 1]) {
          box(s * 5.78, 2.75, end * 4.31, 0.21, 5.5, 0.21, ivory);
          box(s * 3.8, 3, end * 4.31, 1.65, 1.93, 0.16, ivory);
          box(s * 3.8, 3, end * 4.36, 1.4, 1.68, 0.16, teal);
          box(s * 3.8, 3, end * 4.42, 1.6, 0.084, 0.14, ivory);
          box(s * 3.8, 3, end * 4.42, 0.09, 1.88, 0.14, ivory);
          meadow.windowBox(art, s * 3.8, 2, end * 4.55, 2);
        }
        box(s * 2.93, 7, 0, 7.63, 0.38, 10, 0x44627b, 0, 0, -s * 0.55);
        for (let j = 0; j < 14; j++)
          box(s * 2.95, 7.18, (j - 6.5) * 0.73, 7.53, 0.088, 0.096, 0x89abac, 0, 0, -s * 0.55);
        box(s * 2.93, 7, 4.99, 7.65, 0.42, 0.2, ivory, 0, 0, -s * 0.55);
        box(0, 5.3, s * 4.31, 11.78, 0.27, 0.26, ivory);
        box(s * 1.1, 2.17, 4.41, 2.16, 4.34, 0.23, oak);
        box(2.21 * s, 2.21, 4.52, 0.18, 4.42, 0.21, ivory);
        for (const k of [-1, 1]) beam(s * 2.15, 2.19 + 2 * k, 4.56, 0, 2.19 - 2 * k, 4.56, 0.11, ivory);
      }
      for (let i = 0; i < 17; i++) box(0, 5.35 + i * 0.21, 0, 11.4 - i * 0.69, 0.24, 8.55, color);
      heart(0, 6.7, 4.41, 1.6, ivory);
      box(0, 9.65, 0, 1.96, 2.28, 1.96, ivory);
      box(0, 9.72, 0.98, 1.18, 1.19, 0.12, teal);
      cone(0, 11.54, 0, 1.82, 1.91, rose);
      ball(0, 12.61, 0, 0.19, 0.31, 0.19, gold);
      for (const s of [-1, 1])
        for (let i = 0; i < 6; i++) meadow.plant(i % 3, s * (2.5 + i * 0.63), 0, 4.96, 1.24, 0.86);
    });
  }
  barn(-174, 118, 0xe66059);
  barn(-200, -62, 0xa789d4);
  barn(174, -194, 0xff9874);
  // Alternating rows of lavender and sunflowers leave room for riding.
  for (let i = -8; i <= 8; i++)
    for (let j = 0; j < 34; j++) {
      if (Math.abs(i) < 2) continue;
      let x = -179 + i * 2.6 + rng() * 0.4,
        z = -31 - j;
      if (clear(x, z)) {
        meadow.crop(4, x, z, 1.58, 1.59 + 0.49 * rng(), tau * rng());
      }
      x = -174 + i * 2.6 + rng() * 0.51;
      z = 145 - j * 0.92;
      if (clear(x, z)) {
        const h = 1.52 + rng() * 0.83;
        meadow.crop(5, x, z, 1.15, h, 0.37 * Math.sin(i * 9 + j * 2.5));
      }
    }
  for (const [x, z] of [
    [-168, -191],
    [-209, -182],
    [-231, -198],
    [-159, -211],
    [-218, -120],
  ]) {
    reserve(x, z, 8);
    meadow.mow(x, z, 3.76, 3.71);
    shade(x, z, 9, 7);
    for (const s of [-1, 1]) {
      box(x + 1.6 * s, 2, z, 5.59, 0.2, 6.6, s === 1 ? 0xffae54 : 0xf56d60, 0, 0, -s * 0.9);
      beam(x + 3.23 * s, 0, z + 3.32, x, 4.1, z + 3.32, 0.096, ivory);
      box(x, 1.5, z - 2.94, 1.94, 3.92, 0.18, 0x8d4e4b, 0, 0, s * 0.63);
    }
    box(x, 0.04, z, 6.7, 0.07, 6.6, 0xffc572);
    Town.barrier(x, z, 6.64, 6.51, 0.05, 4.13);
  }
  // The pennant circuit turns back on itself at the east farm.
  const circuit = Valley.roads
    .slice(Valley.townRoads)
    .filter(({ points }) => points[0].x >= 174 && points[0].z >= 90);
  for (const { points, width } of circuit) {
    for (let i = 2; i < points.length; i += 6) {
      const { x, z } = points[i],
        angle = Math.atan2(z - points[i - 1].z, x - points[i - 1].x);
      for (const side of [-1, 1]) {
        const d = side * (width * 0.5 + 0.9),
          px = x - d * Math.sin(angle),
          pz = z + d * Math.cos(angle);
        if (!clear(px, pz)) continue;
        const paint = i % 12 === 2 ? rose : teal;
        post(px, 0.42, pz, 0.5, 0.84, paint);
        post(px, 0.47, pz, 0.51, 0.23, ivory);
        if (i % 24 === 2) {
          post(px, 1.95, pz, 0.075, 3, gold);
          box(px, 3, pz, 1.26, 0.67, 0.1, paint, 0, -angle);
          Town.barrier(px, pz, 0, 0, 0.44, 3.4);
        } else Town.barrier(px, pz, 0, 0, 0.48, 0.89);
      }
    }
  }
  // Butterfly sculptures and picnic blankets on the southern lawn.
  const butterflies = buildButterflies(scene, art, meadow);
  for (const side of [-1, 1])
    for (let i = 0; i < 3; i++) {
      const x = side * (12 + i * 6),
        z = 186 - i * 15;
      reserve(x, z, 6);
      border(x, z, 4.2, 26, (i + 1) % 4);
      butterflies.sculpture(x, z, i);
      Town.barrier(x, z, 5.8, 0.64, 0.18, 5.53);
      shade(x, z, 10, 5);
      const px = x * 1.64,
        pz = z + 7;
      if (clear(px, pz, 1)) {
        meadow.mow(px, pz, 2.53, 2.53);
        reserve(px, pz, 3.6);
        for (let j = 0; j < 6; j++)
          for (let k = 0; k < 6; k++)
            box(
              px + (j - 2.5) * 0.74,
              0.016,
              pz + (k - 2.5) * 0.74,
              0.75,
              0.033,
              0.75,
              (j + k) % 2 ? ivory : 0xff8890,
            );
        box(px, 0.33, pz, 1, 0.66, 0.75, oak);
        for (let k = 0; k < 6; k++)
          box(px, 0.13 + k * 0.1, pz, 1.05, 0.057, 0.81, k % 2 ? 0xecab66 : 0xf4c574);
        detail(new THREE.TorusGeometry(0.51, 0.047, 8, 20, pi), mat(oak), px, 0.64, pz);
        for (let j = 0; j < 6; j++)
          ball(
            px + 0.33 * Math.cos(j),
            0.72,
            pz + 0.24 * Math.sin(j),
            0.21,
            0.18,
            0.19,
            j % 2 ? rose : gold,
          );
      }
    }
  // Use the same branch, bark and foliage system throughout the valley.
  function peaches(tip, r, a, i) {
    for (const side of [-1, 1]) {
      const x = tip.x + Math.cos(a + side) * r * 0.53,
        z = tip.z + Math.sin(a + side) * r * 0.53;
      const y = tip.y - r * (0.87 + 0.14 * Math.sin(a + side));
      beam(x, y + 0.15, z, tip.x, tip.y, tip.z, 0.021, oak);
      const tint = (i + side) % 3 ? 0xff8861 : 0xffb64f;
      ball(x, y, z, 0.199, 0.212, 0.197, tint);
      ball(x + 0.11, y + 0.201, z, 0.17, 0.04, 0.083, 0x70a845, 0, a, 0.43);
    }
  }
  function tree(x, z, s, type) {
    meadow.tree(
      x,
      z,
      s,
      type === 2,
      false,
      type === 1 ? 'spruce' : 'woodland',
      type === 3 ? peaches : null,
    );
  }
  for (let j = 0; j < 8; j++)
    for (let i = 0; i < 9; i++) {
      const x = 163 + i * 8,
        z = -225 + j * 9;
      if (!clear(x, z, 2) || meadow.isPath(x - 2, z) || meadow.isPath(x + 2, z)) continue;
      reserve(x, z, 4);
      tree(x, z, 1, 3);
      border(x, z, 1.18, 8, 2);
    }
  // Follow the garden walks with mixed borders. Space out distant grassy plots.
  for (const { points, width } of Valley.roads.slice(Valley.townRoads)) {
    for (let i = 1; i < points.length; i++) {
      const p = points[i];
      const garden = Math.abs(p.x) < 100 && p.z < -112;
      if (!garden && i % 17 > 6) continue;
      const a = Math.atan2(p.z - points[i - 1].z, p.x - points[i - 1].x);
      const d = (width / 2 + 0.84 + rng() * 0.75) * (i % 2 ? 1 : -1);
      const x = p.x - d * Math.sin(a),
        z = p.z + d * Math.cos(a);
      if (meadow.isPath(x, z) || StarPark.inside(x, z)) continue;
      const kind = garden ? Math.floor(i / 21) % 4 : Math.floor(rng() * 4);
      meadow.plant(kind, x, 0, z, 1.34, 0.73 + 0.49 * rng());
      if (garden)
        meadow.plant(kind, x + Math.cos(a) * 0.72, 0, z + Math.sin(a) * 0.72, 1.47, 0.74 + 0.48 * rng());
    }
  }
  for (let i = -24; i <= 23; i++)
    for (let j = -23; j <= 18; j++) {
      const x = (i + 0.15 + rng() * 0.7) * 12,
        z = (j + 0.15 + rng() * 0.7) * 12;
      if (
        (Math.abs(x + 174) < 19 && z > 107 && z < 151) ||
        (Math.abs(x + 179) < 20 && z > -68 && z < -20)
      )
        continue;
      if (z < -265 && Math.abs(x) < 30) continue;
      if ((Math.abs(x) < 93 && z < 56 && z > -105) || StarPark.inside(x, z) || !clear(x, z, 2)) continue;
      const garden = Math.abs(x) < 100 && z < -110;
      const pine = x < -105 && z < -105;
      if (
        !meadow.isPath(x + 2, z) &&
        !meadow.isPath(x - 2, z) &&
        !meadow.isPath(x, z + 2) &&
        !meadow.isPath(x, z - 2) &&
        rng() < (pine ? 0.96 : 0.7)
      ) {
        if (garden && rng() < 0.53) meadow.tree(x, z, 1.29, true);
        else tree(x, z, 0.95 + rng() * 0.51, pine || rng() < 0.15 ? 1 : garden || rng() < 0.24 ? 2 : 0);
      }
      for (let k = 0; k < 9; k++) {
        const ax = x + Math.sin(k * 2.4) * Math.sqrt(k) * 1.37,
          az = z + Math.cos(k * 2.4) * Math.sqrt(k) * 1.37;
        if (!meadow.isPath(ax, az)) meadow.plant((j + 24) % 4, ax, 0, az, 1.51, 0.61 + rng() * 0.61);
      }
      for (let k = 0; k < 10; k++) {
        const a = 2.4 * k + Math.sin(i * 3 + j),
          r = 3.3 + 0.37 * k;
        const px = x + r * Math.cos(a),
          pz = z + r * Math.sin(a);
        if (clear(px, pz) && !StarPark.inside(px, pz)) meadow.wildflowers(px, pz);
      }
    }
  scene.add(drops);
  return (s) => {
    butterflies.update(s);
    drops.visible = Math.abs(s.x) < 62 && Math.abs(s.z + 187) < 62;
    if (!drops.visible) return;
    sprays.forEach((path, j) => {
      for (let i = 0; i < 3; i++) {
        path.getPoint((i / 3 + s.time * 0.68 + j * 0.21) % 1, bead);
        drops.setMatrixAt(j * 3 + i, matrix.makeTranslation(bead.x, bead.y, bead.z));
      }
    });
    drops.instanceMatrix.needsUpdate = true;
  };
}
