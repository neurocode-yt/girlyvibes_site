function buildLandscape(scene, art) {
  const { box, ball, ring, local, post, detail, beam, cone, heart } = art;
  const pi = Math.PI;
  const rng = Art.random(587);
  scene.fog = new THREE.FogExp2(0xffefec, 0.0155);
  const sky = new THREE.Mesh(
    new THREE.SphereGeometry(150, 36, 24),
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      vertexShader: `
      varying vec3 direction;
      void main(){
        direction = position;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
      }`,
      fragmentShader: `
      varying vec3 direction;
      void main(){
        float up = normalize(direction).y;
        vec3 sky = mix(vec3(1.,.837,.84),vec3(.215,.565,1.),smoothstep(-.08,.26,up));
        sky = mix(sky,vec3(.10,.46,.98),smoothstep(.23,.75,up));
        gl_FragColor=vec4(sky,1.);
        #include <colorspace_fragment>
      }`,
    }),
  );
  scene.add(sky);
  scene.add(new THREE.HemisphereLight(0xe3efff, 0xffdbbf, 1.86));
  const sun = new THREE.DirectionalLight(0xffefd2, 2.19);
  sun.position.set(-62, 119, 22);
  sun.target.position.set(0, 0, -24);
  scene.add(sun.target);
  sun.castShadow = true;
  sun.shadow.camera.left = sun.shadow.camera.bottom = -128;
  sun.shadow.camera.right = sun.shadow.camera.top = 128;
  sun.shadow.camera.far = 245;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.normalBias = 0.035;
  sun.shadow.bias = -0.00014;
  sun.shadow.intensity = 0.84;
  sun.shadow.radius = 2.1;
  scene.add(sun);

  function pavement(road) {
    const map = Art.texture(1024, 1024, (ctx, n) => {
      ctx.fillStyle = road ? '#e888a4' : '#deac98';
      ctx.fillRect(0, 0, n, n);
      const tiles = road
        ? ['#f5adad', '#f5adad', '#ffb8af', '#ffa3bc', '#fb95b6', '#fdb7ac']
        : ['#ffe5cb', '#ffdfc8', '#ffdbc3', '#fff0da'];
      const rows = road ? 16 : 8;
      for (let j = 0; j < rows; j++) {
        for (let i = -1; i < 8; i++) {
          const x = ((i + (j % 2) / 2) * n) / 8,
            y = (j * n) / rows;
          ctx.beginPath();
          ctx.roundRect(x + 1, y + 1, n / 8 - 2, n / rows - 2, 6);
          ctx.fillStyle = tiles[Math.floor(rng() * tiles.length)];
          ctx.fill();
          ctx.fillStyle = '#ffffff45';
          ctx.fillRect(x + 6, y + 1, n / 8 - 12, 1.5);
        }
      }
      for (let i = 0; i < 9000; i++) {
        ctx.fillStyle = rng() < 0.5 ? '#fff3' : '#9237140d';
        ctx.fillRect(rng() * n, rng() * n, rng() * 3 + 1, rng() * 2 + 1);
      }
    });
    map.wrapS = map.wrapT = THREE.RepeatWrapping;
    return new THREE.MeshLambertMaterial({ map });
  }
  const rose = pavement(true),
    peach = pavement(false);
  function tile(x, z, w, d, y, mat) {
    const g = new THREE.PlaneGeometry(w, d, Math.ceil(w / 16), Math.ceil(d / 16));
    const uv = g.attributes.uv;
    for (let i = 0; i < uv.count; i++) {
      uv.setXY(i, (uv.getX(i) * w) / 8, (uv.getY(i) * d) / 8);
    }
    detail(g, mat, x, y, z, -pi / 2);
  }
  // Map-wide triangles crossing the eye plane can rasterize as bright
  // horizontal streaks on integrated GPUs. Keep faces local in one draw.
  detail(
    new THREE.BoxGeometry(800, 0.45, 672, 50, 1, 42),
    new THREE.MeshLambertMaterial({ color: 0xa2d974 }),
    0,
    -0.25,
    Valley.bounds.north + 336,
  );
  tile(0, 17, 25, 44, 0.002, peach);
  tile(0, 19.5, 15.5, 39, 0.01, rose);
  for (const side of [-1, 1]) {
    box(side * 7.89, 0.035, 23, 0.28, 0.08, 31, 0xfff6df);
    box(side * 7.44, 0.019, 23, 0.065, 0.009, 31, 0xffe1c8);
    for (let z = 8; z < 39; z += 1.35) {
      box(side * 7.89, 0.076, z, 0.285, 0.003, 0.023, 0xe9b69d);
    }
  }
  function disc(x, z, r, y, color) {
    detail(new THREE.CircleGeometry(r, 80), new THREE.MeshLambertMaterial({ color }), x, y, z, -pi / 2);
  }
  disc(0, 0, 10, 0.023, 0xfff1ca);
  disc(0, 0, 9.7, 0.027, 0xf4849f);
  disc(0, 0, 9.45, 0.03, 0xffb3c2);
  disc(0, 0, 6.75, 0.033, 0xffe9c7);
  disc(0, 0, 6.55, 0.036, 0xf8aba7);
  disc(0, 0, 6.4, 0.039, 0xffdcc5);
  for (let i = 0; i < 40; i++) {
    local(0, 0, 0, (pi * i) / 20, () => box(0, 0.043, 8.88, 0.39, 0.007, 0.39, 0xffecd1, 0, pi / 4));
  }
  for (let z = 10; z < 38; z += 2.45) {
    for (const x of [-7.15, 7.15]) {
      art.put('heart', x, 0.023, z, 0.285, 0.285, 0.021, 0xffe2d4, -pi / 2);
    }
  }
  for (let i = 0; i < 580; i++) {
    const x = rng() * 23 - 11.5,
      z = rng() * 46 - 8;
    art.put(
      'petal',
      x,
      0.047,
      z,
      0.036 + rng() * 0.025,
      0.078,
      1,
      rng() > 0.4 ? 0xffefde : 0xf56c9b,
      -pi / 2,
      rng() * pi,
    );
  }
  // Hills and distant cloud clusters surround the walking area.
  const { east, north, south } = Valley.bounds;
  for (const sign of [-1, 1]) {
    for (let i = -23; i <= 23; i++) {
      const hill = (x, z) =>
        ball(
          x,
          -1,
          z,
          13 + rng() * 11,
          13 + rng() * 20,
          14 + rng() * 8,
          [0x83ae9c, 0x6198c1, 0x76acbf][Math.abs(i) % 3],
        );
      hill(sign * ((sign < 0 ? -Valley.bounds.west : east) + 27 + rng() * 18), Valley.centerZ + i * 13);
      if (sign > 0 || Math.abs(i) > 2)
        hill(i * 14, Valley.centerZ + sign * ((south - north) / 2 + 26 + rng() * 16));
    }
  }
  const cloud = new THREE.MeshBasicMaterial({ vertexColors: true, fog: false });
  // These distant puffs cover only a small area, but all 130 draw together.
  const puff = new THREE.SphereGeometry(1, 16, 10);
  const shades = [];
  const white = new THREE.Color(0xfffdf7),
    haze = new THREE.Color(0xc5d6f5);
  for (let i = 0; i < puff.attributes.position.count; i++) {
    const altitude = puff.attributes.position.getY(i);
    const light = THREE.MathUtils.smoothstep(altitude, -1, 0.22);
    shades.push(...haze.clone().lerp(white, light).toArray());
  }
  puff.setAttribute('color', new THREE.Float32BufferAttribute(shades, 3));
  const clouds = new THREE.InstancedMesh(puff, cloud, 26 * 5);
  const transform = new THREE.Object3D();
  for (let i = 0; i < 26; i++) {
    const a = (i * 2 * pi) / 26 + 0.06,
      r = 66 + rng() * 9;
    const h = 10 + rng() * 18;
    for (let j = -2; j <= 2; j++) {
      const radius = 2 + rng() * 2;
      transform.position.set(
        Math.sin(a) * r + j * 2.8 * Math.cos(a),
        h,
        Math.cos(a) * r - j * 2.8 * Math.sin(a),
      );
      transform.scale.set(radius, radius * (1 - 0.32 * Math.abs(j)), radius);
      transform.updateMatrix();
      clouds.setMatrixAt(i * 5 + j + 2, transform.matrix);
    }
  }

  sky.add(clouds);

  function balloon(x, y, z, c) {
    local(x, y, z, 0, () => {
      post(0, 0, 0, 0.61, 0.85, 0xc87f49);
      ring(0, 0.37, 0, 0.6, 0xffc877);
      for (let i = 0; i < 12; i++) {
        const a = (i * pi) / 6;
        ball(Math.sin(a) * 1.12, 4, Math.cos(a) * 1.12, 0.85, 2.37, 0.85, i % 2 ? c : 0xfff0c6);
        if (i % 3 === 0) beam(0, 0, 0, Math.sin(a) * 1.1, 2.3, Math.cos(a) * 1.1, 0.039, 0x8a534c);
      }
      cone(0, 5.8, 0, 1, 1.3, c);
      heart(0, 4, 1.98, 1.12, 0xfff8e6);
    });
  }
  balloon(-32, 14, -51, 0xff407c);
  balloon(32, 14, -58, 0x9977ff);
  balloon(-32, 14, 39, 0xef6d54);
  balloon(74, 17, 36, 0xff738a);
  balloon(-68, 20, -88, 0xffa03c);
  return sky;
}
