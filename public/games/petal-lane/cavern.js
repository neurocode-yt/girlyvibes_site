function buildCavern(scene) {
  const root = new THREE.Group();
  root.name = 'Moonfall Cavern';
  scene.add(root);
  const art = caveArt(root);
  const light = cavernLight(art);
  const rock = carveCavern(art, light);
  for (const { x, d, r } of Cavern.pools) {
    light.spill(x, d, r * 1.92, 0x36faff, 0.93);
    light.halo(art.position(x, 2, d), r * 1.6, 0x17eaff, 0.23, 0.47);
  }
  cavernWater(art, light, rock);
  growCrystals(art, light, rock);
  glowGarden(art, light);
  light.finish();
  Cavern.barriers();
  const detail = art.flush();
  const park = buildWaterpark(scene);
  const sky = scene.children.find((o) => o.isHemisphereLight);
  const key = scene.children.find((o) => o.isDirectionalLight);
  const day = scene.fog.color.clone(),
    night = new THREE.Color(0x142151);
  const top = sky.color.clone(),
    bottom = sky.groundColor.clone(),
    sun = key.color.clone();
  const cool = new THREE.Color(0xbad8ff),
    bounce = new THREE.Color(0xf3a0ff),
    moon = new THREE.Color(0x8beaff);
  const density = scene.fog.density;
  return (s, eye) => {
    const d = Cavern.depth(eye.z);
    root.visible = d > -115 && d < 263;
    detail(eye);
    park(s, eye);
    light.time.value = s.time;
    const f = THREE.MathUtils.smoothstep(d, -1, 26);
    scene.fog.color.copy(day).lerp(night, f);
    scene.fog.density = THREE.MathUtils.lerp(density, 0.013, f);
    sky.color.copy(top).lerp(cool, f);
    sky.groundColor.copy(bottom).lerp(bounce, f);
    key.color.copy(sun).lerp(moon, f * 0.86);
  };
}
