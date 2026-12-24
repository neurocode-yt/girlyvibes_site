// Fronds, canopy panels and jet paths are built only once. All trees and
// shade stations share batches with the promenade's existing rails and posts.
function poolGarden(art, light, rock) {
  const { put, stem, define, tau, mesh, surface, root } = art,
    { at: p } = WavePark;
  const rand = Art.random(21901);
  const cream = 0xfff8df,
    melon = 0xff5477,
    sky = 0x32d9ff;
  const palette = [melon, sky, 0xffac3e, 0x8f7aff, 0x15cfab];
  const frond = surface();
  const leafColors = [0x115350, 0x258d70, 0x32b989, 0x84e583, 0xb7ff99].map((c) => new THREE.Color(c));
  // Feathered leaflets, arching midrib and a folded crease down each blade.
  function leaf(x, z, y, c) {
    return frond.point(new THREE.Vector3(x, y, z), leafColors[c]);
  }
  const arc = (t) => t * (1.35 - 1.51 * t);
  for (let i = 0; i < 17; i++) {
    const t = i / 17,
      u = (i + 1) / 17,
      w = 0.031 * (1 - t) + 0.003;
    frond.quad(
      leaf(-w, t, arc(t), 3),
      leaf(w, t, arc(t), 4),
      leaf(w, u, arc(u), 3),
      leaf(-w, u, arc(u), 3),
    );
    for (const s of [-1, 1]) {
      const r = 0.2 * Math.sin(0.21 + t * 2.83),
        v = t + 0.144;
      const a = leaf(0, t, arc(t), 2),
        b = leaf(0, u + 0.01, arc(u), 3);
      const k = leaf(s * r * 0.6, v - 0.05, arc(t) - 0.016, 3);
      const j = leaf(s * r, v, arc(t) - 0.099, 1);
      const tip = leaf(s * r * 0.96, v + 0.04, arc(u) - 0.154, 0);
      frond.quad(a, k, tip, b);
      frond.quad(a, j, tip, k);
    }
  }
  const material = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide });
  const source = frond.finish(material);
  root.remove(source);
  define('frond', source.geometry, material);
  function palm(x, d, h, island = false) {
    const bend = (rand() - 0.5) * h * 0.31;
    let prev = p(x, 0, d);
    for (let i = 1; i <= 14; i++) {
      const u = i / 14,
        point = p(x + bend * u * u, u * h, d + Math.sin(u * 2) * 0.41);
      stem('pole', prev, point, 0.19 + 0.18 * (1 - u), i % 2 ? 0x97575b : 0xb37968);
      if (i > 2 && i % 2 === 0) put('pole', point, 0.38 - 0.16 * u, 0.063, 0.38 - 0.16 * u, 0xf4b872);
      prev = point;
    }
    for (let i = 0; i < 12; i++) {
      const yaw = i * 2.4,
        l = (0.34 + rand() * 0.18) * h;
      put('frond', prev, l, l, l, i % 3 ? 0xa3fff3 : 0x85d3ff, 0, yaw, i * 0.09 - 0.54);
    }
    for (let j = 0; j < 4; j++) {
      const a = j * 1.57,
        pt = prev.clone();
      pt.x += Math.sin(a) * 0.29;
      pt.z += Math.cos(a) * 0.29;
      pt.y -= 0.32 + j * 0.1;
      put('bead', pt, 0.2, 0.245, 0.2, j % 2 ? 0xffaf62 : 0xe67a49);
    }
    if (!island) {
      Town.barrier(x, Cavern.zAt(d), 0, 0, 0.87, h);
      put('pole', p(x, 0.47, d), 1, 0.94, 1, 0x219aaa);
      put('pole', p(x, 0.89, d), 1.09, 0.19, 1.09, cream);
      put('pole', p(x, 0.99, d), 0.96, 0.12, 0.96, 0x194c68);
    }
    light.shade(x, d, 3.3, 0.85);
    light.spill(x, d, 9, 0xff8e5a, 0.37);
    light.halo(prev, 3, 0x40ffe6, 0.34);
  }
  const shade = surface();
  function parasol(x, d, color) {
    const top = 4.1,
      r = 2.85;
    const tone = new THREE.Color(color),
      white = new THREE.Color(cream);
    for (let i = 0; i < 12; i++) {
      const c = i % 2 ? white : tone;
      for (let j = 0; j < 5; j++) {
        const u = j / 4,
          a = ((i + u) * tau) / 12;
        for (let k = 0; k < 6; k++) {
          const f = Math.min(1, k / 4),
            rad = f * r;
          const h =
            top -
            f * (0.49 + 0.47 * f) -
            0.096 * Math.cos(tau * u) * f -
            (k === 5 ? 0.36 - 0.1 * Math.cos(tau * u) : 0);
          shade.point(p(x + rad * Math.sin(a), h, d + rad * Math.cos(a)), c);
          shade.join(j, k, 6);
        }
      }
    }
    put('bead', p(x, top + 0.083, d), 0.185, 0.185, 0.185, cream);
    put('pole', p(x, top * 0.5, d), 0.084, top, 0.084, cream);
    put('pole', p(x, 0.2, d), 0.54, 0.4, 0.54, color);
    for (const side of [-1, 1]) {
      const cx = x + side * 1.55;
      for (const dz of [-0.74, 0.74]) {
        put('block', p(cx, 0.265, d + dz), 1.15, 0.53, 0.119, cream);
      }
      put('block', p(cx, 0.54, d), 1.23, 0.14, 2.95, cream);
      for (let j = 0; j < 7; j++) {
        const xx = cx + (j - 3) * 0.152,
          paint = j % 2 ? color : cream;
        put('block', p(xx, 0.685, d), 0.154, 0.145, 2.76, paint);
        put('block', p(xx, 1.04, d + 1.04), 0.154, 0.148, 1.33, paint, 0, 0, 0.67);
      }
      put('block', p(cx, 1.34, d + 1.26), 0.89, 0.24, 0.42, color, 0, 0, 0.67);
    }
    Town.barrier(x, Cavern.zAt(d), 4.44, 3, 0.17, 1.32, 0, null);
    Town.cameraBarrier(x, Cavern.zAt(d), 5, 5, 4.1, 2.79);
    light.shade(x, d, 4.7, 0.87);
    light.spill(x, d, 8.7, color, 0.48);
  }
  for (const side of [-1, 1]) {
    for (const [x, d, h] of [
      [13, 209, 7],
      [22, 218, 8.7],
      [56, 229, 8],
      [59, 253, 10],
      [61, 279, 9.4],
      [59, 301, 8.5],
      [18, 324, 9.6],
      [24, 297, 8],
      [15, 276, 6.5],
    ])
      palm(x * side, d, h);
    for (const [i, [x, d]] of [
      [15, 217],
      [42, 211],
      [59, 236],
      [59, 244],
      [65, 266],
      [65, 290],
      [63, 310],
      [22, 287],
      [24, 312],
      [31, 329],
      [10, 277],
    ].entries())
      parasol(x * side, d, palette[(i + (side === 1 ? 1 : 0)) % 5]);
  }
  shade.finish(
    new THREE.MeshPhongMaterial({
      vertexColors: true,
      side: THREE.DoubleSide,
      shininess: 12,
      emissive: 0x120722,
    }),
  );
  // An island of luminous, moss-covered basalt at the centre of the lazy river.
  for (let i = 0; i < 52; i++) {
    const a = i * 2.399,
      r = Math.sqrt((i + 0.3) / 52) * 12;
    const x = Math.sin(a) * r,
      d = 252 + Math.cos(a) * r;
    rock(x, 0, d, 2.77, 1.76 + rand() * 1.8, 2.55, i % 3 ? 0x166e72 : 0x26766c, a);
    if (i % 7 === 3) palm(x, d, 7 + rand() * 3, true);
    for (let j = 0; j < 4; j++) {
      const pt = p(x + rand() - 0.5, 1.62 + rand() * 0.8, d + rand() - 0.5);
      put('frond', pt, 1.62, 1.46, 1.53, j % 2 ? 0x91ecaa : 0x96e7ff, 0, a + j * 1.57, -0.43);
    }
  }
  light.spill(0, 252, 18, sky, 0.85);
  // Parabolic fountain jets form a lit crown. Individual water packets carry
  // their own flight time and spread out at the top before breaking into mist.
  const jets = [],
    data = [],
    colors = [];
  const rgba = new THREE.Color();
  function jet(x, d, y, angle, range, rise, tint, count) {
    const duration = (Math.sqrt(2 * rise) + Math.sqrt(2 * (rise + y))) / Math.sqrt(9.81);
    const v = range / duration,
      launch = Math.sqrt(2 * rise * 9.81);
    const origin = p(x, y, d);
    put('pole', p(x, y - 0.19, d), 0.189, 0.4, 0.189, cream);
    put('bead', origin, 0.141, 0.104, 0.141, sky);
    for (let k = 0; k < count; k++) {
      jets.push(origin.x, origin.y, origin.z);
      const yaw = angle + 0.056 * (rand() - 0.5);
      data.push(Math.sin(yaw) * v, launch + 0.4 * (rand() - 0.5), -Math.cos(yaw) * v, duration);
      rgba.set(tint).lerp(new THREE.Color(0xe1ffff), rand() * 0.8);
      colors.push(rgba.r, rgba.g, rgba.b, rand());
    }
    const end = p(x + range * Math.sin(angle), 0.38, d + range * Math.cos(angle));
    light.halo(end, 2.45, tint, 0.68);
  }
  for (let i = 0; i < 18; i++) {
    const a = (i * tau) / 18;
    jet(
      8 * Math.sin(a),
      252 + 8 * Math.cos(a),
      2.43,
      a,
      8.63,
      i % 2 ? 4.4 : 6.5,
      i % 2 ? 0xff8fcc : 0x0bf3ff,
      282,
    );
  }
  for (const side of [-1, 1])
    for (let j = 0; j < 4; j++) {
      const x = side * (side === 1 ? 54 : 52),
        d = 228 + j * 4.6;
      jet(x, d, 0.56, (-side * Math.PI) / 2, 4.7, 2.15 + j * 0.26, 0x33ddff, 152);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(jets, 3));
  g.setAttribute('launch', new THREE.Float32BufferAttribute(data, 4));
  g.setAttribute('tint', new THREE.Float32BufferAttribute(colors, 4));
  const water = new THREE.Points(
    g,
    new THREE.ShaderMaterial({
      uniforms: { clock: light.time },
      depthWrite: false,
      transparent: true,
      vertexShader: `
      attribute vec4 launch,tint;
      varying vec4 paint;uniform float clock;
      void main(){
        float t=fract(tint.a+clock/launch.w);
        float age=t*launch.w;
        vec3 p=position+launch.xyz*age;
        p.y-=4.905*age*age;
        vec4 v=modelViewMatrix*vec4(p,1.);
        paint=vec4(tint.rgb,(.85-.33*t)*(1.-smoothstep(45.,107.,-v.z)));
        gl_PointSize=clamp((65.+t*49.)/max(.1,-v.z),1.,22.);
        gl_Position=projectionMatrix*v;
      }`,
      fragmentShader: `
      varying vec4 paint;
      void main(){
        float alpha=1.-smoothstep(.12,.5,length(gl_PointCoord-.5));
        gl_FragColor=vec4(paint.rgb,paint.a*alpha);
        #include <colorspace_fragment>
      }`,
    }),
  );
  root.add(water);
}
