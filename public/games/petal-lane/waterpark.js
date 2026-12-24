// Each chamber owns its static batches and light map. Surface frames skip both.
function buildWaterpark(scene) {
  const root = new THREE.Group();
  root.name = 'Moonwave Waterpark';
  scene.add(root);
  const art = caveArt(root),
    light = cavernLight(art, 180);
  const rock = carveCavern(art, light, poolDeck(light));
  const gloss = new THREE.MeshPhongMaterial({ shininess: 46, specular: 0x60709a, emissive: 0x110925 });
  art.define('pole', new THREE.CylinderGeometry(1, 1, 1, 12), gloss);
  art.define('block', new THREE.BoxGeometry(), gloss);
  art.define('bead', new THREE.SphereGeometry(1, 10, 7), new THREE.MeshBasicMaterial());
  const wake = fillPools(art, light);
  buildFlumes(art, light);
  parkSigns(art, light);
  poolGarden(art, light, rock);
  growCrystals(art, light, rock, true);
  cavernWater(art, light, rock, true);
  light.finish();
  const detail = art.flush();
  return (s, eye) => {
    root.visible = Cavern.depth(eye.z) > 113;
    detail(eye);
    if (root.visible) wake(s);
    light.time.value = s.time;
  };
}
function cavernSign(art, word, subtitle, pos, w, tint, turn = 0) {
  const map = Art.texture(1024, 256, (c, w, h) => {
    const color = '#' + new THREE.Color(tint).getHexString();
    c.beginPath();
    c.roundRect(12, 12, w - 24, h - 24, 100);
    const gradient = c.createLinearGradient(0, 0, 0, h);
    gradient.addColorStop(0, '#343270');
    gradient.addColorStop(1, '#141846');
    c.fillStyle = gradient;
    c.fill();
    c.strokeStyle = color;
    c.lineWidth = 18;
    c.stroke();
    c.strokeStyle = '#fff9de';
    c.lineWidth = 5;
    c.stroke();
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillStyle = '#fff7df';
    c.shadowBlur = 13;
    c.shadowColor = color;
    c.font = '1000 118px Nunito, sans-serif';
    c.fillText(word, 512, 107, 829);
    c.font = '1000 52px Nunito, sans-serif';
    c.fillStyle = color;
    c.fillText(subtitle, 512, 192, 810);
    for (const x of [64, 960]) {
      c.save();
      c.translate(x, 128);
      c.scale(0.55, 1);
      c.rotate(Math.PI / 4);
      c.fillStyle = '#fff3be';
      c.fillRect(-20, -20, 40, 40);
      c.restore();
    }
  });
  const board = art.mesh(
    new THREE.PlaneGeometry(w, w / 4),
    new THREE.MeshBasicMaterial({ map, alphaTest: 0.36 }),
  );
  board.position.copy(pos);
  board.rotation.y = turn;
}
function parkSigns(art, light) {
  const { put, stem } = art,
    { at: p } = WavePark;
  const white = 0xfff6d7,
    coral = 0xff628d,
    cyan = 0x42fff4;
  const d = 214;
  for (const side of [-1, 1]) {
    const x = side * 8;
    put('pole', p(x, 3.34, d), 0.33, 6.7, 0.33, cyan);
    for (let k = 0; k < 9; k++) put('pole', p(x, k * 0.77 + 0.42, d), 0.345, 0.36, 0.345, white);
    put('pole', p(x, 0.48, d), 0.86, 0.96, 0.86, coral);
    put('pole', p(x, 1, d), 0.91, 0.19, 0.91, white);
    put('bead', p(x, 6.63, d), 0.68, 0.68, 0.68, white);
    light.halo(p(x, 6.71, d), 5.69, coral, 1.37);
    light.spill(x, d, 11, coral, 0.73);
    Town.barrier(x, Cavern.zAt(d), 0, 0, 0.89, 7);
    for (let i = 0; i < 10; i++) {
      const tint = i % 2 ? cyan : coral;
      put('bead', p(x, 1.4 + i * 0.49, d - 0.34), 0.082, 0.082, 0.082, tint);
    }
  }
  for (const h of [6.2, 6.88]) put('block', p(0, h, d), 16, 0.2, 0.34, coral);
  cavernSign(art, 'Moonwave', 'W A T E R P A R K', p(0, 6.71, d - 0.24), 13.35, cyan);
  cavernSign(art, 'Moonfall', 'C A V E R N', p(0, 6.71, d + 0.24), 13.35, 0xff91dd, Math.PI);
  for (const spec of WavePark.rides) {
    const x = spec.x + 3.7,
      z = spec.d + 0.6;
    const caption = spec.curve ? 'WATER SLIDE' : spec.id === 'boats' ? 'BOAT DOCK' : 'LAZY RIVER';
    for (const side of [1, -1])
      cavernSign(
        art,
        spec.title,
        caption,
        p(x, 2.55, z + 0.15 - side * 0.11),
        5.9,
        spec.color,
        side === 1 ? 0 : Math.PI,
      );
    Town.barrier(x, Cavern.zAt(z + 0.15), 5.4, 0.12, 0.11, 3.3);
    for (const side of [-1, 1]) {
      const xx = x + side * 2.13;
      put('pole', p(xx, 1.26, z + 0.15), 0.088, 2.54, 0.088, white);
      put('pole', p(xx, 0.18, z + 0.15), 0.26, 0.36, 0.26, spec.color);
    }
    light.spill(x, z, 5, spec.color, 0.53);
  }
  // Suspended festoons follow a shallow catenary across the promenade.
  for (const z of [196, 226, 279, 321]) {
    const w = Cavern.width(z) - 2.1,
      n = Math.ceil((2 * w) / 1.25);
    let last;
    for (let i = 0; i <= n; i++) {
      const x = w * ((2 * i) / n - 1),
        h = (z === 196 ? 9.3 : z === 226 ? 12 : 29) + 6 * (Math.cosh((1.45 * x) / w) - 1);
      const pt = p(x, h, z);
      if (last) stem('pole', last, pt, 0.035, 0x31214b);
      last = pt;
      const col = [coral, white, cyan, 0xffd270][i % 4];
      put('pole', p(x, h - 0.21, z), 0.047, 0.44, 0.047, 0x31214b);
      const bulb = p(x, h - 0.56, z);
      put('bead', bulb, 0.184, 0.24, 0.184, col);
      light.halo(bulb, 1.78, col, 0.94);
    }
  }
}
