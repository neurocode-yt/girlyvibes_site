function createTreasures(scene, art, meadow) {
  const gold = 0xffbb32,
    trim = 0xffec97,
    rose = 0xb03859;
  const rng = Art.random(8234);
  const chests = Valley.secrets.map(({ x, z, turn }, id) => {
    const root = new THREE.Group();
    root.position.set(x, 0, z);
    root.rotation.y = turn;
    scene.add(root);
    Town.barrier(x, z, 1.45, 0.82, 0.09, 1.42, turn);
    art.shade(x, z, 3.1, 2.4);
    const chest = Art.scenery(root);
    chest.box(0, 0.45, 0, 1.67, 0.77, 0.98, rose);
    for (let j = 0; j < 3; j++) {
      chest.box(0, 0.24 + 0.206 * j, 0, 1.71, 0.18, 1.02, 0xee6483);
    }
    for (const y of [0.12, 0.82]) chest.box(0, y, 0, 1.84, 0.14, 1.09, gold);
    for (const side of [-1, 1]) {
      chest.box(side * 0.61, 0.48, 0, 0.13, 0.74, 1.07, trim);
      for (const y of [0.25, 0.66]) chest.ball(side * 0.61, y, 0.555, 0.046, 0.046, 0.025, rose);
    }
    chest.heart(0, 0.65, 0.56, 0.51, trim);
    chest.heart(0, 0.65, 0.61, 0.29, rose);
    chest.finish();

    const lid = new THREE.Group();
    lid.position.set(0, 0.86, -0.5);
    root.add(lid);
    const top = Art.scenery(lid);
    top.ball(0, 0.055, 0.5, 0.91, 0.48, 0.53, rose);
    top.box(0, 0.025, 0.5, 1.86, 0.13, 1.12, gold);
    for (const dx of [-0.61, 0.61]) {
      for (let j = 0; j < 9; j++) {
        const a = ((j + 0.5) * Math.PI) / 9;
        top.box(dx, 0.065 + Math.sin(a) * 0.44, 0.5 + Math.cos(a) * 0.51, 0.15, 0.2, 0.09, trim, -a);
      }
    }
    top.finish();
    const loot = new THREE.Group();
    root.add(loot);
    const pile = Art.scenery(loot);
    for (let j = 0; j < 22; j++) {
      const a = j * 2.4,
        r = Math.sqrt(j / 22);
      pile.post(
        0.68 * r * Math.cos(a),
        1.07 - 0.17 * r,
        0.34 * r * Math.sin(a),
        0.17,
        0.088,
        j % 3 ? gold : trim,
      );
    }
    pile.finish();
    const glints = new THREE.Group();
    root.add(glints);
    const spark = Art.scenery(glints);
    for (let j = 0; j < 7; j++) {
      const a = j * 2.4;
      const px = 0.89 * Math.sin(a),
        py = 1.4 + j * 0.19,
        pz = 0.78 * Math.cos(a);
      spark.ball(px, py, pz, 0.048, 0.16, 0.048, 0xfff8be);
      spark.ball(px, py, pz, 0.115, 0.045, 0.115, gold);
    }
    spark.finish();
    for (let i = 0; i < 20; i++) {
      const a = 1.1 + i * 0.21 + turn;
      const r = 2.35 + rng();
      meadow.plant(i % 4, x + Math.sin(a) * r, 0, z + Math.cos(a) * r, 1.14, 0.79);
    }
    // A small flight of gold butterflies is the shared clue at each secret entrance.
    const butterflies = new THREE.Group();
    root.add(butterflies);
    const wings = new THREE.SphereGeometry(1, 9, 6);
    const amber = new THREE.MeshBasicMaterial({ color: 0xffbd2e });
    for (let i = 0; i < 4; i++) {
      const insect = new THREE.Group();
      butterflies.add(insect);
      for (const side of [-1, 1]) {
        const wing = new THREE.Mesh(wings, amber);
        wing.scale.set(0.126, 0.086, 0.023);
        wing.position.x = side * 0.088;
        insect.add(wing);
      }
    }
    let open = Town.state.opened.has(id) ? 1 : 0;
    return (s, dt) => {
      const taken = s.opened.has(id);
      open = taken ? THREE.MathUtils.damp(open, 1, 6, dt) : 0;
      lid.rotation.x = -1.63 * open;
      loot.visible = open > 0.18;
      loot.position.y = 0.25 * (open - 1);
      glints.visible = butterflies.visible = !taken;
      glints.rotation.y = s.time * 0.91;
      glints.position.y = 0.18 * Math.sin(s.time * 2);
      if (taken) return;
      butterflies.children.forEach((insect, i) => {
        const t = s.time * 1.4 + i * 2.6;
        insect.position.set(
          0.97 * Math.cos(t),
          1.29 + 0.33 * Math.sin(t * 1.9),
          3.6 + i * 1.02 + 0.55 * Math.sin(t),
        );
        insect.rotation.y = t;
        for (const wing of insect.children)
          wing.rotation.z = Math.sign(wing.position.x) * (0.65 + 0.56 * Math.sin(t * 10));
      });
    };
  });
  return (s, dt) => {
    for (const chest of chests) chest(s, dt);
  };
}
