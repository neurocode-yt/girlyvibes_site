function buildValley(scene, art, meadow) {
  const { local, shade, box, cone, post, beam, ball, ring, heart, clump, detail } = art;
  const rng = Art.random(815);
  const cream = 0xfff2d7,
    rose = 0xe94d7b,
    gold = 0xffb538,
    oak = 0xaa5e40,
    blue = 0x438894;
  const tau = Math.PI * 2;
  const animations = [];
  const trees = [];
  const paint = (color) => new THREE.MeshLambertMaterial({ color });
  const disc = (x, z, r, color, y = 0.016) =>
    detail(new THREE.CircleGeometry(r, 64), paint(color), x, y, z, -Math.PI / 2);

  function groveTree(x, z, size, pink) {
    meadow.tree(x, z, size, pink);
    shade(x, z, size * 5, size * 4.8);
    trees.push([x, z]);
    for (let j = 0; j < 7; j++)
      meadow.plant(j % 3, x + Math.cos(j) * size, 0, z + Math.sin(j) * size, 0.9, 0.6);
  }
  function windowPane(x, y, z, turn) {
    local(x, y, z, turn, () => {
      box(0, 0, 0, 1.07, 1.68, 0.15, cream);
      box(0, 0, 0.08, 0.9, 1.51, 0.08, blue);
      box(0, 0, 0.14, 0.07, 1.49, 0.04, cream);
      box(0, 0.16, 0.14, 0.93, 0.07, 0.04, cream);
      box(0, -0.84, 0.08, 1.26, 0.17, 0.39, oak);
      meadow.windowBox(art, 0, -0.76, 0.18, 1.18);
    });
  }

  // A rotating lattice sail on a tapered stone mill.
  function mill() {
    const x = -58,
      z = -31;
    const turn = 1.15;
    Town.barrier(x, z, 0, 0, 4.35, 16);
    shade(x, z, 15, 14);
    local(x, 0, z, turn, () => {
      detail(new THREE.CylinderGeometry(2.74, 4.15, 10, 32), paint(0xffe6b9), 0, 5, 0).castShadow = true;
      post(0, 0.38, 0, 4.2, 0.76, 0xd37e54);
      for (let i = 0; i < 8; i++) {
        const a = (i * tau) / 8;
        if (i) windowPane(3.78 * Math.sin(a), 2.15, 3.78 * Math.cos(a), a);
        windowPane(3.17 * Math.sin(a), 6.7, 3.17 * Math.cos(a), a);
      }
      box(0, 1.56, 4.02, 2.06, 3.12, 0.31, oak);
      box(0, 1.45, 4.19, 1.69, 2.9, 0.09, 0x3badab);
      heart(0, 2.15, 4.26, 0.7, cream);
      for (const y of [4.42, 9.78]) post(0, y, 0, 4.06 - (y - 4.42) * 0.13, 0.28, oak);
      cone(0, 11.82, 0, 3.66, 4.02, 0xd65b50);
      ring(0, 9.94, 0, 3.57, cream);
      ball(0, 13.92, 0, 0.36, 0.45, 0.36, gold);
      post(0, 14.71, 0, 0.05, 1.48, oak);
      box(0.65, 15.09, 0, 1.24, 0.62, 0.05, rose);
      beam(0, 9.34, 2.1, 0, 9.34, 4.92, 0.28, oak);
    });
    const hub = new THREE.Group();
    hub.position.set(x + 4.85 * Math.sin(turn), 9.34, z + 4.85 * Math.cos(turn));
    hub.rotation.order = 'YXZ';
    hub.rotation.y = turn;
    scene.add(hub);
    const sails = Art.scenery(hub);
    for (let k = 0; k < 4; k++) {
      const a = (k * tau) / 4;
      const dx = Math.sin(a),
        dy = Math.cos(a);
      const plank = (u, v, w, h, d, color) =>
        sails.box(u * dy + v * dx, v * dy - u * dx, 0, w, h, d, color, 0, 0, -a);
      plank(0, 3.05, 0.19, 6.1, 0.2, oak);
      plank(0.65, 3.88, 1.17, 4.35, 0.06, cream);
      plank(1.26, 3.88, 0.09, 4.48, 0.12, oak);
      for (let j = 0; j < 9; j++) plank(0.64, 1.74 + j * 0.54, 1.36, 0.072, 0.12, oak);
      plank(0.66, 5.79, 1.14, 0.36, 0.09, rose);
    }
    sails.ball(0, 0, 0, 0.71, 0.71, 0.48, oak);
    sails.ball(0, 0, 0.35, 0.46, 0.46, 0.24, gold);
    sails.finish();
    animations.push((t) => (hub.rotation.z = t * 0.28));
    for (let i = 0; i < 500; i++) {
      const px = -74 + rng() * 26,
        pz = -45 + rng() * 7.5;
      if (meadow.isPath(px, pz)) continue;
      const h = 0.65 + 0.6 * rng();
      box(px, h / 2, pz, 0.039, h, 0.039, 0xcd9329, 0, 0, -0.09);
      ball(px + 0.049, h, pz, 0.082, 0.24, 0.074, i % 2 ? 0xffc43c : 0xffdc65, 0, 0, -0.18);
    }
  }

  function lake() {
    const x = 58,
      z = -30;
    const water = disc(x, z, 12.55, 0x43c8db, 0.049);
    water.scale.y = 1.12;
    Town.barrier(x, z, 0, 3.4, 12.4, 6, 0, null);
    for (let j = 0; j < 105; j++) {
      const a = (j * tau) / 105;
      const px = x + Math.sin(a) * 12.55,
        pz = z + Math.cos(a) * 14.04;
      clump(
        px,
        0.21,
        pz,
        0.8 + rng() * 0.6,
        0.39 + rng() * 0.47,
        0.85,
        [0xbcaaa4, 0xecd4b5, 0x908589][j % 3],
        0,
        a,
      );
      if (j % 3 === 0) meadow.reeds(px, pz, 1.36);
      if (j % 2) meadow.plant(j % 4, px + Math.sin(a), 0, pz + Math.cos(a), 1.23, 0.75);
    }
    for (let i = 0; i < 90; i++) {
      const a = i * 2.4,
        r = 4 + rng() * 7.8;
      ball(
        x + r * Math.sin(a),
        0.068,
        z + 1.12 * r * Math.cos(a),
        0.18 + rng() * 0.56,
        0.012,
        0.055,
        i % 3 ? 0x93eaee : 0xfffadb,
      );
    }
    for (let i = 0; i < 4; i++) {
      const radius = 8.2 + 1.45 * i;
      const wake = detail(
        new THREE.RingGeometry(radius, radius + 0.055, 80),
        paint(0xa8f4ef),
        x,
        0.077,
        z,
        -Math.PI / 2,
      );
      animations.push((t) => wake.scale.setScalar(1 + 0.026 * Math.sin(t * 1.41 + i * 1.58)));
    }
    post(x, 0.3, z, 4.7, 0.86, 0xe2c6a2);
    post(x, 0.71, z, 4.52, 0.13, 0x80c257);
    for (let i = 0; i < 6; i++) {
      const r = 2.42 - i * 0.15;
      post(x, 1.74 + i * 1.95, z, r, 2, i % 2 ? cream : 0xe65966);
      windowPane(x, 1.91 + i * 1.95, z + r, 0);
      windowPane(x - r, 1.91 + i * 1.95, z, -Math.PI / 2);
    }
    post(x, 12.6, z, 2.64, 0.42, oak);
    post(x, 13.83, z, 1.68, 2.1, 0xffde72);
    for (let i = 0; i < 18; i++) {
      const a = (i * tau) / 18;
      post(x + 2.46 * Math.cos(a), 13.31, z + 2.46 * Math.sin(a), 0.061, 1.05, cream);
      if (i % 3 === 0) post(x + 1.76 * Math.cos(a), 13.83, z + 1.76 * Math.sin(a), 0.125, 2.2, oak);
    }
    ring(x, 13.82, z, 2.46, cream);
    cone(x, 16, z, 2.46, 2.46, 0xd44665);
    ball(x, 17.26, z, 0.32, 0.46, 0.32, gold);
    for (let i = 0; i < 3; i++) {
      const boat = new THREE.Group();
      scene.add(boat);
      const hull = Art.scenery(boat);
      hull.ball(0, 0, 0, 1.42, 0.43, 0.59, [rose, 0xf59523, 0x855ab2][i]);
      hull.post(0, 1.51, 0, 0.047, 2.85, oak);
      for (const direction of [-1, 1]) {
        const cloth = new THREE.BufferGeometry();
        cloth.setAttribute(
          'position',
          new THREE.Float32BufferAttribute(
            [0, 0.51, 0, 1.22 * direction, 0.51, 0, 0, 2.72 + (direction - 1) * 0.28, 0],
            3,
          ),
        );
        boat.add(
          new THREE.Mesh(
            cloth,
            new THREE.MeshBasicMaterial({
              color: direction === 1 ? cream : 0xff8196,
              side: THREE.DoubleSide,
            }),
          ),
        );
      }
      hull.finish();
      animations.push((t) => {
        const a = t * 0.072 + (i * tau) / 3;
        boat.position.set(
          x + 8.4 * Math.sin(a),
          0.24 + 0.054 * Math.sin(t * 2 + i),
          z + 9 * Math.cos(a),
        );
        boat.rotation.set(0.067 * Math.sin(t + i), a, 0);
      });
    }
  }

  function pavilion(x, z) {
    disc(x, z, 5.55, 0xfcc59c);
    disc(x, z, 5.18, 0xffe7c1, 0.021);
    for (let j = 0; j < 8; j++) {
      const a = (j * tau) / 8,
        px = x + 4.5 * Math.sin(a),
        pz = z + 4.5 * Math.cos(a);
      post(px, 2.56, pz, 0.16, 5.12, 0xc74d62);
      Town.barrier(px, pz, 0, 0, 0.18, 5.32);
      for (const y of [0.31, 4.6]) post(px, y, pz, 0.26, 0.48, gold);
      const lx = x + 5.28 * Math.sin(a + tau / 16),
        lz = z + 5.28 * Math.cos(a + tau / 16);
      post(lx, 4.63, lz, 0.038, 0.87, oak);
      ball(lx, 4.06, lz, 0.41, 0.55, 0.41, 0xff6278);
      for (const y of [3.68, 4.43]) post(lx, y, lz, 0.29, 0.12, gold);
      post(lx, 3.39, lz, 0.05, 0.45, rose);
    }
    for (let j = 0; j < 3; j++) {
      const y = 5.86 + j * 1.11,
        r = 6.4 - j * 1.79;
      cone(x, y, z, r, 1.95, 0xce4c74);
      ring(x, y - 0.96, z, r, gold);
      for (let k = 0; k < 12; k++) {
        const a = (k * tau) / 12;
        beam(x, y + 0.96, z, x + r * Math.sin(a), y - 0.93, z + r * Math.cos(a), 0.075, 0xff9a94);
      }
    }
    Town.cameraBarrier(x, z, 11.2, 11.2, 9.2, 4.86);
    ball(x, 9.05, z, 0.36, 0.48, 0.36, gold);
    post(x, 0.52, z, 0.36, 1.04, oak);
    post(x, 1.04, z, 1.46, 0.15, 0xf5a278);
    Town.barrier(x, z, 0, 0, 1.42, 1.52);
    for (let j = 0; j < 6; j++) {
      const a = (j * tau) / 6;
      post(x + Math.sin(a), 1.26, z + Math.cos(a), 0.14, 0.27, cream);
      post(x + Math.sin(a), 1.4, z + Math.cos(a), 0.12, 0.015, oak);
    }
    ball(x, 1.43, z, 0.39, 0.38, 0.39, rose);
    post(x, 1.81, z, 0.21, 0.1, gold);
  }

  function wheel(x, z) {
    const r = 8.7;
    for (const side of [-1, 1]) {
      beam(x - 5, 0, z + side * 2.4, x, 11, z + side, 0.39, 0xf35b85);
      beam(x + 5, 0, z + side * 2.4, x, 11, z + side, 0.39, 0xf35b85);
    }
    Town.barrier(x, z, 11, 5.4, 0.18, 21);
    const rotor = new THREE.Group();
    rotor.position.set(x, 11, z);
    scene.add(rotor);
    const frame = Art.scenery(rotor);
    const cabins = [];
    const tints = [0xee4275, 0xfaa738, 0x42bbbe, 0x9562d7];
    for (const side of [-1, 1]) {
      frame.detail(new THREE.TorusGeometry(r, 0.16, 8, 64), paint(0xe86092), 0, 0, side * 0.81);
      frame.detail(new THREE.TorusGeometry(r - 1, 0.12, 8, 64), paint(cream), 0, 0, side * 0.81);
      frame.heart(0, 0, side * 1.17, 3.47, rose, side < 0 ? Math.PI : 0);
    }
    for (let j = 0; j < 12; j++) {
      const a = (tau * j) / 12,
        dx = r * Math.cos(a),
        dy = r * Math.sin(a);
      frame.beam(dx, dy, -1, dx, dy, 1, 0.11, oak);
      for (const side of [-1, 1]) {
        frame.beam(0, 0, 0, dx, dy, side * 0.81, 0.084, cream);
        frame.ball(dx, dy, side * 0.86, 0.28, 0.28, 0.28, gold);
      }
      const cabin = new THREE.Group();
      rotor.add(cabin);
      cabin.position.set(dx, dy, 0);
      cabins.push(cabin);
      const seat = Art.scenery(cabin);
      seat.post(0, -1.28, 0, 1.02, 0.73, tints[j % 4]);
      seat.post(0, -0.89, 0, 1.07, 0.1, cream);
      seat.cone(0, -0.04, 0, 1.11, 0.49, tints[j % 4]);
      for (const sign of [-1, 1]) seat.post(sign * 0.82, -0.56, 0, 0.061, 0.97, cream);
      seat.finish();
    }
    frame.finish();
    animations.push((t) => {
      rotor.rotation.z = t * 0.115;
      for (const cabin of cabins) cabin.rotation.z = -rotor.rotation.z;
    });
  }
  function tent(x, z, color) {
    Town.barrier(x, z, 0, 0, 3.5, 6.9);
    shade(x, z, 10, 10);
    for (let i = 0; i < 16; i++) {
      const a = (i * tau) / 16;
      const mat = paint(i % 2 ? cream : color);
      const roof = new THREE.CylinderGeometry(0.09, 4.05, 3, 3, 1, true, a, tau / 16);
      detail(roof, mat, x, 5, z).castShadow = true;
      const panel = new THREE.CylinderGeometry(3.43, 3.53, 3.5, 3, 1, true, a, tau / 16);
      detail(panel, mat, x, 1.75, z).castShadow = true;
      ball(
        x + 3.88 * Math.sin(a + tau / 32),
        3.48,
        z + 3.88 * Math.cos(a + tau / 32),
        0.79,
        0.49,
        0.79,
        i % 2 ? cream : color,
      );
    }
    post(x, 7, z, 0.055, 1.6, gold);
    box(x + 0.7, 7.27, z, 1.4, 0.64, 0.05, color);
    ball(x, 7.88, z, 0.15, 0.17, 0.15, gold);
  }

  mill();
  lake();
  pavilion(-56, 16);
  wheel(56, 16);
  tent(62, 24, 0xe85c86);
  tent(49, 9, 0x997ae3);
  tent(75, 31, 0x44bdb5);
  tent(82, 27, 0xfa728b);

  // A clipped garden with a concealed turn behind the palace.
  function hedgeWall(x, z, w, d) {
    Town.barrier(x, z, w, d, 0.12, 2.45);
    box(x, 1.05, z, w, 2.1, d, 0x497d40);
    const n = Math.ceil(Math.max(w, d) / 1.1);
    for (let j = 0; j < n; j++) {
      const along = (j + 0.5) / n - 0.5;
      const px = x + (w > d ? w * along : 0),
        pz = z + (d > w ? d * along : 0);
      meadow.hedge(px, 1.56, pz, 0.97, 0.94, 0.98);
      if (j % 3 === 0) meadow.plant(3, px + 0.71, 0, pz + 0.67, 1.15, 1.2);
    }
  }
  for (const side of [-1, 1]) {
    hedgeWall(3 + side * 10, -94, 16, 1.25);
    hedgeWall(3 + side * 14, -89.7, 1.3, 7.4);
    for (let j = 0; j < 4; j++) {
      const px = 3 + side * (4.2 + j * 2.7);
      post(px, 0.4, -72.7, 0.88, 0.8, cream);
      meadow.hedge(px, 1.42, -72.7, 1.12, 1.28, 1.1);
      meadow.plant(3, px, 0.77, -71.95, 1.45, 1.15);
      Town.barrier(px, -72.7, 0, 0, 0.91, 2.36);
    }
  }
  hedgeWall(-31, -83, 10, 1.5);
  hedgeWall(-36, -86, 1.5, 7.4);
  hedgeWall(-28, -89, 7.1, 1.5);
  hedgeWall(-26.5, -84.5, 1.2, 3);
  hedgeWall(23, -60, 9, 1.35);
  hedgeWall(19, -56.5, 1.5, 6.5);
  hedgeWall(24, -54, 5.8, 1.4);
  // The rock alcoves are approached from the edges of the loop.
  function rocks(x, z, turn) {
    for (let i = 0; i < 11; i++) {
      const a = turn + 1.18 + (i * (tau - 2.36)) / 10;
      const px = x + 4.85 * Math.sin(a),
        pz = z + 4.85 * Math.cos(a);
      const h = 2.6 + rng() * 2.8;
      clump(px, h * 0.31, pz, 1.56, h * 0.7, 1.63, i % 2 ? 0x927b81 : 0xb6a4a3, 0, a);
      clump(px, h * 0.89, pz, 1.4, 0.51, 1.44, 0x79a54c, 0, a);
      Town.barrier(px, pz, 0, 0, 1.36, h);
      meadow.plant(1, x + 3.7 * Math.sin(a), 0, z + 3.7 * Math.cos(a), 1.21, 0.81);
    }
  }
  for (const i of [0, 1, 3]) {
    const secret = Valley.secrets[i];
    rocks(secret.x, secret.z, secret.turn);
  }

  // Flower borders and woods leave the centre of every trail walkable.
  for (const { points, width } of Valley.roads.slice(0, Valley.townRoads)) {
    for (let i = 2; i < points.length; i++) {
      const p = points[i];
      if (Math.abs(p.x) < 25 && p.z > -48 && p.z < 39) continue;
      const angle = Math.atan2(p.z - points[i - 1].z, p.x - points[i - 1].x);
      const side = i % 2 ? 1 : -1;
      const d = side * (width * 0.5 + 0.65 + rng() * 1.22);
      const x = p.x - d * Math.sin(angle),
        z = p.z + d * Math.cos(angle);
      if (meadow.isPath(x, z)) continue;
      if (i % 13 < 9) {
        for (let j = 0; j < 3; j++) {
          meadow.plant(
            (i + j) % 4,
            x + rng() * 1.2 - 0.6,
            0,
            z + rng() * 1.2 - 0.6,
            0.8 + rng() * 0.55,
            0.53 + rng() * 0.51,
          );
        }
      }
    }
  }
  for (let i = 0; i < 560; i++) {
    const x = rng() * 183 - 91.5,
      z = rng() * 157 - 102;
    if (Math.abs(x) < 29 && z > -52 && z < 40) continue;
    if (z < -67 && Math.abs(x) < 39) continue;
    if (Math.hypot(58 - x, -30 - z) < 18 || Math.hypot(-58 - x, -31 - z) < 13) continue;
    if (Math.hypot(56 - x, 16 - z) < 16 || Math.hypot(-56 - x, 16 - z) < 10) continue;
    if (Valley.secrets.some((p) => Math.hypot(x - p.x, z - p.z) < 7)) continue;
    if (trees.some(([tx, tz]) => Math.hypot(tx - x, tz - z) < 6.8)) continue;
    if (
      meadow.isPath(x, z) ||
      meadow.isPath(x + 1.4, z) ||
      meadow.isPath(x - 1.4, z) ||
      meadow.isPath(x, z + 1.4) ||
      meadow.isPath(x, z - 1.4)
    )
      continue;
    groveTree(x, z, 0.85 + rng() * 0.54, (x < -30 && z > 0) || rng() < 0.36);
  }

  // A low rail follows the playable perimeter, with trees and hills beyond it.
  function rail(x, z, dx, dz, count) {
    for (let i = 0; i <= count; i++) {
      const px = x + dx * i,
        pz = z + dz * i;
      if (pz < Valley.bounds.north && Math.abs(px) < 18) continue;
      if (Valley.house && pz < Valley.bounds.north && Math.abs(px-Valley.house.x)<29) {
        // Leave the entrance free without changing later rail plantings.
        if (i%2===0) rng();
        continue;
      }
      post(px, 0.75, pz, 0.122, 1.5, oak);
      ball(px, 1.49, pz, 0.15, 0.16, 0.15, cream);
      if (i < count)
        for (const y of [0.52, 1.09])
          box(px + dx / 2, y, pz + dz / 2, Math.abs(dx) + 0.09, 0.15, Math.abs(dz) + 0.09, 0xecad6e);
      if (i % 2 === 0)
        clump(px + Math.sign(px) * 2.4, 0.82, pz + Math.sign(pz) * 2.4, 3.2, 1.2 + rng(), 3.2, 0x78b357);
      if (i % 3 === 0) meadow.plant(i % 4, px, 0, pz, 1.51, 1.19);
    }
  }
  const { east, west, north, south } = Valley.bounds;
  for (const x of [west - 1.1, east + 1.1]) rail(x, north - 1.1, 0, (south - north + 2.2) / 162, 162);
  for (const z of [north - 1.1, south + 1.1]) rail(west - 1.1, z, (east - west + 2.2) / 182, 0, 182);
  return (t) => {
    for (const animate of animations) animate(t);
  };
}
