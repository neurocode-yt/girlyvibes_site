// Coordinates along the banks match Swimming.bank, including both springs.
function riverBanks(art, meadow) {
  const b = Swimming.pearl,
    rand = Art.random(9552);
  const { clump, ball, post, local } = art;
  function rock(x, z, i) {
    const edge = Swimming.bank(x, z);
    clump(x, 0.063, z, 0.76, 0.206, 0.72, [0xb19e94, 0xffdcc2, 0xa5ab9b, 0xdbbda3][i % 4]);
    if (i % 4 === 0 && Math.abs(z - b.z) > 3) {
      meadow.reeds(x + edge.nx * 0.67, z + edge.nz * 0.67, 1 + rand() * 0.77);
      meadow.plant(i % 3, x + edge.nx * 1.42, 0, z + edge.nz * 1.42, 1.54, 1.12);
    }
    if (i % 13 === 2) {
      x -= edge.nx * 1.4;
      z -= edge.nz * 1.4;
      post(x, 0.156, z, 0.53, 0.032, 0x559e5a);
      for (let k = 0; k < 9; k++)
        local(x, 0.21, z, k * 0.698, () =>
          ball(0, 0.09, 0.152, 0.092, 0.11, 0.224, k % 2 ? 0xffb1c6 : 0xfffaf0, -0.44),
        );
      ball(x, 0.345, z, 0.114, 0.085, 0.114, 0xffb52c);
    }
  }
  for (const side of [-1, 1]) {
    for (let j = 0; j <= b.span * 2; j++) {
      const z = j - b.span;
      rock(b.x + Swimming.bend(z) + b.w * side, b.z + z, j);
    }
    for (let j = 1; j < 56; j++) {
      const a = (Math.PI * j) / 56;
      rock(
        b.x + Swimming.bend(side * b.span) + b.w * Math.cos(a),
        b.z + side * (b.span + b.w * Math.sin(a)),
        j,
      );
    }
    for (let j = -16; j <= 16; j++) {
      const z = 11.9 * j;
      if (Math.abs(j) < 1 || (j === -7 && side === 1)) continue;
      const x = b.x + Swimming.bend(z) + side * (b.w + 4.8 + rand() * 2);
      meadow.tree(x, b.z + z, 1.13 + 0.37 * rand(), j % 3 === 0);
      for (let k = 0; k < 6; k++) meadow.plant(k % 3, x - side * 2, 0, b.z + z + k - 3, 1.29, 0.85);
    }
  }
  // A pearl shrine marks the family's home from the opposite bank.
  const x = b.x - b.w - 1.3;
  for (const k of [-1, 1]) {
    post(x, 1.64, b.z + 3 * k, 0.27, 3.3, 0xffdbbc);
    ball(x, 3.28, b.z + 3 * k, 0.43, 0.43, 0.43, 0xfff7cd);
  }
  for (let j = -12; j <= 12; j++) {
    const a = (j * Math.PI) / 24;
    ball(
      x,
      3.2 + 2.62 * Math.cos(a),
      b.z + 3 * Math.sin(a),
      0.46,
      0.46,
      0.46,
      j % 3 ? 0xf896b7 : 0xffc6af,
    );
  }
  art.heart(x + 0.4, 5.94, b.z, 1.22, 0xff4c7a, Math.PI / 2);
}

function riverSandHeight(x, z) {
  return -Swimming.floorDepth(z) - 0.27 + 0.13 * Math.sin(x * 2 + z) + 0.19 * Math.cos(z * 0.43);
}

// Both clouds drift vertically, so a single Z sort lets each frame
// submit one contiguous slice without moving particle data on the GPU.
function riverCloudRange(geometry, radius) {
  const pos = geometry.attributes.position;
  const order = Array.from({ length: pos.count }, (_, i) => i)
    .sort((a, b) => pos.getZ(a) - pos.getZ(b));
  for (const { array, itemSize } of Object.values(geometry.attributes)) {
    const source = array.slice();
    for (let i = 0; i < order.length; i++)
      for (let k = 0; k < itemSize; k++)
        array[i * itemSize + k] = source[order[i] * itemSize + k];
  }
  function lowerBound(z) {
    let lo = 0, hi = pos.count;
    while (lo < hi) {
      const mid = (lo + hi) >>> 1;
      if (pos.getZ(mid) < z) lo = mid + 1;
      else hi = mid;
    }
    return lo;
  }
  return z => {
    const start = lowerBound(z - radius);
    geometry.setDrawRange(start, lowerBound(z + radius) - start);
  };
}

function riverBed(root, clock) {
  const rand = Art.random(4242),
    art = Art.scenery(root);
  const { ball, clump, post, beam, put } = art;
  const b = Swimming.pearl;
  const lighting = grottoLighting();
  riverStone(root, clock, lighting);
  const geo = new THREE.PlaneGeometry(2 * (b.w + 6), 2 * b.h + 10, 96, 2 * b.h + 10);
  geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i),
      z = pos.getZ(i);
    pos.setY(i, riverSandHeight(x, z));
  }
  geo.computeVertexNormals();
  lighting.bake(geo, true);
  const sand = new THREE.MeshLambertMaterial({ color: 0xffe0a4, side: THREE.DoubleSide });
  sand.onBeforeCompile = (shader) => {
    shader.uniforms.clock = clock;
    shader.vertexShader =
      'attribute vec4 glowMap; varying vec4 spill; varying vec3 sandPos;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\nsandPos=position;spill=glowMap;',
      );
    shader.fragmentShader =
      'varying vec4 spill; varying vec3 sandPos;uniform float clock;\n' +
      shader.fragmentShader.replace(
        '#include <color_fragment>',
        `
   #include <color_fragment>
   vec2 p=sandPos.xz+sandPos.y*vec2(.48,.72);
   float a=sin(p.x*2.+sin(p.y*2.4+clock))+cos(p.y*2.8+.8*sin(p.x*1.7-clock*.83));
   float c=sin(p.x*4.2-clock*.68)+cos(p.y*4.7+clock*.78);
   float light=pow(max(0.,1.-abs(a+.38*c)),6.);
   float shadow=spill.a;
   float dark=smoothstep(8.,95.,-sandPos.y);
   vec3 hue=mix(vec3(.37,.84,.88),vec3(.034,.079,.24),dark);
   diffuseColor.rgb*=hue*(.78+.12*sin(p.x*14.+sin(p.y*4.)))+light*vec3(.52,1.1,1.)*(1.-.93*dark);
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.005,.038,.10)+diffuseColor.rgb*vec3(.095,.13,.39),shadow);
   float dunes=sin(6.5*p.x+1.3*sin(p.y*1.4)+.65*sin(p.x*2.+p.y));
   totalEmissiveRadiance+=spill.rgb*(.73+.13*dunes+.18*light);
   totalEmissiveRadiance+=shadow*vec3(.006,.028,.06)*(.8+.2*dunes);
   diffuseColor.rgb*=.94+.12*fract(sin(dot(floor(sandPos.xz*74.),vec2(12.753,7.94)))*1923.7);
   `,
      );
  };
  root.add(new THREE.Mesh(geo, sand));
  for (let j = 0; j < 610; j++) {
    const z = (2 * rand() - 1) * b.span,
      floor = -Swimming.floorDepth(z),
      side = j % 2 ? 1 : -1;
    const x = Swimming.bend(z) + side * (Swimming.tunnelAt(z, 1) ? b.w - 7 + rand() * 5 : 4.8 + rand() * (b.w - 7));
    clump(x, floor, z, 0.46 + rand(), 0.62 + rand(), 0.97, j % 2 ? 0x6a6699 : 0x547fa3);
    for (let i = -2; i <= 2; i++) {
      const h = 0.46 + rand() * 1.4;
      ball(
        x + 0.196 * i,
        floor + 0.15 + h * 0.54,
        z + 0.49,
        0.101,
        h * 0.71,
        0.116,
        i % 2 ? 0x38bb98 : 0x92d967,
        i * 0.267,
        0,
        i * 0.37,
      );
    }
    if (j % 3 === 0)
      for (let i = -2; i <= 2; i++) {
        const y = floor + 1.4 + rand();
        beam(x, floor + 0.1, z, x + i * 0.43, y, z + 0.28, 0.083, 0xff718c);
        ball(x + i * 0.43, y, z + 0.28, 0.102, 0.135, 0.107, 0xffc8a2);
      }
  }
  // Vary the submerged banks with outcrops, sea fans and pearl oysters.
  for (let i = 0; i < 2 * b.span; i++) {
    const z = i - b.span,
      floor = -Swimming.floorDepth(z),
      side = i % 2 ? 1 : -1;
    const x = Swimming.bend(z) + side * (b.w + 1.45);
    for (let k = 0; k < -floor / 3; k++) {
      clump(
        x,
        Math.min(-1.9, floor + 0.65 + k * 3),
        z,
        1.52 + rand() * 0.21,
        1.9 + rand() * 0.52,
        1.5 + rand(),
        [0x336c80, 0x536f96, 0x4f7790][(k + i) % 3],
        0.12 * rand(),
        0,
        0,
      );
    }
    if (i % 3 === 0) {
      const y = floor + 2 + rand() * (-floor - 4);
      for (let j = -3; j <= 3; j++) {
        const tip = z + j * 0.315;
        beam(x - side * 1.53, y, z, x - side * 1.98, y + 1.38 - 0.084 * j * j, tip, 0.055, 0xd0467d);
        for (const k of [-1, 1])
          beam(
            x - side * 1.98,
            y + 1.38 - 0.084 * j * j,
            tip,
            x - side * 2.09,
            y + 1.72 - 0.074 * j * j,
            tip + k * 0.14,
            0.041,
            0xff9182,
          );
      }
    }
    if (i % 5 === 1) {
      const u = x - side * (Swimming.tunnelAt(z, 1) ? 4.7 : 7 + rand() * 4);
      ball(u, floor + 0.09, z, 0.52, 0.18, 0.57, 0xc187de);
      ball(u, floor + 0.29, z, 0.37, 0.093, 0.438, 0xffc2d8);
      ball(u, floor + 0.46, z, 0.185, 0.185, 0.185, 0xfffce8);
      for (let j = -3; j <= 3; j++)
        ball(
          u + j * 0.12,
          floor + 0.54 - 0.031 * j * j,
          z - 0.367,
          0.12,
          0.48,
          0.096,
          0xffa4be,
          -j * 0.19,
          -0.4,
        );
    }
  }
  // A scalloped coral cottage with a ribbed shell roof, lit round windows,
  // pearl arch, sea fans and a trail of stepping stones.
  const cream = 0xffedc7,
    gold = 0xffab41;
  art.local(-8, -9, 0, Math.PI / 2, () => {
    clump(0, 0, 0, 5.1, 1.3, 4.1, 0x65699c);
    ball(0, 2.34, 0, 3.56, 2.91, 2.6, 0xf394ae);
    for (let i = -7; i <= 7; i++) {
      const a = i * 0.202;
      ball(
        3.45 * Math.sin(a),
        4.1 + 0.59 * Math.cos(a),
        0.14 + 2.1 * Math.cos(a),
        0.56,
        0.91,
        2.33,
        i % 2 ? 0xf06591 : 0xffa790,
        -a * 0.38,
        -0.37,
        a * 0.66,
      );
      ball(3.51 * Math.sin(a), 3.98, 1.35 + 2.13 * Math.cos(a), 0.194, 0.194, 0.194, cream);
    }
    for (let j = -4; j <= 4; j++)
      ball(
        j * 0.31,
        5.77 - 0.06 * j * j,
        -0.31,
        0.49,
        1.28,
        0.61,
        j % 2 ? 0xff94c2 : 0xffdbb7,
        -j * 0.236,
      );
    ball(0, 6.84, -0.18, 0.57, 0.57, 0.57, cream);
    ball(0, 2, 2.53, 1.13, 1.76, 0.29, 0x35406f);
    ball(0, 2, 2.63, 0.97, 1.56, 0.26, 0x894e80);
    for (let k = 0; k <= 18; k++) {
      const a = (Math.PI * k) / 18;
      ball(1.13 * Math.cos(a), 1.96 + 1.76 * Math.sin(a), 2.74, 0.139, 0.136, 0.129, cream);
    }
    ball(0.49, 2, 2.92, 0.14, 0.14, 0.14, gold);
    for (const side of [-1, 1]) {
      const x = side * 2.17;
      ball(x, 2.51, 2.09, 0.836, 0.836, 0.21, 0x40507d);
      ball(x, 2.51, 2.2, 0.687, 0.687, 0.183, 0xffda74);
      put('ring', x, 2.51, 2.39, 0.71, 0.71, 0.98, cream);
      beam(x - 0.66, 2.51, 2.41, x + 0.66, 2.51, 2.41, 0.045, cream);
      post(x, 2.51, 2.42, 0.052, 1.32, cream);
      for (let i = 0; i < 7; i++) {
        const a = i * 0.52;
        ball(
          side * 3.54 + Math.cos(a) * 0.56,
          1.17,
          1.66,
          0.22,
          1.21,
          0.23,
          i % 2 ? 0xd78afa : 0x52dbc6,
          a - 1.5,
        );
      }
      post(side * 1.75, 1.21, 4, 0.095, 2.5, 0x66478e);
      ball(side * 1.75, 2.58, 4, 0.323, 0.412, 0.323, 0xffda65);
    }
    for (let i = 0; i < 9; i++)
      clump(
        Math.sin(i * 0.86),
        0.64 - i * 0.072,
        3.32 + i * 0.93,
        1.1,
        0.28,
        0.65,
        i % 2 ? cream : 0xf1b6ac,
      );
  });
  const lights = riverLights(root, art, clock, lighting);
  art.finish();
  const points = [];
  const heights = [];
  for (let i = 0; i < 18000; i++) {
    const z = (rand() * 2 - 1) * (b.h - 3),
      h = Swimming.floorDepth(z);
    points.push(Swimming.bend(z) + (rand() * 2 - 1) * (b.w - 1), -rand() * h, z);
    heights.push(h);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('height', new THREE.Float32BufferAttribute(heights, 1));
  g.setAttribute('position', new THREE.Float32BufferAttribute(points, 3));
  root.add(
    new THREE.Points(
      g,
      new THREE.ShaderMaterial({
        uniforms: { clock },
        transparent: true,
        depthWrite: false,
        vertexShader: `attribute float height;uniform float clock;varying float glow;void main(){
     vec3 p=position;p.y=mod(p.y+clock*(.26+.13*sin(p.x)),height)-height;
     p.x+=.24*sin(p.z+clock);vec4 e=modelViewMatrix*vec4(p,1.);
     gl_Position=projectionMatrix*e;gl_PointSize=clamp(56./max(.1,-e.z),1.,18.);
     glow=smoothstep(1.,3.,-e.z)*(1.-smoothstep(10.,26.,-e.z))*(1.-smoothstep(28.,39.,length(e.xyz)));
   }`,
        fragmentShader: `varying float glow;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(.6,1.,1.,glow*.6*(1.-smoothstep(.01,.11,abs(d-.36))));}`,
      }),
    ),
  );
  const bubbles = riverCloudRange(g, 40);
  const glints = riverCloudRange(lights.geometry, 50);
  // Only submit submerged batches within the underwater fog range.
  const statics = root.children.filter((m) => m.isMesh);
  for (const m of statics) {
    if (m.isInstancedMesh) {
      m.computeBoundingSphere();
      m.userData.near = m.geometry;
    } else m.geometry.computeBoundingSphere();
  }
  const family = new THREE.Group(),
    viewer = new THREE.Vector3();
  root.add(family);
  const swim = riverFamily(family),
    pods = riverPods(root, clock),
    nettles = seaNettles(root, clock);
  return (s, eye) => {
    viewer.copy(eye).sub(root.parent.position);
    bubbles(viewer.z);
    glints(viewer.z);
    // One metre per indexed row. At 80 m the fog hides over 99.9% of the sand.
    const row = viewer.z - pos.getZ(0);
    const stride = geo.parameters.widthSegments * 6;
    const start = Math.max(0, Math.floor(row - 80));
    const end = Math.min(geo.parameters.heightSegments, Math.ceil(row + 80));
    geo.setDrawRange(start * stride, Math.max(0, end - start) * stride);
    for (const m of statics) {
      const sphere = m.isInstancedMesh ? m.boundingSphere : m.geometry.boundingSphere;
      const d = viewer.distanceToSquared(sphere.center);
      m.visible = d < (54 + sphere.radius) ** 2;
      if (m.visible && m.userData.distant) {
        m.geometry = d < (sphere.radius + 8) ** 2 ? m.userData.near : m.userData.distant;
      }
    }
    family.visible = Math.abs(viewer.z) < 119 && viewer.y > -48;
    if (family.visible) swim(s, eye);
    pods(s, eye);
    nettles(s, eye);
  };
}
