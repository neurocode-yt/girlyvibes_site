function buildTerrain(scene, surfaces) {
  const rng = Art.random(53415);
  const width = 224,
    resolution = 2048;
  const scale = resolution / width;
  // A single-channel path mask is shared by the ground shader and grass placement.
  const mask = document.createElement('canvas');
  mask.width = mask.height = resolution;
  const ctx = mask.getContext('2d');
  ctx.scale(scale, scale);
  ctx.translate(112, 136);
  ctx.lineCap = ctx.lineJoin = 'round';
  for (const { width, points } of Valley.roads) {
    ctx.beginPath();
    for (const point of points) ctx.lineTo(point.x, point.z);
    ctx.lineWidth = width;
    ctx.stroke();
  }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.filter = 'blur(2.3px)';
  ctx.globalCompositeOperation = 'copy';
  ctx.drawImage(mask, 0, 0);
  const pixels = ctx.getImageData(0, 0, resolution, resolution).data;
  const coverage = new Uint8Array(resolution * resolution);
  for (let i = 0; i < coverage.length; i++) {
    const x = i % resolution,
      y = Math.floor(i / resolution);
    const dx = Math.round(1.6 * Math.sin(y * 0.18 + x * 0.089) + rng() * 2 - 1);
    const dy = Math.round(1.3 * Math.cos(x * 0.24 - y * 0.071) + rng() * 2 - 1);
    coverage[i] = pixels[4 * (i + dx + dy * resolution) + 3] || 0;
  }
  const paths = new THREE.DataTexture(coverage, resolution, resolution, THREE.RedFormat);
  paths.magFilter = paths.minFilter = THREE.LinearFilter;
  paths.generateMipmaps = false;
  paths.needsUpdate = true;
  const material = new THREE.MeshLambertMaterial({ map: surfaces });
  material.onBeforeCompile = (shader) => {
    shader.uniforms.paths = { value: paths };
    shader.fragmentShader =
      'uniform sampler2D paths;\n' +
      shader.fragmentShader.replace(
        '#include <map_fragment>',
        `
        vec2 coord=vec2(vMapUv.x,1.-vMapUv.y);
        vec2 world=coord*224.;
        vec2 uv=world*.187;
        uv+=.026*sin(world.yx*1.58)+.047*cos(world*.81);
        vec2 tile=.008+.484*abs(fract(uv)*2.-1.);
        float d=length(vViewPosition);
        float detail=1.-smoothstep(4.,24.,d);
        float cover=texture2D(paths,coord).r;
        float patchiness=.52*sin(world.x*1.38+sin(world.y))+.34*cos(world.y*2.9+sin(world.x*2.));
        vec3 grassBase=vec3(.157,.325,.044);
        vec3 soilBase=vec3(.63,.393,.205);
        vec3 grass=texture2D(map,tile+vec2(0.,.5)).rgb;
        vec3 soil=texture2D(map,tile).rgb;
        // Keep a sunlit base at every viewing angle, tapering just the fine grain in the distance.
        grass=mix(grassBase,grass*1.19,.62*detail)*(.94+.16*patchiness);
        soil=mix(soilBase,soil*1.19,.39*detail)*(.99+.092*patchiness);
        diffuseColor.rgb=mix(grass,soil,smoothstep(0.,1.,cover+clamp((grass.g-.3)*1.1,-.19,.19)));
      `,
      );
  };
  const turf = new THREE.Mesh(new THREE.PlaneGeometry(width, width), material);
  turf.rotation.x = -Math.PI / 2;
  turf.position.set(0, 0, -24);
  turf.receiveShadow = true;
  scene.add(turf);
  return (x, z) =>
    coverage[Math.floor((z + 136) * scale) * resolution + Math.floor((x + 112) * scale)] > 105;
}
