function buildMeadow(scene, atlas, surfaces, shoots) {
  const rng = Art.random(4351),
    pi = Math.PI;
  const wind = { value: 0 };
  const ground = buildTerrain(scene, surfaces, wind);
  const { isPath } = ground;
  const botany = buildBotany(scene, wind);
  const vegetation = buildVegetation(scene, surfaces, atlas, shoots, wind, ground);
  const transform = new THREE.Object3D();
  // Pixel bounds, measured from the top left of each local texture sheet.
  const flowers = [
    [2, 7, 414, 376],
    [423, 7, 404, 376],
    [839, 7, 413, 376],
    [2, 390, 414, 401],
    [423, 390, 404, 401],
    [839, 390, 413, 401],
  ];
  const grass = [5, 633, 617, 604],
    rushes = [635, 589, 614, 651];
  function scatter(map, alphaTest, segments) {
    const patches = new Map();
    const material = new THREE.MeshBasicMaterial({
      map,
      side: THREE.DoubleSide,
      alphaTest,
      alphaToCoverage: true,
      vertexColors: true,
    });
    material.onBeforeCompile = (shader) => {
      shader.uniforms.wind = wind;
      if (map.premultiplyAlpha)
        shader.fragmentShader = shader.fragmentShader.replace(
          '#include <map_fragment>',
          `
        #include <map_fragment>
        diffuseColor.rgb/=pow(max(.35,diffuseColor.a),1.64);
      `,
        );
      shader.vertexShader =
        'attribute vec4 atlasRect; uniform float wind;\n' +
        shader.vertexShader
          .replace(
            '#include <uv_vertex>',
            '#include <uv_vertex>\n vMapUv=atlasRect.xy+uv*atlasRect.zw;',
          )
          .replace(
            '#include <begin_vertex>',
            `
          #include <begin_vertex>
          vec3 base=instanceMatrix[3].xyz;
          float breeze=sin(wind*1.65+dot(base.xz,vec2(.68,.43)))+.38*sin(wind*2.9+base.x);
          transformed.x+=.032*uv.y*uv.y*breeze;
        `,
          );
    };
    material.customProgramCacheKey = () => (map.premultiplyAlpha ? 'shoots' : 'flowers');
    function add(rect, x, y, z, w, h, yaw, roll = 0, tilt = 0, tint = 0xffffff) {
      transform.position.set(x, y, z);
      transform.scale.set(w, h, w * 0.65);
      transform.rotation.set(tilt, yaw, roll, 'YXZ');
      transform.updateMatrix();
      const key = Math.floor((x + 10) / 20) + ':' + Math.floor((z + 10) / 20);
      if (!patches.has(key)) patches.set(key, []);
      patches.get(key).push({ rect, matrix: transform.matrix.clone(), tint });
    }
    function finish() {
      for (const items of patches.values()) {
        const g = new THREE.PlaneGeometry(1, 1, 2, segments);
        const pos = g.attributes.position;
        const shades = [];

        for (let i = 0; i < pos.count; i++) {
          const x = pos.getX(i),
            y = pos.getY(i);
          pos.setZ(i, 0.1 - 0.42 * x * x - 0.26 * y * y);
          const light = 0.62 + 0.38 * THREE.MathUtils.smoothstep(y, -0.5, 0);
          shades.push(light, light, light);
        }
        g.setAttribute('color', new THREE.Float32BufferAttribute(shades, 3));
        const uv = new Float32Array(items.length * 4);
        const mesh = new THREE.InstancedMesh(g, material, items.length);
        items.forEach(({ rect, matrix, tint }, i) => {
          const [x, y, w, h] = rect;
          uv.set(
            [
              x / map.image.width,
              1 - (y + h) / map.image.height,
              w / map.image.width,
              h / map.image.height,
            ],
            i * 4,
          );
          mesh.setMatrixAt(i, matrix);
          mesh.setColorAt(i, new THREE.Color(tint));
        });
        g.setAttribute('atlasRect', new THREE.InstancedBufferAttribute(uv, 4));
        mesh.userData.range = 51;
        scene.add(mesh);
      }
      patches.clear();
    }
    return { add, finish };
  }
  const blooms = scatter(atlas, 0.5, 2);
  const lawn = scatter(shoots, 0.22, 1);
  function sprig(kind, ...args) {
    blooms.add(flowers[kind], ...args);
  }
  // Filter after the countryside has made its seeded placement choices.
  function inEstate(x,z,margin) {
    const plot = Valley.house;
    if (!plot || z > plot.fork + margin) return false;
    if(Math.abs(x-plot.x-5.1)<2.65+margin && Math.abs(z-plot.gate-3.3)<2.45+margin)return true;
    return Math.abs(x-plot.x) < (z < plot.gate + margin ? 24 : 2.8) + margin;
  }
  function plant(kind, x, y, z, w, h = w, angle = rng() * pi) {
    if (inEstate(x,z,.6)) return;
    if (y < 0.15) ground.shade(x + 0.06 * h, z - 0.05 * h, 0.69 * w, 0.66);
    // Garden beds always use their sculpted models. Decorative atlas-only
    // plants are distinct from the lavender and sunflower field crops.
    if (kind < 4) return botany.add(kind, x, y, z, w, h, angle);
    sprig(kind, x, y + h * 0.44, z, w, h, angle, 0, -0.14);
    sprig(kind, x, y + h * 0.44, z, w, h, angle + pi / 2, 0, 0.16);
  }
  function crop(kind, x, z, w, h, angle) {
    ground.shade(x, z, w * 0.82, 0.78);
    botany.add(kind, x, 0, z, w, h, angle);
  }
  const understory = Art.random(25132);
  function tree(x, z, size, cherry, street, species, fruit) {
    if (inEstate(x,z,1.1)) return;
    vegetation.tree(x, z, size, cherry, street, species, fruit);
    if (street) return;
    const count = species === 'spruce' ? 7 : 3;
    const start = understory() * 2 * pi;
    for (let j = 0; j < count; j++) {
      const a = start + j * 2.4,
        r = (0.81 + understory() * 1.2) * size;
      const px = x + r * Math.sin(a),
        pz = z + r * Math.cos(a);
      if (!ground.canGrow(px, pz, 0.48)) continue;
      const scale = 0.49 + understory() * 0.56;
      botany.add(6, px, 0, pz, scale, scale * 0.87, a);
      ground.shade(px, pz, 0.72 * scale, 0.54);
    }
  }
  function wildflowers(x, z) {
    if (!ground.canGrow(x, z, 0.94)) return;
    botany.add(
      7,
      x,
      0,
      z,
      0.83 + 0.64 * understory(),
      0.74 + 0.48 * understory(),
      understory() * pi * 2,
    );
  }
  function windowBox(art, x, y, z, width) {
    const count = Math.ceil(width / 0.49);
    for (let i = 0; i < count; i++) {
      const p = art.point(x + width * ((i + 0.5) / count - 0.5), y, z);
      plant(i % 2 ? 0 : 3, p.x, p.y, p.z, 0.73, 0.46 + rng() * 0.26);
    }
  }
  function reeds(x, z, h) {
    const a = rng() * pi;
    for (let j = 0; j < 3; j++)
      lawn.add(
        j === 2 ? grass : rushes,
        x,
        0.038 + h * 0.46,
        z,
        h * 0.91,
        h,
        a + j * 1.09,
        0.09 * j - 0.09,
        0.04,
      );
  }
  const tufts = new Map();
  function grassTuft(x, z, height, angle) {
    const cell = Math.floor(x / 10) + ':' + Math.floor(z / 10);
    if (!tufts.has(cell)) tufts.set(cell, { blades: [], colors: [] });
    const { blades, colors } = tufts.get(cell);
    const green = 0.67 + rng() * 0.55;
    for (let k = 0; k < 9; k++) {
      const a = angle + 2.4 * k;
      const dx = Math.cos(a),
        dz = Math.sin(a);
      const h = height * (0.57 + rng() * 0.45),
        lean = h * (0.19 + rng() * 0.51);
      const w = 0.005 + rng() * 0.008;
      const px = x + dx * rng() * 0.14,
        pz = z + dz * rng() * 0.14;
      const mx = px + dx * lean * 0.33,
        mz = pz + dz * lean * 0.33;
      const tx = px + dx * lean,
        tz = pz + dz * lean;
      blades.push(
        px - w * dz,
        -0.012,
        pz + w * dx,
        px + w * dz,
        -0.012,
        pz - w * dx,
        mx + w * dz * 0.53,
        h * 0.64,
        mz - w * dx * 0.53,
        tx,
        h,
        tz,
      );
      const light = green * (0.76 + rng() * 0.49);
      for (const f of [0.24, 0.32, 0.81, 1.36])
        colors.push(0.31 * light * f, 0.51 * light * f, 0.048 * light * f);
    }
  }
  function finishGrass() {
    const material = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide });
    material.onBeforeCompile = (shader) => {
      shader.uniforms.wind = wind;
      shader.vertexShader =
        'uniform float wind;\n' +
        shader.vertexShader.replace(
          '#include <begin_vertex>',
          `
        #include <begin_vertex>
        transformed.y-=.42*smoothstep(13.,24.,distance(cameraPosition,position));
        transformed.x+=position.y*position.y*.41*sin(1.93*wind+position.x+position.z*.8);
      `,
        );
    };
    for (const { blades, colors } of tufts.values()) {
      const index = [];
      for (let i = 0; i < blades.length / 3; i += 4) index.push(i, i + 1, i + 2, i, i + 2, i + 3);
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(blades, 3));
      g.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
      g.setIndex(index);
      g.computeBoundingSphere();
      const mesh = new THREE.Mesh(g, material);
      mesh.userData.range = 24;
      scene.add(mesh);
    }
    tufts.clear();
  }
  // Higher, denser stands fringe the dirt paths. Keep the pond and walking lines clear.
  for (let i = 0; i < 13600; i++) {
    const x = 48 * rng() - 24,
      z = -10 - rng() * 38;
    if (isPath(x, z) || Math.hypot(x, (z + 29.8) * 1.23) < 5) continue;
    const border =
      isPath(x + 0.48, z) || isPath(x - 0.48, z) || isPath(x, z - 0.48) || isPath(x, z + 0.48);
    const h = 0.112 + rng() * 0.17 + 0.05 * Math.sin(x * 3.1 + z * 0.66);
    grassTuft(x, z, h, rng() * pi);
    if (border) grassTuft(x + 0.078, z + 0.084, h * 1.23, rng() * pi);
    if ((border && rng() < 0.28) || rng() < 0.057) {
      const kind = rng() < 0.57 ? 0 : rng() < 0.65 ? 2 : 1;
      const w = 0.4 + rng() * 0.59;
      plant(kind, x, -0.015, z, w, w * (kind === 1 ? 0.96 : 0.69));
    }
  }
  function finish() {
    // Distribute fine grass along the new tracks in small, independently culled patches.
    for (const { points, width } of Valley.roads.slice(0, Valley.townRoads)) {
      for (let i = 1; i < points.length; i++) {
        const p = points[i];
        if (Math.abs(p.x) < 24 && p.z < 37 && p.z > -47) continue;
        const angle = Math.atan2(p.z - points[i - 1].z, p.x - points[i - 1].x);
        for (let j = 0; j < 9; j++) {
          const offset = (width * 0.5 + rng() * 2.3) * (j % 2 ? 1 : -1);
          const x = p.x - offset * Math.sin(angle) + rng() * 0.42;
          const z = p.z + offset * Math.cos(angle) + rng() * 0.42;
          if (!isPath(x, z)) grassTuft(x, z, 0.12 + rng() * 0.21, angle + j);
        }
      }
    }
    ground.finish();
    vegetation.finish();
    botany.finish();
    blooms.finish();
    lawn.finish();
    finishGrass();
  }
  const frustum = new THREE.Frustum(),
    projection = new THREE.Matrix4();
  function update(time, camera) {
    wind.value = time;
    camera.updateMatrixWorld();
    frustum.setFromProjectionMatrix(
      projection.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse),
    );
    ground.update(camera.position, frustum);
    botany.update(camera.position, frustum);
  }
  return {
    plant,
    crop,
    wildflowers,
    sprig,
    reeds,
    windowBox,
    isPath,
    mow: ground.mow,
    soil: ground.material,
    tree,
    hedge: vegetation.hedge,
    finish,
    update,
  };
}
