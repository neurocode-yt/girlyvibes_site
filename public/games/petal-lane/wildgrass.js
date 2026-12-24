// Only send visible four-metre tiles to the GPU. Each tile repeats a seeded
// planting pattern, so blades stay rooted through camera swings and travel.
function wildGrass(scene, wind, paths, region) {
  const random = Art.random(4768);
  const pos = [],
    colors = [],
    idx = [];
  for (let i = 0; i < 11; i++) {
    const a = i * 2.4,
      dx = Math.sin(a),
      dz = Math.cos(a);
    const r = 0.21 * random(),
      h = 0.1 + random() * 0.173,
      lean = h * (0.21 + 0.62 * random()),
      w = 0.009 + 0.007 * random();
    const tone = 0.74 + 0.5 * random();
    const n = pos.length / 3;
    for (const [t, side, light] of [
      [0, -1, 0.22],
      [0, 1, 0.31],
      [0.59, 0.57, 0.77],
      [1, 0, 1.44],
    ]) {
      const f = r + t * t * lean;
      pos.push(dx * f + dz * side * w, t * h - 0.01, dz * f - dx * side * w);
      colors.push(
        tone * light * (0.14 + 0.14 * t),
        tone * light * (0.38 + 0.14 * t),
        tone * light * 0.061,
      );
    }
    idx.push(n, n + 1, n + 2, n, n + 2, n + 3);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  g.setIndex(idx);
  const material = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide });
  material.onBeforeCompile = (shader) => {
    shader.uniforms.wind = wind;
    shader.uniforms.paths = { value: paths };
    shader.uniforms.region = { value: region };
    shader.vertexShader =
      'uniform sampler2D paths; uniform vec3 region; uniform float wind;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `
      vec2 base=instanceMatrix[3].xz;
      vec2 layers=texture2D(paths,(base+region.xy)/region.z).rg;
      float density=.72+.24*sin(dot(base,vec2(1.15,.34)))+.21*cos(base.y*1.42-base.x*.77);
      float height=(1.-smoothstep(.06,.37,layers.r))*(1.-step(.95,layers.g))
                  *(1.-smoothstep(8.,20.,distance(base,cameraPosition.xz)));
      vec3 transformed=position;
      transformed.y*=height*density;
      transformed.x+=position.y*position.y*.45*(sin(wind*1.91+dot(base,vec2(.88,.69)))+.35*sin(wind*3.+base.x));
      transformed.y-=.045*(1.-height);
      if(layers.g>.95 || base.y<${Valley.bounds.north.toFixed(1)})transformed=vec3(0.);
      vColor.rgb*=mix(vec3(1.),vec3(.42,.55,.74),layers.g);
    `,
      );
  };
  const perTile = 81;
  const field = new THREE.InstancedMesh(g, material, perTile * 11 * 11);
  field.frustumCulled = false;
  field.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  const obj = new THREE.Object3D();
  const tiles = Array.from({ length: 16 }, () => {
    const tile = new Float32Array(16 * perTile);
    for (let i = 0; i < perTile; i++) {
      obj.position.set((((i % 9) + random()) * 4) / 9, 0, ((Math.floor(i / 9) + random()) * 4) / 9);
      obj.scale.setScalar(0.65 + random() * 0.66);
      obj.rotation.y = random() * 6.28;
      obj.updateMatrix();
      obj.matrix.toArray(tile, 16 * i);
    }
    return tile;
  });
  scene.add(field);
  const box = new THREE.Box3();
  return (eye, frustum) => {
    const attr = field.instanceMatrix,
      data = attr.array;
    field.count = 0;
    const cx = Math.floor(eye.x / 4),
      cz = Math.floor(eye.z / 4);
    for (let i = cx - 5; i <= cx + 5; i++)
      for (let j = cz - 5; j <= cz + 5; j++) {
        const x = 4 * i,
          z = 4 * j;
        if ((x + 2 - eye.x) ** 2 + (z + 2 - eye.z) ** 2 > 23 ** 2) continue;
        box.min.set(x - 0.55, -0.05, z - 0.55);
        box.max.set(x + 4.55, 0.6, z + 4.55);
        if (!frustum.intersectsBox(box)) continue;
        const tile = tiles[(i & 3) + 4 * (j & 3)];
        const start = field.count * 16;
        data.set(tile, start);
        for (let k = start; k < start + tile.length; k += 16) {
          data[k + 12] += x;
          data[k + 14] += z;
        }
        field.count += perTile;
      }
    attr.clearUpdateRanges();
    if (field.count) {
      attr.addUpdateRange(0, 16 * field.count);
      attr.needsUpdate = true;
    }
  };
}
