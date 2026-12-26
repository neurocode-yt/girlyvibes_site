// Pip faces local +Z. Parts that move together share a single instanced mesh.
function createPip(scene) {
  const { damp, lerp, smoothstep } = THREE.MathUtils;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cloud = 0xfff8ed,
    blush = 0xff92ae,
    pink = 0xfb658f,
    ink = 0x422034;
  const fur = Art.satin(
    new THREE.MeshPhongMaterial({
      shininess: 21,
      specular: 0x271d28,
      emissive: 0x291925,
    }),
    0.21,
  );
  const orb = new THREE.SphereGeometry(1, 16, 10);
  const beads = new THREE.SphereGeometry(1, 10, 7);
  const accent = new THREE.MeshPhongMaterial({ color: pink, shininess: 36 });
  const part = new THREE.Object3D();
  const tint = new THREE.Color();
  function bunch(parent, items, geometry = beads, material = fur) {
    const mesh = new THREE.InstancedMesh(geometry, material, items.length);
    items.forEach(([color, x, y, z, w, h, d, turn = 0], i) => {
      part.position.set(x, y, z);
      part.scale.set(w, h, d);
      part.rotation.z = turn;
      part.updateMatrix();
      mesh.setMatrixAt(i, part.matrix);
      mesh.setColorAt(i, tint.set(color));
    });
    parent.add(mesh);
    return mesh;
  }
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);
  scene.add(root);
  bunch(
    body,
    [
      [cloud, 0, 0, 0, 0.212, 0.185, 0.186],
      [0xffe2d6, 0, -0.184, -0.025, 0.134, 0.144, 0.114],
      [cloud, 0, -0.19, 0.029, 0.098, 0.11, 0.072],
      [cloud, 0, -0.207, -0.156, 0.072, 0.068, 0.068],
    ],
    orb,
  );
  const features = [
    [0x9e485e, 0, -0.047, 0.187, 0.017, 0.011, 0.009],
    [ink, 0, -0.069, 0.174, 0.015, 0.014, 0.008],
  ];
  const eyes = [],
    ears = [],
    wings = [],
    scarf = [];
  for (const side of [-1, 1]) {
    features.push(
      [blush, side * 0.125, -0.058, 0.139, 0.036, 0.019, 0.012, side * 0.16],
      [cloud, side * 0.014, -0.055, 0.182, 0.019, 0.013, 0.007],
      [cloud, side * 0.079, -0.294, 0.026, 0.056, 0.045, 0.055],
      [cloud, side * 0.126, -0.158, 0.054, 0.045, 0.082, 0.046, side * 0.75],
    );
    const eye = bunch(body, [
      [ink, 0, 0, 0, 0.029, 0.041, 0.019],
      [0x915040, 0, -0.016, 0.012, 0.021, 0.016, 0.009],
      [0xffffff, -0.009, 0.016, 0.017, 0.011, 0.012, 0.005],
      [0xfff9d5, 0.008, -0.014, 0.022, 0.006, 0.006, 0.004],
    ]);
    eye.position.set(side * 0.082, -0.012, 0.172);
    eye.rotation.y = side * 0.35;
    eyes.push(eye);
    const ear = bunch(
      body,
      [
        [cloud, 0, 0.092, 0, 0.062, 0.146, 0.047],
        [blush, 0, 0.105, 0.024, 0.036, 0.11, 0.028],
        [0xffc4ca, 0, 0.14, 0.044, 0.02, 0.061, 0.009],
      ],
      orb,
    );
    ear.position.set(side * 0.086, 0.136, -0.023);
    ears.push({ ear, side });
    const wing = bunch(body, [
      [0xffdfab, side * 0.112, 0.054, -0.01, 0.056, 0.146, 0.035, -side * 0.89],
      [0xfff8d9, side * 0.121, 0.066, 0.01, 0.047, 0.131, 0.034, -side * 0.89],
      [cloud, side * 0.12, 0.006, 0.026, 0.045, 0.105, 0.029, -side * 1.22],
      [0xffe2f2, side * 0.106, -0.038, 0.037, 0.04, 0.074, 0.024, -side * 1.54],
    ]);
    wing.position.set(side * 0.088, -0.145, -0.067);
    wings.push({ wing, side });
    scarf.push([0xffffff, side * 0.05, -0.163, 0.114, 0.064, 0.034, 0.025, side * 0.42]);
  }
  bunch(body, features);
  scarf.push([0xffffff, 0, -0.147, 0, 0.141, 0.035, 0.107]);
  bunch(body, scarf, beads, accent);
  const heart = new THREE.Mesh(
    Art.heartGeometry(),
    new THREE.MeshPhongMaterial({
      color: 0xffbe38,
      emissive: 0x63310b,
      shininess: 55,
    }),
  );
  heart.position.set(0, -0.165, 0.143);
  heart.scale.setScalar(0.051);
  body.add(heart);
  const glints = [];
  for (let i = 0; i < 5; i++) {
    const a = i * Math.PI * 0.4;
    glints.push([
      0xfff5c5,
      -0.128 + Math.sin(a) * 0.038,
      0.116 + Math.cos(a) * 0.038,
      0.106,
      0.019,
      0.032,
      0.017,
      -a,
    ]);
  }
  glints.push([0xffaf28, -0.128, 0.116, 0.126, 0.024, 0.024, 0.018]);
  bunch(body, glints);
  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(0.83, 0.49),
    new THREE.MeshBasicMaterial({
      map: Art.shadeMap,
      transparent: true,
      opacity: 0.56,
      depthWrite: false,
    }),
  );
  shadow.rotation.x = -Math.PI / 2;
  root.add(shadow);
  const bubble = new THREE.Mesh(
    new THREE.SphereGeometry(0.426, 24, 18),
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      vertexShader: `
      varying vec3 n;
      void main(){
        n = normalMatrix*normal;
        gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
      fragmentShader: `
      varying vec3 n;
      void main(){
        vec3 u=normalize(n);
        float sheen=pow(max(0.,dot(u,normalize(vec3(-.5,.58,.67)))),95.);
        gl_FragColor=vec4(mix(vec3(.45,.99,1.),vec3(1.,.74,1.),.5+.5*u.y),
          .04+.9*sheen+.82*pow(1.-abs(u.z),1.9));
      }`,
    }),
  );
  body.add(bubble);
  const target = new THREE.Vector3();
  let active = false,
    celebration = 0,
    lastLook;
  function pose(t, style, cheer, speed) {
    if (lastLook !== style.look) {
      lastLook = style.look;
      accent.color.set(Wardrobe.palette(style.look)[0]);
    }
    const motion = reduced ? 0.22 : 1;
    const wave = Math.sin(t * 4.2);
    body.position.y = motion * (0.052 * wave + cheer * 0.24);
    body.rotation.z = motion * (0.08 * Math.sin(2.3 * t) + 0.32 * cheer * Math.cos(t * 12));
    body.rotation.x = 0.09 * speed - 0.07 * wave * motion;
    const blink = smoothstep(Math.cos(t * 1.72 + 2.2), 0.978, 0.999);
    for (const eye of eyes) eye.scale.y = 1 - 0.91 * blink;
    for (const { ear, side } of ears) {
      ear.rotation.z = -side * (0.19 + 0.17 * cheer + 0.07 * motion * Math.sin(t * 3 + side));
      ear.rotation.x = -0.14 - speed * 0.57 + motion * 0.1 * wave;
    }
    for (const { wing, side } of wings) {
      wing.rotation.y = side * (0.3 + 0.49 * motion * Math.sin(t * 11));
      wing.rotation.z = side * (0.2 + motion * 0.42 * Math.sin(t * 11 + 0.6) + 0.6 * cheer);
    }
  }
  function update(s, view, dt, hasKitten) {
    const show = s.style.bunny && !s.firstPerson && !s.ride && !s.tower && !s.swim?.climb;
    root.visible = show;
    if (!show) {
      active = false;
      celebration = 0;
      return;
    }
    const speed = smoothstep(s.speed, 0.15, 5);
    const yaw = view.rotation.y;
    const gap = Math.sqrt((s.x - view.position.x) ** 2 + (s.z - view.position.z) ** 2);
    const halfWidth = gap * view.aspect * Math.tan((view.fov * Math.PI) / 360);
    // The adopted kitten follows on the left. Leave her a clear path.
    const flank = hasKitten ? 1 : -1;
    const side = flank * Math.min(1.15, Math.max(0.7, halfWidth - 0.48));
    const trail = 0.09 + 0.38 * speed;
    const under = s.swim && s.swim.depth > 1.05;
    const y = s.y + (s.swim ? 0.84 : 1.14 + (s.riding ? 0.31 : 0));
    target.set(
      s.x + side * Math.cos(yaw) + trail * Math.sin(yaw),
      y,
      s.z - side * Math.sin(yaw) + trail * Math.cos(yaw),
    );
    // Snap on fast travel. For turns, ease around the player and keep the lens clear.
    const snap = !active || root.position.distanceToSquared(target) > 12;
    if (snap) root.position.copy(target);
    else root.position.lerp(target, 1 - Math.exp(-dt * 12));
    active = true;
    const gaze = yaw - flank * lerp(0.42, 2.14, speed) + 0.16 * Math.sin(s.time * 1.93);
    const error = gaze - root.rotation.y;
    root.rotation.y = snap
      ? gaze
      : root.rotation.y + damp(0, Math.atan2(Math.sin(error), Math.cos(error)), 10, dt);
    root.scale.setScalar(
      (under ? 0.75 : 1) * smoothstep(root.position.distanceToSquared(view.position), 1.5, 6),
    );
    shadow.visible = !s.swim && root.scale.x === 1;
    shadow.position.y = s.ground + 0.069 - root.position.y;
    bubble.visible = !!under;
    celebration = Math.max(0, celebration - dt);
    pose(s.time, s.style, Math.sin((Math.PI * celebration) / 0.68), speed);
  }
  function display(t, style, rotation) {
    root.visible = style.bunny;
    root.position.set(-0.99, 1.18, 0.19);
    root.rotation.y = 0.35 + Math.sin(rotation) * 0.12;
    shadow.position.y = -1.116;
    bubble.visible = false;
    pose(t, style, 0, 0);
  }
  return {
    root,
    update,
    display,
    cheer() {
      celebration = 0.68;
    },
  };
}
