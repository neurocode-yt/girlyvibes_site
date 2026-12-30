function createCharacter(scene, tailor) {
  const pi = Math.PI;
  const skin = 0xffbb91,
    cream = 0xfff7e7,
    rose = 0xed376c,
    ruby = 0xc72355,
    petal = 0xff8fb6;
  const hair = 0x773e2e,
    cocoa = 0x4c2427,
    chestnut = 0x934736,
    gold = 0xffbe39;
  const palette = new Map();
  function group(parent, x = 0, y = 0, z = 0) {
    const node = new THREE.Group();
    parent.add(node);
    node.position.set(x, y, z);
    return node;
  }
  function part(parent, geometry, c, x, y, z) {
    if (!palette.has(c))
      palette.set(
        c,
        Art.satin(
          new THREE.MeshPhongMaterial({
            color: c,
            shininess: c === gold ? 38 : 16,
            specular: c === gold ? 0xffbe8a : 0x211014,
            side: THREE.DoubleSide,
          }),
          0.12,
        ),
      );
    const node = new THREE.Mesh(geometry, palette.get(c));
    node.position.set(x, y, z);
    parent.add(node);
    return node;
  }
  const orb = new THREE.SphereGeometry(1, 24, 16);
  const smallOrb = new THREE.SphereGeometry(1, 12, 8);
  const heartShape = Art.heartGeometry();
  function puff(parent, c, x, y, z, w, h, d) {
    const node = part(parent, Math.max(w, h, d) < 0.199 ? smallOrb : orb, c, x, y, z);
    node.scale.set(w, h, d);
    return node;
  }
  function heart(parent, c, x, y, z, s) {
    const node = part(parent, heartShape, c, x, y, z);
    node.scale.setScalar(s);
    return node;
  }
  function rod(parent, c, x, y, z, r1, r2, height) {
    return part(parent, new THREE.CylinderGeometry(r1, r2, height, 18), c, x, y, z);
  }
  function strand(parent, c, points, thickness) {
    const path = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)));
    return part(parent, new THREE.TubeGeometry(path, 18, thickness, 7, false), c, 0, 0, 0);
  }

  const base = group(scene);
  const bike = createBicycle(base);
  const body = group(base, 0, 0.73);
  const chest = group(body);
  const head = group(chest, 0, 0.87);
  head.scale.setScalar(0.82);
  head.position.y = 0.911;
  chest.scale.set(1.06, 1.13, 1.06);
  const dress = group(body);
  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(1.7, 1.02),
    new THREE.MeshBasicMaterial({
      map: Art.shadeMap,
      transparent: true,
      depthWrite: false,
    }),
  );
  shadow.rotation.x = -pi / 2;
  shadow.rotation.order = 'YXZ';
  scene.add(shadow);
  const contacts = [-1, 1].map((side) => {
    const patch = shadow.clone();
    patch.scale.set(0.26, 0.75, 1);
    scene.add(patch);
    return { patch, side };
  });
  const cast = shadow.clone();
  cast.material = shadow.material.clone();
  cast.material.opacity = 0.44;
  cast.rotation.order = 'YXZ';
  cast.rotation.y = -0.928;
  cast.scale.set(0.87, 2.43, 1);
  scene.add(cast);
  const limbs = [],
    curls = [],
    eyes = [];
  // Fit each skirt layer to a gathered radial profile with a scalloped hem.
  function skirt(y0, y1, r0, r1, ruffle, c) {
    const g = new THREE.CylinderGeometry(1, 1, 1, 96, 7, true);
    const pos = g.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const a = Math.atan2(pos.getX(i), pos.getZ(i));
      const v = 0.5 - pos.getY(i);
      const r = r0 + ((r1 - r0) * Math.sin(v * 1.25)) / Math.sin(1.25) + Math.cos(a * 12) * v * 0.019;
      pos.setXYZ(
        i,
        Math.sin(a) * r,
        y0 + (y1 - y0) * v + ruffle * Math.cos(a * 12) * v,
        Math.cos(a) * r * 0.87,
      );
    }
    g.computeVertexNormals();
    part(dress, g, c, 0, 0, 0);
  }
  skirt(0.154, -0.168, 0.165, 0.418, 0.014, cream);
  skirt(0.167, -0.12, 0.166, 0.426, 0.012, rose);
  skirt(-0.059, -0.088, 0.406, 0.422, 0.01, petal);
  const trim = Art.scenery(dress);
  for (let i = 0; i < 12; i++) {
    const a = (pi * i) / 6;
    trim.local(.408 * Math.sin(a), -.031, .355 * Math.cos(a), a, () => {
      trim.heart(0, 0, 0, .037, cream);
      trim.ball(0, .03, -.006, .008, .01, .008, gold);
    });
  }
  trim.finish();
  dress.children.forEach((mesh) => (mesh.castShadow = false));
  for (let i = 0; i < 24; i++) {
    const a = (i * pi) / 12;
    puff(dress, cream, 0.377 * Math.sin(a), -0.159, 0.33 * Math.cos(a), 0.064, 0.04, 0.064);
  }
  puff(chest, rose, 0, 0.297, 0, 0.221, 0.244, 0.157);
  rod(chest, ruby, 0, 0.176, 0, 0.196, 0.199, 0.069).scale.z = 0.8;
  rod(chest, skin, 0, 0.509, 0, 0.099, 0.105, 0.14);
  for (const side of [-1, 1]) {
    puff(chest, cream, 0.076 * side, 0.449, 0.088, 0.1, 0.093, 0.074);
    const arm = group(chest, side * 0.235, 0.417, 0);
    puff(arm, rose, 0, -0.046, 0, 0.107, 0.118, 0.108);
    rod(arm, cream, 0, -0.118, 0, 0.098, 0.093, 0.056);
    rod(arm, skin, 0, -0.208, 0, 0.073, 0.059, 0.158);
    const elbow = group(arm, 0, -0.274, 0);
    puff(elbow, skin, 0, -0.065, 0, 0.063, 0.117, 0.063);
    const wrist = group(elbow, 0, -0.171, 0.01);
    const hand = puff(wrist, skin, 0, 0, 0, 0.074, 0.085, 0.075);
    const fingers = group(wrist);
    for (let i = -1; i <= 1; i++)
      puff(fingers, skin, i * 0.043, -0.021, 0.069, 0.026, 0.024, i ? 0.054 : 0.066);
    puff(fingers, skin, -side * 0.073, -0.016, 0.025, 0.03, 0.026, 0.051).rotation.y = -side * 0.69;

    const hip = group(body, side * 0.133, 0);
    const knee = group(hip, 0, -0.4);
    const foot = group(knee, 0, -0.4);
    rod(hip, skin, 0, -0.201, 0, 0.099, 0.079, 0.409);
    puff(knee, skin, 0, 0, 0, 0.08, 0.085, 0.079);
    rod(knee, cream, 0, -0.226, 0, 0.087, 0.064, 0.363);
    rod(knee, petal, 0, -0.073, 0, 0.088, 0.086, 0.035);
    rod(knee, cream, 0, -0.039, 0, 0.093, 0.093, 0.036);
    puff(foot, ruby, 0, -0.052, 0.04, 0.113, 0.052, 0.163);
    puff(foot, rose, 0, -0.026, 0.049, 0.11, 0.073, 0.151);
    puff(foot, cream, 0, 0.012, 0.025, 0.082, 0.067, 0.077);
    puff(foot, rose, 0, 0.033, 0.041, 0.09, 0.037, 0.026);
    heart(foot, cream, 0, -0.019, -0.098, 0.067);
    limbs.push({ side, arm, elbow, wrist, hand, fingers, hip, knee, foot });

    // Chest straps and a tiny heart-shaped satchel.
    strand(
      chest,
      ruby,
      [
        [0.18 * side, 0.29, 0.106],
        [0.173 * side, 0.484, 0],
        [0.139 * side, 0.309, -0.144],
      ],
      0.026,
    );
  }
  heart(chest, gold, 0, 0.393, 0.178, 0.078);
  function pouch(color, x, y, z, w, h, r, depth) {
    const outline = new THREE.Shape();
    outline.moveTo(-w / 2 + r, -h / 2);
    outline.lineTo(w / 2 - r, -h / 2);
    outline.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r);
    outline.lineTo(w / 2, h / 2 - r);
    outline.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2);
    outline.lineTo(-w / 2 + r, h / 2);
    outline.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r);
    outline.lineTo(-w / 2, -h / 2 + r);
    outline.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2);
    part(
      chest,
      new THREE.ExtrudeGeometry(outline, {
        depth,
        bevelSize: 0.014,
        bevelThickness: 0.014,
        bevelSegments: 3,
      }),
      color,
      x,
      y,
      z,
    );
  }
  pouch(0xda7753, 0, 0.273, -0.26, 0.352, 0.31, 0.075, 0.116);
  pouch(0xffcb91, 0, 0.276, -0.273, 0.331, 0.292, 0.068, 0.05);
  pouch(0xffdfb6, 0, 0.33, -0.292, 0.342, 0.174, 0.072, 0.039);
  heart(chest, ruby, 0, 0.268, -0.318, 0.119);
  for (const side of [-1, 1]) {
    puff(chest, gold, side * 0.144, 0.264, -0.313, 0.018, 0.019, 0.015);
    strand(
      chest,
      0xffdb98,
      [
        [0.137 * side, 0.38, -0.194],
        [0.168 * side, 0.469, -0.094],
        [0.16 * side, 0.49, 0.045],
      ],
      0.023,
    );
  }

  puff(head, skin, 0, -0.018, 0.049, 0.444, 0.44, 0.431);
  puff(head, hair, 0, 0.061, -0.089, 0.502, 0.515, 0.458);
  puff(head, cocoa, 0, -0.161, -0.105, 0.465, 0.314, 0.381);
  puff(head, hair, 0, 0.01, -0.154, 0.491, 0.457, 0.427);
  for (const side of [-1, 1]) {
    puff(head, skin, 0.422 * side, -0.078, 0.068, 0.084, 0.115, 0.062);
    puff(head, gold, 0.45 * side, -0.169, 0.087, 0.039, 0.046, 0.035);
    const eye = group(head, 0.175 * side, -0.047, 0.44);
    eye.rotation.y = side * 0.36;
    puff(eye, 0x391d29, 0, 0, 0, 0.052, 0.083, 0.025);
    puff(eye, 0x8f4530, 0, -0.027, 0.011, 0.041, 0.045, 0.018);
    puff(eye, cream, -0.014, 0.03, 0.022, 0.019, 0.022, 0.01);
    puff(eye, cream, 0.018, -0.027, 0.029, 0.009, 0.009, 0.005);
    eyes.push(eye);
    puff(head, 0xff816e, side * 0.253, -0.132, 0.37, 0.078, 0.037, 0.021).rotation.y = side * 0.57;
    puff(head, hair, side * 0.399, 0.059, 0.204, 0.094, 0.253, 0.127).rotation.z = 0.18 * side;
    const tail = group(head, 0.394 * side, -0.139, -0.185);
    curls.push({ tail, side });
    puff(tail, ruby, 0.019 * side, 0.03, 0, 0.105, 0.116, 0.122);
    puff(tail, hair, 0.156 * side, -0.096, -0.071, 0.207, 0.204, 0.19);
    const spiral = [];
    for (let k = 0; k <= 32; k++) {
      const a = k * 0.296;
      const r = 0.202 - 0.005 * k;
      spiral.push([side * (0.156 - r * Math.cos(a)), -0.096 + r * Math.sin(a), -0.174 - 0.0028 * k]);
    }
    strand(tail, chestnut, spiral, 0.031);
    for (let j = 0; j < 3; j++) {
      const x = (0.073 + j * 0.112) * side;
      const fringe = puff(
        head,
        j === 1 ? chestnut : hair,
        x,
        0.276,
        0.367 - j * 0.047,
        0.158,
        0.214,
        0.107,
      );
      fringe.rotation.z = side * (0.39 + 0.14 * j);
      fringe.rotation.x = -0.54;
    }
    strand(
      head,
      chestnut,
      [
        [0.01 * side, 0.34, -0.474],
        [0.23 * side, 0.37, -0.395],
        [0.37 * side, 0.32, -0.262],
        [0.45 * side, 0.191, -0.18],
      ],
      0.026,
    );
    // Swept locks meet under the bow at the back.
    for (let j = 0; j < 3; j++) {
      const y = 0.165 + 0.086 * j;
      strand(
        head,
        j === 1 ? chestnut : hair,
        [
          [0.03 * side, y + 0.035, -0.535 + j * 0.035],
          [0.205 * side, y, -0.504 + j * 0.034],
          [0.404 * side, y - 0.09, -0.324 + j * 0.018],
          [0.442 * side, y - 0.205, -0.22],
        ],
        0.029,
      );
    }
  }
  strand(
    head,
    0x943e46,
    [
      [-0.058, -0.158, 0.453],
      [0, -0.185, 0.446],
      [0.058, -0.158, 0.453],
    ],
    0.009,
  );

  // Folded satin bow. The profile flares out from a narrow fabric knot.
  const bow = group(head, 0, 0.055, -0.572);
  for (const side of [-1, 1]) {
    const loop = new THREE.SphereGeometry(1, 28, 18);
    const v = loop.attributes.position;
    for (let i = 0; i < v.count; i++) {
      const u = 0.5 + 0.5 * v.getX(i),
        y = v.getY(i);
      v.setXYZ(
        i,
        side * (0.012 + 0.401 * u),
        y * (0.084 + 0.173 * u) + 0.046 * u,
        v.getZ(i) * 0.087 - 0.041 * Math.cos(y * 6) * (1 - u) + 0.102 * u * u,
      );
    }
    loop.computeVertexNormals();
    part(bow, loop, rose, 0, 0, 0);
    const ribbon = new THREE.BoxGeometry(0.139, 0.382, 0.043, 8, 10, 1);
    const edge = ribbon.attributes.position;
    for (let i = 0; i < edge.count; i++) {
      const u = 0.5 - edge.getY(i) / 0.382;
      edge.setXYZ(
        i,
        edge.getX(i) + side * (0.045 + 0.197 * u * u),
        -0.335 * u - 0.042 + 0.028 * Math.cos(edge.getX(i) * 39) * u,
        edge.getZ(i) + 0.084 * u * u,
      );
    }
    ribbon.computeVertexNormals();
    part(bow, ribbon, rose, 0, 0, 0);
  }
  puff(bow, ruby, 0, 0, -0.066, 0.08, 0.104, 0.059);
  puff(bow, rose, 0, 0.011, -0.093, 0.071, 0.099, 0.054);
  heart(bow, gold, 0, .011, -.151, .075);
  const hats = {
    flowers: group(head), crown: group(head), ears: group(head),
  };
  const garland = Art.scenery(hats.flowers);
  for (let i = 0; i < 14; i++) {
    const a = (2 * pi * i) / 14;
    garland.local(.364 * Math.sin(a), .433 + .016 * Math.cos(a * 5), .36 * Math.cos(a) - .103, a, () => {
      for (let j = 0; j < 5; j++) {
        const b = (2 * pi * j) / 5 + i;
        garland.ball(.058 * Math.sin(b), .058 * Math.cos(b), .017, .034, .047, .03,
          i % 2 ? 0xffadc6 : cream, 0, 0, -b);
      }
      garland.ball(0, 0, .049, .039, .039, .028, gold);
      garland.ball(.078, -.055, 0, .061, .024, .014, 0x77bd77, 0, 0, .63);
    });
  }
  garland.finish();
  hats.flowers.children.forEach((mesh) => (mesh.castShadow = false));
  const crown = hats.crown;
  crown.position.set(0, .505, -.09);
  rod(crown, gold, 0, .043, 0, .304, .277, .104);
  rod(crown, 0xffe794, 0, .026, 0, .291, .29, .021);
  for (let i = 0; i < 8; i++) {
    const a = (pi * i) / 4;
    const point = group(crown, .255 * Math.sin(a), 0, .255 * Math.cos(a));
    point.rotation.y = a;
    const h = i % 2 ? .139 : .21;
    const tip = part(point, new THREE.ConeGeometry(.126, h, 4), gold, 0, .078+h/2, .03);
    tip.scale.z = .63;
    tip.rotation.x = .18;
    puff(point, cream, 0, .076 + h, .03 + h * .18, .035, .036, .035);
    if (i % 2 === 0) heart(point, rose, 0, .102, .098, .081);
  }
  for (const side of [-1, 1]) {
    const ear = group(hats.ears, .171 * side, .482, -.119);
    ear.rotation.z = -side * .27;
    puff(ear, cream, 0, .184, 0, .116, .278, .092);
    puff(ear, petal, 0, .212, .048, .069, .202, .056);
  }
  let currentLook;
  function styleOutfit(style, inGear) {
    if (currentLook !== style.look) {
      currentLook = style.look;
      const colors = Wardrobe.palette(currentLook);
      palette.get(rose).color.set(colors[0]);
      palette.get(ruby).color.set(colors[1]);
      palette.get(petal).color.set(colors[2]);
    }
    for (const key in hats) hats[key].visible = !inGear && key === style.hat;
  }
  for (let k = -6; k <= 6; k++) {
    const a = k * 0.175;
    const line = [];
    for (let i = 0; i <= 12; i++) {
      const u = i * 0.157;
      line.push([
        0.49 * Math.sin(u) * Math.sin(a),
        0.032 + 0.532 * Math.cos(u),
        -0.126 - 0.445 * Math.cos(a) * Math.sin(u),
      ]);
    }
    strand(head, k % 2 ? chestnut : hair, line, 0.008);
  }

  // Both leg links are 0.4 units. Solve for a given ankle position and shoe pitch.
  function poseLeg(hip, knee, foot, forward, height, pitch) {
    const bend = Math.acos(Math.min(1, Math.hypot(height, forward) / 0.8));
    hip.rotation.x = -Math.atan2(forward, height) - bend;
    knee.rotation.x = 2 * bend;
    foot.rotation.x = pitch - hip.rotation.x - knee.rotation.x;
  }

  // Solve shoulder and elbow in chest space. A target in base space keeps
  // the palms fixed as the torso pitches over a ledge or a handlebar.
  const inverse = new THREE.Quaternion();
  const down = new THREE.Vector3(0, -1, 0);
  const forearm = new THREE.Vector3(0, -0.171, 0.01).normalize();
  const direction = new THREE.Vector3(),
    bend = new THREE.Vector3();
  function reachFor(arm, elbow, side, grip = bike.gripPosition(side), braced = false) {
    const target = grip
      .sub(body.position)
      .sub(chest.position)
      .applyQuaternion(inverse.copy(chest.quaternion).invert())
      .divide(chest.scale)
      .sub(arm.position);
    const length = Math.max(0.105, target.length());
    direction.copy(target).normalize();
    if (braced) bend.set(side * 0.86, -0.44, -0.87);
    else bend.set(side * 0.56, -1, -0.24);
    bend.addScaledVector(direction, -bend.dot(direction)).normalize();
    const upper = 0.274,
      lower = 0.172;
    const along = THREE.MathUtils.clamp(
      (length * length + upper * upper - lower * lower) / (2 * length),
      0,
      upper,
    );
    bend
      .multiplyScalar(Math.sqrt(Math.max(0, upper * upper - along * along)))
      .addScaledVector(direction, along);
    target.sub(bend);
    arm.quaternion.setFromUnitVectors(down, bend.normalize());
    target.applyQuaternion(inverse.copy(arm.quaternion).invert());
    elbow.scale.y = THREE.MathUtils.clamp(target.length() / lower, 1, 1.14);
    elbow.quaternion.setFromUnitVectors(forearm, target.normalize());
  }

  // A matching dive suit, fins and rounded mask attach to the same joints.
  const sea = 0x108fa8,
    teal = 0x41e8dd;
  const gear = [group(body), group(head)];
  const shoes = limbs.flatMap(({ foot }) => foot.children.slice());
  const [suit, mask] = gear;
  const fins = [];
  puff(suit, sea, 0, 0.01, 0, 0.268, 0.194, 0.187);
  rod(suit, teal, 0, 0.096, 0, 0.232, 0.243, 0.081).scale.z = 0.83;
  for (const { side, hip, knee, foot } of limbs) {
    const thigh = group(hip),
      shin = group(knee),
      fin = group(foot);
    gear.push(thigh, shin, fin);
    fins.push(fin);
    puff(fin, sea, 0, -0.025, 0.038, 0.125, 0.088, 0.197);
    rod(thigh, sea, 0, -0.19, 0, 0.123, 0.099, 0.435);
    puff(shin, sea, 0, 0, 0, 0.105, 0.11, 0.105);
    rod(shin, sea, 0, -0.21, 0, 0.105, 0.084, 0.404);
    rod(shin, teal, 0, -0.268, 0, 0.101, 0.097, 0.051);
    puff(fin, teal, 0, -0.061, 0.177, 0.151, 0.051, 0.298);
    puff(fin, sea, 0, -0.047, 0.366, 0.153, 0.041, 0.163);
    for (const dx of [-0.094, 0.094]) puff(fin, teal, dx, -0.024, 0.32, 0.023, 0.026, 0.196);
    part(mask, new THREE.TorusGeometry(0.149, 0.025, 8, 30), teal, side * 0.166, -0.051, 0.456).scale.y =
      0.83;
    puff(mask, teal, side * 0.351, -0.05, 0.327, 0.057, 0.054, 0.154).rotation.y = side * -0.53;
  }
  puff(mask, sea, 0, -0.049, 0.48, 0.061, 0.033, 0.025);
  part(mask, new THREE.TorusGeometry(0.479, 0.023, 7, 38), sea, 0, -0.017, -0.056).rotation.x = pi * 0.5;
  const palm = new THREE.Vector3();
  const freeArm = new THREE.Quaternion(),
    freeElbow = new THREE.Quaternion();
  const { lerp, smoothstep } = THREE.MathUtils;
  function climbOut(c, limb) {
    const { side, arm, elbow, wrist, hand, fingers, hip, knee, foot } = limb;
    const t = c.time;
    const lead = side > 0;
    const reach = smoothstep(t, lead ? 0 : 0.055, lead ? 0.265 : 0.32);
    const release = smoothstep(t, lead ? 0.87 : 0.935, lead ? 1.14 : 1.21);
    const hold = reach * (1 - release);
    // Leave one palm down while the first knee swings onto the bank.
    if (release > 0) {
      const balance = Math.sin(Math.PI * smoothstep(t, 0.94, 2.13));
      arm.rotation.set(0.13 - c.lean + side * 0.38 * balance, 0, side * (0.29 + 0.55 * balance));
      elbow.rotation.set(-0.16 - 0.36 * balance, 0, 0);
    }
    if (hold > 0) {
      freeArm.copy(arm.quaternion);
      freeElbow.copy(elbow.quaternion);
      const height = lead ? c.right : c.left;
      palm.set(side * Shoreline.palmWidth, height + 0.05 - base.position.y, -c.u);
      reachFor(arm, elbow, side, palm, true);
      arm.quaternion.slerp(freeArm, 1 - hold);
      elbow.quaternion.slerp(freeElbow, 1 - hold);
      elbow.scale.y = lerp(1, elbow.scale.y, hold);
      // Uncurl her fingers and keep the palms level as the elbows extend.
      const flat = smoothstep(hold, 0.25, 0.97);
      inverse.copy(chest.quaternion).multiply(arm.quaternion).multiply(elbow.quaternion).invert();
      wrist.quaternion.slerp(inverse, flat);
      hand.scale.y = lerp(0.085, 0.049, flat);
      fingers.visible = flat > 0;
      fingers.scale.setScalar(flat);
    }

    // A last kick, then a bent leading leg supports her weight. The other
    // foot passes it and takes the first step down from the rim.
    const kick = Math.sin(Math.PI * smoothstep(t, 0.14, 0.83));
    const tuck = smoothstep(t, lead ? 0.58 : 0.88, lead ? 1.22 : 1.48);
    const stride = smoothstep(t, lead ? 1.57 : 1.24, lead ? 2.14 : 1.9);
    const lift = Math.sin(Math.PI * stride);
    const settle = smoothstep(t, 1.94, 2.18);
    const z = lerp(0.26, c.end + (lead ? -0.05 : 0.08) * (1 - settle), stride);
    const y = lerp(c.top, c.ground, stride ** 2) + 0.105 + 0.19 * lift;
    const blend = smoothstep(t, 0, 0.29);
    const a = hip.rotation.x,
      k = knee.rotation.x,
      p = foot.rotation.x;
    poseLeg(
      hip,
      knee,
      foot,
      lerp(-0.32 - 0.12 * kick, z - c.u, tuck),
      Math.max(
        0.22,
        lerp(0.65 + 0.075 * kick, base.position.y - y, tuck) - 0.065 * Math.sin(Math.PI * tuck),
      ),
      (1 - tuck) * 1.21 + lift * 0.25,
    );
    hip.rotation.x = lerp(a, hip.rotation.x, blend);
    hip.rotation.z = side * (0.118 * (1 - blend) + 0.17 * Math.sin(Math.PI * tuck));
    knee.rotation.x = lerp(k, knee.rotation.x, blend);
    foot.rotation.x = lerp(p, foot.rotation.x, blend);
  }
  // Only the house fitting mirror requests attachments on its private model.
  tailor?.({head, bow, curls, palette, ruby, petal, hair, chestnut, puff, heart, group});
  // Fade the whole silhouette together when the lens has to pass the
  // shoulders. Using the same screen pixels for every layer keeps the eyes,
  // hair and dress from showing through each other. No material swaps on turns.
  const coverage = { value: 1 };
  const fabrics = new Set();
  body.traverse((node) => {
    if (node.isMesh) fabrics.add(node.material);
  });
  for (const material of fabrics) {
    const compile = material.onBeforeCompile;
    const key = material.customProgramCacheKey();
    material.customProgramCacheKey = () => key + '-close-camera';
    material.onBeforeCompile = function (shader, renderer) {
      compile.call(this, shader, renderer);
      shader.uniforms.avatarCoverage = coverage;
      shader.fragmentShader = 'uniform float avatarCoverage;\n' + shader.fragmentShader.replace(
        '#include <clipping_planes_fragment>',
        `#include <clipping_planes_fragment>
        if (avatarCoverage < 1.0) {
          float pattern = fract(52.982 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
          if (pattern >= avatarCoverage) discard;
        }`,
      );
    };
  }
  return function animate(s) {
    coverage.value = s.cameraVisibility ?? 1;
    const inGear = !!s.swim || !!s.tower;
    styleOutfit(s.style, inGear);
    dress.visible = !inGear;
    for (const item of gear) item.visible = inGear;
    for (const shoe of shoes) shoe.visible = !inGear;
    if (s.tower?.phase === 'stairs') {
      for (const fin of fins) fin.visible = false;
      for (const shoe of shoes) shoe.visible = true;
    }
    base.visible = cast.visible = shadow.visible = !s.firstPerson;
    for (const { patch } of contacts) patch.visible = s.riding && !s.firstPerson;
    if (s.firstPerson) return;
    const { gait, dash, turn, riding, bike: b, time: t } = s;
    const raft = s.ride,
      swim = s.swim;
    const climb = swim?.climb?.time >= 0 ? swim.climb : null;
    const brace = climb ? smoothstep(climb.time, 0, 0.24) : 0;
    for (const fin of fins) fin.scale.z = climb ? 1 - 0.47 * smoothstep(climb.time, 0.68, 1.32) : 1;
    const boat = raft?.spec.id === 'boats';
    shadow.visible = !raft && (!swim || climb?.time > 1.5);
    const crank = bike.update(s);
    const stride = riding ? crank : s.stride;
    const air = THREE.MathUtils.smoothstep(s.y - s.ground, 0, 0.6);
    const walk = gait * (1 - air) * (riding ? b.effort : 1);
    const sway = Math.sin(stride) * walk;
    const bounce = Math.cos(2 * stride) * walk;
    const breathe = 0.009 * Math.sin(t * 2.5) * (1 - gait);
    base.position.set(s.x, s.y + 0.012 + 0.027 * THREE.MathUtils.smoothstep(s.z, -10.4, -9.3), s.z);
    base.rotation.set(
      raft ? raft.pitch : riding ? s.stunt.pitch : 0,
      s.facing + (riding ? s.stunt.spin : 0),
      raft ? raft.roll : riding ? -b.lean : 0,
      'YXZ',
    );
    if (riding) {
      for (const { side, patch } of contacts) {
        const offset = side * Cycling.wheelbase * 0.5;
        const x = s.x + Math.sin(s.facing) * offset,
          z = s.z + Math.cos(s.facing) * offset;
        patch.position.set(x, StarPark.height(x, z) + 0.064, z);
        patch.rotation.y = s.facing + (side > 0 ? b.steer : 0);
      }
    }
    cast.position.set(s.x + 0.51 + 0.48 * s.y, 0.06, s.z - 0.39 - 0.37 * s.y);
    cast.visible = s.z >= Valley.bounds.north && !swim;
    shadow.position.set(s.x, (climb ? climb.ground : s.ground) + 0.062, s.z);
    // Align tyre and foot contact shadows to the grade in world space.
    const angle = Math.atan(StarPark.height(s.x, s.z + 0.5) - StarPark.height(s.x, s.z - 0.5));
    shadow.rotation.set(-pi / 2 - angle, 0, riding ? s.facing : 0, 'XYZ');
    for (const { patch } of contacts) patch.rotation.set(-pi / 2 - angle, 0, patch.rotation.y, 'XYZ');
    shadow.scale.set(1, riding ? 2.8 : 1, 1);
    shadow.material.opacity = climb ? smoothstep(climb.time, 1.5, 2.14) : 1 - 0.53 * air;
    body.position.z = riding ? -0.18 + 0.075 * b.support : 0;
    body.position.y = riding
      ? 1.065 - 0.141 * b.support - 0.043 * s.landing + 0.012 * bounce
      : 0.868 + breathe - 0.041 * walk - 0.056 * bounce - 0.072 * s.landing;
    if (swim) {
      const submerged = THREE.MathUtils.smoothstep(swim.depth, 0, 1.44);
      const pitch = 0.33 + 0.51 * swim.pace + 0.34 * submerged + 0.135 * swim.rate;
      base.rotation.set(
        pitch + 0.052 * Math.cos(swim.stroke),
        s.facing,
        0.074 * Math.sin(swim.stroke) - 0.2 * s.turn,
        'YXZ',
      );
      body.position.set(0, 0, 0);
      chest.position.set(0, 0, 0);
      chest.rotation.set(-0.045, 0, 0.071 * Math.sin(swim.stroke));
      if (climb) {
        base.rotation.x *= 1 - brace;
        base.rotation.z *= 1 - brace;
        chest.rotation.x = lerp(chest.rotation.x, climb.lean, brace);
        chest.rotation.z *= 1 - brace;
      }
    } else if (raft) {
      body.position.set(0, (boat ? 0.824 : 0.536) + breathe, boat ? -0.159 : -0.092);
      const brace = raft.splash ? Math.exp(-3 * raft.splash) : raft.kick;
      chest.position.set(0, 0, 0);
      chest.rotation.set(
        (boat ? 0.154 : -0.122) - raft.pitch * 0.16 + 0.22 * brace + breathe,
        0.086 * raft.turn,
        -0.31 * raft.roll,
        'YXZ',
      );
      dress.rotation.set(-0.49, 0, 0);
      dress.scale.set(1.1, 0.94, 1.21);
    } else if (riding) {
      // Reach into a tight bend with the outside shoulder.
      chest.position.set(0.013 * sway - 0.04 * b.steer, 0, 0.1 * b.steer * b.steer);
      chest.rotation.set(
        0.245 +
          0.055 * dash -
          0.112 * b.support +
          0.05 * b.brake +
          0.12 * s.landing +
          0.074 * air +
          breathe +
          0.016 * bounce,
        b.steer * 0.84,
        b.lean * 0.23 - 0.032 * sway,
        'YXZ',
      );
      dress.rotation.set(-0.23 + 0.11 * b.support, 0, 0.025 * sway);
      dress.scale.set(1.03, 1.13, 1.13);
    } else {
      chest.position.set(0.022 * sway, 0, 0);
      chest.rotation.set(
        0.085 * gait + 0.14 * dash + 0.078 * air,
        0.127 * sway,
        -0.051 * sway - 0.147 * turn,
        'XYZ',
      );
      dress.rotation.set(0.02 + 0.073 * gait + 0.095 * air, -0.17 * sway, 0.058 * sway + 0.084 * turn);
      dress.scale.set(1.08 + dash * 0.044, 1.25, 1.08 + air * 0.11);
    }
    if (s.seated) {
      shadow.visible = cast.visible = false;
      body.position.set(0, 0.153, -0.04);
      chest.rotation.set(-0.06, 0, 0);
      dress.rotation.set(-0.52, 0, 0);
      dress.scale.set(1.14, 0.74, 1.32);
    }
    head.rotation.set(
      -chest.rotation.x * 0.65 + 0.022 * Math.sin(t * 2.08),
      0.071 * Math.sin(t * 1.15) - 0.083 * sway + 0.16 * turn - (riding ? b.steer * 0.58 : 0),
      0.022 * Math.sin(t * 1.52) - chest.rotation.z * 0.47 + (riding ? b.lean * 0.53 : 0),
    );
    bow.rotation.x = 0.11 + 0.082 * bounce;
    if (swim) {
      head.rotation.x = -base.rotation.x * 0.68 - chest.rotation.x * 0.65 * brace;
      bow.rotation.x += 0.1 * Math.sin(swim.stroke);
    }
    for (const eye of eyes) eye.scale.y = Math.max(0.045, Math.min(1, Math.abs((t % 4.73) - 2.92) * 13));
    for (const { tail, side } of curls) {
      const wind = raft ? Math.min(0.78, 0.048 * s.speed) : riding ? 0.064 * s.speed : 0.51 * gait;
      tail.rotation.x = 0.14 + wind + 0.18 * Math.sin(2 * stride - 0.54) * walk + 0.22 * air;
      tail.rotation.z =
        side * (0.054 + 0.038 * Math.sin(t * 3.1 + side) - 0.19 * bounce + 0.28 * air) - turn * 0.42;
    }
    for (const limb of limbs) {
      const { side, arm, elbow, hip, knee, foot, wrist, hand, fingers } = limb;
      wrist.quaternion.identity();
      hand.scale.y = 0.085;
      fingers.visible = false;
      if (s.seated) {
        hip.position.x = side * 0.143;
        hip.rotation.set(-1.48, 0, side * 0.05);
        knee.rotation.set(1.28, 0, 0);
        foot.rotation.set(0.35, 0, 0);
        elbow.scale.y = 1;
        reachFor(arm, elbow, side, new THREE.Vector3(side * 0.205, 0.28, 0.195));
        continue;
      }
      if (swim) {
        const wave = swim.stroke,
          stroke = 0.5 + 0.5 * Math.cos(wave),
          flex = Math.sin(wave) * side;
        arm.rotation.set(
          -0.43 - 0.43 * Math.sin(wave),
          0,
          side * (0.91 + (0.57 + swim.pace * 0.58) * stroke),
        );
        elbow.scale.y = 1;
        elbow.rotation.set(-0.4 - 0.29 * Math.sin(wave), 0, side * (0.24 + 0.41 * swim.pace));
        hip.position.x = side * 0.13;
        hip.rotation.set(-0.16 + flex * (0.16 + 0.18 * swim.pace), 0, side * 0.118);
        knee.rotation.x = 0.24 + 0.193 * Math.cos(wave - 0.49) * side;
        foot.rotation.set(1.07 + 0.18 * flex, 0, 0);
        if (climb) climbOut(climb, limb);
        continue;
      }
      if (raft) {
        const grip = boat
          ? new THREE.Vector3(side * 0.215, 1.103, 0.296)
          : new THREE.Vector3(side * 0.499, 0.538, 0);
        reachFor(arm, elbow, side, grip);
        hip.position.x = side * 0.154;
        hip.rotation.z = foot.rotation.z = 0;
        poseLeg(hip, knee, foot, boat ? 0.579 : 0.764, boat ? 0.161 : -0.073, boat ? -0.084 : -0.713);
        continue;
      }
      if (riding) {
        reachFor(arm, elbow, side);
        const pedal = bike.pedalPosition(side);
        const plant = side > 0 ? b.support : 0;
        const pitch = bike.shoePitch(side, b) * (1 - plant);
        // Rotate the sole about its contact point, keeping the ball of the
        // foot on the spindle. At rest the near leg reaches out to the ground.
        const sole = pedal.y + 0.12 * Math.cos(pitch) + 0.055 * Math.sin(pitch);
        const ankle = pedal.z + 0.12 * Math.sin(pitch) - 0.055 * Math.cos(pitch);
        const x = pedal.x + 0.17 * plant;
        const floor = (0.102 + Math.sin(b.lean) * x) / Math.cos(b.lean);
        const drop = body.position.y - THREE.MathUtils.lerp(sole, floor, plant);
        const forward = THREE.MathUtils.lerp(ankle, -0.055, plant) - body.position.z;
        hip.position.x = side * 0.166;
        const out = x - hip.position.x;
        hip.rotation.set(0, 0, Math.atan2(out, drop), 'ZXY');
        poseLeg(hip, knee, foot, forward, Math.hypot(drop, out), pitch);
        foot.rotation.z = b.lean * plant - hip.rotation.z;
        continue;
      }
      arm.rotation.set(0, 0, 0);
      elbow.rotation.set(0, 0, 0);
      elbow.scale.y = 1;
      hip.rotation.z = foot.rotation.z = 0;
      hip.position.x = side * 0.133;
      const phase = (stride / (2 * pi) + (side < 0 ? 0.5 : 0)) % 1;
      const support = 0.5 - 0.155 * dash;
      const swing = Math.max(0, (phase - support) / (1 - support));
      const progress = phase <= support ? phase / support : 1 - swing * swing * (3 - 2 * swing);
      const reach = (0.5 - progress) * (0.79 + 0.55 * dash) * 2 * support;
      const lift = Math.sin(pi * swing) ** 2 * (0.177 + 0.167 * dash);
      const armSweep = Math.cos(phase * 2 * pi + 0.11) * walk;
      arm.rotation.x = 0.13 + armSweep * (0.63 + 0.24 * dash);
      arm.rotation.z = side * (0.29 + 0.036 * Math.sin(t * 2) + air * 0.96);
      elbow.rotation.x = -0.18 - 0.28 * gait - 0.59 * dash;
      // The house supplies palm targets in character space. Use the same
      // two-link reach as the handlebars while leaving the walking gait intact.
      if (s.carryGrip) {
        const { x, y, z } = s.carryGrip;
        reachFor(arm, elbow, side, new THREE.Vector3(x * side, y, z));
      }
      // Stance speed matches forward travel. Solve ankle position for both links.
      const forward = walk * reach + side * (0.031 * (1 - gait) + air * 0.173);
      const height = body.position.y - 0.104 - lift * walk - air * (side < 0 ? 0.265 : 0.088);
      poseLeg(hip, knee, foot, forward, height, lift * walk * 1.45 + air * 0.32);
    }
    const tower = s.tower;
    if (tower && tower.phase !== 'stairs') {
      const flying = tower.phase === 'air';
      const p = tower.progress, a = flying ? 0 : tower.time;
      const blend = 1 - smoothstep(a, 1.25, 2.48);
      const tuck = tower.style === 1 ? smoothstep(p, 0.1, 0.29) * (1 - smoothstep(p, 0.58, 0.81)) : 0;
      const turn = tower.style === 1 ? 2 * pi * smoothstep(p, 0.12, 0.84) : 0;
      const coil = tower.coil;
      const spin = tower.style === 2 ? 2 * pi * smoothstep(p, 0.11, 0.87) : 0;
      const streamline = smoothstep(p, 0.42, 0.87);
      const angle = pi - Math.atan2(HighDive.styles[tower.style].speed, tower.impact || 15);
      const pitch = angle * smoothstep(p, 0.07, 0.94) - 1.49 * smoothstep(a, 0.19, 1.8);
      base.rotation.set(lerp(base.rotation.x, pitch, blend) + turn, -pi/2, 0, 'YXZ');
      // Twist about her own spine as she pitches into the water.
      if (spin) base.rotateY(spin);
      body.position.set(0, 0, 0);
      chest.position.set(0, 0, 0);
      chest.rotation.set(0.48 * tuck + 0.39 * coil, 0, 0);
      head.rotation.x = lerp(head.rotation.x, 0.37 * tuck - 0.12, blend);
      shadow.visible = cast.visible = false;
      for (const { side, arm, elbow, hip, knee, foot } of limbs) {
        const spread = tower.style === 0 ? 1.52 : 0.68;
        const reach = lerp(spread, pi - 0.09, streamline) * (1 - 0.88 * tuck);
        arm.rotation.set(lerp(arm.rotation.x, -0.43 * tuck + 0.84 * coil, blend), 0,
          lerp(arm.rotation.z, side * reach * (1 - 0.83 * coil), blend));
        elbow.scale.y = 1;
        elbow.rotation.set(lerp(elbow.rotation.x, -0.08 - tuck, blend), 0,
          lerp(elbow.rotation.z, side * 0.19, blend));
        hip.rotation.set(lerp(hip.rotation.x, -1.97 * tuck - 0.72 * coil, blend), 0, side * 0.04);
        knee.rotation.x = lerp(knee.rotation.x, 0.08 + 2.17 * tuck + 1.32 * coil, blend);
        foot.rotation.x = lerp(foot.rotation.x, 1.1 * smoothstep(p, 0, 0.16) - 0.68 * coil, blend);
      }
    } else if (tower && tower.distance < HighDive.run) {
      // The planted shoe stays on a tread while its partner clears the nosing.
      const step = tower.distance / HighDive.tread;
      const phase = step % 1;
      const lift = Math.sin(pi * phase);
      body.position.y = 0.83 - 0.05 * lift;
      chest.rotation.x = 0.17;
      for (const { side, hip, knee, foot } of limbs) {
        const moving = side === (Math.floor(step) % 2 ? 1 : -1);
        const offset = moving ? smoothstep(phase, 0, 1) : 1 - smoothstep(phase, 0, 1);
        const forward = (offset - 0.5) * HighDive.tread;
        poseLeg(hip, knee, foot, forward,
          body.position.y - 0.105 - forward * 0.5 - (moving ? 0.18 * lift : 0), 0);
      }
    }
  };
}
