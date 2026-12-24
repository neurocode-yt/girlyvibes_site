// The passenger and the hull have a common origin on the waterline.
// Local +Z is the bow. Foam is emitted from both sides as the boat moves.
function createWatercraft(scene) {
  const root = new THREE.Group();
  scene.add(root);
  const PI = Math.PI;
  const ivory = 0xfffae4,
    navy = 0x172651;
  const vinyl = new THREE.MeshPhongMaterial({ shininess: 74, specular: 0xaabbd2, emissive: 0x0f0822 });
  const mats = new Map();
  function mat(color) {
    if (!mats.has(color)) {
      const m = vinyl.clone();
      m.color.set(color);
      mats.set(color, m);
    }
    return mats.get(color);
  }
  const cylinder = new THREE.CylinderGeometry(1, 1, 1, 32);
  const ball = new THREE.SphereGeometry(1, 20, 14);
  function part(parent, g, color, x, y, z, w = 1, h = 1, d = 1) {
    const obj = new THREE.Mesh(g, typeof color === 'number' ? mat(color) : color);
    obj.position.set(x, y, z);
    obj.scale.set(w, h, d);
    parent.add(obj);
    return obj;
  }
  const finish = vinyl.clone();
  finish.vertexColors = true;
  function stripe(r, t, color, n = 8) {
    const g = new THREE.TorusGeometry(r, t, 14, 96).toNonIndexed();
    const cols = [],
      p = g.attributes.position,
      c = new THREE.Color();
    for (let i = 0; i < p.count; i += 3) {
      const a = Math.atan2(
        p.getY(i) + p.getY(i + 1) + p.getY(i + 2),
        p.getX(i) + p.getX(i + 1) + p.getX(i + 2),
      );
      c.set(Math.cos(a * n) > 0.38 ? ivory : color);
      for (let j = 0; j < 3; j++) cols.push(c.r, c.g, c.b);
    }
    g.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
    return g;
  }
  function ring(parent, geometry, color, y) {
    const m = part(parent, geometry, color, 0, y, 0);
    m.rotation.x = -PI / 2;
    return m;
  }
  const tube = new THREE.Group();
  root.add(tube);
  ring(tube, stripe(0.724, 0.248, 0xff9b23), finish, 0.247);
  ring(tube, new THREE.TorusGeometry(0.971, 0.021, 6, 56), 0xff5266, 0.237);
  part(tube, cylinder, 0xe64b66, 0, 0.145, 0, 0.625, 0.204, 0.625);
  for (const side of [-1, 1]) {
    for (const z of [-0.167, 0.167]) {
      const foot = part(tube, cylinder, navy, side * 0.56, 0.474, z, 0.046, 0.182, 0.046);
      foot.rotation.z = side * 0.77;
    }
    const grip = part(tube, cylinder, navy, side * 0.499, 0.538, 0, 0.046, 0.394, 0.046);
    grip.rotation.x = PI / 2;
    part(tube, ball, 0xff6c32, side * 0.663, 0.472, 0.26, 0.074, 0.032, 0.074);
  }
  const fender = new THREE.TorusGeometry(1.205, 0.28, 14, 56);
  const bumper = new THREE.TorusGeometry(1.465, 0.042, 8, 60);
  const wheel = new THREE.TorusGeometry(0.224, 0.037, 8, 26);
  function boat(color) {
    const body = new THREE.Group();
    root.add(body);
    ring(body, fender, navy, 0.21);
    ring(body, bumper, ivory, 0.23);
    part(body, cylinder, color, 0, 0.31, 0, 1.18, 0.39, 1.18);
    ring(body, stripe(1.044, 0.149, color, 6), finish, 0.53);
    part(body, cylinder, navy, 0, 0.512, 0, 0.86, 0.045, 0.86);
    part(body, ball, ivory, 0, 0.589, -0.23, 0.49, 0.15, 0.44);
    part(body, ball, color, 0, 0.822, -0.591, 0.52, 0.43, 0.193);
    part(body, ball, ivory, 0, 0.931, -0.62, 0.46, 0.26, 0.189);
    part(body, ball, color, 0, 0.614, 0.84, 0.643, 0.336, 0.294);
    part(body, ball, ivory, 0, 0.75, 1.072, 0.289, 0.094, 0.05);
    const dash = part(body, cylinder, navy, 0, 0.908, 0.51, 0.062, 0.58, 0.062);
    dash.rotation.x = -0.85;
    const helm = part(body, wheel, navy, 0, 1.087, 0.303);
    helm.rotation.x = 0.41;
    part(helm, cylinder, navy, 0, 0, 0, 0.031, 0.43, 0.031).rotation.z = PI / 2;
    part(helm, ball, 0xffb234, 0, 0, 0, 0.092, 0.092, 0.042);
    body.userData.helm = helm;
    return body;
  }
  const player = boat(0xff4379),
    others = [0x12ddca, 0xffa627, 0x40baff, 0xc577ff].map(boat);
  // Each of the four moving boats carries a small bear or rabbit. Batch
  // the rounded features into one draw per passenger in the boat's frame.
  const round = new THREE.SphereGeometry(1, 14, 10);
  const fur = new THREE.MeshPhongMaterial({ shininess: 4, specular: 0x1d1619, emissive: 0x1d0b14 });
  others.forEach((body, i) => {
    const coat = [0xd79458, 0xffdeb9, 0xd6966c, 0xf9ebf5][i],
      ears = i % 2 ? 0.315 : 0.146;
    const critter = new THREE.InstancedMesh(round, fur, 24);
    const part = new THREE.Object3D();
    let n = 0;
    function puff(x, y, z, w, h, d, c, rz = 0) {
      part.position.set(x, y, z);
      part.scale.set(w, h, d);
      part.rotation.z = rz;
      part.updateMatrix();
      critter.setMatrixAt(n, part.matrix);
      critter.setColorAt(n++, new THREE.Color(c));
    }
    puff(0, 1, -0.14, 0.29, 0.35, 0.244, coat);
    puff(0, 1.09, -0.14, 0.315, 0.206, 0.281, i % 2 ? 0xfd6589 : 0xff9f25);
    puff(0, 1.54, -0.12, 0.41, 0.38, 0.37, coat);
    puff(0, 1.436, 0.215, 0.152, 0.113, 0.074, ivory);
    puff(0, 1.48, 0.293, 0.049, 0.033, 0.025, 0x36142d);
    for (const s of [-1, 1]) {
      puff(s * 0.234, 1.765 + ears * 0.47, -0.137, 0.143, ears, 0.086, coat, -s * 0.296);
      puff(s * 0.234, 1.778 + ears * 0.47, -0.08, 0.08, ears * 0.72, 0.051, 0xfb909b, -s * 0.296);
      puff(s * 0.167, 1.564, 0.217, 0.04, 0.056, 0.026, 0x271432);
      puff(s * 0.159, 1.582, 0.241, 0.012, 0.014, 0.011, ivory);
      puff(s * 0.232, 1.474, 0.174, 0.064, 0.033, 0.032, 0xff7d8f);
      puff(s * 0.224, 1.095, 0.125, 0.089, 0.09, 0.235, coat);
    }
    critter.count = n;
    body.add(critter);
  });
  const count = 218,
    geo = new THREE.BufferGeometry();
  const rand = Art.random(5561);
  geo.setAttribute(
    'position',
    new THREE.Float32BufferAttribute(Array.from({ length: count * 3 }, rand), 3),
  );
  const speed = { value: 0 },
    clock = { value: 0 },
    splash = { value: 0 },
    size = { value: 1 };
  const spray = new THREE.Points(
    geo,
    new THREE.ShaderMaterial({
      uniforms: { speed, clock, splash, size },
      transparent: true,
      depthWrite: false,
      vertexShader: `
      uniform float speed,clock,splash,size;
      varying float opacity;
      void main(){
        float k=fract(clock*(1.35+.86*position.y)+position.z);
        float side=sign(position.x-.5);
        float y=4.*k*(1.-k)*(.13+.26*speed+1.84*splash)*position.y;
        float x=side*(.83*size+k*(.09+abs(position.x-.5)*(1.65+2.6*splash)));
        vec3 local=vec3(x,.025+y,(.8*position.y-.28)-k*(.4+speed*3.6));
        vec4 v=modelViewMatrix*vec4(local,1.);
        gl_Position=projectionMatrix*v;
        gl_PointSize=clamp((22.+speed*38.+splash*67.)*(.3+position.z)/-v.z,1.,17.);
        opacity=(1.-k*k)*min(1.,speed*1.28+splash);
      }`,
      fragmentShader: `
      varying float opacity;
      void main(){
        float r=length(gl_PointCoord-.5);
        gl_FragColor=vec4(.75,.98,1.,opacity*(1.-smoothstep(.18,.49,r)));
        #include <colorspace_fragment>
      }`,
    }),
  );
  spray.frustumCulled = false;
  root.add(spray);
  return (s) => {
    const r = s.ride;
    root.visible = Cavern.depth(s.z) > 195;
    if (!root.visible) return;
    const boats = r?.spec.id === 'boats';
    player.visible = boats;
    tube.visible = !!r && !boats;
    spray.visible = !!r;
    if (r) {
      const hull = boats ? player : tube;
      hull.position.set(s.x, s.y, s.z);
      hull.rotation.set(r.pitch, s.facing, r.roll, 'YXZ');
      player.userData.helm.rotation.z = -r.turn * 0.426;
      spray.position.copy(hull.position);
      spray.quaternion.copy(hull.quaternion);
      speed.value = Math.min(1, Math.abs(r.speed) / 13);
      clock.value = s.time;
      splash.value = r.splash ? Math.exp(-2.1 * r.splash) : r.kick * 4;
      size.value = boats ? 1.6 : 1;
    }
    others.forEach((body, i) => {
      const b = WavePark.traffic(i, s.time);
      body.position.set(b.x, 0.118 - Cavern.drop + 0.038 * Math.sin(s.time * 2 + i), Cavern.zAt(b.d));
      body.rotation.set(
        0.019 * Math.sin(i + s.time * 3),
        b.yaw,
        0.051 * Math.cos(i + s.time * 2),
        'YXZ',
      );
    });
  };
}
