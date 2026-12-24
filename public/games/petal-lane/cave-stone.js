// The passage flares into an enormous mineral vault. Cross sections follow
// the same curves as the player boundary, with rough stone outside that line.
function carveCavern(art, light, deck) {
  const start = deck ? 180 : 0,
    end = deck ? 350 : 180;
  const { position: p, texture, surface, define, put, tau } = art;
  const random = Art.random(38171);
  const { smoothstep } = THREE.MathUtils;
  const stone = new THREE.MeshBasicMaterial({
    map: texture,
    vertexColors: true,
    side: THREE.DoubleSide,
  });
  light.illuminate(stone);
  const floor = surface(),
    vault = surface();
  const blue = new THREE.Color(0x304875),
    purple = new THREE.Color(0x513a7b);
  const pool = new THREE.Color(0x2da3b1),
    dust = new THREE.Color(0xa088bb);
  const dark = new THREE.Color(0x222046);
  const c = new THREE.Color();
  const cols = deck ? 92 : 124,
    ribs = 52,
    rows = (end - start) * (deck ? 1 : 2);
  for (let j = 0; j <= rows; j++) {
    const d = start + (j * (end - start)) / rows,
      w = Cavern.width(d),
      h = Cavern.ceiling(d);
    const gallery = smoothstep(d, 58, 97);
    for (let k = 0; k <= cols; k++) {
      const x = (w + 5) * ((2 * k) / cols - 1);
      if (deck) {
        const radius = Math.hypot(x, d - 252);
        const ring = Math.min(Math.abs(radius - 25), Math.abs(Math.hypot(x, d - 304) - 22));
        c.set(0xa1bddd).lerp(dark, 1 - smoothstep(w - Math.abs(x), 1, 16));
        if (ring < 1.15 || (Math.abs(Math.abs(x) - 4) < 0.56 && d < 226)) c.set(0xffbc9e);
        floor.point(p(x, 0, d), c, x / 5, d / 5);
        floor.join(j, k, cols + 1);
        continue;
      }
      const delta = Math.hypot(x, d - 124) - 28;
      let walk = Math.min(Math.hypot(x, Math.max(0, d - 97)), Math.abs(delta));
      walk = Math.min(walk, Math.hypot(x, Math.max(0, 152 - d)));
      // Two walks branch out to the smaller grottoes.
      for (const sign of [-1, 1]) {
        const a = sign * x - 40;
        walk = Math.min(walk, Math.abs(Math.hypot(a, d - 124) - 19));
      }
      const variation =
        Math.sin(x * 1.73 + Math.cos(d * 0.95)) * 0.46 + Math.sin(d * 0.57 + x * 0.53) * 0.37;
      const path = 1 - smoothstep(walk + variation, 1.55, 4.55);
      const nearest = Math.min(...Cavern.pools.map((a) => Math.hypot(x - a.x, d - a.d) - a.r));
      c.copy(blue).lerp(purple, 0.48 + 0.4 * Math.cos(d * 0.24 + x * 0.22));
      c.lerp(dust, path * 0.69);
      c.lerp(pool, 0.9 * (1 - smoothstep(nearest, 0, 8)));
      c.lerp(dark, 0.88 * (1 - smoothstep(w - Math.abs(x), 0, 6)));
      c.multiplyScalar(0.82 + 0.13 * variation + 0.11 * Math.sin(x * 0.3 + d * 0.59) + 0.15 * random());
      c.lerp(new THREE.Color(0xeac491), 1 - smoothstep(d, 0, 11));
      floor.point(p(x, 0, d), c, x * 0.157, d * 0.157);
      floor.join(j, k, cols + 1);
    }
    for (let k = 0; k <= ribs; k++) {
      const a = (Math.PI * k) / ribs,
        v = Math.sin(a);
      const swell =
        0.41 * Math.sin(a * 23 + d * 0.49) +
        0.33 * Math.cos(a * 41 - d * 0.26) +
        (d === 180 ? 0.5 : random()) * 0.61;
      const radius = w + 1.85 + (1 + gallery) * swell;
      const x = Math.cos(a) * radius;
      const y = -1 + v * (h + 2 + swell * 2.1) + Math.min(4, v * 13);
      c.set(0x26214f).lerp(new THREE.Color(0x61509a), 0.4 + 0.28 * Math.cos(a * 11 + d * 0.13));
      c.lerp(new THREE.Color(0x175579), 0.27 + 0.22 * Math.sin(d * 0.32));
      c.multiplyScalar((0.43 + random() * 0.28 + 0.24 * Math.sin(4 * a - d * 0.8)) * (1.25 - 0.43 * v));
      vault.point(p(x, y, d), c, a * 6, d * 0.134);
      vault.join(j, k, ribs + 1);
    }
  }
  floor.finish(deck || stone);
  vault.finish(stone);
  // Rounded fractures, dark undersides and pale exposed edges on the shelves.
  function rockGeometry(detail) {
    const g = new THREE.IcosahedronGeometry(1, detail);
    const pos = g.attributes.position,
      colors = [];
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i),
        y = pos.getY(i),
        z = pos.getZ(i);
      const r =
        1 + 0.085 * Math.sin(5 * x + 3 * z) * Math.cos(4 * y + 5 * z) + 0.06 * Math.sin(8 * y + 2 * x);
      const light = (0.74 + 0.37 * y - 0.12 * x + 0.07 * z) * (0.96 + 0.12 * Math.sin(14 * y + 2 * x));
      colors.push(light, light, light * (1.05 - 0.09 * y));
      pos.setXYZ(i, x * r, Math.tanh(y * 1.25) * r, z * r);
    }
    g.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    g.computeVertexNormals();
    return g;
  }
  define('rock', rockGeometry(0), stone);
  define('boulder', rockGeometry(1), stone);
  const tones = [0x493979, 0x433a71, 0x354580, 0x293b6b, 0x344e7f, 0x534183];
  const rock = (x, y, d, w, h, t, tint = tones[Math.floor(random() * tones.length)], yaw = 0) =>
    put(
      w > 3 ? 'boulder' : 'rock',
      p(x, y, d),
      w,
      h,
      t,
      tint,
      (random() - 0.5) * 0.22,
      yaw,
      (random() - 0.5) * 0.15,
    );
  for (const side of [-1, 1]) {
    for (let d = start + 2; d < end; d += 2.8 + random() * 1.9) {
      const w = Math.max(Cavern.width(d), Cavern.width(d - 4), Cavern.width(d + 4)),
        h = Cavern.ceiling(d),
        size = 1 + smoothstep(d, 60, 92);
      for (let i = 0; i < 6; i++) {
        const y = (h * (i + random() * 0.43)) / 6;
        const spread = (1.3 + random() * 2.6) * size;
        const x = w * Math.sqrt(Math.max(0.38, 1 - 0.9 * (y / h) ** 2));
        rock(
          side * (x + spread * 0.61 + 0.55),
          y,
          d,
          spread,
          (2.2 + random() * 2.6) * size,
          3 + random() * 2.65,
        );
      }
      for (let i = 0; i < 7; i++) {
        const r = 0.19 + random() * 0.84;
        rock(side * (w - random() * 1.48), r * 0.26, d + random() * 3, r, r * 0.83, r * 1.23, 0x585389);
      }
    }
  }
  if (deck) {
    for (let i = 0; i < 84; i++) rock(((i % 14) - 6.5) * 8, Math.floor(i / 14) * 11, 349, 9, 13, 6);
    return rock;
  }
  for (const [x, d, r] of Cavern.columns) {
    const height = Cavern.ceiling(d);
    for (let i = 0; i < 12; i++) {
      const t = i / 11,
        rad = r * (1.04 + 1.3 * Math.pow(t, 4));
      rock(x + 0.48 * Math.sin(7 * t), t * height, d, rad, 4.6, rad * 0.86, undefined, i * 0.51);
    }
  }
  // A deeply scalloped entrance with a high lintel and grass-covered shoulders.
  for (let i = 0; i < 27; i++) {
    const a = (i * Math.PI) / 26;
    const x = Math.cos(a) * 14,
      y = 15.85 * Math.sin(a);
    rock(x, y, 1.4, 4.48, 3.91, 4.42, i % 3 ? 0x68668b : 0x807490);
    rock(x * 1.43, y * 1.17, 5, 6.2, 5.7, 7.2, 0x827994);
    rock(x * 1.45, y * 1.17 + 4, 5, 5.4, 1.6, 6, 0x679764);
  }
  for (let side of [-1, 1]) {
    for (let j = 0; j < 28; j++) {
      const t = random(),
        d = random() * 12;
      rock(
        side * (15 + 16 * t),
        random() * (13 - 9 * t),
        d,
        4 + random() * 3,
        4 + random() * 4,
        6,
        0x797490,
      );
    }
  }
  return rock;
}
