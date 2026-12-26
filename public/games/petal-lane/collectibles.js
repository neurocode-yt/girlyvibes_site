function createCollectibles(scene) {
  const random = Art.random(748);
  const gold = new THREE.MeshPhongMaterial({
    color: 0xffb409,
    emissive: 0x743000,
    specular: 0xffe696,
    shininess: 22,
  });
  const bevel = new THREE.MeshPhongMaterial({
    color: 0xffdb34,
    emissive: 0xa54800,
    specular: 0xfffed2,
    shininess: 20,
  });
  const orange = new THREE.MeshBasicMaterial({ color: 0xd97807 });
  const face = new THREE.MeshBasicMaterial({ color: 0xfff19e });
  const disc = new THREE.CylinderGeometry(0.4, 0.4, 0.123, 40);
  const ring = new THREE.TorusGeometry(0.356, 0.045, 10, 40);
  const inner = new THREE.TorusGeometry(0.302, 0.013, 6, 40);
  const star = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 ? 0.132 : 0.238,
      a = (i * Math.PI) / 5;
    const x = Math.sin(a) * r,
      y = Math.cos(a) * r;
    if (i === 0) star.moveTo(x, y);
    else star.lineTo(x, y);
  }
  star.closePath();
  const stamp = new THREE.ExtrudeGeometry(star, {
    depth: 0.012,
    bevelSize: 0.009,
    bevelThickness: 0.009,
    bevelSegments: 2,
  });
  const sparkle = Art.texture(64, 64, (ctx) => {
    ctx.fillStyle = '#ffffed';
    ctx.beginPath();
    ctx.moveTo(32, 0);
    ctx.quadraticCurveTo(36, 29, 61, 32);
    ctx.quadraticCurveTo(36, 35, 32, 64);
    ctx.quadraticCurveTo(28, 35, 3, 32);
    ctx.quadraticCurveTo(28, 29, 32, 0);
    ctx.fill();
  });
  const particles = Array.from({ length: 72 }, () => ({
    position: new THREE.Vector3(),
    age: 1,
    v: new THREE.Vector3(),
  }));
  const shadows = new THREE.MeshBasicMaterial({
    map: Art.shadeMap,
    transparent: true,
    depthWrite: false,
    opacity: 0.81,
  });
  const plane = new THREE.PlaneGeometry(1.13, 0.57);
  // Every visible coin shares one draw per part regardless of the number of pickups in view.
  function batch(geometry, material, capacity) {
    const mesh = new THREE.InstancedMesh(geometry, material, capacity);
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    mesh.frustumCulled = false;
    scene.add(mesh);
    return mesh;
  }
  const count = Town.coins.length;
  const bases = batch(plane, shadows, count);
  const bodies = batch(disc, gold, count);
  const rims = batch(ring, bevel, count * 2);
  const grooves = batch(inner, orange, count * 2);
  const backing = batch(stamp, orange, count * 2);
  const stars = batch(stamp, face, count * 2);
  const highlights = batch(
    new THREE.PlaneGeometry(),
    new THREE.MeshBasicMaterial({
      map: sparkle,
      transparent: true,
      depthWrite: false,
    }),
    count * 3 + particles.length,
  );
  const parts = [bases, bodies, rims, grooves, backing, stars, highlights];
  const coin = new THREE.Object3D(),
    piece = new THREE.Object3D();
  const matrix = new THREE.Matrix4();
  function stampPart(batch, y, z, rotation = 0) {
    piece.position.set(0, y, z);
    piece.rotation.set(rotation, 0, 0);
    piece.scale.setScalar(1);
    piece.updateMatrix();
    batch.setMatrixAt(batch.count++, matrix.multiplyMatrices(coin.matrix, piece.matrix));
  }

  let cursor = 0;
  function collect(i) {
    const treasure = i >= count;
    const { x, z } = treasure ? Valley.secrets[i - count] : Town.coins[i];
    for (let j = 0; j < (treasure ? 54 : 18); j++) {
      const p = particles[cursor++ % particles.length];
      p.age = 0;
      p.position.set(x, !treasure && Town.coins[i].hoop ? 4.58 : StarPark.height(x, z) + 0.85, z);
      p.v.set((random() - 0.5) * 3.5, random() * (treasure ? 6 : 3.8), (random() - 0.5) * 3.5);
    }
  }

  const petals = new THREE.InstancedMesh(
    new THREE.SphereGeometry(1, 6, 4),
    new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }),
    145,
  );
  const leaves = Array.from({ length: petals.count }, (_, i) => {
    petals.setColorAt(i, new THREE.Color(i % 3 === 0 ? 0xff7fac : 0xffdae9));
    return { x: random() * 16 - 8, z: random() * 45 - 8, h: random() * 8, rate: 0.45 + random() * 0.5 };
  });
  petals.frustumCulled = false;
  scene.add(petals);
  const transform = new THREE.Object3D();
  const forward = new THREE.Vector3();
  function update(s, dt, camera) {
    const t = s.time;
    camera.getWorldDirection(forward);
    const origin = camera.position.dot(forward);
    for (const mesh of parts) mesh.count = 0;
    for (const id of Town.nearbyCoins()) {
      if (s.collected.has(id)) continue;
      const { x, z, hoop } = Town.coins[id];
      const range = Math.hypot(s.x - x, s.z - z);
      if (range >= 21) continue;
      const surface = StarPark.height(x, z);
      const height = (hoop ? 4.58 : surface + 0.73) + 0.113 * Math.sin(t * 2.26 + id);
      coin.position.set(x, height, z);
      // Projected size depends on depth, even at the edges of a wide screen.
      const near = THREE.MathUtils.smoothstep(coin.position.dot(forward) - origin, 1.55, 4.15);
      const fade = near * (1 - THREE.MathUtils.smoothstep(range, 15, 21));
      if (!fade) continue;
      piece.position.set(x, surface + 0.058, z);
      piece.rotation.set(-Math.PI / 2, 0, 0);
      piece.scale.setScalar(fade);
      piece.updateMatrix();
      if (!hoop) bases.setMatrixAt(bases.count++, piece.matrix);
      coin.scale.setScalar(fade * (id < 12 ? 0.85 : 0.68));
      coin.rotation.set(-0.12, camera.rotation.y + 0.48 * Math.sin(t * 1.9 + id * 0.93), 0);
      coin.updateMatrix();
      stampPart(bodies, 0, 0, Math.PI / 2);
      for (const side of [-1, 1]) {
        stampPart(rims, 0, 0.06 * side);
        stampPart(grooves, 0, 0.066 * side);
        stampPart(backing, -0.024, 0.071 * side);
        stampPart(stars, 0, 0.091 * side);
      }
      piece.rotation.copy(camera.rotation);
      for (let k = 0; k < 3; k++) {
        const a = id + k * 2.22 + t * 0.83;
        const r = 0.43 + 0.14 * Math.sin(a * 2);
        piece.position.set(x + Math.cos(a) * r, height + 0.49 * Math.sin(a), z + 0.17);
        piece.scale.setScalar(fade * 0.24 * Math.pow(0.5 + 0.5 * Math.sin(6 * t + id + k * 3.7), 2));
        piece.updateMatrix();
        highlights.setMatrixAt(highlights.count++, piece.matrix);
      }
    }
    // Pickup sparkles and the glints on each coin share one draw call.
    piece.rotation.copy(camera.rotation);
    for (const p of particles) {
      if (p.age >= 1) continue;
      p.age += dt * 1.43;
      p.v.y -= dt * 5;
      piece.position.copy(p.position.addScaledVector(p.v, dt));
      piece.scale.setScalar(Math.max(0, 0.31 * (1 - p.age)));
      piece.updateMatrix();
      highlights.setMatrixAt(highlights.count++, piece.matrix);
    }
    for (const mesh of parts) {
      if (!mesh.count) continue;
      mesh.instanceMatrix.clearUpdateRanges();
      mesh.instanceMatrix.addUpdateRange(0, mesh.count * 16);
      mesh.instanceMatrix.needsUpdate = true;
    }
    leaves.forEach(({ x, z, h, rate }, i) => {
      transform.position.set(
        x + 1.29 * Math.sin(t * rate + i),
        8 - ((t * rate + h) % 8),
        z + 0.73 * Math.cos(t + i),
      );
      const size = THREE.MathUtils.smoothstep(transform.position.distanceToSquared(camera.position), 0.25, 3);
      transform.scale.set(0.046, 0.014, 0.086).multiplyScalar(size);
      transform.rotation.set(t * rate + i, t * 1.2 + i, t * 0.8 + i);
      transform.updateMatrix();
      petals.setMatrixAt(i, transform.matrix);
    });
    petals.instanceMatrix.needsUpdate = true;
  }
  return { update, collect };
}
