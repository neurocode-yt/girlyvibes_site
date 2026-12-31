async function startGame() {
  const canvas = document.getElementById('street');
  const loading = document.getElementById('loading');
  const params = new URLSearchParams(location.search);
  const direct = params.get('drive') === '1';
  if (direct && params.get('lite') === '1') return startLiteDrive(canvas, loading);
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance',
    });
  } catch (error) {
    if (!direct) throw error;
    // A partially initialised WebGL canvas may refuse a 2D context.
    const fresh = canvas.cloneNode(false);
    canvas.replaceWith(fresh);
    return startLiteDrive(fresh, loading);
  }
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
  // Load the house modules alongside the valley assets, before compiling
  // the scene, so entering the garden never needs a second network wait.
  const [[atlas, surfaces, shootSheet], garden] = await Promise.all([
    petalTextures(),
    Valley.house ? import('./house/visit.mjs?rev=3') : null,
    document.fonts.load('1000 24px Nunito').catch(() => {}),
  ]);
  const shoots = foliageTexture(shootSheet);
  atlas.colorSpace = surfaces.colorSpace = THREE.SRGBColorSpace;
  surfaces.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
  renderer.initTexture(surfaces);
  renderer.initTexture(atlas);
  renderer.initTexture(shoots);
  const landscape = Art.scenery(scene);
  const lights = buildLandscape(scene, landscape);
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
  const sky = createValleySky(scene, street, lights);
  for (const material of [...lights.paving, meadow.soil]) weatherSurface(material, sky.uniforms);
  const cavern = buildCavern(scene, lights);
  const coins = createCollectibles(scene);
  const watercraft = createWatercraft(scene);
  const exterior = new THREE.Group();
  exterior.add(...scene.children.filter((obj) => !obj.isLight));
  scene.add(exterior);
  const character = createCharacter(scene);
  const pip = createPip(scene);
  const dive = createDive(renderer, scene, exterior, camera.view, sky.uniforms);
  const hands = createHands();

  const s = Town.state;
  function onCoin(id, rewards) {
    coins.collect(id);
    pip.cheer();
    ui.collected(id >= Town.coins.length, rewards);
  }
  let contextLost = false;
  let clearInput;
  canvas.addEventListener('webglcontextlost', (event) => {
    event.preventDefault();
    contextLost = true;
    clearInput?.();
    canvas.style.visibility = 'hidden';
    loading.hidden = false;
  });
  canvas.addEventListener('webglcontextrestored', () => {
    clearInput?.();
    renderer.shadowMap.needsUpdate = true;
    needsRender = true;
    contextLost = false;
  });
  let visit=null;
  function pose(dt, hasKitten = false, returning = false) {
    camera.follow(s, dt);
    visit?.alignCamera(camera.view,dt);
    character(s);
    watercraft(s);
    pip.update(s, camera.view, dt, hasKitten);
    sky.update(s.sky, camera.view.position, dt, returning);
    cavern(s, camera.view.position);
    street.visible = Cavern.depth(s.z) < 78;
    coins.update(s, dt, camera.view);
    dive.update(s);
    if (!street.visible) return;
    world(s.time, sky.uniforms.night.value);
    pond(s.time, sky.uniforms.night.value);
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
  function updateDetail(eye) {
    if (!street.visible) return;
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
  const ui = createUI(canvas, camera.view, renderer);
  clearInput=ui.input.reset;
  // A separate lookout above the lane keeps the time slider useful even
  // inside a cave. Never teleport the player or overwrite their chase camera.
  const lookout = new THREE.PerspectiveCamera(50, 1, .1, 190);
  lookout.position.set(0, 9, 18);
  lookout.rotation.x = .102;
  function previewSky(dt) {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    const box = ui.skyPanel.getBoundingClientRect();
    const side = box.left > (w - box.width) * .75;
    const width = side ? box.left : w, height = side ? h : box.top;
    const focal = Math.max(1, Math.min(width / .96, height / .78));
    lookout.fov = 360 / Math.PI * Math.atan(h / (2 * focal));
    lookout.setViewOffset(w, h, (w - width) / 2, (h - height) / 2, w, h);
    sky.update(s.sky, lookout.position, dt, true);
    pip.root.visible = false;
    street.visible = true;
    world(s.time, sky.uniforms.night.value);
    pond(s.time, sky.uniforms.night.value);
    meadow.update(s.time, lookout);
    updateDetail(lookout.position);
    renderer.render(scene, lookout);
  }
  let last = performance.now();
  let sampleTime = 0,
    sampleFrames = 0;
  let driving = false;
  let directDrive = direct;
  const driveRoad = createOpenRoad(renderer, canvas, ui.input, sky.uniforms.clouds.value);
  const updateCat = createCompanion(scene, exterior, camera.view, canvas, ui.input);
  // Include the kitten, basket and selected clothes in the first valley pass.
  // Otherwise the first map return can compile them during a live walk.
  updateCat(0);
  await renderer.compileAsync(scene, camera.view);
  renderer.render(scene, camera.view);
  if (!direct) dive.prepare(matchMedia('(pointer: coarse)').matches || navigator.deviceMemory <= 4);
  if (garden) {
    visit=await garden.connectGarden({scene,renderer,ui,sky,character,updateCat,updateDetail,street,meadow});
    if(params.get('start')==='garden') Town.travel('garden');
    if(params.get('start')==='path') Town.travel('house');
  }
  last=performance.now();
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
    if (document.hidden) Town.save();
  });
  window.addEventListener('pagehide', Town.save);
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
    if (s.inHouse) {
      visit.frame(dt);
      if (needsRender) {
        canvas.style.visibility='visible';
        loading.hidden=true;
        needsRender=false;
      }
      requestAnimationFrame(frame);
      return;
    }
    const wasDriving = driving;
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
      if (!document.hidden) ValleyClock.advance(s.sky, dt);
      ui.updateLook(dt);
      const steps = Math.ceil(dt * 90);
      for (let i = 0; i < steps; i++) Town.update(dt / steps, ui.input, onCoin);
      if(visit){
        visit.approach();
        if(s.inHouse){
          visit.frame(0);
          requestAnimationFrame(frame);
          return;
        }
      }
      const hasKitten = updateCat(dt);
      pose(dt, hasKitten, wasDriving);
      visit?.outside(camera.view.position);
      ui.updatePlace();
    }
    if (ui.boutique.dialog.open) ui.boutique.render(dt);
    else if (ui.skyPanel.open) previewSky(dt);
    else if (s.running || needsRender) {
      updateDetail(camera.view.position);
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
    ? (ar ? 'يتطلب الوادي WebGL 2. يمكنك لعب القيادة الخفيفة هنا.' : 'The valley needs WebGL 2. You can still play Open Road Lite here.')
    : (ar ? 'تعذّر تحميل اللعبة.' : 'Petal Lane could not finish loading.');
  const retry = document.createElement('button');
  retry.textContent = ar ? 'حاولي مجددًا' : 'Try again';
  retry.onclick = () => location.reload();
  loading.append(retry);
  if (/WebGL/i.test(error.message)) {
    const drive = document.createElement('button');
    drive.textContent = ar ? 'ابدئي القيادة' : 'Play Open Road Lite';
    drive.onclick = () => location.assign('?drive=1&lite=1' + (ar ? '&lang=ar' : ''));
    loading.append(drive);
  }
});
