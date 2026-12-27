function buildTerrain(scene, surfaces, wind) {
  const rng = Art.random(53415);
  const width = 704,
    resolution = 3072;
  const originX = width / 2,
    originZ = width / 2 - Valley.centerZ;
  const scale = resolution / width;
  // Pack path coverage and ground shade together, shared by the terrain and grass.
  const mask = document.createElement('canvas');
  mask.width = mask.height = resolution;
  const ctx = mask.getContext('2d', { willReadFrequently: true });
  ctx.scale(scale, scale);
  ctx.translate(originX, originZ);
  ctx.lineCap = ctx.lineJoin = 'round';
  for (const { width, points } of Valley.roads) {
    ctx.beginPath();
    for (const point of points) ctx.lineTo(point.x, point.z);
    ctx.lineWidth = width;
    ctx.stroke();
  }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.filter = 'blur(1.25px)';
  ctx.globalCompositeOperation = 'copy';
  ctx.drawImage(mask, 0, 0);
  const pixels = ctx.getImageData(0, 0, resolution, resolution).data;
  const coverage = new Uint8Array(2 * resolution * resolution);
  for (let i = 0; i < resolution * resolution; i++) {
    const x = i % resolution,
      y = Math.floor(i / resolution);
    const dx = Math.round(0.83 * Math.sin(y * 0.32 + x * 0.17) + rng() - 0.5);
    const dy = Math.round(0.69 * Math.cos(x * 0.45 - y * 0.14) + rng() - 0.5);
    coverage[2 * i] = pixels[4 * (i + dx + dy * resolution) + 3] || 0;
  }
  const paths = new THREE.DataTexture(coverage, resolution, resolution, THREE.RGFormat);
  paths.magFilter = paths.minFilter = THREE.LinearFilter;
  paths.generateMipmaps = false;
  const isPath = (x, z) =>
    coverage[2 * (Math.floor((z + originZ) * scale) * resolution + Math.floor((x + originX) * scale))] >
    105;
  // Bake soft contact shadows once. This also covers the outer woods beyond
  // the town's directional shadow map, without running a second shadow pass.
  ctx.filter = 'none';
  ctx.globalCompositeOperation = 'source-over';
  ctx.clearRect(0, 0, resolution, resolution);
  ctx.scale(scale, scale);
  ctx.translate(originX, originZ);
  const brush = document.createElement('canvas');
  brush.width = brush.height = 48;
  const c = brush.getContext('2d');
  const fade = c.createRadialGradient(24, 24, 0, 24, 24, 24);
  for (const [t, a] of [
    [0, 1],
    [0.4, 0.76],
    [0.76, 0.21],
    [1, 0],
  ])
    fade.addColorStop(t, 'rgba(0,0,0,' + a + ')');
  c.fillStyle = fade;
  c.fillRect(0, 0, 48, 48);
  function shade(x, z, r, depth = 0.6, rz = r) {
    ctx.globalAlpha = depth;
    ctx.drawImage(brush, x - r, z - rz, r * 2, rz * 2);
  }
  function canopy(x, z, size, pine) {
    shade(x, z, 1.86 * size, 0.94);
    const weight = Math.hypot(x, z - Valley.centerZ) < 104 && !pine ? 0.32 : 1;
    const cx = x + size * 2.87,
      cz = z - size * 2.11,
      radius = size * (pine ? 3.5 : 4.37);
    shade(cx, cz, radius * 1.19, 0.32 * weight);
    for (let j = 0; j < 100; j++) {
      const a = j * 2.4,
        r = radius * Math.sqrt(rng());
      shade(
        cx + r * Math.cos(a),
        cz + r * Math.sin(a),
        radius * (0.075 + rng() * 0.33),
        weight * (0.15 + rng() * 0.31),
      );
    }
  }
  const clearings = [];
  function mow(x, z, rx, rz = rx, round = false) {
    clearings.push({ x, z, rx, rz, round });
  }
  function canGrow(x, z, margin) {
    return (
      !isPath(x, z) &&
      !clearings.some((c) => {
        const dx = Math.abs(c.x - x) / (c.rx + margin),
          dz = Math.abs(c.z - z) / (c.rz + margin);
        return c.round ? dx * dx + dz * dz < 1 : dx < 1 && dz < 1;
      })
    );
  }
  function finish() {
    // Reserve full coverage for areas without grass, including water and paving.
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#000';
    for (const { x, z, rx, rz, round } of clearings) {
      if (round) {
        ctx.beginPath();
        ctx.ellipse(x, z, rx, rz, 0, 0, Math.PI * 2);
        ctx.fill();
      } else ctx.fillRect(x - rx, z - rz, 2 * rx, 2 * rz);
    }
    const shadeMap = ctx.getImageData(0, 0, resolution, resolution).data;
    for (let i = 0; i < resolution * resolution; i++) coverage[2 * i + 1] = shadeMap[4 * i + 3];
    mask.width = mask.height = 0;
    paths.needsUpdate = true;
  }
  const plot = Valley.house;
  // Cut only the basement footprint. Keep real lawn under the open court.
  const basement = plot ? `if(abs(world.x-${(originX+plot.x).toFixed(2)})<23.99 &&
        abs(world.y-${(originZ+plot.z-7.5).toFixed(2)})<24.49) discard;` : '';
  const material = new THREE.MeshLambertMaterial({ map: surfaces });
  material.onBeforeCompile = (shader) => {
    shader.uniforms.paths = { value: paths };
    shader.fragmentShader =
      'uniform sampler2D paths;\n' +
      shader.fragmentShader.replace(
        '#include <map_fragment>',
        `
        vec2 coord=vec2(vMapUv.x,1.-vMapUv.y);
        vec2 world=coord*${width.toFixed(1)};
        if(world.y<${(originZ + Valley.bounds.north).toFixed(1)} && abs(world.x-${originX.toFixed(1)})<15.)discard;
        ${basement}
        vec2 uv=world*.187;
        uv+=.026*sin(world.yx*1.58)+.047*cos(world*.81);
        vec2 tile=.008+.484*abs(fract(uv)*2.-1.);
        float d=length(vViewPosition);
        float detail=1.-smoothstep(9.,49.,d);
        vec2 layers=texture2D(paths,coord).rg;
        float cover=layers.r;
        float patchiness=.52*sin(world.x*1.38+sin(world.y))+.34*cos(world.y*2.9+sin(world.x*2.));
        vec3 grassBase=vec3(.168,.347,.052);
        vec3 soilBase=vec3(.63,.393,.205);
        vec3 grass=texture2D(map,tile+vec2(0.,.5)).rgb;
        vec3 soil=texture2D(map,tile).rgb;
        // Keep a sunlit base at every viewing angle, tapering just the fine grain in the distance.
        float meadow=.5+.25*sin(world.x*.54+world.y*.24+patchiness*.4)+.25*cos(world.y*.67-world.x*.28);
        grass=mix(grassBase,grass*1.19,.62*detail)*(.93+.13*patchiness);
        grass*=mix(vec3(.72,.88,1.19),vec3(1.27,1.13,.83),meadow);
        soil=mix(soilBase,soil*1.19,.39*detail)*(.99+.092*patchiness);
        diffuseColor.rgb=mix(grass,soil,smoothstep(0.,1.,cover+clamp((grass.g-.3)*1.1,-.19,.19)));
        diffuseColor.rgb*=mix(vec3(1.),vec3(.33,.48,.67),layers.g*(1.-step(.986,layers.g)));
      `,
      );
  };
  // Match the short faces of the ground underneath while preserving the UVs.
  const segments = Math.ceil(width / 16);
  const turf = new THREE.Mesh(new THREE.PlaneGeometry(width, width, segments, segments), material);
  turf.rotation.x = -Math.PI / 2;
  turf.position.set(0, 0, Valley.centerZ);
  turf.receiveShadow = true;
  scene.add(turf);
  const river = Swimming.pearl;
  for (let z = -river.h; z <= river.h; z += 5)
    mow(river.x + Swimming.bend(z), river.z + z, river.w + 1.6, 6);
  if (plot) {
    mow(plot.x,plot.z+7,25,31);
    mow(plot.x+5.1,plot.gate+3.3,2.8,2.5);
    mow(plot.x,(plot.gate+plot.fork)/2,3.1,(plot.fork-plot.gate)/2);
  }
  mow(0, 17, 12.82, 22.36);
  mow(0, Valley.bounds.north - 40, 15, 40.25);
  mow(0, 0, 10.4, 10.4, true);
  mow(0, 97, 17.76, 26.37);
  mow(-56, 16, 5.94, 5.94, true);
  mow(0, -29.8, 5.16, 4.46, true);
  mow(58, -30, 12.91, 14.48, true);
  for (const [x, z, r] of Valley.ponds) mow(x, z, r + 0.36, r + 0.36, true);
  const update = wildGrass(scene, wind, paths, new THREE.Vector3(originX, originZ, width));
  return { isPath, canGrow, shade, canopy, mow, finish, update, material };
}
