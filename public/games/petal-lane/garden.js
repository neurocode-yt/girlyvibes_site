function buildGarden(scene, art, meadow) {
  const { box, ball, post, local, detail, shade } = art;
  const { plant, sprig, hedge } = meadow;
  const pi = Math.PI,
    rng = Art.random(16321);
  const cream = 0xfff1d2,
    wood = 0xb46e44,
    honey = 0xd29155;
  const pick = (arr) => arr[Math.floor(rng() * arr.length)];
  const signMap = Art.texture(200, 400, (c) => {
    c.translate(100, 305);
    c.strokeStyle = '#799140';
    c.lineWidth = 7;
    c.beginPath();
    c.moveTo(-23, 15);
    c.quadraticCurveTo(20, -75, 0, -175);
    c.stroke();
    c.fillStyle = '#89a74f';
    for (let i = 0; i < 5; i++) {
      const sign = i % 2 ? 1 : -1;
      c.beginPath();
      c.ellipse(sign * 24, -55 - i * 24, 32, 12, -sign * 0.86, 0, 2 * pi);
      c.fill();
    }
    for (let i = -1; i <= 1; i++) {
      c.fillStyle = i ? '#dc5476' : '#ee7c94';
      c.beginPath();
      c.ellipse(i * 15, -200, 17, 42, i * 0.33, 0, 2 * pi);
      c.fill();
    }
  });
  const floralPaint = new THREE.MeshBasicMaterial({
    map: signMap,
    alphaTest: 0.45,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -2,
  });
  function arch() {
    const z = -10;
    Town.cameraBarrier(0, z, 9.8, 2.4, 7, 4.3);
    for (const side of [-1, 1]) {
      const x = side * 4.68;
      for (const offset of [-0.56, 0.56]) {
        box(x, 1.88, z + offset, 0.63, 3.76, 0.6, cream);
        for (const [y, width, height] of [
          [0.41, 0.88, 0.8],
          [0.85, 0.93, 0.12],
          [3.28, 0.8, 0.18],
          [3.58, 0.98, 0.22],
        ]) {
          box(x, y, z + offset, width, height, width, cream);
        }
        detail(new THREE.PlaneGeometry(0.61, 1.38), floralPaint, x, 2.1, z + offset + 0.318);
        for (let i = 0; i < 9; i++) {
          const dx = (0.34 + 0.15 * Math.cos(i * 0.91)) * side;
          sprig(i % 3 ? 5 : 3, x + dx, 0.55 + i * 0.38, z + offset + 0.39, 0.88, 0.85, 0.13, i * 0.64);
        }
      }
      for (let j = 0; j < 3; j++) box(x, 1.17 + j * 0.84, z, 0.17, 0.11, 1.1, cream);
      for (let j = 0; j < 7; j++) {
        const px = side * (5.75 + j * 0.82);
        box(px, 0.69, z, 0.55, 1.4, 0.15, cream);
        box(px, 1.4, z, 0.39, 0.39, 0.15, cream, 0, 0, pi / 4);
        if (j === 0) {
          box(px, 0.86, z, 0.57, 1.75, 0.54, cream);
          box(px, 1.69, z, 0.68, 0.12, 0.64, cream);
          ball(px, 2, z, 0.3, 0.3, 0.3, cream);
        }
      }
      for (const y of [0.52, 1.14]) box(side * 14.7, y, z - 0.13, 20, 0.18, 0.15, cream);
      for (let i = 0; i < 42; i++) {
        const px = side * (4.32 + rng() * 7.2);
        const w = 0.68 + rng() * 0.83;
        plant(pick([0, 0, 1, 2, 3]), px, 0, z + 2.95 * rng(), w, w * 0.88);
      }
      for (let i = 0; i < 18; i++) {
        const px = side * (5.06 + i * 0.38);
        plant(i % 4 === 0 ? 3 : 5, px, 0.07, z + 0.12, 1.4, 1.27);
      }
      for (let i = 0; i < 10; i++) {
        const y = 0.51 + i * 0.46;
        const px = x + side * (0.55 + 0.19 * Math.sin(i));
        hedge(px, y, z, 0.51, 0.54, 0.56);
        sprig(i % 2 ? 3 : 5, px, y, z + 0.61, 1.03, 1.16, 0.1, rng());
      }
      shade(x, z, 3.4, 3.8);
      Town.barrier(x, z, 0.57, 1.68, 0.13);
    }
    const timber = new THREE.MeshLambertMaterial({ color: cream });
    const outer = new THREE.Shape();
    outer.moveTo(4.98, 3.64);
    outer.absellipse(0, 3.64, 4.98, 2.63, 0, pi, false, 0);
    outer.lineTo(-4.33, 3.64);
    outer.absellipse(0, 3.64, 4.33, 2.13, pi, 0, true, 0);
    outer.closePath();
    const g = new THREE.ExtrudeGeometry(outer, {
      depth: 0.26,
      bevelSize: 0.04,
      bevelThickness: 0.04,
      bevelSegments: 2,
      curveSegments: 36,
    });
    for (const offset of [-0.73, 0.41]) detail(g, timber, 0, 0, z + offset).castShadow = true;
    for (let j = 0; j <= 46; j++) {
      const a = (j * pi) / 46;
      const x = Math.cos(a) * 4.8,
        y = 3.62 + Math.sin(a) * 2.49;
      if (j % 3 === 0)
        box(x, y, z, 0.19, 0.43, 1.89, cream, 0, 0, Math.atan2(2.49 * Math.cos(a), -4.8 * Math.sin(a)));
      hedge(x, y + 0.13, z, 0.52, 0.43, 0.69);
      for (const side of [-1, 1]) {
        const w = 0.79 + rng() * 0.71;
        sprig(j % 4 === 1 ? 3 : 5, x, y + 0.29 * rng(), z + 0.8 * side, w, w, side * 0.24, rng() * 3);
        if (j % 5 === 0 || j % 5 === 3)
          sprig(
            4,
            x - 0.08,
            y - 0.08 + 0.31 * Math.sin(j),
            z + 0.97 * side,
            0.3 + rng() * 0.31,
            0.45,
            side * 0.15,
            rng() * 2,
          );
        if (j % 4 === 0) sprig(5, x, y - 0.38, z + 0.23 * side, 0.65, 0.87, 0.25, rng() * 1.9);
      }
    }
  }

  function tree(x, z, size, cherry = false) {
    meadow.tree(x, z, size, cherry);
    shade(x, z, 5.3 * size, 5.3 * size);
    for (let i = 0; i < 8; i++) {
      const a = rng() * pi * 2;
      plant(i % 2 ? 0 : 2, x + Math.sin(a) * size * 0.88, 0, z + Math.cos(a) * size * 0.88, 0.95, 0.58);
    }
  }
  const panes = [];
  function cottage(x, z, turn, tint) {
    local(x, 0, z, turn, () => {
      shade(0, 0, 12, 10);
      box(0, 1.85, 0, 7.7, 3.7, 5.4, 0xffe8c8);
      for (let j = 0; j < 13; j++) box(0, 3.69 + j * 0.18, 0, 7.6 - j * 0.57, 0.21, 5.38, 0xffdec5);
      for (const side of [-1, 1]) {
        const a = side * 0.57;
        box(2.12 * side, 4.89, 0, 5.14, 0.29, 6.37, tint, 0, 0, -a);
        box(2.12 * side, 4.89, 3.16, 5.22, 0.29, 0.23, cream, 0, 0, -a);
        for (let j = 0; j < 10; j++)
          box(side * (0.12 + j * 0.45), 6.37 - j * 0.29, 0, 0.11, 0.085, 6.25, 0xd96f6e, 0, 0, -a);
        const wx = side * 2.47;
        box(wx, 1.96, 2.77, 1.52, 1.92, 0.15, cream);
        panes.push(new THREE.Matrix4().makeRotationY(turn).setPosition(art.point(wx, 1.97, 2.87)));
        box(wx, 1.97, 2.94, 0.086, 1.72, 0.07, cream);
        box(wx, 2.17, 2.94, 1.37, 0.085, 0.08, cream);
        for (const j of [-1, 1]) box(wx + j * 0.94, 1.93, 2.78, 0.36, 1.9, 0.12, tint);
        box(wx, 0.98, 2.95, 1.97, 0.46, 0.55, wood);
        meadow.windowBox(art, wx, 1.21, 3.08, 1.9);
        box(side * 3.7, 1.85, 2.73, 0.21, 3.7, 0.21, wood);
      }
      box(0, 1.43, 2.79, 1.86, 2.86, 0.25, wood);
      box(0, 1.37, 2.95, 1.53, 2.74, 0.1, tint);
      ball(0.57, 1.28, 3.03, 0.1, 0.1, 0.1, 0xeeb343);
      ball(0, 4.34, 2.76, 0.63, 0.7, 0.09, cream);
      ball(0, 4.34, 2.81, 0.49, 0.56, 0.086, 0x7a9d9f);
      box(0, 4.34, 2.92, 0.079, 1.08, 0.05, cream);
      box(0, 4.34, 2.92, 0.95, 0.079, 0.05, cream);
      box(-2.5, 5.49, -1, 0.86, 2.94, 0.82, 0xd69571);
      box(-2.5, 7, -1, 1.02, 0.24, 1, 0xffdcad);
    });
    Town.barrier(x, z, 8.28, 5.91, 0.21, 7, turn, { w: 4.22, d: 3.03 });
    for (let i = -4; i <= 4; i++) {
      const dx = i * 0.92;
      if (!i) continue;
      plant(
        3,
        x + dx * Math.cos(turn) + 3.22 * Math.sin(turn),
        0.12,
        z - dx * Math.sin(turn) + 3.22 * Math.cos(turn),
        1.28,
        1,
      );
    }
  }
  arch();
  cottage(-11.7, -19.3, 1.07, 0xec8190);
  cottage(16.1, -17.3, -1.22, 0xed9593);
  cottage(-5.4, -50.1, 0.21, 0xff878b);
  cottage(15.6, -48, -0.42, 0xd87768);
  for (const side of [-1, 1]) {
    for (const [x, z, r, pink] of [
      [7.45, -11.97, 1.21, false],
      [18.9, -16, 1.13, false],
      [21.33, -20, 0.92, true],
      [15.5, -33.3, 1.08, false],
      [12.6, -36.2, 0.82, true],
      [22.7, -40.5, 1.24, false],
      [5.2, -46.92, 0.59, true],
      [20.1, -46.2, 1.03, false],
    ])
      tree(x * side, z, r, pink);
    for (const [center, length] of [
      [-18, 16],
      [-41, 14],
    ]) {
      Town.barrier(side * 24.9, center, 0.7, length, 0.16, 1.8);
    }
    for (let j = 0; j < 34; j++) {
      const x = side * (25 + rng() * 2.6),
        z = -10 - j * 1.17;
      if (Math.abs(z + 30) < 5.1) continue;
      hedge(x, 0.76, z, 1.75, 1.1 + rng(), 1.71);
      hedge(side * (24.9 + rng() * 0.55), 0.37, z, 0.93, 0.51 + rng() * 0.47, 1.1);
      if (j % 5 === 0) tree(x, z, 1.08 + rng() * 0.54, j % 3 === 0);
    }
    for (let i = 0; i < 45; i++) {
      const z = -10 - i * 0.85;
      const x = side * 24.67;
      if (Math.abs(z + 30) < 4.2) continue;
      post(x, 0.78, z, 0.076, 1.55, wood);
      if (i < 44) for (const h of [0.49, 1.14]) box(x, h, z - 0.44, 0.12, 0.14, 0.86, honey);
    }
  }
  for (const s of [-1, 1]) {
    for (let i = 0; i < 38; i++) {
      const u = rng(),
        w = 0.68 + rng() * 0.84;
      const z = -18.4 - u * 3.7;
      plant(i % 5 === 0 ? 1 : 0, s * (5.56 + u * 4.47 + rng() * 2.35), 0.03, z, w, w * 0.8);
    }
    for (let i = 0; i < 18; i++) {
      const a = rng() * pi;
      const x = 5.4 * Math.cos(a),
        z = -29.8 + 4.58 * Math.sin(a);
      plant(i % 2 ? 2 : 0, x, 0, z, 0.62 + rng() * 0.55, 0.55);
    }
  }
  for (let i = -18; i <= 18; i++) {
    const x = i * 1.47;
    if (Math.abs(x - 4) < 5.5) continue;
    const h = 1.12 + 0.31 * Math.sin(i * 0.91) + 0.33 * rng();
    hedge(x, 0.63, -49.39 + rng() * 0.41, 1.47, h, 1.61);
    hedge(x + 0.45, 0.36, -48.22, 0.88, 0.6 + rng() * 0.47, 0.79);
    if (i % 3 === 0) plant(3, x, 0.23, -47.43, 1.1, 0.91);
    if (i % 4 === 0 && (x < 0 || x > 12)) {
      // Frame the hedge maze instead of planting a tree in its south wall.
      // The camera needs room above the hedge to see the treasure inside.
      const edge = x > 20 ? 33 : x > 12 ? 13.5 : x;
      tree(edge, -52 - rng() * 3, 1.18, i % 3 === 0);
    }
  }
  Town.barrier(-13.7, -48.65, 23.8, 0.96, 0.25, 1.9);
  Town.barrier(17.7, -48.65, 16.5, 0.96, 0.25, 1.9);
  buildMarket(art, meadow);
  const glass = new THREE.MeshLambertMaterial({ color: 0x74a6aa, emissive: 0xffae54 });
  const windows = new THREE.InstancedMesh(new THREE.BoxGeometry(1.25, 1.68, .08), glass, panes.length);
  panes.forEach((matrix, i) => windows.setMatrixAt(i, matrix));
  scene.add(windows);
  const pond = buildPond(art, meadow);
  return (t, night) => {
    glass.emissiveIntensity = night;
    pond(t, night);
  };
}
