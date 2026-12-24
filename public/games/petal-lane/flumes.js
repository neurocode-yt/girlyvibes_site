// Form each fibreglass shell, lip, flow and brace from the same moving
// coordinate frame as the raft. Curved rims are continuous through the banks.
function buildFlumes(art, light) {
  const { put, stem, surface, tau } = art,
    { at: p, profile } = WavePark;
  const cream = 0xfff9e6,
    steel = 0x518bb5,
    gold = 0xffb239;
  const shell = surface(),
    stream = surface();
  const enamel = new THREE.MeshPhongMaterial({
    side: THREE.DoubleSide,
    vertexColors: true,
    shininess: 67,
    specular: 0x818bad,
    emissive: 0x150b26,
  });
  const white = new THREE.Color(cream);
  const slides = WavePark.rides.filter((r) => r.curve);
  const centerlines = slides.flatMap((s) => s.curve.getSpacedPoints(130));
  for (const ride of slides) {
    const color = new THREE.Color(ride.color);
    const length = ride.length - 16,
      n = Math.ceil(length * 2.4);
    const lip = 1.58;
    const edges = [[], []];
    for (let j = 0; j <= n; j++) {
      const distance = (length * j) / n;
      const { pos, up, right } = profile(ride, distance);
      const radius = 2.13,
        height = 1 - 0.58 * THREE.MathUtils.smoothstep(distance, length - 6, length);
      const arc = (a, r) =>
        pos
          .clone()
          .addScaledVector(right, r * Math.sin(a))
          .addScaledVector(up, radius - r * Math.cos(a) - 0.074);
      // A closed cross-section with a lighter gel coat inside and a double white rim.
      for (let i = 0; i <= 49; i++) {
        const inner = i <= 24,
          u = inner ? i / 24 : (49 - i) / 24,
          a = (2 * u - 1) * lip * height;
        const point = arc(a, inner ? radius : radius + 0.14);
        const coating = color.clone().lerp(white, inner ? 0.135 : 0.025);
        if (u < 0.027 || u > 0.973) coating.copy(white);
        else if (u < 0.077 || u > 0.923) coating.multiplyScalar(0.61);
        else if (!inner && distance % 4.25 < 0.4) coating.lerp(white, 0.23);
        shell.point(point, coating, u, distance);
        shell.join(j, i, 51);
        if (i === 0 || i === 24) edges[i === 0 ? 0 : 1].push(point);
      }
      shell.point(edges[0][j], white);
      shell.join(j, 50, 51);
      for (let i = 0; i <= 12; i++) {
        const v = i / 6 - 1;
        const water = arc(0.57 * v, radius - 0.084 - 0.035 * (1 - v * v));
        stream.point(water, white, v, distance);
        stream.join(j, i, 13);
      }
      if (j === n || j % 20 === 0) {
        let prev;
        for (let k = 0; k <= 16; k++) {
          const pt = arc(lip * height * (k / 8 - 1), radius + 0.156);
          if (k) stem('pole', prev, pt, 0.061, cream);
          prev = pt;
        }
      }
    }
    for (const points of edges) {
      // Pin-lights mark curves and the coloured gate pairs on the slalom.
      for (let i = 0; i < points.length; i += 6) {
        const pt = points[i];
        put('bead', pt, 0.104, 0.104, 0.104, cream);
        if (i % 24 === 0) light.halo(pt, 1.63, ride.color, 0.57);
        if (ride.id === 'twist' && i % 36 === 12) {
          const top = pt.clone();
          top.y += 1.21;
          stem('pole', pt, top, 0.058, cream);
          put('bead', top, 0.19, 0.19, 0.19, 0xff5577);
          light.halo(top, 1.52, 0xff7643, 0.94);
        }
      }
    }
    for (let m = 5; m < length - 1; m += 7.4) {
      const { pos, up, right } = profile(ride, m);
      const x = pos.x,
        d = Cavern.depth(pos.z),
        h = pos.y + Cavern.drop - 0.3;
      if (h < 0.5) continue;
      if (h < 3.6) Town.barrier(x, Cavern.zAt(d), 0, 0, 2.13, 4);
      // Keep the lower lap and its chase camera free of upper-lap columns.
      if (centerlines.some((q) => q.y < pos.y - 3.8 && Math.hypot(q.x - x, q.z - pos.z) < 3.9)) continue;
      const root = p(x, 0, d);
      light.shade(x, d, 2.49, 0.83);
      put('pole', p(x, h * 0.5, d), 0.31, h, 0.31, steel);
      for (const [y, r, hh, tint] of [
        [0.23, 0.74, 0.47, cream],
        [0.52, 0.49, 0.2, gold],
        [h - 0.11, 0.49, 0.22, cream],
      ])
        put('pole', p(x, y, d), r, hh, r, tint);
      Town.barrier(x, root.z, 0, 0, 0.59, h);
      if (h > 3) {
        for (const sign of [-1, 1]) {
          const tip = pos
            .clone()
            .addScaledVector(right, sign * 1.75)
            .addScaledVector(up, 0.57);
          stem('pole', p(x, h - 2.1, d), tip, 0.123, cream);
        }
      }
      light.spill(x, d, 8, ride.color, 0.42);
    }
    // Clearance at the end of the landing ramp.
    for (let m = length - 11; m < length; m += 1.4) {
      const { pos } = profile(ride, m);
      if (pos.y + Cavern.drop < 3.25) Town.barrier(pos.x, pos.z, 0, 0, 2.23, 4);
    }
    tower(ride);
  }
  shell.finish(enamel);
  stream.finish(waveWater(light, true));
  function tower(ride) {
    const [x, h, d] = ride.points[0],
      side = Math.sign(x);
    const paint = ride.color;
    put('block', p(x, h - 0.57, d + 1.45), 8, 0.61, 6, paint);
    put('block', p(x, h - 0.26, d + 1.45), 8.12, 0.18, 6.12, cream);
    for (const s of [-1, 1]) {
      for (const z of [-1, 4]) {
        const xx = x + 3.5 * s;
        light.shade(xx, d + z, 2.53, 0.78);
        put('pole', p(xx, h / 2, d + z), 0.32, h, 0.32, steel);
        Town.barrier(xx, Cavern.zAt(d + z), 0, 0, 0.47, h);
        put('pole', p(xx, 0.32, d + z), 0.7, 0.64, 0.7, cream);
        for (let i = 2; i < h; i += 3.3) put('pole', p(xx, i, d + z), 0.39, 0.32, 0.39, paint);
        stem('pole', p(xx, h - 5, d + z), p(x, h - 0.68, d + z), 0.115, cream);
      }
      for (let i = 0; i < 7; i++)
        put('pole', p(x + s * 3.82, h + 0.48, d - 1.5 + i), 0.058, 1.26, 0.058, cream);
      for (const y of [0.44, 1.08])
        put('block', p(x + s * 3.82, h + y, d + 1.5), 0.097, 0.1, 6.08, cream);
    }
    // Spiral stair around a centre post behind each launch.
    const cx = x + side * 3.6,
      cz = d + 7;
    put('pole', p(cx, h / 2, cz), 0.39, h, 0.39, steel);
    Town.barrier(cx, Cavern.zAt(cz), 0, 0, 3.31, h);
    const steps = Math.ceil(h / 0.19);
    let prev;
    for (let i = 0; i <= steps; i++) {
      const a = (i - steps) * 0.229,
        y = (h * i) / steps - 0.23;
      const at = (r, dy) => p(cx + r * Math.sin(a), y + dy, cz - r * Math.cos(a));
      put('block', at(1.59, 0), 0.71, 0.123, 2.83, i % 4 ? cream : paint, 0, a);
      const tip = at(2.9, 1.12);
      if (i % 2 === 0) stem('pole', at(2.9, 0), tip, 0.053, steel);
      if (prev) stem('pole', prev, tip, 0.069, paint);
      prev = tip;
    }
    // Beacon pylons stay to the sides of the launch camera.
    for (const s of [-1, 1]) {
      const pt = p(x + s * 3.72, h + 3.58, d - 0.8);
      stem('pole', p(x + s * 3.72, h, d - 0.8), pt, 0.113, cream);
      put('bead', pt, 0.46, 0.46, 0.46, paint);
      light.halo(pt, 4.45, paint, 1.32);
    }
    light.spill(x, d, 14, paint, 0.65);
  }
}
