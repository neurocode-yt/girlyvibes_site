// Interlocking hexagonal prisms, with a broken internal reflection, bright
// bevels and a moving glint. They are opaque so riders can circle either way.
function growCrystals(art, light, rock, park = false) {
  const { position: p, define, put, tau } = art;
  const rng = Art.random(23857);
  const vertices = [],
    uv = [],
    index = [];
  for (let i = 0; i < 6; i++) {
    for (let j = 0; j < 3; j++) {
      for (let k = 0; k <= 1; k++) {
        const a = (tau * (i + k)) / 6;
        const r = [0.68, 1, 0.018][j],
          y = [0, 0.71 + 0.062 * Math.cos(a * 3), 1][j];
        vertices.push(Math.cos(a) * r + (j === 2 ? 0.16 : 0), y, Math.sin(a) * r);
        uv.push(k, [0, 0.74, 1][j]);
      }
      const n = vertices.length / 3;
      if (j) index.push(n - 4, n - 2, n - 1, n - 4, n - 1, n - 3);
    }
  }
  const prism = new THREE.BufferGeometry();
  prism.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  prism.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  prism.setIndex(index);
  prism.computeVertexNormals();
  const facets = new THREE.ShaderMaterial({
    uniforms: { time: light.time },
    side: THREE.DoubleSide,
    vertexShader: `
      varying vec2 vUv;
      varying vec3 tint;
      varying float glow;
      varying float phase;
      varying float dist;
      void main(){
        vec4 eye=modelViewMatrix*instanceMatrix*vec4(position,1.);
        vec3 n=normalize(mat3(modelViewMatrix)*mat3(instanceMatrix)*vec3(normal.x,.0,normal.z));
        glow=.58+.35*dot(n,normalize(vec3(-.54,.4,.69)))+.17*n.y;
        phase=dot(instanceMatrix[3].xyz,vec3(.61,.3,.14));
        tint=instanceColor;
        vUv=uv; dist=-eye.z;
        gl_Position=projectionMatrix*eye;
      }`,
    fragmentShader: `
      uniform float time;
      varying vec2 vUv;
      varying vec3 tint;
      varying float glow;
      varying float phase;
      varying float dist;
      void main(){
        float u=vUv.x,v=vUv.y;
        float bevel=1.-smoothstep(.004,.028,min(u,1.-u));
        float cap=smoothstep(.73,.75,v);
        float cut=1.-smoothstep(0.,.004,abs(v-.74));
        float band=v+.15*abs(u-.5)+.13*u;
        float f=glow*(.27+.92*v+.28*cap)*(.78+.25*step(.61,band)+.17*step(.27+glow*.2,v-.21*u));
        float shimmer=pow(max(0.,cos(6.*band-time*1.5+phase)),25.);
        vec3 col=mix(vec3(.036,.014,.15),tint,clamp(v*2.,0.,1.))*f;
        col+=mix(tint,vec3(1.),.66)*(.28*bevel+.22*cut+.13*shimmer+.43*pow(v,5.));
        col+=vec3(.08,.26,.46)*(.5+.5*cos(phase+1.4*time))*(1.-smoothstep(.02,.62,v));
        col=mix(col,vec3(.015,.022,.075),smoothstep(30.,105.,dist));
        gl_FragColor=vec4(col,1.);
        #include <colorspace_fragment>
      }`,
  });
  define('quartz', prism, facets);
  const tones = [0x2dfcff, 0xad58ff, 0xff5fc4, 0x4099ff, 0x64ffce];
  function cluster(x, d, y, size, kind, hanging = false) {
    const color = tones[kind];
    const count = 5 + Math.floor(rng() * 4);
    const sign = hanging ? -1 : 1;
    for (let j = 0; j < count; j++) {
      const a = (tau * j) / count + rng() * 0.53;
      const r = j === 0 ? 0 : size * (0.07 + 0.19 * rng());
      const h = size * (j === 0 ? 1 : 0.23 + 0.54 * rng());
      const w = h * (0.113 + 0.102 * rng());
      const tip = j === 0 ? 0.09 : 0.21 + 0.66 * rng();
      const tint = rng() < 0.72 ? color : tones[(kind + (rng() < 0.4 ? 1 : 3)) % 5];
      put(
        'quartz',
        p(x + r * Math.cos(a), y - 0.09 * sign, d + r * Math.sin(a)),
        w,
        h,
        w,
        tint,
        (hanging ? Math.PI : 0) - tip,
        a,
      );
    }
    light.halo(p(x, y + sign * size * 0.56, d), size * 1.19, color, 0.145);
    if (hanging) {
      rock(x, y + 1.6, d, Math.max(1.5, size * 0.35), 4.6, Math.max(1.8, size * 0.34), 0x324070);
    }
    if (y < 2 && !hanging) {
      if (size > 1.75 && Cavern.clearance(x, Cavern.zAt(d)) > 1)
        Town.barrier(x, Cavern.zAt(d), 0, 0, size * 0.36, Math.max(3.2, size));
      light.spill(x, d, size * 1.83 + 2.1, color, Math.min(0.77, 0.22 + size * 0.091));
      rock(x, y + 0.06, d, size * 0.41, size * 0.18, size * 0.36, 0x35437e);
      light.shade(x, d, size * 0.88);
    }
  }
  if (park) {
    for (const side of [-1, 1]) {
      for (let d = 183; d < 338; d += 6.82) {
        const w = Cavern.width(d);
        cluster(side * (w - 3.1), d, 0, 4 + rng() * 7, Math.floor(rng() * 5));
        cluster(
          side * w * 0.88,
          d,
          Cavern.ceiling(d) * 0.56,
          4 + 6 * rng(),
          Math.floor(rng() * 5),
          true,
        );
      }
      for (let i = 0; i < 10; i++)
        cluster(side * (5 + i * 3.7), 339 - i * 0.33, 0, 4 + rng() * 9, i % 5);
      cluster(side * 6, 328, 16.4, 5.22, side < 0 ? 2 : 0);
      cluster(side * 8, 253, 0.35, 4.7, side < 0 ? 0 : 2);
    }
    cluster(0, 252, 1.6, 12, 0);
    for (let i = 0; i < 25; i++) {
      const x = rng() * 82 - 41,
        d = 220 + rng() * 106;
      cluster(x, d, 53 - (x / 11) ** 2, 6 + 9 * rng(), i % 5, true);
    }
    return;
  }
  for (const side of [-1, 1]) {
    cluster(side * 8.3, -4.1, 0, 5.65, side === 1 ? 0 : 1);
    cluster(side * 6.3, -6.2, 0, 2.35, side === 1 ? 1 : 0);
    for (let j = 0; j < 13; j++) {
      const d = 2 + j * 5.48 + 1.45 * side;
      const w = Cavern.width(d);
      const r = 2.25 + rng() * 3.58;
      cluster(side * (w - 2.28), d, 0, r, (j + (side === 1 ? 1 : 0)) % 4);
      if (j % 2 === 0) cluster(side * (w * 0.64), d, 12.1, 3.4 + 2 * rng(), j % 4, true);
    }
    for (let i = 0; i < 26; i++) {
      const d = 74 + i * 3.78;
      const size = 4 + 6.8 * rng();
      cluster(side * (Cavern.width(d) - 3.1), d, 0, size, side > 0 ? (i % 2 ? 1 : 2) : i % 2 ? 0 : 3);
    }
    for (const [x, d, r, kind] of [
      [8, 76, 4, 3],
      [14, 80, 6, 1],
      [9, 86, 3, 0],
      [7.4, 98, 2.5, 1],
      [17, 106, 4.4, 2],
      [23, 116, 2.6, 0],
      [24, 127, 3.5, 1],
      [16, 139, 4, 0],
      [9, 146, 2.7, 2],
    ]) {
      cluster(side * x, d, 0, r, (kind + (side > 0 ? 1 : 0)) % 4);
    }
    for (let j = 0; j < 8; j++) {
      const d = 13 + j * 5.8;
      const x = side * (0.32 + rng() * 0.38) * Cavern.width(d);
      cluster(x, d, Cavern.ceiling(d) + 3.4, 1.95 + 3.8 * rng(), j % 4, true);
    }
  }
  for (const [x, d, r] of Cavern.columns) {
    for (let i = 0; i < 4; i++) {
      const a = i * 1.57 + 0.32;
      cluster(x + Math.sin(a) * r, d + Math.cos(a) * r, 0, 2.6 + 4 * rng(), i);
    }
    for (let i = 0; i < 4; i++) {
      const a = rng() * tau;
      cluster(
        x + Math.sin(a) * r * 0.86,
        d + Math.cos(a) * r * 0.86,
        10 + i * 5,
        4 + rng() * 4,
        i,
        true,
      );
    }
  }
  for (let j = 0; j < 41; j++) {
    const x = (rng() - 0.5) * 78,
      d = 97 + 72 * rng();
    cluster(
      x,
      d,
      Cavern.ceiling(d) * (0.98 - 0.19 * (Math.abs(x) / 40) ** 2) + 3,
      4 + rng() * 11,
      j % 4,
      true,
    );
  }
  for (const [x, d, y, r, color] of [
    [-7.2, 136, 24.3, 4.5, 1],
    [6.6, 136, 24.3, 3.6, 0],
    [-2, 137, 24.5, 3, 2],
    [-13.2, 131, 14, 5, 3],
    [13.2, 133, 17.7, 5.7, 2],
    [9.2, 133, 17.8, 3.8, 1],
    [-45, 114, 9, 4, 0],
    [45, 137, 11.6, 6.2, 1],
    [-15.25, 129, 0.12, 4.2, 0],
    [15, 128, 0.11, 4, 1],
  ])
    cluster(x, d, y, r, color);
  // Slender, weathered dripstone tapers, distinct from the cut crystal points.
  const taper = new THREE.CylinderGeometry(1, 0.028, 1, 7, 3);
  const t = taper.attributes.position;
  const shades = [];
  for (let i = 0; i < t.count; i++) {
    const a = t.getY(i) + 0.5;
    const l = 0.43 + 0.62 * (1 - a) + 0.16 * Math.sin(t.getX(i) * 12);
    shades.push(l, l, l * 1.17);
  }
  taper.setAttribute('color', new THREE.Float32BufferAttribute(shades, 3));
  const dripstone = new THREE.MeshBasicMaterial({ vertexColors: true });
  light.illuminate(dripstone);
  define('dripstone', taper, dripstone);
  for (let i = 0; i < 540; i++) {
    const d = rng() * 174,
      w = Cavern.width(d),
      x = w * (rng() - 0.5) * 1.7;
    const roof = Cavern.ceiling(d) * Math.sqrt(1 - (x / (w + 1.8)) ** 2) + 5.95;
    const h = (2.4 + rng() * 5) * (d < 75 ? 1 : 1.78),
      r = h * (0.075 + 0.1 * rng());
    put(
      'dripstone',
      p(x, roof - h * 0.37, d),
      r,
      h,
      r,
      i % 3 ? 0x47397a : 0x225785,
      0.15 * rng() - 0.075,
      tau * rng(),
    );
  }
}
