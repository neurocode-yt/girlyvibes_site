async function startGame() {
  const canvas = document.getElementById('street');
  const loading = document.getElementById('loading');
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
    powerPreference: 'high-performance',
  });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  // The street is static. Bake its sun shadows once and animate contact shadows separately.
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;
  const scene = new THREE.Scene();
  const camera = createCamera();
  let needsRender = true;
  const pixels = matchMedia('(pointer: coarse)').matches ? 1050000 : 1650000;
  let quality = 1;
  function resize() {
    needsRender = true;
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (!(w && h)) return;
    renderer.setPixelRatio(quality * Math.min(2, window.devicePixelRatio, Math.sqrt(pixels / (w * h))));
    renderer.setSize(w, h, false);
    camera.resize(w, h);
  }
  resize();
  let sizeChanged = false;
  window.addEventListener('resize', () => {
    sizeChanged = true;
  });
  const [[atlas, surfaces, shootSheet]] = await Promise.all([
    petalTextures(),
    document.fonts.load('1000 24px Nunito').catch(() => {}),
  ]);
  const shoots = foliageTexture(shootSheet);
  atlas.colorSpace = surfaces.colorSpace = THREE.SRGBColorSpace;
  surfaces.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
  renderer.initTexture(surfaces);
  renderer.initTexture(atlas);
  renderer.initTexture(shoots);
  const landscape = Art.scenery(scene);
  const sky = buildLandscape(scene, landscape);
  landscape.finish();
  const street = new THREE.Group();
  scene.add(street);
  const meadow = buildMeadow(street, atlas, surfaces, shoots);
  const gardenArt = Art.scenery(street);
  const pond = buildGarden(street, gardenArt, meadow);
  const valley = buildValley(street, gardenArt, meadow);
  buildStarPark(gardenArt, meadow);
  const countryside = buildCountryside(street, gardenArt, meadow);
  const treasures = createTreasures(street, gardenArt, meadow);
  riverBanks(gardenArt, meadow);
  HighDive.build(gardenArt);
  roadGate(gardenArt);
  gardenArt.finish();
  const world = buildWorld(street, meadow);
  meadow.finish();
  const cavern = buildCavern(scene);
  const coins = createCollectibles(scene);
  const watercraft = createWatercraft(scene);
  const exterior = new THREE.Group();
  exterior.add(...scene.children.filter((obj) => !obj.isLight));
  scene.add(exterior);
  const character = createCharacter(scene);
  const dive = createDive(renderer, scene, exterior, camera.view);
  const hands = createHands();

  const s = Town.state;
  function onCoin(id) {
    coins.collect(id);
    ui.collected(id >= Town.coins.length);
  }
  let contextLost = false;
  canvas.addEventListener('webglcontextlost', (event) => {
    event.preventDefault();
    contextLost = true;
    canvas.style.visibility = 'hidden';
    loading.hidden = false;
  });
  canvas.addEventListener('webglcontextrestored', () => {
    renderer.shadowMap.needsUpdate = true;
    needsRender = true;
    contextLost = false;
  });
  function pose(dt) {
    character(s);
    watercraft(s);
    camera.follow(s, dt);
    cavern(s, camera.view.position);
    street.visible = Cavern.depth(s.z) < 78;
    coins.update(s, dt, camera.view);
    sky.position.copy(camera.view.position);
    sky.children[0].visible = camera.view.position.z > Valley.bounds.north;
    sky.visible = Cavern.depth(camera.view.position.z) < 54;
    scene.background = sky.visible ? null : scene.fog.color;
    dive.update(s);
    if (!street.visible) return;
    world(s.time);
    pond(s.time);
    valley(s.time);
    countryside(s);
    treasures(s, dt);
    meadow.update(s.time, camera.view);
  }
  // Compile shared shaders once, but only upload nearby terrain batches at startup.
  pose(0);
  scene.updateMatrixWorld();
  // Cull whole neighbourhoods before walking their individual batches.
  const cells = new Map();
  for (const mesh of [...street.children]) {
    if (!mesh.isMesh || !mesh.frustumCulled || mesh.userData.dynamic) continue;
    const source = mesh.isInstancedMesh ? mesh : mesh.geometry;
    if (!source.boundingSphere) source.computeBoundingSphere();
    const sphere = source.boundingSphere.clone().applyMatrix4(mesh.matrixWorld);
    mesh.matrixAutoUpdate = mesh.matrixWorldAutoUpdate = false;
    const range = mesh.userData.range ?? 96;
    const gx = Math.floor(sphere.center.x / 42),
      gz = Math.floor(sphere.center.z / 42);
    const key = gx * 1024 + gz;
    if (!cells.has(key)) {
      const group = new THREE.Group();
      group.matrixAutoUpdate = group.matrixWorldAutoUpdate = false;
      street.add(group);
      cells.set(key, { group, x: (gx + 0.5) * 42, z: (gz + 0.5) * 42, radius: 0, items: [] });
    }
    const cell = cells.get(key);
    cell.group.add(mesh);
    cell.radius = Math.max(cell.radius, range + sphere.radius + 30);
    cell.items.push({ mesh, sphere, full: mesh.geometry, range });
  }
  function updateDetail() {
    if (!street.visible) return;
    const eye = camera.view.position;
    for (const { group, x, z, radius, items } of cells.values()) {
      group.visible = (eye.x - x) ** 2 + (eye.z - z) ** 2 < radius ** 2;
      if (!group.visible) continue;
      for (const { mesh, sphere, full, range } of items) {
        const d = sphere.center.distanceToSquared(eye);
        mesh.visible = d < (range + sphere.radius) ** 2;
        const low = mesh.userData.distant;
        if (!mesh.visible || !low) continue;
        const threshold = mesh.geometry === full ? 39 : 35;
        mesh.geometry = d > (threshold + Math.min(9, sphere.radius)) ** 2 ? low : full;
      }
    }
  }
  await renderer.compileAsync(scene, camera.view);
  renderer.render(scene, camera.view);
  const ui = createUI(canvas, camera.view);
  let last = performance.now();
  let sampleTime = 0,
    sampleFrames = 0;
  let driving = false;
  let directDrive = new URLSearchParams(location.search).get('drive') === '1';
  const driveRoad = createOpenRoad(renderer, canvas, ui.input);
  const updateCat = createCompanion(scene, exterior, camera.view, canvas, ui.input);
  // Limit fill cost on slower devices. Use long samples and separate thresholds
  // so one long frame or a single camera turn can't cause repeated resizes.
  function adjustResolution(dt) {
    if ((!s.running && !driving) || document.hidden || dt <= 0) return;
    sampleTime += dt;
    sampleFrames++;
    if (sampleTime < 2) return;
    const fps = sampleFrames / sampleTime;
    const next =
      fps < 42 ? Math.max(0.7, quality - 0.15) : fps > 57 ? Math.min(1, quality + 0.05) : quality;
    if (next !== quality) {
      quality = next;
      sizeChanged = true;
    }
    sampleTime = sampleFrames = 0;
  }
  document.addEventListener('visibilitychange', () => {
    last = performance.now();
  });
  function frame(now) {
    const dt = Math.min(0.1, Math.max(0, (now - last) / 1000));
    last = now;
    if (contextLost) {
      requestAnimationFrame(frame);
      return;
    }
    adjustResolution(dt);
    if (sizeChanged) {
      resize();
      sizeChanged = false;
    }
    driving = driveRoad(dt, needsRender);
    if (driving) {
      if (needsRender) {
        canvas.style.visibility = 'visible';
        loading.hidden = true;
        needsRender = false;
      }
      requestAnimationFrame(frame);
      return;
    }
    if (s.running) {
      ui.updateLook(dt);
      const steps = Math.ceil(dt * 90);
      for (let i = 0; i < steps; i++) Town.update(dt / steps, ui.input, onCoin);
      updateCat(dt);
      pose(dt);
      ui.updatePlace();
    }
    if (s.running || needsRender) {
      updateDetail();
      dive.render(s);
      if (s.firstPerson) hands.draw(renderer, s, camera.view);
    }
    if (needsRender) {
      canvas.style.visibility = 'visible';
      loading.hidden = true;
      document.getElementById('hud').hidden = false;
      if (directDrive) {
        ui.input.driveRequested = true;
        directDrive = false;
      }
    }
    needsRender = false;
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
startGame().catch((error) => {
  console.error(error);
  const loading = document.getElementById('loading');
  const ar = new URLSearchParams(location.search).get('lang') === 'ar';
  loading.textContent = /WebGL/i.test(error.message)
    ? 'Petal Lane needs WebGL 2. Open it in a browser with hardware acceleration enabled.'
    : (ar ? 'تعذّر تحميل اللعبة.' : 'Petal Lane could not finish loading.');
  const retry = document.createElement('button');
  retry.textContent = ar ? 'حاولي مجددًا' : 'Try again';
  retry.onclick = () => location.reload();
  loading.append(retry);
});
