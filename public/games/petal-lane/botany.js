// Each species shares one set of vertices. Build the leaves and petals along curved
// profiles, with a raised central fold and different colours at the edges.
function flowerGeometry(kind) {
  const pos = [],
    colors = [],
    indices = [],
    far = [];
  const pi = Math.PI,
    tau = 2 * pi,
    rng = Art.random(3579 + kind);
  const tulip = kind === 1,
    rose = kind === 3,
    lavender = kind === 4,
    sunflower = kind === 5;
  const color = new THREE.Color(),
    edge = new THREE.Color();
  function vertex(x, y, z, paint, light = 1, highlight = paint, f = 0) {
    pos.push(x, y, z);
    color.set(paint).lerp(edge.set(highlight), f).multiplyScalar(light);
    colors.push(color.r, color.g, color.b);
  }
  function join(row, col, stride) {
    if (!row || !col) return;
    const n = pos.length / 3 - 1;
    indices.push(n - stride - 1, n - stride, n, n - stride - 1, n, n - 1);
  }
  // A second index buffer keeps the same colours, silhouette and wind anchors
  // at a distance, skipping folds, stamens and small inner petals.
  function strip(stride, rows, cols) {
    const start = pos.length / 3;
    for (let i = 1; i < rows.length; i++) {
      const a = start + rows[i - 1] * stride;
      const b = start + rows[i] * stride;
      for (let j = 1; j < cols.length; j++) {
        const l = cols[j - 1], r = cols[j];
        far.push(a + l, a + r, b + r, a + l, b + r, b + l);
      }
    }
  }
  function shoot(x, y, z, a, length, width, height, arch, light) {
    const dx = Math.sin(a),
      dz = Math.cos(a);
    const rows = lavender ? 2 : 4;
    const v = pos.length / 3, mid = v + (rows / 2) * 3;
    far.push(v + 1, mid, mid + 2, mid, mid + 2, v + rows * 3 + 1);
    for (let j = 0; j <= rows; j++) {
      const t = j / rows;
      const w = width * (0.025 + Math.pow(Math.sin(pi * t), 0.72));
      const r = length * t;
      for (let side = -1; side <= 1; side++) {
        const u = w * side;
        const h = t * height + arch * Math.sin(pi * t * 0.94) + u * 0.17 - w * 0.34 * Math.abs(side);
        vertex(
          x + r * dx + u * dz,
          y + h,
          z + r * dz - u * dx,
          lavender ? 0x325d56 : 0x284913,
          (side === 0 ? 1.18 : side === 1 ? 0.87 : 0.66) * light,
          lavender ? 0xa9c7af : rose ? 0x8ac558 : 0xb6d957,
          t * 0.89,
        );
        join(j, side + 1, 3);
      }
    }
  }
  function stem(x, h, z, r) {
    strip(5, [0, 2], [0, 2]);
    strip(5, [0, 2], [1, 3]);
    for (let j = 0; j <= 2; j++) {
      const f = j * 0.5;
      for (let i = 0; i <= 4; i++) {
        const a = (i * pi) / 2,
          t = 0.63 + f * 0.37;
        vertex(
          x * t + r * Math.sin(a),
          f * h - 0.012 * (1 - f),
          z * t + r * Math.cos(a),
          0x41751e,
          0.78 + 0.23 * Math.sin(a),
          0x95bd43,
          f,
        );
        join(j, i, 5);
      }
    }
  }
  // A local, inclined flower head. The normal leans outward from the plant.
  function bloom(x, y, z, azimuth, tilt, radius) {
    const sa = Math.sin(azimuth),
      ca = Math.cos(azimuth),
      sn = Math.sin(tilt),
      cs = Math.cos(tilt);
    function petalPoint(angle, r, w, h, paint, light, accent = paint, f = 0) {
      const side = (r * Math.sin(angle) + w * Math.cos(angle)) * radius;
      const out = (r * Math.cos(angle) - w * Math.sin(angle)) * radius;
      const forward = out * cs + h * sn * radius;
      vertex(
        x + side * ca + forward * sa,
        y + (h * cs * radius - out * sn) * (sunflower ? 0.55 : 1.18),
        z - side * sa + forward * ca,
        paint,
        light,
        accent,
        f,
      );
    }
    function heart(radius, height, paint, accent, segments) {
      const rim = pos.length / 3, tip = rim + 3 * (segments + 1);
      for (let k = 0; k < segments; k++) far.push(rim + k, rim + k + 1, tip);
      for (let i = 0; i < 4; i++) {
        const t = i / 3;
        for (let k = 0; k <= segments; k++) {
          const a = (tau * k) / segments;
          petalPoint(
            a,
            radius * Math.cos(t * pi * 0.5),
            0,
            height * Math.sin(t * pi * 0.5),
            paint,
            0.8 + 0.19 * rng(),
            accent,
            Math.sqrt(t),
          );
          join(i, k, segments + 1);
        }
      }
    }
    if (tulip || rose) {
      // Nested cups: tulip lobes turn in at the rim. Rose petals spiral
      // around a tight bud and turn back towards the outside.
      const layers = rose ? 4 : 2;
      const base = rose ? 0xbb174f : 0xde144d;
      const hue = rose ? 0xff5b8b : 0xff527e;
      for (let layer = 0; layer < layers; layer++) {
        const n = rose ? 6 - layer : 3;
        const size = rose ? 1 - layer * 0.232 : 1 - layer * 0.24;
        for (let k = 0; k < n; k++) {
          const a = (k * tau) / n + layer * 1.03;
          const light = (0.85 + 0.18 * rng()) * (1 - layer * 0.056);
          const lift = rng() * 0.14;
          const segments = rose ? 3 : 4;
          if (layer < 2) strip(segments + 1, [0, 2, 4], [0, 2, segments]);
          for (let j = 0; j <= 4; j++) {
            const t = j / 4;
            for (let col = 0; col <= segments; col++) {
              const l = (2 * col) / segments - 1;
              const off = l * l;
              const tip = t * (1 - off * 0.16);
              const width = rose ? 0.77 : 1.24;
              const angle =
                a + l * width * (0.32 + 0.68 * Math.sin(0.18 + tip * 2.3)) + (rose ? 0.53 * t : 0);
              const r =
                size *
                (rose
                  ? 0.08 + 0.83 * Math.pow(tip, 0.66) + 0.089 * l * t
                  : 0.13 + 0.77 * Math.sin(tip * 2.16) + 0.048 * t);
              const h =
                (rose ? 0.92 + 0.18 * layer : 1.55 + 0.16 * layer) * tip +
                lift * t -
                (rose ? 0.26 * t ** 4 : 0);
              const rim = j === 4;
              petalPoint(
                angle,
                r,
                0,
                h,
                rim ? hue : base,
                light * (1 - 0.2 * off + 0.12 * Math.sin(a + l)),
                rim ? 0xffdbbe : hue,
                rim ? (rose ? 0.47 : 0.59) : t,
              );
              join(j, col, segments + 1);
            }
          }
        }
      }
      heart(rose ? 0.2 : 0.32, rose ? 1.36 : 0.72, base, rose ? 0xff95a2 : 0xffbc43, 7);
      return;
    }
    const n = sunflower ? 27 : kind === 0 ? 11 : 6;
    const white = kind === 0;
    for (let i = 0; i < n; i++) {
      const angle = (i * tau) / n,
        length = 0.86 + 0.18 * rng();
      const light = 0.87 + 0.2 * rng(),
        curl = 0.08 + 0.31 * rng();
      const v = pos.length / 3;
      far.push(v + 1, v + 6, v + 8, v + 6, v + 8, v + 10);
      for (let j = 0; j <= 3; j++) {
        const t = j / 3,
          r = 0.17 + (length - 0.17) * t;
        for (let k = -1; k <= 1; k++) {
          const side = Math.abs(k);
          const w = (sunflower ? 0.116 : white ? 0.175 : 0.37) * (0.14 + 0.86 * Math.sin(t * 2.73));
          const lift = curl * t * t + (sunflower ? 0.05 * (i % 2) : 0.09) * Math.sin(pi * t);
          petalPoint(
            angle,
            r - 0.07 * t * side,
            w * k,
            lift + 0.045 * side,
            white ? 0xffd578 : 0xf57b04,
            light * (1 - 0.08 * side),
            white ? 0xfffef5 : 0xffe544,
            Math.min(1, t * 1.8),
          );
          join(j, k + 1, 3);
        }
      }
    }
    if (sunflower) {
      heart(0.46, 0.27, 0x642c28, 0xb96a1f, 16);
      for (let i = 1; i < 83; i++) {
        const t = Math.sqrt(i / 83),
          r = t * 0.415;
        const a = i * 2.4,
          h = 0.28 * Math.sqrt(1 - (r / 0.46) ** 2);
        for (const [u, v] of [
          [-0.029, 0],
          [0.029, 0],
          [0, 0.063],
        ])
          petalPoint(a, r + v, u, h + 0.02, t > 0.86 ? 0xffaf24 : 0x612b19, 0.63 + rng() * 0.7);
        const n = pos.length / 3;
        indices.push(n - 3, n - 2, n - 1);
      }
    } else heart(0.32, 0.22, 0xed790c, 0xffda29, 9);
  }
  function spike(x, y, z, a) {
    strip(18, [0, 3, 6], [6, 7, 9, 11]);
    const tint = [0x8453bf, 0x7b58c5, 0x9e6ddb][Math.floor(rng() * 3)];
    for (let i = 0; i < 8; i++) {
      const t = i / 8,
        r = 0.091 * (1 - 0.68 * t);
      for (let row = 0; row < 3; row++) {
        for (let j = 0; j <= 5; j++) {
          const b = (j * tau) / 5 + i * 2.4;
          const w = r * (row === 1 ? 1 : 0.41);
          vertex(
            x * (1 + 0.21 * t) + w * Math.sin(b),
            y + 0.33 * t + row * 0.034,
            z * (1 + 0.21 * t) + w * Math.cos(b),
            row ? tint : 0x51358a,
            0.74 + 0.36 * rng(),
            0xe4ceff,
            (row === 2 ? 0.44 : 0) + t * 0.31,
          );
          join(row, j, 6);
        }
      }
    }
  }
  // A fern has arched stems, with tapering pairs of folded leaflets.
  if (kind === 6)
    for (let i = 0; i < 8; i++) {
      const a = i * 2.4,
        dx = Math.sin(a),
        dz = Math.cos(a);
      const r = 0.44 + rng() * 0.5,
        height = 0.27 + 0.57 * rng();
      const arc = (t) => height * t + 0.39 * Math.sin(t * pi);
      for (let j = 0; j <= 10; j++) {
        const t = 0.1 * j;
        for (const side of [-1, 1]) {
          vertex(
            dx * t * r + dz * 0.012 * side,
            arc(t),
            dz * t * r - dx * 0.012 * side,
            0x416327,
            1,
            0xb6d65e,
            t,
          );
          join(j, side + 1, 2);
        }
      }
      for (let j = 2; j <= 9; j++)
        for (const side of [-1, 1]) {
          const t = 0.1 * j,
            w = 0.085 * (1 - t * 0.72),
            len = 0.2 * (1 - 0.72 * t);
          const n = pos.length / 3;
          for (const [across, along, h, light] of [
            [0, 0, 0, 0.58],
            [0.49, 0.2, 0.029, 1.04],
            [0.53, 1.25, -0.013, 0.71],
            [1, 1.86, -0.017, 1.42],
          ]) {
            const u = t * r + along * w,
              v = side * across * len;
            vertex(dx * u + dz * v, arc(t) + h, dz * u - dx * v, 0x27592d, light, 0x9bd353, t * 0.88);
          }
          indices.push(n, n + 1, n + 2, n + 1, n + 2, n + 3);
        }
    }
  // Low spring flowers grow in loose groups between the larger beds.
  if (kind === 7)
    for (let i = 0; i < 8; i++) {
      const a = i * 2.4,
        r = rng() * 0.69;
      const x = Math.sin(a) * r,
        z = Math.cos(a) * r,
        h = 0.19 + rng() * 0.22;
      let n = pos.length / 3;
      vertex(x - 0.016, 0, z, 0x4b7621);
      vertex(x + 0.016, 0, z, 0x4b7621);
      vertex(x, h, z, 0x84b441);
      indices.push(n, n + 1, n + 2);
      const tint = [0xfff9d6, 0xffd531, 0xffdaed, 0xc59fff][i % 4];
      n = pos.length / 3;
      vertex(x, h, z, 0xffad11);
      for (let k = 0; k <= 10; k++) {
        const b = a + (k * pi) / 5,
          l = k % 2 ? 0.072 : 0.037;
        vertex(
          x + l * Math.cos(b),
          h + 0.37 * l + 0.54 * l * Math.sin(b + a),
          z + l * Math.sin(b),
          tint,
        );
        if (k) indices.push(n, n + k, n + k + 1);
      }
    }
  const count = [5, 5, 6, 4, 8, 1, 0, 0][kind];
  for (let n = 0; n < count; n++) {
    const a = n * 2.4 + 0.34 * rng(),
      r = n === 0 ? 0 : 0.24 + rng() * 0.085;
    const x = r * Math.sin(a),
      z = r * Math.cos(a);
    const h = sunflower
      ? 1
      : lavender
        ? 0.38 + 0.29 * rng()
        : (tulip ? 0.68 : rose ? 0.64 : 0.8) - (n ? 0.06 + 0.27 * rng() : 0);
    stem(x, h, z, sunflower ? 0.025 : 0.012);
    const leaves = sunflower ? 7 : tulip ? 4 : 5;
    for (let j = 0; j < leaves; j++) {
      const f = j / leaves;
      const level = f * h * (sunflower ? 0.85 : tulip ? 0.37 : 0.69);
      const u = 0.63 + (0.37 * level) / h;
      const length = (sunflower ? 0.59 : lavender ? 0.2 : 0.19) * (0.71 + 0.63 * rng());
      const height = sunflower ? 0.025 : tulip ? 0.39 : lavender ? 0.23 : 0.11;
      shoot(
        x * u,
        level,
        z * u,
        a + j * 2.4,
        length,
        sunflower ? 0.165 : lavender ? 0.027 : 0.072,
        height * (0.59 + 0.81 * rng()),
        tulip ? 0.16 : 0.11,
        0.78 + 0.24 * rng(),
      );
    }
    if (lavender) spike(x, h, z, a);
    else {
      const tilt = sunflower ? 1.29 : tulip ? 0.13 + 0.26 * rng() : n === 0 ? 0.2 : 0.49 + 0.54 * rng();
      bloom(x, h, z, a, tilt, [0.166, 0.14, 0.136, 0.187, 0, 0.5][kind] * (0.87 + 0.22 * rng()));
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  g.setIndex(indices);
  if (!far.length) return [g];
  const simpler = new THREE.BufferGeometry();
  simpler.setAttribute('position', g.attributes.position);
  simpler.setAttribute('color', g.attributes.color);
  simpler.setIndex(far);
  return [g, simpler];
}

// Neighbourhood lookup keeps the thousands of distant plantings out of the
// frame loop. Only visible flower beds write to the shared instance buffers.
function buildBotany(scene, wind) {
  const material = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide });
  material.onBeforeCompile = (shader) => {
    shader.uniforms.wind = wind;
    shader.vertexShader =
      'uniform float wind;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `
      #include <begin_vertex>
      vec3 base=instanceMatrix[3].xyz;
      float phase=dot(base.xz,vec2(.68,.43));
      float gust=sin(wind*1.65+phase)+.38*sin(wind*2.9+base.x);
      transformed.x+=.053*position.y*position.y*gust;
      transformed.z+=.026*position.y*position.y*cos(phase+wind);
      vColor.rgb*=vec3(1.+.08*cos(phase),.94+.1*sin(phase*3.),1.+.18*sin(base.z*3.));
    `,
      );
  };
  const beds = new Map(),
    obj = new THREE.Object3D();
  // Size each shared buffer from the map itself. Dense views can contain
  // more than 1,024 instances of the same species.
  const counts = new Uint32Array(8);
  const batches = [];
  const species = [];
  function finish() {
    for (let kind = 0; kind < counts.length; kind++) {
      species[kind] = flowerGeometry(kind).map((geometry) => {
        const mesh = new THREE.InstancedMesh(geometry, material, counts[kind]);
        mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
        mesh.frustumCulled = false;
        mesh.count = 0;
        scene.add(mesh);
        batches.push(mesh);
        return mesh;
      });
    }
  }
  function add(kind, x, y, z, w, h, yaw) {
    const key = Math.floor(x / 10) * 1024 + Math.floor(z / 10);
    if (!beds.has(key)) beds.set(key, []);
    const cell = beds.get(key);
    obj.position.set(x, y, z);
    counts[kind]++;
    obj.rotation.y = yaw;
    obj.scale.set(w, h, w);
    obj.updateMatrix();
    const r = Math.max(w, h);
    // Stagger the transition so a whole row never changes in one frame.
    const near = 9 + 6 * r + 1.5 * Math.cos(x * 3 + z);
    cell.push({ kind, x, y: y + h * 0.44, z, r, near2: near * near, matrix: obj.matrix.clone() });
  }
  const bounds = new THREE.Sphere(), fern = new THREE.Matrix4();
  function update(eye, frustum) {
    for (const mesh of batches) mesh.count = 0;
    const range = 68;
    for (let i = Math.floor((eye.x - range) / 10); i <= Math.floor((eye.x + range) / 10); i++) {
      for (let j = Math.floor((eye.z - range) / 10); j <= Math.floor((eye.z + range) / 10); j++) {
        const bed = beds.get(i * 1024 + j);
        if (!bed) continue;
        for (const { kind, x, y, z, r, near2, matrix } of bed) {
          const d2 = (x - eye.x) ** 2 + (y - eye.y) ** 2 + (z - eye.z) ** 2;
          const limit = kind === 6 ? 28 : range;
          if (d2 >= limit * limit) continue;
          bounds.center.set(x, y, z);
          bounds.radius = r;
          if (!frustum.intersectsSphere(bounds)) continue;
          const meshes = species[kind];
          const mesh = meshes[1] && d2 > near2 ? meshes[1] : meshes[0];
          // Retain the existing fade for non-flowering ground ferns only.
          if (kind === 6 && d2 > 20 * 20) {
            const size = 1 - THREE.MathUtils.smoothstep(Math.sqrt(d2), 20, 28);
            mesh.setMatrixAt(mesh.count++, fern.copy(matrix).scale(obj.scale.setScalar(size)));
          } else mesh.setMatrixAt(mesh.count++, matrix);
        }
      }
    }
    for (const mesh of batches) {
      if (!mesh.count) continue;
      const attr = mesh.instanceMatrix;
      attr.clearUpdateRanges();
      attr.addUpdateRange(0, 16 * mesh.count);
      attr.needsUpdate = true;
    }
  }
  return { add, finish, update };
}
