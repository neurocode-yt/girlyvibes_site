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
  const pixels = matchMedia('(pointer: coarse)').matches ? 1250000 : 2200000;
  function resize() {
    needsRender = true;
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (!(w && h)) return;
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio, Math.sqrt(pixels / (w * h))));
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
  surfaces.generateMipmaps = false;
  surfaces.minFilter = surfaces.magFilter = THREE.LinearFilter;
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
  const treasures = createTreasures(street, gardenArt, meadow);
  gardenArt.finish();
  const world = buildWorld(street, meadow);
  meadow.finish();
  const coins = createCollectibles(scene);
  const character = createCharacter(scene);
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
    camera.follow(s, dt);
    coins.update(s, dt, camera.view);
    sky.position.copy(camera.view.position);
    world(s.time);
    pond(s.time);
    valley(s.time);
    treasures(s, dt);
    meadow.update(s.time, camera.view);
  }
  // Warm the whole street, including geometry behind the initial camera. The static
  // shadow map and textures are ready before controls and the canvas become visible.
  pose(0);
  const culled = [];
  scene.traverse((node) => {
    if (node.isMesh && node.frustumCulled) {
      culled.push(node);
      node.frustumCulled = false;
    }
  });
  await renderer.compileAsync(scene, camera.view);
  renderer.render(scene, camera.view);
  for (const mesh of culled) mesh.frustumCulled = true;
  culled.length = 0;
  const ui = createUI(canvas, camera.view);
  let last = performance.now();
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
    if (sizeChanged) {
      resize();
      sizeChanged = false;
    }
    if (s.running) {
      const steps = Math.ceil(dt * 90);
      for (let i = 0; i < steps; i++) Town.update(dt / steps, ui.input, onCoin, camera.view.rotation.y);
      pose(dt);
      ui.updatePlace();
    }
    if (s.running || needsRender) {
      renderer.render(scene, camera.view);
      if (s.firstPerson) hands.draw(renderer, s, camera.view.aspect);
    }
    if (needsRender) {
      canvas.style.visibility = 'visible';
      loading.hidden = true;
      document.getElementById('hud').hidden = false;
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
