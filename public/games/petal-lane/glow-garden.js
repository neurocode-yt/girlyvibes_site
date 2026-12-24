// Soft bioluminescence on the shore, and a pair of lantern paths around
// the falls. The low leaves are decorative and never grab a wheel or camera.
function glowGarden(art, light) {
  const { define, put, position: p, stem, root, tau } = art;
  const rand = Art.random(33915);
  const warm = 0xffdc83;
  const plain = new THREE.MeshBasicMaterial();
  const shell = new THREE.MeshPhongMaterial({ shininess: 22, emissive: 0x251238 });
  define('stem', new THREE.CylinderGeometry(1, 0.8, 1, 7), shell);
  define('light', new THREE.IcosahedronGeometry(1, 0), plain);
  define(
    'paver',
    new THREE.CylinderGeometry(1, 1.05, 1, 7),
    new THREE.MeshBasicMaterial({ map: art.texture }),
  );
  const profile = [
    [0, 0],
    [0.24, -0.028],
    [0.526, 0.027],
    [0.55, 0.075],
    [0.49, 0.205],
    [0.32, 0.37],
    [0.14, 0.44],
    [0, 0.46],
  ];
  const cap = new THREE.LatheGeometry(
    profile.map(([x, y]) => new THREE.Vector2(x, y)),
    16,
  );
  define(
    'cap',
    cap,
    new THREE.ShaderMaterial({
      side: THREE.DoubleSide,
      uniforms: { clock: light.time },
      vertexShader: `
      varying vec2 coord;varying vec3 tint;varying float depth,lit;
      void main(){
        vec4 v=modelViewMatrix*instanceMatrix*vec4(position,1.);
        coord=uv;
        tint=instanceColor;
        lit=.73+.29*dot(normal,normalize(vec3(-.28,.85,.3)));
        depth=-v.z;gl_Position=projectionMatrix*v;
      }`,
      fragmentShader: `
      varying vec2 coord;varying vec3 tint;varying float depth,lit;
      uniform float clock;
      void main(){
        float u=coord.x,v=coord.y;
        float radius=length((fract(vec2(u*12.+.34*sin(v*21.),v*5.))-.5)*vec2(1.,.61));
        float spots=(1.-smoothstep(.093,.14,radius))*smoothstep(.38,.49,v)*(1.-smoothstep(.79,.9,v));
        vec3 gills=mix(vec3(1.,.77,.47),tint,.43+.17*sin(u*226.19));
        vec3 crown=mix(tint*.43,tint*1.37,smoothstep(.37,.93,v));
        vec3 c=mix(gills,crown,smoothstep(.27,.4,v))*lit;
        c+=vec3(1.,.98,.78)*(spots+.87*exp(-1550.*(v-.359)*(v-.359)))*(.92+.08*sin(clock*2.));
        gl_FragColor=vec4(mix(c,vec3(.013,.02,.074),smoothstep(22.,87.,depth)),1.);
        #include <colorspace_fragment>
      }`,
    }),
  );
  const blade = new THREE.BufferGeometry();
  const coords = [],
    colors = [],
    indices = [];
  for (let i = 0; i <= 4; i++) {
    const t = i / 4,
      w = 0.175 * Math.sin(t * Math.PI);
    for (let j = -1; j <= 1; j++) {
      coords.push(j * w, 0.97 * t - 0.72 * t * t - Math.abs(j) * w * 0.52, t);
      const f = 0.069 + t * 0.88 + (j === 0 ? 0.24 : 0);
      colors.push(f, f, f);
    }
    if (i)
      for (let j = 0; j < 2; j++) {
        const k = i * 3 + j;
        indices.push(k - 3, k, k + 1, k - 3, k + 1, k - 2);
      }
  }
  blade.setAttribute('position', new THREE.Float32BufferAttribute(coords, 3));
  blade.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  blade.setIndex(indices);
  define('leaf', blade, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, vertexColors: true }));
  function rosette(x, y, d, r, bloom) {
    const point = p(x, y, d);
    for (let i = 0; i < 12; i++) {
      const u = i / 12,
        L = r * (1 - 0.47 * u);
      put(
        'leaf',
        point,
        L * 1.46,
        L,
        L,
        bloom ? (i % 3 ? 0xff85ce : 0xffebd7) : i % 3 ? 0x24d2ac : 0x70aceb,
        0,
        i * 2.4,
        -u * (bloom ? 0.84 : 1.13),
      );
    }
    if (bloom) {
      put('light', p(x, y + 0.27 * r, d), r * 0.25, r * 0.39, r * 0.25, warm);
      light.halo(p(x, y + 0.56 * r, d), r * 2, 0xff94b7, 0.44);
    }
  }
  const caps = [0xff5598, 0x9664ff, 0x2ad8ef, 0xff935b];
  function colony(x, d, size, kind) {
    const tint = caps[kind % 4];
    for (let j = 0; j < 5; j++) {
      const a = j * 2.41,
        l = size * (j ? 0.47 + rand() * 0.55 : 0),
        h = size * (j ? 0.23 + 0.43 * rand() : 1);
      const xx = x + l * Math.sin(a),
        z = d + l * Math.cos(a);
      const foot = p(xx, -0.06, z),
        top = p(xx + 0.125 * h, h * 0.71, z);
      stem('stem', foot, top, h * 0.113, 0xffdde4);
      put(
        'cap',
        top,
        h,
        h * (0.74 + rand() * 0.51),
        h,
        j % 3 === 2 ? caps[(kind + 1) % 4] : tint,
        j % 2 ? -0.17 : 0.09,
        a,
      );
      put('light', p(xx + 0.078 * h, 0.61 * h, z), 0.177 * h, 0.078 * h, 0.177 * h, 0xffedbb);
      rosette(xx, 0.024, z, h * 0.54, false);
    }
    light.spill(x, d, 1.96 * size + 1.6, tint, 0.76);
    light.shade(x, d, 1.18 * size, 0.61);
    light.halo(p(x, 0.82 * size, d), size * 1.91, tint, 0.45);
    if (size > 1.65) Town.barrier(x, Cavern.zAt(d), 0, 0, size * 0.25, size);
  }
  for (const side of [-1, 1]) {
    for (let i = 0; i < 21; i++) {
      const d = 2 + 3.78 * i + rand();
      const x = side * (4.2 + rand() * 1.37);
      if (i % 2 === 0) colony(x, d, 0.6 + rand() * 0.89, i + (side === 1 ? 1 : 0));
      for (let j = 0; j < 5; j++)
        rosette(x + rand() * side, 0.038, d + rand() * 3, rand() * 0.95 + 0.39, false);
    }
    for (const [i, [x, d, h]] of [
      [5, 83, 1.8],
      [8, 91, 1.34],
      [17, 101, 1.1],
      [23, 110, 1.46],
      [24, 120, 0.9],
      [24, 132, 1.5],
      [18, 141, 1.33],
      [8, 148, 1.1],
      [9, 156, 1.5],
      [7, 169, 2.25],
      [9, 178, 1.16],
    ].entries())
      colony(x * side, d, h, i + (side > 0 ? 2 : 0));
    for (let j = 0; j < 20; j++) {
      const d = 92 + j * 3.06;
      const x = side * (Cavern.width(d) - 6 - rand() * 4.1);
      colony(x, d, (side < 0 ? 2.15 : 1.38) + rand() * 1.9, j);
    }
  }
  for (const { x, d, r } of Cavern.pools) {
    for (let j = 0; j < r * 3.1; j++) {
      const a = j * 2.399,
        R = r - 1.28 - rand() * 2.7;
      const xx = x + Math.sin(a) * R,
        z = d + Math.cos(a) * R;
      const size = 0.28 + rand() * 0.49;
      if (r > 10 && z > 129) continue;
      put('paver', p(xx, 0.143, z), size, 0.034, size * 0.89, 0x178f88);
      if (j % 3 !== 1) rosette(xx, 0.174, z, size * 0.77, true);
      const edge = r + 1.35 + rand() * 0.45;
      for (let k = 0; k < 3; k++)
        rosette(
          x + Math.sin(a + 0.027 * k) * edge,
          0.02,
          d + Math.cos(a + 0.027 * k) * edge,
          rand() * 0.8 + 0.26,
          false,
        );
    }
  }
  function lantern(x, d) {
    const h = 1.27;
    put('stem', p(x, h * 0.34, d), 0.061, 0.72 * h, 0.061, 0x644693);
    put('stem', p(x, h * 0.71, d), 0.25, 0.12, 0.25, 0x79348d);
    put('light', p(x, h, d), 0.28, 0.409, 0.28, 0xffed9e);
    put('stem', p(x, h + 0.37, d), 0.19, 0.09, 0.19, 0x813f89);
    put('light', p(x, h + 0.51, d), 0.068, 0.145, 0.068, warm);
    light.halo(p(x, h, d), 2.398, warm, 1.06);
    light.spill(x, d, 5.47, 0xff9656, 0.72);
  }
  for (const side of [-1, 1]) {
    for (let j = 0; j < 10; j++) lantern(3.91 * side, j * 9.8 - 3.48);
    for (let j = 0; j <= 8; j++) {
      const a = (j * Math.PI) / 8;
      lantern(side * (Math.sin(a) * 31.3 + 2.98), 124 - 31.3 * Math.cos(a));
    }
    lantern(side * 4.4, 164);
    lantern(side * 4.4, 174);
    for (let i = 0; i < 420; i++) {
      const d = 5 + rand() * 170;
      let x = side * (2.57 + rand() * 1.23);
      if (d > 93 && d < 155) x += side * Math.sqrt(31 * 31 - (d - 124) ** 2);
      const size = 0.04 + 0.26 * rand() ** 2;
      const grade = Math.atan(Cavern.floor(d + 0.5) - Cavern.floor(d - 0.5));
      put('paver', p(x, 0.011, d), size, 0.052, size * 0.73, i % 4 ? 0x9285be : 0x62dadf, 0, 0, grade);
    }
  }
  // Sparse drifting fireflies. Each point twinkles at its own phase.
  cavernSign(art, 'Moonfall', 'C A V E R N', p(0, 8.39, -3.14), 11.15, 0x61fff6);
  for (const side of [-1, 1]) {
    stem('stem', p(side * 3, 9, -3.04), p(side * 3, 15, 1), 0.082, 0x805e99);
    const x = side * 23,
      d = 95;
    cavernSign(art, 'Moonwave', 'WATERPARK   ↑', p(x, 2.85, d), 6.62, 0x55f7ff);
    for (const sign of [-1, 1])
      stem('stem', p(x + sign * 2.24, 0, d + 0.12), p(x + sign * 2.24, 2.86, d + 0.12), 0.095, 0xa87792);
    Town.barrier(x, Cavern.zAt(d), 5.92, 0.13, 0.16, 3.67);
  }
  const g = new THREE.BufferGeometry(),
    pts = [],
    seeds = [];
  for (let i = 0; i < 2400; i++) {
    const d = rand() * 176 + 1,
      x = (rand() - 0.5) * 1.87 * Cavern.width(d),
      pt = p(x, 0.48 + rand() ** 2 * 11, d);
    pts.push(pt.x, pt.y, pt.z);
    seeds.push(rand() * tau, rand(), rand());
  }
  g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  g.setAttribute('seed', new THREE.Float32BufferAttribute(seeds, 3));
  root.add(
    new THREE.Points(
      g,
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: { clock: light.time },
        vertexShader: `
      attribute vec3 seed;uniform float clock;
      varying vec4 paint;
      void main(){
        float a=clock*(.55+seed.z*.52)+seed.x;
        vec3 pt=position+vec3(cos(a*.81),.58*sin(a*1.21),sin(a*.86));
        vec4 v=modelViewMatrix*vec4(pt,1.);
        gl_Position=projectionMatrix*v;
        gl_PointSize=clamp((64.+seed.y*89.)/max(.1,-v.z),1.3,19.);
        paint=vec4(mix(vec3(.31,.93,1.),vec3(1.,.81,.24),step(.32,seed.y)),(.55+.43*cos(a*2.))*(1.-smoothstep(27.,68.,-v.z)));
      }`,
        fragmentShader: `
      varying vec4 paint;
      void main(){
        float r=length(gl_PointCoord-.5);
        gl_FragColor=vec4(paint.rgb,paint.a*(1.-smoothstep(.03,.45,r)));
        #include <colorspace_fragment>
      }`,
      }),
    ),
  );
}
