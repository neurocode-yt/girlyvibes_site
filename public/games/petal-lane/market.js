function buildMarket(art, meadow) {
  const { ball, post, box, beam, shade, local, ring, detail } = art;
  const { plant, sprig } = meadow;
  const timber = 0xc08452,
    cream = 0xfff3da,
    trim = 0x995936;
  const rng = Art.random(618);
  const pi = Math.PI;
  const flag = new THREE.BufferGeometry();
  flag.setAttribute(
    'position',
    new THREE.Float32BufferAttribute([-0.28, 0, 0, 0.28, 0, 0, 0, -0.68, 0.08], 3),
  );
  flag.computeVertexNormals();
  const banners = [0xff9da4, 0xffd163, cream].map(
    (color) => new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide }),
  );
  for (const side of [-1, 1]) {
    const florist = side < 0;
    const x = side * 12.38,
      z = -29.6,
      turn = -side * 0.89;
    const pink = florist ? 0xff8296 : 0xffb729;
    function display(dx, y, dz, r, kind) {
      post(dx, y + r * 0.52, dz, r, r * 1.04, kind === 3 ? 0x98a5a0 : timber);
      for (const h of [0.12, 0.89]) ring(dx, y + h * r, dz, r, trim);
      if (florist) {
        const px = x + dx * Math.cos(turn) + dz * Math.sin(turn),
          pz = z + dz * Math.cos(turn) - dx * Math.sin(turn);
        plant(kind, px, y + r * 0.67, pz, 3.55 * r, 3.34 * r, turn);
      } else {
        for (let i = 0; i < 22; i++) {
          const a = i * 2.4,
            d = r * 0.79 * Math.sqrt(i / 22);
          ball(
            dx + Math.sin(a) * d,
            y + r * (1.68 - i * 0.034),
            dz + Math.cos(a) * d,
            r * 0.302,
            r * 0.293,
            r * 0.304,
            i % 2 ? 0xff8710 : 0xffad0a,
          );
        }
      }
    }
    local(x, 0, z, turn, () => {
      shade(0, 0, 8.1, 6.3);
      box(0, 0.096, 0, 5.65, 0.2, 3.94, trim);
      for (let j = -5; j <= 5; j++) box(j * 0.5, 0.214, 0, 0.48, 0.067, 3.88, timber);
      for (let i = -5; i <= 5; i++) box(i * 0.457, 1.86, -1.49, 0.445, 3.34, 0.17, timber);
      for (const dx of [-2.34, 2.34]) {
        for (const dz of [-1.5, 1.32]) {
          box(dx, 1.95, dz, 0.23, 3.83, 0.24, trim);
          box(dx, 0.51, dz, 0.36, 0.59, 0.36, cream);
          beam(dx, 2.57, dz, dx * 0.63, 3.38, dz, 0.089, timber);
        }
        for (let j = 0; j < 5; j++) box(dx, 0.37 + j * 0.235, 0, 0.16, 0.22, 3.09, timber);
      }
      for (const y of [1.45, 2.47]) {
        box(0, y, -1.14, 4.49, 0.14, 0.74, trim);
        for (let i = -2; i <= 2; i++) display(i * 0.84, y + 0.08, -1.15, 0.235, i % 2 ? 0 : 3);
      }
      box(0, 0.77, 1.29, 4.83, 1.14, 0.85, florist ? 0xf59897 : 0xffbb51);
      box(0, 0.8, 1.735, 4.43, 0.83, 0.09, cream);
      box(0, 1.38, 1.25, 5.13, 0.17, 1.24, timber);
      for (const dx of [-1.79, -0.9, 0.9, 1.79]) {
        display(dx, 1.47, 1.19, 0.324, dx < 0 ? 3 : 1);
        box(dx, 0.78, 1.8, 0.067, 0.84, 0.07, timber);
      }
      for (let i = -1; i <= 1; i++) {
        const dx = i * 0.224;
        beam(0, 0.51, 1.813, dx, 0.92, 1.813, 0.021, 0x67913d);
        ball(dx, 0.98, 1.813, 0.074, 0.118, 0.04, pink);
      }
      for (let i = -1; i <= 1; i += 2) {
        display(2.41 * i, 0.259, 1.56, 0.455, i > 0 ? 3 : 0);
        display(1.73 * i, 0, 2.2, 0.35, i > 0 ? 0 : 1);
      }
      for (const s of [-1, 1]) {
        box(0, 4, s * 1.11, 5.76, 0.19, 2.59, pink, s * 0.45);
        box(0, 3.47, s * 2.3, 5.86, 0.12, 0.15, trim);
        for (let i = -5; i <= 5; i++) {
          const color = i % 2 ? pink : cream;
          box(i * 0.521, 4.122, s * 1.14, 0.521, 0.08, 2.59, color, s * 0.45);
          box(i * 0.521, 3.45, s * 2.315, 0.52, 0.26, 0.092, color);
          ball(i * 0.521, 3.309, s * 2.316, 0.26, 0.261, 0.055, color);
        }
      }
      box(0, 4.706, 0, 5.95, 0.176, 0.22, trim);
      for (const dx of [-2.85, 2.85]) {
        post(dx, 4.78, 0, 0.063, 0.66, trim);
        ball(dx, 5.15, 0, 0.142, 0.142, 0.142, timber);
      }
      beam(-1.7, 3.11, 0.09, -1.7, 3.84, 0.09, 0.023, trim);
      post(-1.7, 3, 0.09, 0.15, 0.36, 0xffda66);
      for (const y of [2.81, 3.21]) post(-1.7, y, 0.09, 0.189, 0.06, trim);
      for (let i = 0; i < 8; i++) {
        const px = -2.79 + i * 0.42;
        const pz = 2.21 - i * 0.25;
        sprig(
          i % 2 ? 3 : 5,
          x + px * Math.cos(turn) + pz * Math.sin(turn),
          3.76 + i * 0.115,
          z - px * Math.sin(turn) + pz * Math.cos(turn),
          1.1,
          0.86,
          turn,
          0.18 * i,
        );
      }
    });
    // The striped eaves project beyond the base of the stall.
    Town.barrier(x, z, 5.47, 4.09, 0.22, 4.5, turn, { w: 2.87, d: 2.29, height: 4.95 });
    for (let i = 0; i < 7; i++)
      plant(i % 3 ? 0 : 3, x + side * (rng() * 4 - 1), 0, z + 3.68 + rng(), 1.04, 0.91);
    const endX = side * 6.75;
    Town.barrier(endX, -34, 0, 0, 0.09, 4.76);
    post(endX, 2.28, -34, 0.083, 4.56, timber);
    ball(endX, 4.62, -34, 0.136, 0.14, 0.136, 0xffc24e);
    function line(t) {
      return [x + (endX - x) * t, 4.53 - 3.29 * t * (1 - t), z + (-34 - z) * t];
    }
    for (let j = 0; j < 11; j++) {
      const p = line(j / 11),
        q = line((j + 1) / 11);
      beam(...p, ...q, 0.021, trim);
      detail(flag, banners[j % 3], ...line((j + 0.5) / 11), 0, -side * 0.69);
    }
  }
}

function buildPond(art, meadow) {
  const { clump, ball, detail } = art;
  const z = -29.8,
    rx = 5,
    rz = 4.1,
    pi = Math.PI,
    rng = Art.random(281);
  const time = { value: 0 };
  const water = new THREE.MeshBasicMaterial({ color: 0x49c4c6 });
  water.onBeforeCompile = (shader) => {
    shader.uniforms.waterTime = time;
    shader.fragmentShader =
      'uniform float waterTime; varying vec2 waterPos;\n' +
      shader.fragmentShader.replace(
        '#include <color_fragment>',
        `
      vec2 p=waterPos;
      float wave=sin(75.*p.y+1.5*sin(18.*p.x+waterTime)+waterTime*2.);
      float ripple=sin(61.*p.y-16.*p.x+1.9*sin(9.*p.x+waterTime*.73)-waterTime*1.6);
      float shoreline=smoothstep(.45,1.,length(p));
      diffuseColor.rgb*=mix(vec3(.07,.52,.55),vec3(.035,.24,.20),shoreline)
          + vec3(.10,.16,.15)*(.5+.25*(ripple+wave))+.43*smoothstep(1.72,2.,wave+ripple);
      `,
      );
    shader.vertexShader =
      'varying vec2 waterPos;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\n waterPos=position.xy;',
      );
  };
  const disc = detail(new THREE.CircleGeometry(1, 96), water, 0, 0.045, z, -pi / 2);
  disc.scale.set(rx, rz, 1);
  Town.barrier(0, z, 1.75, 0, 4.13, 6, 0, null);
  for (let i = 0; i < 48; i++) {
    const a = (2 * pi * i) / 48;
    const dx = rx * Math.sin(a),
      dz = rz * Math.cos(a);
    const r = 0.36 + rng() * 0.42;
    clump(
      dx,
      0.14,
      z + dz,
      r * 1.32,
      r * (0.41 + rng() * 0.58),
      r,
      [0xb7a595, 0xd7b397, 0x958d83, 0xbdafa7][i % 4],
      0,
      a,
    );
    if (i % 4 === 1) meadow.reeds(dx * 0.91, z + dz * 0.91, 1.06 + rng() * 0.48);
    if (i % 3 !== 0) meadow.plant(i % 2 ? 2 : 0, dx * 1.13, 0, z + dz * 1.16, 0.97, 0.76);
  }
  for (let i = 0; i < 21; i++) {
    const a = i * 2.399,
      r = 0.18 + 0.66 * rng();
    const x = Math.cos(a) * rx * r,
      pz = z + Math.sin(a) * rz * r;
    ball(x, 0.072, pz, 0.4, 0.035, 0.345, i % 2 ? 0xaaca52 : 0x68ae54);
    if (i % 3 !== 0) continue;
    for (let j = 0; j < 9; j++) {
      const f = (j * 2 * pi) / 9;
      ball(
        x + 0.13 * Math.sin(f),
        0.15,
        pz + 0.13 * Math.cos(f),
        0.078,
        0.079,
        0.148,
        j % 2 ? 0xff81b2 : 0xffc9dd,
        -0.51,
        f,
      );
    }
    ball(x, 0.181, pz, 0.112, 0.068, 0.112, 0xffbf2d);
  }
  const moonlight = new THREE.Color(0x8384d8);
  return (t, night) => {
    time.value = t;
    water.color.set(0xffffff).lerp(moonlight, night);
  };
}
