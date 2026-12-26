// Keep the visible lanterns and the pools of light they cast in the same
// coordinate system. Bake short-range irradiance once, in river-local space,
// instead of adding dozens of real-time lights on mobile GPUs.
function grottoLighting() {
  const buckets = new Map(), gardens = new Map();
  const palettes = [
    [0x23e9da, 0xffaf77], [0x59bfff, 0xd6a0ff], [0xc091ff, 0x68edff],
    [0xff9987, 0x69edcd], [0xffae5c, 0xff75b7], [0x54fff2, 0xa4a1ff],
  ];
  Swimming.tunnels.forEach((c, index) => {
    const rand = Art.random(827 + 917 * index);
    const lamps = [];
    gardens.set(c, lamps);
    for (let i = 0; i < 8; i++) {
      const t = (i + 0.32 + rand() * 0.36) / 8;
      const z = c.side * (c.from + t * (c.to - c.from));
      const axis = Swimming.axis(c, z), r = Swimming.vault(c, z);
      const floor = -Swimming.floorDepth(z);
      const side = i % 2 ? -1 : 1;
      for (const hanging of [false, true]) {
        const a = 1.57 + side * (0.24 + rand() * 0.58);
        const x = axis + (hanging ? r * Math.cos(a) : side * (r - 0.64));
        const y = floor + (hanging ? 2 + r * Math.sin(a) - 0.9 : 1.05);
        const tint = palettes[index][Number(hanging !== (i % 3 === 1))];
        const lamp = { x, y, z, tint, side, hanging, color: new THREE.Color(tint) };
        lamps.push(lamp);
        for (let j = Math.floor((z - 10) / 10); j <= Math.floor((z + 10) / 10); j++) {
          if (!buckets.has(j)) buckets.set(j, []);
          buckets.get(j).push(lamp);
        }
      }
    }
  });
  function bake(geo, sand = false) {
    const p = geo.attributes.position;
    const data = new Float32Array(4 * p.count);
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
      const lamps = buckets.get(Math.floor(z / 10));
      if (!lamps) continue;
      const offset = i * 4;
      for (const l of lamps) {
        const d2 = (x - l.x) ** 2 + (y - l.y) ** 2 + (z - l.z) ** 2;
        if (d2 >= 100) continue;
        const gain = (1 - d2 / 100) ** 2 / (1.8 + d2 * 0.46);
        data[offset] += gain * l.color.r;
        data[offset + 1] += gain * l.color.g;
        data[offset + 2] += gain * l.color.b;
      }
      if (sand) {
        const c = Swimming.tunnelAt(z, 2);
        if (!c) continue;
        const margin = Swimming.vault(c, z) - Math.abs(x - Swimming.axis(c, z));
        const edge = Math.min(c.side * z - c.from, c.to - c.side * z);
        data[offset + 3] = THREE.MathUtils.smoothstep(edge, -2, 4) *
          THREE.MathUtils.smoothstep(margin, -4, 0);
      }
    }
    geo.setAttribute('glowMap', new THREE.BufferAttribute(data, 4));
  }
  return { gardens, bake };
}

// Anchor the hanging gardens and mineral growth to the same eroded profile
// as the rock face, including the change in radius through a chamber.
function limestone(c, z, a, k = 0) {
  const { sin, cos } = Math, wall = c.wall;
  const cut =
    0.14 * sin(13 * a + z * 0.91) + 0.09 * cos(21 * a - z * 0.72) + 0.07 * sin(5 * a + z * 2);
  // Wind-eroded flutes at the lips, scalloped limestone down the walls.
  const flute = sin(8 * a + sin(z * 0.62) + 0.24 * z);
  const ledge = cos(3.7 * sin(a) * c.radius + 0.52 * z + 1.2 * sin(a * 4));
  const r = Swimming.vault(c, z) + wall * k + cut +
    (0.23 + k * 0.56) * flute + (0.17 + k * 0.22) * ledge;
  return { r, cut, flute, ledge };
}

function riverStone(root, clock, lighting) {
  const b = Swimming.pearl,
    { sin, cos, PI } = Math;
  const paint = new THREE.MeshLambertMaterial({
    vertexColors: true,
    side: THREE.DoubleSide,
    flatShading: true,
  });
  paint.onBeforeCompile = (shader) => {
    shader.uniforms.clock = clock;
    shader.vertexShader =
      'attribute vec4 glowMap; varying vec4 spill; varying vec3 rock;\n' +
      shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nrock=position;spill=glowMap;');
    shader.fragmentShader =
      'varying vec4 spill; varying vec3 rock; uniform float clock;\n' +
      shader.fragmentShader.replace(
        '#include <color_fragment>',
        `
      #include <color_fragment>
      vec2 p=vec2(rock.z+rock.x*.57,rock.y+rock.x*.39);
      float wave=sin(.88*p.x+.67*sin(p.y*2.));
      float vein=sin(4.4*p.y+wave+.7*sin(p.x*2.8+sin(p.y*5.)));
      float ripple=sin(2.6*p.x+sin(1.8*p.y+clock*.68))+cos(p.y*3.6+.52*sin(p.x*2.-clock*.84));
      float light=pow(max(0.,1.-abs(ripple)),8.);
      float strata=sin(12.*p.y+2.4*wave+.65*vein+sin(4.*p.x));
      float fissure=smoothstep(.91,1.,strata)*smoothstep(-.3,.89,wave);
      float fleck=fract(sin(dot(floor(p*53.),vec2(13.51,42.75)))*2984.);
      float grain=.79+.12*wave+.11*vein+.07*strata-.27*fissure+.14*fleck;
      diffuseColor.rgb*=grain+.48*light;
      diffuseColor.rgb+=vColor.rgb*(.16*smoothstep(.92,1.,vein)+.1*light);
      totalEmissiveRadiance+=spill.rgb*grain*(.84+.3*light+.1*sin(clock+rock.z));
    `,
      );
  };
  function stone(build) {
    const xyz = [],
      colors = [],
      indices = [],
      color = new THREE.Color();
    function sheet(cols, rows, point) {
      const base = xyz.length / 3;
      for (let i = 0; i <= rows; i++)
        for (let j = 0; j <= cols; j++) {
          const [x, y, z, tint, scale] = point(j / cols, i / rows);
          xyz.push(x, y, z);
          color.set(tint).multiplyScalar(scale);
          colors.push(color.r, color.g, color.b);
          if (i * j) {
            const k = base + i * (cols + 1) + j;
            indices.push(k - cols - 2, k - 1, k, k, k - cols - 1, k - cols - 2);
          }
        }
    }
    build(sheet);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(xyz, 3));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    lighting.bake(geo);
    root.add(new THREE.Mesh(geo, paint));
  }
  for (const sign of [-1, 1]) {
    function bank(u, v, dx, z) {
      const y = -0.014 - v * (Swimming.floorDepth(z) + 1.25);
      const grit = 0.15 * sin(z * 2 + dx + y * 0.8) * cos(y * 1.4 + dx);
      const x = Swimming.bend(z) + dx * (b.w + grit);
      return [x, y, z, 0x336395, 0.94 - 0.005 * -y + 0.21 * cos(y + 2 * sin(z))];
    }
    for (let k = -b.span; k < b.span; k += 40) {
      stone((sheet) =>
        sheet(50, Math.ceil(Swimming.floorDepth(Math.abs(k) + 30)), (u, v) =>
          bank(u, v, sign, k + u * 40),
        ),
      );
    }
    stone((sheet) =>
      sheet(64, 64, (u, v) => bank(u, v, cos(PI * u), sign * (b.span + b.w * sin(PI * u)))),
    );
  }
  for (const c of Swimming.tunnels) {
    const { from, to, side } = c;
    const tint = [0x2f7590, 0x445ab0, 0x442985, 0x964375, 0x863965, 0x2c5490][
      Swimming.tunnels.indexOf(c)
    ];
    function arch(u, v, k) {
      const z = side * (from + (to - from) * v);
      const t = THREE.MathUtils.clamp((u - 0.08) / 0.84, 0, 1),
        a = PI * t;
      const foot = Math.max(0, 0.08 - u, u - 0.92) * 46;
      const { r, cut, flute, ledge } = limestone(c, z, a, k);
      const x = Swimming.axis(c, z) + cos(a) * r;
      const y = 2 - Swimming.floorDepth(z) + sin(a) * r - foot;
      const edge = Math.max(0, 1 - Math.min(v, 1 - v) * 6);
      return [
        x,
        y,
        z,
        tint,
        (0.34 + 0.10 * flute + 0.08 * ledge + 0.25 * k + edge * 0.45 + cut * 0.26) *
          (0.59 + 0.41 * Math.abs(sin(a))),
      ];
    }
    stone((sheet) => {
      for (const end of [0, 1]) {
        sheet(64, 88, (u, v) => arch(u, v, end));
        sheet(64, 7, (u, k) => arch(u, end, k));
      }
    });
  }
}

// Organ pipes of quartz, hanging strings of bioluminescent polyps and
// a breadcrumb trail. The glows are depth-tested against the actual stone.
function riverLights(root, art, clock, lighting) {
  const b = Swimming.pearl,
    { sin, cos, PI } = Math,
    rand = Art.random(7289);
  const pos = [],
    rgb = [],
    sizes = [],
    color = new THREE.Color();
  const faceted = [],
    shades = [],
    indices = [];
  for (const [i, [h, r, gain]] of [
    [0, 0.67, 0.13],
    [0.16, 1, 0.37],
    [0.71, 0.87, 1.35],
    [1, 0.016, 3],
  ].entries()) {
    for (let k = 0; k < 6; k++) {
      const a = (k * PI) / 3;
      faceted.push(r * cos(a), h, r * sin(a));
      const l = gain * (k % 2 ? 0.66 : 1);
      shades.push(l, l, l);
      if (i) {
        const p = i * 6 + k,
          q = i * 6 + ((k + 1) % 6);
        indices.push(p - 6, p, q, q, q - 6, p - 6);
      }
    }
  }
  const gem = new THREE.BufferGeometry();
  gem.setAttribute('position', new THREE.Float32BufferAttribute(faceted, 3));
  gem.setAttribute('color', new THREE.Float32BufferAttribute(shades, 3));
  gem.setIndex(indices);
  const material = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide });
  const matrix = new THREE.Object3D();
  let crystals = [];
  function shard(x, y, z, h, r, tint, angle = 0, lean = 0) {
    matrix.position.set(x, y, z);
    matrix.rotation.set(lean, rand() * 0.36, angle, 'ZXY');
    matrix.scale.set(r, h, r);
    matrix.updateMatrix();
    crystals.push([matrix.matrix.clone(), tint]);
  }
  function finish() {
    const mesh = new THREE.InstancedMesh(gem, material, crystals.length);
    crystals.forEach(([m, tint], i) => {
      mesh.setMatrixAt(i, m);
      mesh.setColorAt(i, color.set(tint));
    });
    root.add(mesh);
    crystals = [];
  }
  function light(x, y, z, r, tint) {
    pos.push(x, y, z);
    color.set(tint);
    rgb.push(color.r, color.g, color.b);
    sizes.push(r);
  }
  function spray(x, y, z, h, tint, accent, angle = 0) {
    for (let i = -2; i <= 2; i++) {
      const len = h * (1 - 0.22 * Math.abs(i)) * (0.8 + 0.29 * rand());
      const a = angle + 0.28 * i;
      const u = x - 0.13 * h * i;
      shard(
        u,
        y,
        z + 0.27 * cos(i * 3),
        len,
        h * (0.11 + 0.04 * rand()),
        i % 2 ? tint : accent,
        a,
        0.31 * rand() - 0.14,
      );
      if (i % 2 === 0)
        light(u - 0.81 * len * sin(a), y + 0.81 * len * cos(a), z + 0.25, len * 1.6, accent);
    }
  }
  // A low scalloped trail leaves the shallows and dips through each arch.
  for (const side of [-1, 1]) {
    for (let d = 8; d < b.span + 19; d += 2.7) {
      const z = side * d,
        c = Swimming.tunnelAt(z);
      const x = (c ? Swimming.axis(c, z) : Swimming.bend(z)) + 0.54 * sin(0.38 * z);
      const y = -Swimming.floorDepth(z) + 0.38 + 0.18 * cos(0.8 * z);
      art.ball(x, y, z, 0.108, 0.11, 0.108, 0xfff3a7);
      light(x, y, z, 1.68, 0xffdc83);
      for (let i = 1; i <= 3; i++)
        light(x + 0.14 * sin(i * 2 + d), y + 0.05 * i, z + i * side * 0.59, 0.29, 0x9cffff);
    }
  }
  // At the two springs the last pearls lead into an amphitheatre of
  // luminous reefs. Keep this garden below swimming height by the path.
  for (const side of [-1, 1]) {
    const center = Swimming.bend(side * b.span);
    const frost = side === 1 ? 0x68fff3 : 0xb799ff,
      rose = side === 1 ? 0xff9ace : 0x6ce3ff;
    for (let j = 0; j <= 60; j++) {
      const a = (j * PI) / 60;
      const x = center + b.w * cos(a),
        z = side * (b.span + b.w * sin(a));
      for (let k = 0; k < 7; k++) {
        const y = -b.deep + k * 3.5 + rand() * 2;
        const r = 1.4 + rand() * 1.22;
        art.clump(
          x + cos(a) * 1.42,
          y,
          z + side * sin(a) * 1.42,
          r,
          1.38 + rand() * 1.63,
          r,
          k % 3 ? 0x243568 : 0x1b4674,
          0.12,
          0.14 * k,
          0.42,
        );
        if (k < 5)
          for (let l = 0; l < 7; l++)
            light(
              x - 0.53 * cos(a) + rand() * 0.3,
              y + rand() * 1.8,
              z - 0.53 * side * sin(a),
              0.18 + 0.56 * rand(),
              l % 2 ? frost : rose,
            );
      }
      if (j % 2 === 0) {
        for (let k = 0; k < 4; k++) {
          const radius = b.w - 1.3 + rand() * 0.6;
          const u = center + radius * cos(a),
            w = side * (b.span + radius * sin(a));
          const y = -b.deep + rand() * 1.15;
          spray(u, y, w, rand() * 2.95 + 0.72, k % 2 ? 0xf871bd : frost, rose);
        }
      }
      for (let k = 0; k < 9; k++) {
        const rad = 4 + rand() * (b.w - 6);
        const u = center + cos(a) * rad,
          w = side * (b.span + sin(a) * rad);
        const y = 0.06 - b.deep,
          h = 0.1 + 0.43 * rand();
        art.ball(u, y, w, 0.13 + h, h, 0.12 + h, [0x20265e, 0x305697, 0x73539b][k % 3]);
        if (k % 2 === 0) light(u, y + h, w, h * 2.1, k % 4 ? frost : rose);
      }
    }
    finish();
  }
  const themes = [
    [0x25ffed, 0x98faff, 0xff658f, 0x225383],
    [0x269dff, 0x9afaff, 0xc280ff, 0x2f397a],
    [0xb26eff, 0xff9ce3, 0x57fbff, 0x30215e],
    [0xff8d88, 0xffdb91, 0x59f3db, 0x753564],
    [0xff619d, 0xffd168, 0xff86ce, 0x612753],
    [0x2be8f6, 0xb1b3ff, 0xfc8fe6, 0x192c63],
  ];
  Swimming.tunnels.forEach((c, index) => {
    const [tint, accent, coral, stone] = themes[index];
    const { side, from, to, radius: r } = c;
    // Clusters start outside each portal, with tiny vertical fans under the arch.
    for (const end of [from, to]) {
      const z = side * end,
        x = Swimming.axis(c, z),
        floor = -Swimming.floorDepth(z);
      const out = end === from ? -side : side;
      for (let j = 0; j <= 36; j++) {
        const a = (PI * j) / 36,
          rim = r + 1.36 + rand() * 0.99;
        const u = x + cos(a) * rim,
          y = floor + 2 + sin(a) * rim;
        art.clump(
          u,
          y,
          z,
          1.29 + rand() * 0.44,
          1.18 + rand() * 0.31,
          0.71 + rand() * 0.55,
          stone,
          0.2,
          j,
          j * 0.18,
        );
        for (let k = 0; k < 3; k++) {
          const rad = r + 0.38 + rand() * 1.5,
            ang = a + rand() * 0.052;
          light(
            x + rad * cos(ang),
            floor + 2 + rad * sin(ang),
            z + out * 1.04,
            0.34 + rand() * 0.55,
            k === 0 ? coral : accent,
          );
        }
        if (j % 3 === 0) spray(u, y, z + out * 0.61, 1 + rand() * 1.6, tint, accent, a - PI / 2);
        if (j % 4 === 2) {
          const v = r + 0.58;
          art.ball(x + cos(a) * v, floor + 2 + sin(a) * v, z + out * 0.92, 0.18, 0.19, 0.19, accent);
          light(x + cos(a) * v, floor + 2 + sin(a) * v, z + out * 1.14, 2.6, tint);
        }
      }
      for (const sign of [-1, 1]) {
        for (let j = 0; j < 14; j++) {
          const d = j * 0.41;
          const u = x + sign * (r + 1.56 + 2.18 * rand()),
            v = z + out * d;
          const y = -Swimming.floorDepth(v);
          const h = 1.26 + rand() * 2.74;
          art.clump(u, y, v, 1.6, h, 1.39, stone, j * 0.28, 0.47, 0.32);
          spray(u, y + h * 0.45, v, 0.83 + rand() * 1.98, j % 3 ? accent : coral, tint, sign * 0.22);
        }
      }
    }
    for (let i = 0; i < 146; i++) {
      const z = side * (from + rand() * (to - from)),
        floor = -Swimming.floorDepth(z);
      const x = Swimming.axis(c, z),
        sign = i % 2 ? -1 : 1;
      const a = rand() * PI;
      const r = Swimming.vault(c, z);
      const face = limestone(c, z, a).r;
      const u = x + face * cos(a), y = floor + 2 + sin(a) * face;
      // Small groups of fluted pendants grow downwards from the roof.
      if (a > 0.51 && a < 2.62 && i % 3 === 1) {
        const height = 0.5 + 0.74 * rand();
        art.put('cone', u, y - 0.15 * height, z, height * 0.29, height, height * 0.24, stone, PI);
        art.put('cone', u + 0.14, y - 0.04, z + 0.12, 0.11, height * 0.78, 0.12, stone, PI);
        light(u, y - 0.69 * height, z, 0.33, tint);
      } else if (i % 2 === 0) {
        shard(u + 0.2 * cos(a), y + 0.2 * sin(a), z, 0.74, 0.11, tint, a + PI / 2);
        light(u - 0.47 * cos(a), y - 0.47 * sin(a), z, 1.28, accent);
      }
      if (i % 3 === 0) {
        const base = x + sign * (r - 0.27);
        spray(base, floor - 0.23, z, 1.48, tint, accent, -0.19 * sign);
        art.clump(base, floor, z, 0.88, 0.68, 1.12, stone);
      }
      if (i % 5 === 0) {
        // Bifurcating red and gold sea fans.
        const base = x + sign * (r - 0.24),
          bottom = floor + 1.13 + rand() * 0.64;
        for (let k = -2; k <= 2; k++) {
          const tip = bottom + 0.16 + rand() * 0.55 - 0.053 * k * k;
          art.beam(base, floor, z, base - sign * 0.22, tip, z + k * 0.21, 0.055, coral);
          for (const l of [-1, 1]) {
            art.beam(
              base - sign * 0.22,
              tip,
              z + k * 0.21,
              base - sign * 0.23,
              tip + 0.32,
              z + k * 0.26 + l * 0.089,
              0.037,
              coral,
            );
            light(base - sign * 0.23, tip + 0.32, z + k * 0.26 + l * 0.089, 0.48, accent);
          }
        }
      }
    }
    // Graded scree fans spread from the walls, leaving the passage clear.
    for (let i = 0; i < 52; i++) {
      const v = side * (from + 1 + rand() * (to - from - 2));
      const edge = (i % 2 ? 1 : -1) * (0.49 + rand() * 0.39);
      for (let j = 0; j < 9; j++) {
        const z = v + rand() * 1.8 - 0.9;
        const x = Swimming.axis(c, z) + edge * Swimming.vault(c, z) + rand() - 0.5;
        const y = riverSandHeight(x, z);
        const size = (0.06 + 0.45 * rand() ** 3) * (1 - j * 0.08);
        art.clump(x, y + size * 0.15, z, size, size * 0.63, size * 1.3,
          j % 4 === 0 ? 0x637aa1 : stone, 0.3 * side, rand() * PI, 0.15);
      }
    }
    // Suspended glowworm colonies and terraced, rim-lit shelf corals.
    // Keep the central swim path clear even in the narrowest galleries.
    for (const lamp of lighting.gardens.get(c)) {
      const { x, y, z, tint: hue, hanging, side: sign } = lamp;
      light(x, y, z, hanging ? 6.8 : 5.6, hue);
      if (hanging) {
        for (let j = -5; j <= 5; j++) {
          const v = z + j * 0.22;
          const dx = x + 0.25 * sin(j * 2.7) - Swimming.axis(c, v);
          const angle = Math.acos(THREE.MathUtils.clamp(dx / Swimming.vault(c, v), -1, 1));
          const face = limestone(c, v, angle).r;
          const top = 2 - Swimming.floorDepth(v) + face * sin(angle);
          const length = 0.31 + (1 - Math.abs(j) / 6) * (0.52 + 0.44 * rand());
          const u = Swimming.axis(c, v) + face * cos(angle);
          const drift = sin(j + z) * 0.09;
          art.beam(u, top + 0.41, v, u + drift, top - length, v, 0.018, stone);
          for (let k = 1; k <= 4; k++) {
            const h = k / 4;
            light(u + drift * h, top - h * length, v, k === 4 ? 0.56 : 0.19, hue);
          }
          shard(u + drift, top - length + 0.09, v, 0.19, 0.055, hue, PI);
        }
      } else {
        const base = y - 1.05;
        art.clump(x + sign * 0.62, base, z, 0.94, 1.45, 1.25, stone);
        for (let j = 0; j < 6; j++) {
          const v = z + 0.58 * sin(j * 2.4);
          const h = base + 0.28 + j * 0.19;
          const w = 0.75 - 0.051 * j;
          const u = x + sign * (0.2 + 0.18 * cos(j));
          art.ball(u, h, v, w, 0.09, w * 0.84, j % 2 ? coral : accent);
          for (let k = -5; k <= 5; k++)
            light(u - sign * w * cos(k * 0.26), h + 0.035,
              v + w * 0.84 * sin(k * 0.26), 0.26, hue);
        }
        spray(x, base + 1, z, 1.65, hue, accent, -sign * 0.16);
      }
    }
    // Bright chains follow the curvature above the path, with a soft
    // sparkle between them. A diver can still swim over the whole vault.
    for (let d = from + 0.4; d < to; d += 0.62) {
      const z = side * d,
        x = Swimming.axis(c, z),
        floor = -Swimming.floorDepth(z);
      const r = Swimming.vault(c, z);
      for (let j = 0; j < 6; j++) {
        const a = 0.26 + j * 0.526 + 0.15 * sin(d * 0.85 + j * 2.41);
        const r1 = r - 0.41 + 0.09 * sin(d * 2.65);
        light(x + r1 * cos(a), floor + 2 + r1 * sin(a), z, 0.15 + rand() * 0.29, j % 2 ? tint : accent);
        const r2 = rand() * r;
        light(
          x + r2 * cos(a),
          floor + 0.45 + r2 * sin(a),
          z,
          0.12 + rand() * 0.22,
          j % 2 ? coral : accent,
        );
      }
      if (rand() < 0.27) {
        const a = 0.27 + rand() * 2.65;
        const k = r + c.wall;
        spray(x + k * cos(a), floor + 2 + k * sin(a), z, 0.53, tint, accent, a - PI / 2);
      }
    }
    finish();
  });
  const stars = new THREE.BufferGeometry();
  stars.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  stars.setAttribute('tint', new THREE.Float32BufferAttribute(rgb, 3));
  stars.setAttribute('size', new THREE.Float32BufferAttribute(sizes, 1));
  root.add(
    new THREE.Points(
      stars,
      new THREE.ShaderMaterial({
        uniforms: { clock, height: { value: 1 } },
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        vertexShader: `
      uniform float clock,height;
      attribute float size;attribute vec3 tint;
      varying vec3 hue;
      void main(){
        vec4 e=modelViewMatrix*vec4(position,1.);
        gl_Position=projectionMatrix*e;
        float d=length(e.xyz);
        gl_PointSize=clamp(height*size*projectionMatrix[1][1]/max(.3,-2.*e.z),1.,190.);
        float glow=.86+.14*sin(clock*1.87+position.y*2.7+position.z);
        hue=tint*glow*(1.-smoothstep(12.,49.,d))*smoothstep(.15,1.3,d);
      }`,
        fragmentShader: `
      varying vec3 hue;
      void main(){
        float r=length(gl_PointCoord-.5);
        float soft=pow(max(0.,1.-2.*r),3.);
        float core=1.-smoothstep(.028,.105,r);
        gl_FragColor=vec4(hue*(.58*soft+core),1.);
      }`,
      }),
    ),
  );
  const points = root.children[root.children.length - 1];
  points.onBeforeRender = (renderer, scene, camera, geo, material) => {
    material.uniforms.height.value = renderer.getRenderTarget()?.height || renderer.domElement.height;
  };
  return points;
}
