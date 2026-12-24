// Spruce sprays share a needle texture. Each bough has a curved spine and
// drooping sides, plus two upright fans so the tree reads from below as well.
function createSpruce(scene, wind) {
  const random = Art.random(86231);
  const needles = Art.texture(512, 512, (c) => {
    c.lineCap = 'round';
    function line(x, y, u, v, w, color) {
      c.strokeStyle = color;
      c.lineWidth = w;
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(u, v);
      c.stroke();
    }
    function tip(x, y, angle, length, tone) {
      const dx = Math.sin(angle),
        dy = -Math.cos(angle);
      const u = x + dx * length,
        v = y + dy * length;
      line(x, y, u, v, 5, '#325545');
      line(x, y - 1, u, v - 1, 2.2, '#91ac62');
      const count = Math.ceil(length * 0.77);
      for (let i = 0; i < count; i++) {
        const t = i / count,
          side = i % 2 ? 1 : -1;
        const a = angle + side * (0.35 + random() * 0.99) * (0.98 - t * 0.48);
        const l = (19 + random() * 17) * (0.68 + 0.45 * Math.sin(Math.PI * t));
        const light = tone + random() * 19 + 9 * t;
        line(
          x + dx * length * t,
          y + dy * length * t,
          x + dx * length * t + Math.sin(a) * l,
          y + dy * length * t - Math.cos(a) * l,
          2.6 + random() * 2,
          'hsl(' + (148 - light * 0.56) + ',42%,' + light + '%)',
        );
      }
    }
    line(256, 510, 256, 43, 8, '#73533d');
    for (let i = 0; i < 16; i++) {
      const f = i / 16;
      for (const s of [-1, 1]) {
        const x = 256 + s * random() * 5,
          y = 456 - f * 363 + random() * 13;
        const l = 175 * (1 - f * 0.7) * (0.82 + random() * 0.22);
        const a = s * (1.14 - 0.51 * f + random() * 0.2);
        const dx = Math.sin(a) * l,
          dy = -Math.cos(a) * l;
        line(x, y, x + dx, y + dy, 6, '#315040');
        for (let j = 0; j < 7; j++) {
          const t = j / 8;
          tip(
            x + dx * t,
            y + dy * t,
            a + s * (j % 2 ? 0.45 : -0.59),
            l * (0.43 - 0.16 * t),
            18 + f * 13 + t * 9,
          );
        }
        tip(x + dx * 0.7, y + dy * 0.7, a, l * 0.39, 29 + f * 13);
      }
      tip(257, 460 - f * 381, random() * 0.48 - 0.24, 56, 26 + f * 8);
    }
  });
  needles.anisotropy = 2;
  const material = new THREE.MeshBasicMaterial({
    map: needles,
    vertexColors: true,
    side: THREE.DoubleSide,
    alphaTest: 0.32,
    alphaToCoverage: true,
  });
  material.onBeforeCompile = (shader) => {
    shader.uniforms.wind = wind;
    shader.vertexShader =
      'uniform float wind;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `
       #include <begin_vertex>
       vec3 anchor=instanceMatrix[3].xyz;
       float gust=sin(1.44*wind+dot(anchor.xz,vec2(.43,.35))+position.y*1.8);
       transformed.xz+=uv.y*uv.y*vec2(.049,.024)*gust;
    `,
      );
  };

  function branches(far) {
    const vertices = [],
      uv = [],
      colors = [],
      indices = [];
    const rng = Art.random(9441);
    for (let k = 0; k < 10; k++) {
      const layer = k / 9,
        n = 10 - Math.floor(5 * layer);
      for (let j = 0; j < n; j++) {
        const angle = ((j + 0.23 * rng()) * Math.PI * 2) / n + k * 2.4;
        const dx = Math.sin(angle),
          dz = Math.cos(angle);
        const y = 3.72 + layer * 6.43 + rng() * 0.67;
        const reach = (2.96 - 2.54 * layer) * (0.85 + rng() * 0.31);
        const pitch = -0.79 + 1.08 * layer + rng() * 0.55;
        const spread = reach * (0.36 + rng() * 0.18);
        const tint = 0.52 + 0.39 * layer + rng() * 0.19;
        const segments = far ? 2 : 4;
        function fan(base, extent, width, roll, up, light) {
          for (let iy = 0; iy <= segments; iy++) {
            const v = iy / segments,
              t = base + extent * v;
            const r = t * reach;
            for (let ix = -1; ix <= 1; ix++) {
              const cross = ix * spread * width;
              const side = cross * Math.cos(roll);
              const drop = -Math.abs(cross) * 0.47;
              const h =
                y +
                pitch * t +
                (0.62 * layer + 0.34) * t * t +
                0.15 * Math.sin(t * 5) +
                cross * Math.sin(roll) +
                drop +
                up * v;
              const a = vertices.length / 3;
              vertices.push(r * dx + side * dz, h, r * dz - side * dx);
              const shade = tint * light * (0.39 + 0.64 * t + 0.1 * (1 - Math.abs(ix)));
              colors.push(shade * 0.91, shade, shade * 1.13);
              uv.push(0.5 + ix * 0.5, v);
              if (iy && ix > -1) indices.push(a - 4, a - 3, a, a - 4, a, a - 1);
            }
          }
        }
        fan(0, 1.19, 1, 0.32 * Math.sin(j + k), 0, 1);
        if (!far || j % 2 === 0) {
          fan(0.08, 0.66, 0.79, 0.96, 0.58, 0.94);
        }
        if (!far) {
          fan(0.36, 0.65, 0.68, -1.04, 0.44, 1.15);
        }
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    g.setIndex(indices);
    return g;
  }
  const cells = new Map(),
    obj = new THREE.Object3D();
  function add(x, z, size) {
    const key = Math.floor(x / 22) * 1024 + Math.floor(z / 22);
    if (!cells.has(key)) cells.set(key, []);
    const width = size * (0.88 + 0.25 * random());
    obj.scale.set(width, size, width);
    obj.rotation.y = random() * Math.PI * 2;
    obj.position.set(x, 0, z);
    obj.updateMatrix();
    cells
      .get(key)
      .push({
        matrix: obj.matrix.clone(),
        color: new THREE.Color().setRGB(
          0.69 + 0.4 * random(),
          0.78 + 0.29 * random(),
          0.79 + 0.46 * random(),
        ),
      });
  }
  function finish() {
    const full = branches(false),
      far = branches(true);
    for (const trees of cells.values()) {
      const group = new THREE.InstancedMesh(full, material, trees.length);
      trees.forEach(({ matrix, color }, i) => {
        group.setMatrixAt(i, matrix);
        group.setColorAt(i, color);
      });
      group.userData.distant = far;
      scene.add(group);
    }
    cells.clear();
  }
  return { add, finish };
}
