// Enamel wings for the garden sculptures. Small butterflies share the painted
// wings but have independently moving wing joints and flight paths.
function buildButterflies(scene, art, meadow) {
  const palettes = [
    ['#9c285e', '#ef3778', '#ffa9af', '#ffe8ac'],
    ['#9e411d', '#ff852f', '#ffd64a', '#ffefb0'],
    ['#643579', '#a161db', '#d3afff', '#a6f6ed'],
  ];
  const tau = 2 * Math.PI;
  const wing = new THREE.Shape();
  wing.moveTo(0, 30);
  wing.bezierCurveTo(0, 111, 51, 70, 48, 120);
  wing.bezierCurveTo(68, 98, 229, 341, 310, 283);
  wing.bezierCurveTo(334, 257, 297, 209, 291, 176);
  wing.bezierCurveTo(293, 153, 278, 130, 257, 110);
  wing.bezierCurveTo(245, 71, 194, 49, 153, 25);
  wing.bezierCurveTo(275, 23, 298, -82, 242, -112);
  wing.bezierCurveTo(241, -136, 227, -158, 198, -155);
  wing.bezierCurveTo(181, -179, 163, -192, 136, -178);
  wing.bezierCurveTo(83, -206, 37, -176, 24, -94);
  wing.lineTo(0, 30);
  function wingGeometry(thick) {
    const g = thick
      ? new THREE.ExtrudeGeometry(wing, {
          depth: 9,
          bevelThickness: 3,
          bevelSize: 3,
          bevelSegments: 3,
          curveSegments: 14,
        })
      : new THREE.ShapeGeometry(wing, 4);
    const { position, uv } = g.attributes;
    for (let i = 0; i < position.count; i++) {
      const x = position.getX(i),
        y = position.getY(i);
      uv.setXY(i, (x + 8) / 348, (y + 202) / 521);
      position.setXYZ(
        i,
        x * 0.01,
        y * 0.01,
        (position.getZ(i) - (thick ? 4.5 : 0)) * 0.01 + 0.36 * Math.sin(x * 0.008) + x * 0.0012,
      );
    }
    g.computeVertexNormals();
    return g;
  }
  const frame = wingGeometry(true),
    small = wingGeometry(false);
  const rim = new THREE.MeshLambertMaterial({ color: 0xfaba47 });
  const paints = palettes.map(([rim, mid, light, tip]) => {
    const map = Art.texture(512, 768, (c) => {
      c.scale(512 / 348, -768 / 521);
      c.translate(8, -319);
      const body = c.createRadialGradient(10, 22, 5, 33, 40, 324);
      for (const [t, color] of [
        [0, rim],
        [0.39, mid],
        [0.75, light],
        [1, mid],
      ])
        body.addColorStop(t, color);
      c.fillStyle = body;
      c.fillRect(-8, -202, 348, 521);
      c.lineJoin = c.lineCap = 'round';
      const edge = wing.getPoints(24);
      c.beginPath();
      edge.forEach((p) => c.lineTo(p.x, p.y));
      c.closePath();
      for (const [size, stroke] of [
        [46, rim],
        [37, '#fcbd61'],
        [30, rim],
        [9, '#ffe791'],
      ]) {
        c.lineWidth = size;
        c.strokeStyle = stroke;
        c.stroke();
      }
      function eye(x, y, r, stretch, a, paint) {
        c.fillStyle = paint;
        c.beginPath();
        c.ellipse(x, y, r, r * stretch, a, 0, tau);
        c.fill();
      }
      const cells = [
        [257, 235],
        [233, 167],
        [205, 119],
        [175, 80],
        [211, -46],
        [181, -96],
        [123, -127],
        [70, -119],
      ];
      for (const [x, y] of cells) {
        const a = Math.atan2(y - 20, x - 22);
        const len = Math.hypot(x - 22, y - 20);
        const w = y < 0 ? 17 : 13;
        for (const [extra, color] of [
          [2, '#fff1c4'],
          [0, mid],
        ]) {
          eye((x + 22) * 0.5, (y + 20) * 0.5, len * 0.46 + extra, (w + extra) / (len * 0.46), a, color);
        }
        eye(x, y, 7, 1, a, '#fff9d1');
      }
      for (let j = 0; j < 13; j++) {
        const t = j / 12;
        eye(117 + 174 * t, 176 + 87 * Math.sin(t * 1.94) + t * 9, j % 2 ? 3 : 6, 1, t, tip);
      }
      for (const [x, y, r, s, a] of [
        [170, 179, 75, 0.47, 0.84],
        [137, -67, 51, 0.91, -0.68],
      ]) {
        for (const [f, color] of [
          [1, rim],
          [0.91, '#ffe398'],
          [0.79, tip],
          [0.65, mid],
          [0.44, rim],
        ])
          eye(x, y, r * f, s, a, color);
        eye(x - 8, y + 8, 7, 1, a, '#fff9d1');
      }
      for (const p of edge.filter((_, i) => i % 4 === 0)) eye(p.x, p.y, 2.3, 1, 0, '#fffbe1');
    });
    return new THREE.MeshBasicMaterial({ map, side: THREE.DoubleSide });
  });
  function sculpture(x, z, kind) {
    for (const sign of [-1, 1]) {
      const panel = art.detail(frame, [paints[kind], rim], x, 2.86, z);
      panel.scale.x = sign;
      art.beam(x, 4.2, z, x + sign * 0.6, 5.24, z, 0.048, 0x924365);
      art.ball(x + sign * 0.6, 5.24, z, 0.139, 0.15, 0.14, 0xffcc41);
      for (const face of [-1, 1]) {
        art.ball(x + sign * 0.115, 4.34, z + face * 0.29, 0.05, 0.074, 0.047, 0x65334b);
      }
    }
    for (let j = 0; j < 9; j++) {
      const size = 0.17 + 0.14 * Math.sin(j * 0.37);
      art.ball(x, 1.15 + j * 0.353, z, size, 0.29, size, j % 2 ? 0xe79539 : 0x913552);
    }
    art.ball(x, 4.29, z, 0.32, 0.31, 0.34, 0xffca53);
    for (let j = -4; j <= 4; j++) {
      const px = x + j * 0.62;
      meadow.hedge(px, 0.42, z, 0.71, 0.56, 0.72);
      meadow.plant(j % 2 ? 3 : 0, px, 0.29, z + 0.54, 0.88, 0.7);
    }
  }
  const random = Art.random(61235);
  const homes = [];
  for (const [cx, cz, w, d, count] of [
    [0, 178, 48, 36, 58],
    [0, -182, 58, 50, 67],
    [0, -32, 19, 16, 13],
    [0, -146, 8, 17, 11],
  ]) {
    for (let i = 0; i < count; i++) {
      const x = cx + (2 * random() - 1) * w,
        z = cz + (2 * random() - 1) * d;
      homes.push({
        x,
        z,
        y: 1.24 + random() * 1.25,
        phase: random() * tau,
        speed: 0.66 + random() * 0.64,
        color: i % 2 ? 2 : 0,
        size: 0.031 + 0.029 * random(),
      });
    }
  }
  const flocks = paints
    .map((paint, i) => {
      if (i === 1) return null;
      const mesh = new THREE.InstancedMesh(small, paint, homes.length * 2);
      mesh.frustumCulled = false;
      mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      scene.add(mesh);
      return mesh;
    })
    .filter(Boolean);
  const pose = new THREE.Object3D();
  function update(s) {
    for (const mesh of flocks) mesh.count = 0;
    for (const { x, y, z, phase, speed, size, color } of homes) {
      const d2 = (x - s.x) ** 2 + (z - s.z) ** 2;
      if (d2 > 32 * 32) continue;
      const mesh = flocks[color === 0 ? 0 : 1];
      const t = s.time * speed + phase;
      const r = size * (1 - THREE.MathUtils.smoothstep(d2, 22 * 22, 32 * 32));
      const flap = 0.56 + 0.75 * Math.sin(23 * t);
      pose.position.set(
        x + 1.92 * Math.sin(t),
        y + 0.38 * Math.sin(t * 2.43) + 0.099 * Math.cos(t * 6),
        z + 1.5 * Math.sin(t * 1.48 + phase),
      );
      const yaw = Math.atan2(1.92 * Math.cos(t), 2.22 * Math.cos(t * 1.48 + phase));
      for (const sign of [-1, 1]) {
        // Turn the second wing over about the body. Avoid negative scaling on instances.
        pose.rotation.set(1.21, yaw, 0, 'YXZ');
        pose.rotateY(sign > 0 ? flap : Math.PI - flap);
        pose.scale.setScalar(r);
        pose.updateMatrix();
        mesh.setMatrixAt(mesh.count++, pose.matrix);
      }
    }
    for (const mesh of flocks) {
      mesh.visible = mesh.count > 0;
      if (mesh.visible) mesh.instanceMatrix.needsUpdate = true;
    }
  }
  return { sculpture, update };
}
