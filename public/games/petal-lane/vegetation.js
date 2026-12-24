// Leaf color and coverage are baked into the lossless foliage sheet.
function foliageTexture(sheet) {
  const { width, height } = sheet.image;
  const map = Art.texture(width, height, ctx => ctx.drawImage(sheet.image, 0, 0));
  sheet.image.close?.();
  map.anisotropy = 2;
  map.premultiplyAlpha = true;
  return map;
}

// A tree is a tapered, branching frame with layered crowns at the ends of its limbs.
function buildVegetation(scene, surfaces, flowers, shoots, wind, ground) {
  const rng = Art.random(7377);
  const spruce = createSpruce(scene, wind);
  const tau = Math.PI * 2;
  const wood = new Map(),
    crowns = new Map();

  const transform = new THREE.Object3D();
  const cell = (x, z) => Math.floor((x + 11) / 22) + ':' + Math.floor((z + 9) / 22);
  const barkMap = Art.texture(512, 512, (ctx) =>
    ctx.drawImage(surfaces.image, 635, 6, 611, 613, 0, 0, 512, 512),
  );
  barkMap.wrapS = barkMap.wrapT = THREE.MirroredRepeatWrapping;
  const bark = new THREE.MeshLambertMaterial({ map: barkMap, color: 0xffeee4 });
  // Keep grain aligned with the arc length of each limb, even at a fork.
  function branch(points, radii, sides) {
    const key = cell(points[0].x, points[0].z);
    if (!wood.has(key)) wood.set(key, { pos: [], uv: [], index: [] });
    const { pos, uv, index } = wood.get(key);
    const tangent = new THREE.Vector3(),
      along = new THREE.Vector3(1, 0, 0),
      across = new THREE.Vector3(),
      p = new THREE.Vector3();
    const u = rng(),
      v = rng();
    let distance = 0;
    for (let i = 0; i < points.length; i++) {
      const center = points[i];
      if (i) distance += center.distanceTo(points[i - 1]);
      tangent.subVectors(points[i + 1] || center, points[i - 1] || center).normalize();
      across.crossVectors(tangent, along).normalize();
      along.crossVectors(across, tangent).normalize();
      for (let j = 0; j <= sides; j++) {
        const a = (tau * j) / sides;
        const radius =
          radii[i] * (1 + 0.081 * Math.cos(5 * a + v * 6) + 0.038 * Math.sin(3 * a + i * 0.8));
        p.copy(center)
          .addScaledVector(along, Math.cos(a) * radius)
          .addScaledVector(across, Math.sin(a) * radius);
        const n = pos.length / 3;
        pos.push(p.x, p.y, p.z);
        uv.push(u + (j / sides) * radii[0] * 3.3, v + distance * 0.74);
        if (i && j) index.push(n - sides - 2, n - sides - 1, n, n - sides - 2, n, n - 1);
      }
    }
  }

  // A dense textured interior catches the sun and casts shadows. Leaf sprays around
  // its surface curve away in different directions and have individually flexible tips.
  function crownGeometry(pink, detail = 1) {
    const geom = new THREE.IcosahedronGeometry(1, detail);
    const { position, uv } = geom.attributes;
    const color = [];
    for (let i = 0; i < position.count; i++) {
      const x = position.getX(i),
        y = position.getY(i),
        z = position.getZ(i);
      const r =
        (detail ? 0.74 : 0.87) +
        0.09 * Math.sin(5 * x + z * 3) * Math.cos(3 * y - 6 * z) +
        0.064 * Math.cos(6 * y + x * 3);
      position.setXYZ(i, x * r, y * r, z * r);
      const light = 1 + 0.4 * y;
      color.push(light, light, light);
      // Project every triangle onto its dominant plane, avoiding pinched pole UVs.
      const normal = geom.attributes.normal;
      const first = i - (i % 3);
      const axis = (k) =>
        Math.abs(
          normal.array[first * 3 + k] +
            normal.array[first * 3 + k + 3] +
            normal.array[first * 3 + k + 6],
        );
      const nx = axis(0),
        ny = axis(1),
        nz = axis(2);
      const u = nx > nz ? z : x;
      const v = ny > Math.max(nx, nz) ? (nx > nz ? x : z) : y;
      if (pink) uv.setXY(i, 0.83 + 0.125 * u, 0.2 + 0.113 * v);
      else uv.setXY(i, 0.5 + 0.5 * u, 0.5 + 0.5 * v);
    }
    geom.setAttribute('color', new THREE.Float32BufferAttribute(color, 3));
    return geom;
  }

  function leafGeometry(pink) {
    const position = [],
      uv = [],
      color = [],
      index = [],
      flex = [];
    const p = new THREE.Vector3(),
      rotation = new THREE.Euler();
    const roll = new THREE.Vector3(0, 0, 1);
    const count = 22;
    for (let i = 0; i < count; i++) {
      const a = i * 2.39996;
      const rise = 1 - (1.94 * (i + 0.5)) / count;
      const radial = Math.sqrt(1 - rise * rise);
      const origin = new THREE.Vector3(Math.sin(a) * radial, rise, Math.cos(a) * radial);
      origin.multiplyScalar(0.738 + rng() * 0.293);
      const length = 0.79 + rng() * 0.54;
      const twist = (rng() - 0.5) * 2.4;
      rotation.set(-Math.asin(rise) + 0.19 * Math.cos(i * 5.7), a + 0.32 * Math.sin(i * 2), 0, 'YXZ');
      const shade = (0.92 + 0.45 * rise) * (0.76 + 0.34 * rng());
      for (let row = 0; row <= 2; row++) {
        for (let j = 0; j <= 1; j++) {
          const t = row / 2,
            w = j - 0.5;
          p.set(w * 1.12, t - 0.39, 0.09 * t - 0.42 * (t - 0.53) ** 2);
          p.multiplyScalar(length).applyAxisAngle(roll, twist).applyEuler(rotation).add(origin);
          const n = position.length / 3;
          position.push(p.x, p.y, p.z);
          uv.push((pink ? 0.505 : 0.004) + 0.49 * (w + 0.5), 0.532 + 0.466 * t);
          flex.push(t * t);
          const light = shade * (0.64 + 0.52 * t);
          color.push(light * (0.88 + 0.14 * t), light, light * 1.04);
          if (row && j) index.push(n - 3, n - 2, n, n - 3, n, n - 1);
        }
      }
    }
    const geom = new THREE.BufferGeometry();
    geom.setAttribute('position', new THREE.Float32BufferAttribute(position, 3));
    geom.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    geom.setAttribute('color', new THREE.Float32BufferAttribute(color, 3));
    geom.setAttribute('flex', new THREE.Float32BufferAttribute(flex, 1));
    geom.setIndex(index);
    return geom;
  }
  const leafMat = new THREE.MeshBasicMaterial({
    map: shoots,
    vertexColors: true,
    side: THREE.DoubleSide,
    alphaTest: 0.47,
    alphaToCoverage: true,
  });
  leafMat.onBeforeCompile = (shader) => {
    shader.uniforms.wind = wind;
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <map_fragment>',
      `
      #include <map_fragment>
      diffuseColor.rgb/=max(.70,diffuseColor.a);
      diffuseColor.rgb*=mix(vec3(.68,.79,.83),vec3(1.),smoothstep(.48,.85,diffuseColor.a));
    `,
    );
    shader.vertexShader =
      'uniform float wind; attribute float flex;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `
      #include <begin_vertex>
      vec3 center=instanceMatrix[3].xyz;
      transformed *= 1. - smoothstep(48., 76., distance(center, cameraPosition));
      float wave=wind*1.46+dot(center.xz,vec2(.62,.29));
      transformed.xz+=flex*vec2(.038*sin(wave+position.y),.019*cos(wave*1.45+position.x));
    `,
      );
  };
  const leaves = [leafGeometry(false), leafGeometry(true)];
  // Carry the leafy silhouette past the detail switch, using every other
  // spray instead of leaving the inner crown exposed in the middle distance.
  const farLeaves = leaves.map((source) => {
    const g = source.clone(),
      index = [];
    for (let i = 0; i < source.index.count; i += 24) index.push(...source.index.array.slice(i, i + 12));
    return g.setIndex(index);
  });
  const cores = [crownGeometry(false), crownGeometry(true)];
  const distantCores = [crownGeometry(false, 0), crownGeometry(true, 0)];
  const leafMap = Art.texture(512, 512, (ctx) =>
    ctx.drawImage(surfaces.image, 632, 632, 614, 614, 0, 0, 512, 512),
  );
  leafMap.anisotropy = 1;
  const coreMaterials = [leafMap, flowers].map(
    (map) => new THREE.MeshLambertMaterial({ map, vertexColors: true }),
  );
  function crown(x, y, z, w, h, d, tint, pink = false) {
    transform.position.set(x, y, z);
    transform.scale.set(w, h, d);
    transform.rotation.set((rng() - 0.5) * 0.32, rng() * tau, (rng() - 0.5) * 0.3, 'YXZ');
    transform.updateMatrix();
    const key = cell(x, z) + ':' + pink;
    if (!crowns.has(key)) crowns.set(key, { species: Number(pink), items: [] });
    crowns.get(key).items.push({ matrix: transform.matrix.clone(), tint });
  }
  function hedge(x, y, z, w, h, d) {
    if (y < h * 1.45) ground.shade(x, z, w * 1.43, 0.77, d * 1.43);
    const tint = new THREE.Color().setRGB(0.51 + rng() * 0.44, 0.68 + rng() * 0.32, 0.84 + rng() * 0.47);
    if (z < -54) tint.multiply(new THREE.Color(0.48, 0.71, 1.18));
    crown(x, y, z, w, h, d, tint);
  }
  function tree(x, z, size, cherry = false, street = false, species = 'garden', fruit) {
    const pine = species === 'spruce';
    const woodland = species !== 'garden';
    const spread = street ? 0.81 : 1;
    ground.canopy(x, z, size * spread, pine);
    // Leave headroom beneath even the smaller flowering trees.
    const lift = Math.max(street ? 0.66 : 0, 3.65 - 2.65 * size);
    const lean = (rng() - 0.5) * 0.55,
      rotation = rng() * tau;
    const point = (dx, y, dz) =>
      new THREE.Vector3(
        x + dx * size,
        y * size + lift * Math.min(1, Math.max(0, y * 0.43)),
        z + dz * size,
      );
    const limb = (points, radii, sides) =>
      branch(
        points,
        radii.map((r) => r * size * (street ? 0.8 : 1)),
        sides,
      );
    const trunk = [
      point(0, -0.08, 0),
      point(0, 0.23, 0),
      point(-lean * 0.23, 0.86, 0.04),
      point(lean * 0.22, 1.6, 0.09),
      point(lean, 2.28, 0),
      point(lean - 0.16, 3.11, -0.09),
      point(lean, 4.12, 0.13),
      point(lean + 0.12, 5.48, 0.08),
    ];
    if (pine) {
      trunk[5] = point(lean * 0.37, 4.3, 0);
      trunk[6] = point(0, 7, 0);
      trunk[7] = point(0, 10.65, 0);
    }
    limb(trunk, [0.61, 0.46, 0.363, 0.325, 0.326, 0.257, 0.183, 0.059], 12);
    const tint = cherry
      ? new THREE.Color().setRGB(1.14, 0.83 + rng() * 0.24, 0.96 + rng() * 0.13)
      : new THREE.Color().setRGB(0.56 + rng() * 0.46, 0.84 + rng() * 0.23, 0.81 + rng() * 0.5);
    const rootSpread = street ? 0.46 : 1;
    for (let i = 0; i < 7; i++) {
      const a = rotation + (i * tau) / 7 + rng() * 0.34;
      const dx = Math.cos(a) * rootSpread,
        dz = Math.sin(a) * rootSpread;
      limb(
        [
          trunk[2],
          point(dx * 0.32, 0.28, dz * 0.32),
          point(dx * 0.69, 0.077, dz * 0.65),
          point(dx * 0.99, -0.069, dz * 0.9),
        ],
        [0.2, 0.19, 0.108, 0.025],
        6,
      );
    }
    Town.barrier(x, z, 0, 0, (street ? 0.31 : woodland ? 0.38 : 0.46) * size, street ? 4.5 : 6, 0, {
      canopy: (pine ? 3.35 : 4.2) * spread * size,
    });
    if (pine) {
      spruce.add(x, z, size);
      return;
    }
    for (let i = 0; i < 11; i++) {
      const a = rotation + i * 2.4 + rng() * 0.43,
        layer = i / 10;
      const reach = spread * (2.24 - 1.55 * layer * layer + rng() * 0.64);
      const y = 4.03 + 2.55 * layer + rng() * 0.91;
      const tip = (radius, height, angle) =>
        point(lean + Math.cos(angle) * radius, height, Math.sin(angle) * radius);
      const base = trunk[4 + Math.floor(i / 4)];
      const elbow = tip(reach * 0.48, y - 1.12, a + 0.22);
      const end = tip(reach, y, a);
      limb(
        [
          base,
          base
            .clone()
            .lerp(elbow, 0.5)
            .addScaledVector(new THREE.Vector3(0, 1, 0), -0.16 * size),
          elbow,
          tip(reach * 0.76, y - 0.73, a - 0.06),
          end,
        ],
        [0.19, 0.154, 0.132, 0.087, 0.038],
        7,
      );
      const fork = tip(reach * 0.92, y + 0.51, a + 0.48);
      limb([elbow, tip(reach * 0.71, y - 0.39, a + 0.59), fork], [0.102, 0.062, 0.019], 5);
      const r = size * spread * (1.04 + rng() * 0.48);
      if (fruit && i < 7) fruit(end, r, a, i);
      const light = 0.77 + layer * 0.44 - 0.096 * Math.cos(a);
      crown(end.x, end.y, end.z, r, r * 0.9, r * 0.95, tint.clone().multiplyScalar(light), cherry);
      crown(
        fork.x,
        fork.y,
        fork.z,
        r * 0.81,
        r * 0.89,
        r * 0.83,
        tint.clone().multiplyScalar(light + 0.08),
        cherry,
      );
    }
    const center = trunk[7];
    crown(
      center.x,
      center.y,
      center.z,
      1.75 * size * spread,
      1.51 * size,
      1.75 * size * spread,
      tint,
      cherry,
    );
  }
  function finish() {
    spruce.finish();
    for (const { pos, uv, index } of wood.values()) {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
      g.setIndex(index);
      g.computeVertexNormals();
      const mesh = new THREE.Mesh(g, bark);
      mesh.userData.range = 78;
      mesh.castShadow = mesh.receiveShadow = true;
      scene.add(mesh);
    }
    for (const { species, items } of crowns.values()) {
      const inner = new THREE.InstancedMesh(cores[species], coreMaterials[species], items.length);
      const outer = new THREE.InstancedMesh(leaves[species], leafMat, items.length);
      items.forEach(({ matrix, tint }, i) => {
        inner.setMatrixAt(i, matrix);
        inner.setColorAt(i, tint);
      });
      outer.instanceMatrix = inner.instanceMatrix;
      outer.instanceColor = inner.instanceColor;
      inner.castShadow = inner.receiveShadow = true;
      inner.userData.distant = distantCores[species];
      outer.userData.range = 76;
      outer.userData.distant = farLeaves[species];
      scene.add(inner, outer);
    }
    crowns.clear();
    wood.clear();
  }
  return { tree, hedge, finish };
}
