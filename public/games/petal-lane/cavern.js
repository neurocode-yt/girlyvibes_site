function buildCavern(scene, { fill, sun }) {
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
  const night = new THREE.Color(0x142151);
  const cool = new THREE.Color(0xbad8ff),
    bounce = new THREE.Color(0xf3a0ff),
    moon = sun.color.clone().lerp(new THREE.Color(0x8beaff), 0.86);
  return (s, eye) => {
    const d = Cavern.depth(eye.z);
    root.visible = d > -115 && d < 263;
    detail(eye);
    park(s, eye);
    light.time.value = s.time;
    const f = THREE.MathUtils.smoothstep(d, -1, 26);
    // Blend from this frame’s outdoor light into the cavern’s own palette.
    if (!f) return;
    scene.fog.color.lerp(night, f);
    scene.fog.density = THREE.MathUtils.lerp(scene.fog.density, 0.013, f);
    fill.color.lerp(cool, f);
    fill.groundColor.lerp(bounce, f);
    sun.color.lerp(moon, f);
  };
}
