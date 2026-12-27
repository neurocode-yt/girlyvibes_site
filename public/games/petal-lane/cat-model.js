// Articulated calico, local +Z forward. The head, eyes and ear shells have
// continuous curved surfaces so the markings still fit when she turns.
function createKitten() {
  const T = THREE,
    pi = Math.PI,
    tau = pi * 2;
  const { sin, cos, abs, exp, sqrt, pow } = Math;
  const { smoothstep: smooth, lerp, clamp } = T.MathUtils;
  const milk = 0xfff9ed,
    ivory = 0xffefd6,
    apricot = 0xf39b51,
    toast = 0xce6831;
  const cocoa = 0x784350,
    truffle = 0x572f40,
    ink = 0x381932,
    coral = 0xf6848c;
  const ribbon = 0xee396d,
    gold = 0xffb633,
    butter = 0xffe79b;
  const fur = Art.satin(new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.86 }), 0.115);
  const trim = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.48 });
  const pieces = new Map();
  const root = new T.Group();
  function joint(parent, x = 0, y = 0, z = 0, material = fur) {
    const g = new T.Group();
    g.position.set(x, y, z);
    parent.add(g);
    pieces.set(g, { material, p: [], n: [], c: [], i: [] });
    return g;
  }

  // Combine all the little parts on each bone into a single draw.
  const transform = new T.Object3D(),
    normal = new T.Matrix3(),
    v = new T.Vector3(),
    tint = new T.Color();
  function shape(g, geo, color, x = 0, y = 0, z = 0, w = 1, h = 1, d = 1, rx = 0, ry = 0, rz = 0) {
    transform.position.set(x, y, z);
    transform.scale.set(w, h, d);
    transform.rotation.set(rx, ry, rz);
    transform.updateMatrix();
    normal.getNormalMatrix(transform.matrix);
    const batch = pieces.get(g),
      start = batch.p.length / 3,
      a = geo.attributes;
    const paint = typeof color === 'function';
    if (!paint) tint.set(color);
    for (let j = 0; j < a.position.count; j++) {
      v.fromBufferAttribute(a.position, j);
      if (paint) color(tint, v, j);
      batch.c.push(tint.r, tint.g, tint.b);
      v.applyMatrix4(transform.matrix);
      batch.p.push(v.x, v.y, v.z);
      v.fromBufferAttribute(a.normal, j).applyNormalMatrix(normal);
      batch.n.push(v.x, v.y, v.z);
    }
    for (let j = 0; j < (geo.index?.count ?? a.position.count); j++)
      batch.i.push(start + (geo.index ? geo.index.getX(j) : j));
  }
  const orb = new T.SphereGeometry(1, 22, 15),
    bead = new T.SphereGeometry(1, 10, 8);
  function ball(g, color, x, y, z, w, h = w, d = w, rz = 0, rx = 0, ry = 0) {
    shape(g, w > 0.052 ? orb : bead, color, x, y, z, w, h, d, rx, ry, rz);
  }
  function surface(cols, rows, point, wrap = true) {
    const geo = new T.BufferGeometry(),
      p = [],
      uv = [],
      idx = [];
    for (let j = 0; j <= rows; j++)
      for (let i = 0; i <= cols; i++) {
        const u = i / cols,
          t = j / rows;
        p.push(...point(u, t));
        uv.push(u, t);
        if (i && j) {
          const c = j * (cols + 1) + i,
            b = c - cols - 1;
          idx.push(b - 1, b, c, c, c - 1, b - 1);
        }
      }
    geo.setAttribute('position', new T.Float32BufferAttribute(p, 3));
    geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    if (wrap) {
      const n = geo.attributes.normal,
        other = new T.Vector3();
      for (let i = 0; i < n.count; i += cols + 1) {
        v.fromBufferAttribute(n, i)
          .add(other.fromBufferAttribute(n, i + cols))
          .normalize();
        n.setXYZ(i, v.x, v.y, v.z);
        n.setXYZ(i + cols, v.x, v.y, v.z);
      }
    }
    return geo;
  }
  // Sweep elliptical cross-sections along a soft curve. Reuse a transported
  // frame so neither the tail nor a lock of fur twists at a bend.
  function sweep(g, color, points, radius, flat = 1, steps = 10, sides = 7) {
    const path = new T.CatmullRomCurve3(points.map((p) => new T.Vector3(...p)));
    const frames = path.computeFrenetFrames(steps, false);
    const axis = new T.Vector3();
    const geo = surface(sides, steps, (u, t) => {
      const j = Math.round(t * steps),
        r = radius(t);
      axis
        .copy(path.getPointAt(t))
        .addScaledVector(frames.normals[j], cos(tau * u) * r)
        .addScaledVector(frames.binormals[j], sin(tau * u) * r * flat);
      return axis.toArray();
    });
    shape(g, geo, typeof color === 'function' ? (c, p, i) => color(c, geo.attributes.uv.getY(i), p) : color);
  }
  const lock = (g, c, r, a, b, end) =>
    sweep(g, c, [a, b, end], (t) => r * pow(1 - t, 0.72) * (0.98 + 0.82 * sin(pi * t)), 0.86);
  const stroke = (g, c, r, ...points) =>
    sweep(g, c, points, (t) => r * (0.25 + 0.75 * pow(sin(pi * t), 0.32)), 1, 14, 6);

  // Bake the calico mask and the iris once. No texture download or per-frame
  // fur shader. Coordinates run from the back seam around the cheeks.
  function painted(w, h, paint) {
    const pixels = new Uint8Array(w * h * 4);
    let i = 0;
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const rgb = paint((x + 0.5) / w, (y + 0.5) / h);
        for (let k = 0; k < 3; k++) pixels[i++] = clamp(Math.round(rgb[k]), 0, 255);
        pixels[i++] = 255;
      }
    const tex = new T.DataTexture(pixels, w, h);
    tex.colorSpace = T.SRGBColorSpace;
    tex.generateMipmaps = true;
    tex.minFilter = T.LinearMipMapLinearFilter;
    tex.magFilter = T.LinearFilter;
    tex.wrapS = T.RepeatWrapping;
    tex.needsUpdate = true;
    return tex;
  }
  const mix = (c, a, t) => {
    for (let i = 0; i < 3; i++) c[i] += t * (a[i] - c[i]);
  };
  const spot = (x, y, w, h) => exp(-((x / w) ** 2 + (y / h) ** 2));
  const random = Art.random(610);
  const coat = painted(512, 256, (u, t) => {
    const a = (u - 0.5) * tau,
      y = t * 2 - 1,
      x = sin(a) * sqrt(1 - y * y);
    const face = smooth(cos(a), -0.15, 0.47),
      ax = abs(x);
    const grain = sin(210 * a + 26 * sin(y * 5 + a * 3)) * 0.005 + (random() - 0.5) * 0.022;
    const c = [255, 249, 239];
    // A white blaze widens around the muzzle. Copper and mocha markings
    // continue right around the ears to the nape.
    const border = 0.26 + 0.065 * cos(8 * y) + 0.095 * sin(a * 5) - 0.27 * y + 0.085 * cos(a * 3);
    const hood = 1 - smooth(y + grain, -0.77, -0.15);
    const bib = face * (1 - smooth(ax + grain, border - 0.018, border + 0.018));
    const cap = (1 - bib) * (1 - hood);
    const chocolate = smooth(x + 0.1 + 0.17 * cos(y * 6 + a * 2) + grain, 0.18, 0.22);
    const mask = smooth(y - 0.24 + 0.67 * ax - 0.13 * cos(a * 4) + grain, -0.09, -0.04);
    const back = 1 - smooth(cos(a), -0.6, 0.65);
    const patch = cap * lerp(mask, 1, back);
    const base = [252, 167, 88];
    mix(base, [129, 77, 81], chocolate);
    // Tapered tabby stripes, irregular edges and warm ear shadows.
    const wave = sin(15 * a + y * 2.6 + 0.3 * sin(20 * a - y * 6));
    const stripe = smooth(wave, 0.38 + 0.59 * smooth(y, 0.55, 1), 0.99) * smooth(y, 0.22, 0.75);
    mix(base, [151, 56, 32], stripe * 0.46);
    const stripes =
      (spot(ax - 0.94, y + 0.066 - 0.67 * (ax - 0.82), 0.18, 0.044) +
        spot(ax - 0.94, y + 0.24 - 0.67 * (ax - 0.82), 0.15, 0.043)) *
      0.44;
    mix(base, [94, 34, 39], stripes);
    mix(c, base, patch * (1 - smooth(y, 0.982, 1)));
    mix(c, [232, 156, 131], 0.22 * spot(ax - 0.65, y - 0.65, 0.26, 0.17));
    if (face > 0) {
      mix(c, [172, 91, 97], face * 0.42 * spot(ax - 0.39, y + 0.14, 0.244, 0.33));
      mix(c, [255, 120, 139], face * 0.95 * spot(ax - 0.65, y + 0.345, 0.193, 0.146));
      mix(c, [255, 252, 239], face * 0.85 * spot(x, y + 0.374, 0.278, 0.198));
    }
    const fluff = (random() - 0.5) * 4 + grain * 160 - 8 * smooth(-y, 0.46, 1);
    c[0] += fluff;
    c[1] += fluff;
    c[2] += fluff;
    return c;
  });
  const body = joint(root),
    head = joint(body, 0, 0.565, 0.18);
  const height = 0.242;
  function profile(y) {
    const n = y / height;
    return pow(Math.max(0, 1 - n * n), 0.464);
  }
  const width = (y) =>
    0.303 * profile(y) * (1 - (0.103 * y) / height + 0.046 * exp(-(((y + 0.07) / 0.079) ** 2)));
  const depth = (y) => 0.246 * profile(y) * (1 - (0.063 * y) / height);
  function muzzle(x, y) {
    return 0.033 * spot(abs(x) - 0.032, y + 0.088, 0.075, 0.055) + 0.009 * spot(x, y + 0.046, 0.072, 0.07);
  }
  function faceZ(x, y) {
    return depth(y) * sqrt(Math.max(0, 1 - (x / width(y)) ** 2)) + muzzle(x, y);
  }
  const face = surface(80, 52, (u, t) => {
    const y = (2 * t - 1) * height,
      a = (u - 0.5) * tau,
      x = width(y) * sin(a);
    return [x, y, depth(y) * cos(a) + muzzle(x, y) * smooth(cos(a), 0, 1)];
  });
  head.add(new T.Mesh(face, Art.satin(new T.MeshStandardMaterial({ map: coat, roughness: 0.94 }), 0.12)));
  const iris = painted(192, 192, (u, v) => {
    const x = u * 2 - 1,
      y = v * 2 - 1,
      r = Math.hypot(x, y),
      a = Math.atan2(y, x);
    const c = [40, 20, 44];
    mix(c, [61, 63, 135], 1 - smooth(r, 0.84, 0.95));
    const ring = (1 - smooth(r, 0.81, 0.88)) * smooth(-y, -0.42, 0.78);
    mix(c, [49, 209, 195], ring);
    mix(c, [181, 255, 220], ring * spot(x, y + 0.71, 0.63, 0.19) * 0.87);
    mix(c, [255, 249, 162], ring * 0.32 * pow(abs(sin(a * 23 + 0.8 * cos(a * 12))), 8));
    const pupil = Math.hypot(x / 0.714, (y - 0.08) / 0.732);
    mix(c, [27, 15, 42], 1 - smooth(pupil, 0.965, 1));
    mix(c, [144, 98, 173], 0.54 * spot(x + 0.1, y - 0.5, 0.81, 0.31));
    mix(c, [150, 227, 255], 0.27 * spot(x - 0.6, y - 0.21, 0.14, 0.28));
    mix(c, [139, 251, 255], 0.3 * spot(x + 0.3, y - 0.36, 0.32, 0.33));
    const shine = Math.hypot(x + 0.286, y - 0.37);
    mix(c, [215, 236, 255], 0.5 * spot(x + 0.286, y - 0.37, 0.31, 0.3));
    mix(c, [255, 255, 255], 1 - smooth(shine, 0.211, 0.233));
    mix(c, [255, 235, 244], 1 - smooth(Math.hypot(x - 0.235, y - 0.56), 0.081, 0.096));
    mix(c, [187, 240, 255], 1 - smooth(Math.hypot(x + 0.51, y - 0.05), 0.047, 0.065));
    const diamond = pow(abs((x - 0.367) / 0.148), 0.63) + pow(abs((y + 0.295) / 0.18), 0.63);
    mix(c, [255, 255, 230], 1 - smooth(diamond, 0.87, 1.08));
    mix(c, [235, 255, 255], 1 - smooth(Math.hypot(x + 0.3, y + 0.65), 0.037, 0.052));
    return c;
  });
  iris.wrapS = T.ClampToEdgeWrapping;
  const glass = new T.MeshBasicMaterial({ map: iris });
  const heart = Art.heartGeometry();
  const eyes = [],
    ears = [],
    legs = [],
    mouth = joint(head);
  for (const k of [-1, 1]) {
    // Eyelids and lens meet on the cheek surface, even in profile.
    const eye = joint(head, k * 0.121, -0.024, 0);
    const lens = surface(48, 10, (u, t) => {
      const r = 1 - t,
        x = 0.081 * cos(u * tau) * r,
        y = 0.084 * sin(u * tau) * r;
      return [x, y, faceZ(x + k * 0.121, y - 0.024) + 0.0025 + 0.026 * (1 - r * r)];
    });
    const { position, uv } = lens.attributes;
    for (let j = 0; j < position.count; j++)
      uv.setXY(j, 0.5 + position.getX(j) / 0.162, 0.5 + position.getY(j) / 0.168);
    eye.add(new T.Mesh(lens, glass));
    const lids = joint(head);
    eyes.push({ eye, lids, k });
    const onFace = (x, y, z = 0.003) => [k * x, y, faceZ(x, y) + z];
    const rim = (x, y) => [k * (x - 0.121), y + 0.024, faceZ(x, y) + 0.0035];
    stroke(
      eye,
      ink,
      0.006,
      rim(0.048, 0.014),
      rim(0.091, 0.056),
      rim(0.144, 0.06),
      rim(0.193, 0.019),
      rim(0.217, 0.033),
    );
    stroke(eye, ink, 0.0046, rim(0.163, 0.044), rim(0.194, 0.037), rim(0.198, 0.054));
    stroke(
      lids,
      truffle,
      0.008,
      onFace(0.054, -0.043),
      onFace(0.083, -0.02),
      onFace(0.125, -0.011),
      onFace(0.163, -0.025),
      onFace(0.188, -0.045),
    );
    stroke(lids, truffle, 0.005, onFace(0.156, -0.022), onFace(0.182, -0.024), onFace(0.199, -0.016));
    stroke(
      head,
      k < 0 ? 0x824739 : truffle,
      0.005,
      onFace(0.086, 0.089),
      onFace(0.111, 0.099),
      onFace(0.139, 0.095),
    );
    // Freckled, rosy cheeks and tapered whiskers.
    for (let i = 0; i < 3; i++) {
      const x = 0.185 + i * 0.021,
        y = -0.089 + 0.013 * (i % 2);
      if (i === 1)
        shape(head, heart, milk, ...onFace(x, y, 0.002), 0.02, 0.018, 0.013, 0.23, k * 0.56, -k * 0.19);
      else ball(head, milk, ...onFace(x, y, 0.001), 0.0046, 0.0038, 0.004);
      const p = onFace(0.084 + 0.013 * i, -0.097 - i * 0.013, 0.003);
      ball(head, 0xe39074, ...p, 0.0036);
      const base = onFace(0.143, -0.101 - 0.014 * i, 0.002);
      stroke(
        head,
        0xbe796f,
        0.00185,
        base,
        [k * 0.226, -0.097 - 0.026 * i, 0.224],
        [k * 0.31, -0.083 - 0.041 * i, 0.192],
        [k * (0.4 - i * 0.016), -0.073 - 0.056 * i, 0.123],
      );
    }
    stroke(
      head,
      truffle,
      0.0048,
      onFace(0, -0.082, 0.008),
      onFace(0.014, -0.095, 0.008),
      onFace(0.032, -0.099, 0.007),
      onFace(0.051, -0.087, 0.005),
    );
    // Tapered wisps angled back from each cheek.
    lock(head, ivory, 0.038, [k * 0.238, -0.072, 0], [k * 0.3, -0.09, 0.005], [k * 0.365, -0.049, -0.037]);
    lock(
      head,
      milk,
      0.043,
      [k * 0.222, -0.092, 0.024],
      [k * 0.281, -0.118, 0.018],
      [k * 0.352, -0.099, -0.038],
    );
    lock(
      head,
      milk,
      0.038,
      [k * 0.194, -0.121, 0.027],
      [k * 0.252, -0.154, 0.011],
      [k * 0.313, -0.149, -0.043],
    );

    const ear = joint(head, k * 0.177, 0.127, -0.034);
    ears.push(ear);
    // Nested rings around a rounded triangular opening, with a rolled rim
    // and a darker, concave pink interior.
    const outline = new T.Shape();
    outline.moveTo(0.01, 0.202);
    outline.bezierCurveTo(-0.019, 0.226, -0.126, 0.05, -0.117, 0.004);
    outline.bezierCurveTo(-0.109, -0.037, 0.084, -0.035, 0.113, 0.006);
    outline.bezierCurveTo(0.135, 0.051, 0.056, 0.2, 0.01, 0.202);
    const edge = outline.getSpacedPoints(40);
    const coatColor = k < 0 ? apricot : cocoa;
    const layers = [
      [0.001, -0.055, coatColor],
      [0.66, -0.048, coatColor],
      [0.96, -0.023, coatColor],
      [1, 0.009, coatColor],
      [0.98, 0.036, coatColor],
      [0.91, 0.053, coatColor],
      [0.79, 0.056, k < 0 ? 0xffc286 : 0xb77972],
      [0.73, 0.054, ivory],
      [0.67, 0.045, 0xffb4a5],
      [0.59, 0.024, coral],
      [0.42, 0.012, 0xec6e7b],
      [0.001, 0.006, 0xc24a67],
    ];
    const shell = surface(40, layers.length - 1, (u, t) => {
      const p = edge[Math.round(u * 40)],
        [scale, z] = layers[Math.round(t * (layers.length - 1))];
      return [p.x * scale, 0.062 + (p.y - 0.062) * scale, z + 0.035 * scale * p.y];
    });
    shape(ear, shell, (color, p, j) => color.set(layers[Math.floor(j / 41)][2]));
    for (let j = -1; j <= 1; j++)
      lock(
        ear,
        milk,
        0.022,
        [j * 0.035, 0.014, 0.057],
        [j * 0.033, 0.051, 0.069],
        [j * 0.054 + 0.013, 0.083 + (j === 0 ? 0.022 : 0), 0.052],
      );
  }
  // Heart-shaped nose and little pink tongue behind the smile.
  shape(head, heart, 0xb8495b, 0, -0.07, 0.282, 0.04, 0.031, 0.034);
  shape(head, heart, coral, 0, -0.068, 0.287, 0.035, 0.024, 0.03);
  ball(head, 0xffe0d7, -0.007, -0.065, 0.293, 0.005, 0.003, 0.002);
  ball(mouth, 0x833048, 0, -0.107, 0.271, 0.023, 0.021, 0.006, 0, 0.27);
  ball(mouth, 0xff829a, 0, -0.113, 0.276, 0.018, 0.014, 0.004, 0, 0.27);
  // A swept forelock follows the brow. Keep the tips clear of the eye rims.
  lock(head, ivory, 0.031, [-0.067, 0.197, 0.008], [-0.032, 0.254, 0.028], [0.037, 0.272, 0.011]);
  lock(head, milk, 0.03, [-0.016, 0.216, 0.035], [0.031, 0.249, 0.049], [0.074, 0.235, 0.057]);
  const fringe = (t) => 0.037 * sqrt(1 - pow(t, 2)) * (0.68 + 0.35 * sin(pi * t));
  sweep(
    head,
    ivory,
    [
      [0.017, 0.195, 0.075],
      [0.005, 0.195, 0.135],
      [-0.038, 0.17, 0.157],
      [-0.083, 0.164, 0.174],
    ],
    fringe,
    0.88,
    16,
    12,
  );
  sweep(
    head,
    milk,
    [
      [0.024, 0.201, 0.088],
      [0.041, 0.183, 0.145],
      [0.031, 0.152, 0.19],
      [-0.019, 0.133, 0.208],
    ],
    fringe,
    1,
    16,
    12,
  );
  // A short, round body with a milk bib and a saddle that wraps over the back.
  const saddle = new T.Color(apricot),
    patch = new T.Color(cocoa);
  shape(
    body,
    new T.SphereGeometry(1, 36, 24),
    (c, p) => {
      const orange = smooth(p.y + 0.24 * cos(p.x * 5) + 0.19 * sin(3 * p.z) - p.z * 0.41, -0.13, 0.045);
      c.set(ivory)
        .lerp(saddle, orange)
        .lerp(patch, smooth(-p.z + p.x * 0.55 + 0.32 * p.y, 0.77, 0.94));
      c.multiplyScalar(1 - 0.26 * smooth(-p.y, 0.4, 1));
    },
    0,
    0.268,
    -0.031,
    0.213,
    0.214,
    0.303,
    -0.14,
  );
  const shadowTint = new T.Color(0xd5a196);
  ball(
    body,
    (c, p) => c.set(milk).lerp(shadowTint, 0.7 * smooth(p.y, 0.1, 0.68)),
    0,
    0.257,
    0.153,
    0.172,
    0.165,
    0.15,
  );
  for (let i = -2; i <= 2; i++) {
    lock(
      body,
      milk,
      0.036,
      [i * 0.042, 0.278, 0.261],
      [i * 0.049, 0.223, 0.269 - 0.009 * i * i],
      [i * 0.068, 0.153 + 0.012 * i * i, 0.236 - 0.01 * i * i],
    );
  }
  for (const front of [true, false])
    for (const k of [-1, 1]) {
      const leg = joint(root, k * (front ? 0.098 : 0.146), 0.264, front ? 0.144 : -0.181);
      legs.push({ leg, k, front });
      const cuff = front ? (k < 0 ? apricot : ivory) : k > 0 ? cocoa : apricot;
      if (!front) {
        ball(leg, cuff, 0, -0.054, 0, 0.101, 0.132, 0.116);
        shape(leg, heart, ivory, k * 0.097, -0.05, 0.006, 0.065, 0.073, 0.025, 0, (k * pi) / 2, k * 0.08);
      }
      ball(leg, cuff, 0, -0.07, 0, 0.073, 0.122, 0.076);
      ball(leg, milk, 0, -0.142, 0.008, 0.07, 0.093, 0.072);
      ball(leg, ivory, 0, -0.202, 0.035, 0.081, 0.058, 0.093);
      ball(leg, coral, 0, -0.258, 0.021, 0.039, 0.009, 0.032);
      shape(leg, heart, 0xffb5b7, 0, -0.267, 0.019, 0.044, 0.039, 0.013, pi / 2);
      for (let j = -1; j <= 1; j++) {
        ball(leg, milk, j * 0.042, -0.213, 0.086 - 0.012 * j * j, 0.036, 0.044, 0.051);
        ball(leg, 0xffa4a3, j * 0.036, -0.255, 0.084 - 0.01 * j * j, 0.014, 0.008, 0.017);
      }
    }

  const tail = joint(root, 0, 0.29, -0.267);
  const stripe = new T.Color(toast),
    tip = new T.Color(milk);
  const tailSteps = 58,
    tailSides = 16;
  sweep(
    tail,
    (c, t) => {
      const band = smooth(cos(t * tau * 3.85), -0.34, 0.21);
      c.set(apricot)
        .lerp(stripe, band * 0.91)
        .lerp(tip, smooth(t, 0.744, 0.775));
    },
    [
      [0, 0, 0],
      [0.052, 0.033, -0.119],
      [0.195, 0.104, -0.145],
      [0.332, 0.234, -0.151],
      [0.428, 0.327, -0.103],
      [0.522, 0.301, -0.036],
      [0.525, 0.206, 0.037],
      [0.446, 0.166, 0.055],
    ],
    (t) => (0.061 + 0.027 * sin(pi * t * 0.83)) * sqrt(1 - pow(t, 13)),
    1,
    tailSteps,
    tailSides,
  );

  // Bend the distal half of the tail with two cached curves. Each ring
  // shares a weight, so the tip follows the base without stretching the coat.
  function curlTail(geo) {
    const pivot = new T.Vector3(0.324, 0.226, -0.15);
    const axis = new T.Vector3(-0.21, 0.58, 1).normalize();
    for (const attr of ['position', 'normal']) {
      const source = geo.attributes[attr];
      geo.morphAttributes[attr] = [-1, 1].map((direction) => {
        const bent = source.clone();
        for (let i = 0; i < source.count; i++) {
          const t = Math.floor(i / (tailSides + 1)) / tailSteps;
          const angle = direction * 0.44 * smooth(t, 0.38, 0.94);
          v.fromBufferAttribute(source, i);
          if (attr === 'position') v.sub(pivot);
          v.applyAxisAngle(axis, angle);
          if (attr === 'position') v.add(pivot);
          bent.setXYZ(i, v.x, v.y, v.z);
        }
        return bent;
      });
    }
  }

  const looks = [];
  const palette = [ribbon, 0x12bc9e, 0x9363dc, 0xe62950, 0x376ace, 0xffbc31];
  function bow(g, size, c) {
    const pink = new T.Color(c),
      glow = new T.Color(0xffdeac),
      fold = pink.clone().multiplyScalar(0.56);
    for (const k of [-1, 1]) {
      const satin = (color, p) =>
        color
          .copy(pink)
          .lerp(glow, 0.4 * smooth(p.y, -0.36, 1))
          .lerp(fold, 0.74 * spot(p.x + 0.29 * k, p.y + 0.13, 0.53, 0.19));
      ball(g, satin, 0.055 * k * size, 0, 0, 0.061 * size, 0.047 * size, 0.029 * size, k * 0.19);
      ball(g, c, 0.05 * k * size, -0.023 * size, 0, 0.055 * size, 0.033 * size, 0.027 * size, -k * 0.5);
      for (let j = 0; j < 3; j++) {
        ball(g, milk, k * (0.094 + 0.005 * j) * size, (0.022 - 0.012 * j) * size, 0.022 * size, 0.004 * size);
      }
      stroke(
        g,
        0xffdfbe,
        0.0026 * size,
        [k * 0.047 * size, 0.037 * size, 0.022 * size],
        [k * 0.075 * size, 0.041 * size, 0.019 * size],
        [k * 0.095 * size, 0.033 * size, 0.02 * size],
      );
      stroke(
        g,
        fold,
        0.003 * size,
        [k * 0.021 * size, 0, 0.022 * size],
        [k * 0.042 * size, -0.006 * size, 0.03 * size],
        [k * 0.063 * size, -0.003 * size, 0.028 * size],
      );
    }
    shape(g, heart, gold, 0, -0.005 * size, 0.032 * size, 0.068 * size, 0.064 * size, 0.042 * size);
    shape(g, heart, 0xffa6ba, 0, 0, 0.04 * size, 0.048 * size, 0.044 * size, 0.032 * size);
    ball(g, milk, -0.011 * size, 0.01 * size, 0.048 * size, 0.006 * size);
  }
  function daisy(g, x, y, z, r, c) {
    for (let j = 0; j < 5; j++) {
      const a = (tau * j) / 5;
      ball(g, c, x + sin(a) * r * 0.63, y + cos(a) * r * 0.63, z, r * 0.41, r * 0.58, r * 0.28, -a);
    }
    ball(g, gold, x, y, z + r * 0.17, r * 0.4, r * 0.4, r * 0.33);
    ball(g, butter, x - 0.09 * r, y + 0.08 * r, z + 0.445 * r, r * 0.14);
  }
  function buildLook(id) {
    const c = palette[id];
    const bib = joint(body, 0, 0, 0, trim),
      hat = joint(head, 0, 0, 0, trim);
    shape(bib, new T.TorusGeometry(0.17, 0.019, 10, 40), c, 0, 0.29, 0.143, 1, 1, 1, pi / 2);
    // The little bell hangs below the bow, clear of her chin.
    ball(bib, gold, 0, 0.184, 0.332, 0.038, 0.038, 0.036);
    shape(bib, new T.TorusGeometry(0.036, 0.004, 5, 18), butter, 0, 0.184, 0.332, 1, 1, 1, pi / 2);
    ball(bib, 0x9a542a, 0, 0.175, 0.367, 0.0075);
    ball(bib, milk, -0.012, 0.2, 0.362, 0.007);
    stroke(bib, 0x9a542a, 0.002, [0, 0.175, 0.367], [0, 0.159, 0.358], [0, 0.153, 0.349]);
    const knot = joint(bib, 0, 0.237, 0.313, trim);
    bow(knot, 0.88, c);
    if (id === 0) {
      const clip = joint(hat, 0.209, 0.156, 0.115, trim);
      clip.rotation.set(-0.09, 0.23, -0.32);
      bow(clip, 1.09, c);
    }
    if (id === 1 || id === 4) {
      // Drape both sides of a lined cape over the shoulders.
      const cloth = surface(
        30,
        14,
        (u, t) => {
          const a = (u - 0.5) * pi * 1.24;
          return [
            0.241 * sin(a),
            0.263 + 0.231 * cos(a) + t * 0.042 - 0.068 * t * t,
            0.135 - 0.436 * t + 0.022 * cos(12 * u * pi) * t * t,
          ];
        },
        false,
      );
      shape(bib, cloth, (color, p, j) => color.set(j >= 31 * 13 || j % 31 === 0 || j % 31 === 30 ? butter : c));
      for (let j = -5; j <= 5; j++) {
        const a = j * 0.36;
        ball(
          bib,
          id === 4 ? milk : butter,
          0.239 * sin(a),
          0.244 + 0.231 * cos(a),
          -0.292,
          0.025,
          0.019,
          0.022,
        );
      }
      if (id === 1) {
        daisy(hat, -0.207, 0.147, 0.12, 0.057, milk);
        daisy(hat, -0.139, 0.157, 0.166, 0.034, 0xff91a3);
        daisy(hat, -0.233, 0.081, 0.143, 0.026, butter);
      }
      if (id === 4) {
        ball(hat, c, 0, 0.251, 0.021, 0.151, 0.053, 0.151);
        shape(hat, new T.CylinderGeometry(0.155, 0.143, 0.043, 40), milk, 0, 0.232, 0.021);
        shape(hat, new T.TorusGeometry(0.149, 0.007, 7, 40), gold, 0, 0.217, 0.021, 1, 1, 1, pi / 2);
        ball(hat, ribbon, 0, 0.305, 0.022, 0.031);
        shape(hat, heart, c, 0, 0.241, 0.179, 0.044, 0.047, 0.035);
      }
    }
    if (id === 2) {
      for (let i = 0; i < 14; i++) {
        const a = (tau * i) / 14;
        // Bring the centre blooms over the swept forelock.
        const z = 0.186 * cos(a) + 0.038 * pow(Math.max(0, cos(a)), 8);
        const flower = joint(hat, 0.221 * sin(a), 0.181 - 0.044 * abs(sin(a)), z, trim);
        flower.rotation.y = a;
        flower.rotation.x = -0.38;
        daisy(flower, 0, 0, 0, 0.048, [c, 0xffafe0, 0xfff4f5, 0xc697ff][i % 4]);
        ball(flower, 0x60b68a, 0.046, 0.029, 0, 0.012, 0.029, 0.008, -0.65);
      }
    }
    if (id === 3) {
      const berry = joint(hat, -0.026, 0.222, 0.023, trim);
      berry.rotation.z = 0.19;
      ball(berry, c, 0, 0, 0, 0.177, 0.09, 0.153);
      shape(berry, new T.TorusGeometry(0.142, 0.015, 8, 32), 0xae204a, 0, -0.039, 0, 1, 1, 1, pi / 2);
      for (let j = 0; j < 5; j++) {
        const a = (tau * j) / 5;
        ball(berry, 0x419269, 0.039 * sin(a), 0.086, 0.039 * cos(a), 0.048, 0.011, 0.018, 0, 0, a - pi / 2);
      }
      ball(berry, 0x458557, 0.008, 0.105, 0, 0.012, 0.029, 0.014, -0.37);
      for (let layer = 0; layer < 2; layer++)
        for (let j = 0; j < 13; j++) {
          const a = (tau * (j + layer * 0.5)) / 13;
          ball(
            berry,
            butter,
            (layer ? 0.15 : 0.176) * sin(a),
            0.004 + layer * 0.042,
            (layer ? 0.131 : 0.153) * cos(a),
            0.005,
            0.01,
            0.005,
          );
        }
    }
    if (id === 5) {
      const tiara = joint(hat, 0, 0.216, 0.015, trim);
      shape(tiara, new T.CylinderGeometry(0.128, 0.112, 0.05, 40), gold, 0, 0.014, 0);
      shape(tiara, new T.TorusGeometry(0.116, 0.009, 7, 36), butter, 0, 0, 0, 1, 1, 1, pi / 2);
      for (let i = 0; i < 8; i++) {
        const a = (tau * i) / 8,
          h = i % 2 ? 0.059 : 0.092;
        const spike = joint(tiara, 0.123 * sin(a), 0.037, 0.123 * cos(a), trim);
        spike.rotation.y = a;
        spike.rotation.x = 0.18;
        shape(spike, new T.ConeGeometry(0.054, h, 4), i % 2 ? gold : 0xffd857, 0, 0.5 * h, 0, 1, 1, 0.44);
        ball(spike, milk, 0, h, 0, 0.015);
        ball(spike, i % 2 ? 0x56dfde : ribbon, 0, -0.015, 0.01, 0.011, 0.016, 0.01);
      }
      shape(tiara, heart, gold, 0, 0.046, 0.147, 0.077, 0.071, 0.047);
      shape(tiara, heart, ribbon, 0, 0.045, 0.156, 0.059, 0.053, 0.034);
      ball(tiara, 0xffebfe, -0.012, 0.053, 0.163, 0.008);
    }
    finish();
    return { bib, hat };
  }
  // Fold non-moving ornaments into the parent hat or collar before upload.
  function finish() {
    for (const [g, a] of [...pieces].reverse()) {
      if (!a.i.length) continue;
      const geo = new T.BufferGeometry();
      for (const [attr, data] of [
        ['position', a.p],
        ['normal', a.n],
        ['color', a.c],
      ])
        geo.setAttribute(attr, new T.Float32BufferAttribute(data, 3));
      geo.setIndex(a.i);
      if (g === tail) curlTail(geo);
      if (a.material === trim && pieces.get(g.parent)?.material === trim) {
        shape(
          g.parent,
          geo,
          (color, p, i) => color.fromBufferAttribute(geo.attributes.color, i),
          ...g.position,
          1,
          1,
          1,
          g.rotation.x,
          g.rotation.y,
          g.rotation.z,
        );
        g.removeFromParent();
      } else g.add(new T.Mesh(geo, a.material));
    }
    pieces.clear();
  }
  finish();
  const bends = tail.children[0].morphTargetInfluences;
  // Most visits use a single outfit. Build and cache others on first try-on.
  function dress(choice) {
    if (!Number.isInteger(choice) || choice < 0 || choice >= palette.length) choice = 0;
    looks[choice] ??= buildLook(choice);
    looks.forEach(({ bib, hat }, i) => {
      bib.visible = hat.visible = i === choice;
    });
  }
  dress(0);
  // Blend into care poses in the cottage. World placements can snap directly
  // to the walking or basket pose, including the first frame after closing.
  let rest = 0,
    dip = 0,
    hug = 0,
    joy = 0;
  function pose(t, phase, pace, action = '', sit = 0, { lookX = 0, lookY = 0, hello = 0 } = {}, dt) {
    const sleep = action === 'nap',
      eat = action === 'feed' || action === 'water';
    const love = action === 'pet' || action === 'brush' || action === 'hug',
      play = action === 'play';
    const weight = dt === undefined ? 1 : 1 - exp(-12 * dt);
    rest = lerp(rest, +sleep, weight);
    dip = lerp(dip, +eat, weight);
    hug = lerp(hug, +(action === 'hug'), weight);
    joy = lerp(joy, +love, weight);
    const blink = (t + 1.48) % 4.19;
    const open =
      sleep || love || dip > 0.57 ? 0 : smooth(Math.min(abs(blink - 0.48), abs(blink - 3.22)), 0.035, 0.14);
    const breathe = 0.006 * sin(t * (sleep ? 2.5 : 3.45)),
      bob = 0.019 * pace * abs(sin(phase));
    const curious = pow(Math.max(0, cos(t * 1.18)), 5);
    body.position.y = breathe + bob - 0.024 * sit - 0.086 * rest;
    head.position.y = 0.561 - 0.175 * rest + (0.021 * sin(t * 10) - 0.202) * dip + 0.017 * joy;
    head.position.z = 0.18 - 0.061 * sit + 0.077 * rest + 0.12 * dip;
    const tilt = 0.042 * sin(t * 1.7) - 0.15 * curious;
    const side = lookX < 0 ? -1 : 1;
    const interest = 1 - Math.max(rest, dip);
    const focus = lookX * interest;
    // Let the eyes move a little farther than the nose when following a toy.
    iris.offset.set(-0.041 * focus, 0.035 * lookY * interest);
    head.rotation.set(
      -0.086 +
        0.041 * cos(t * 2.4) -
        0.048 * pace +
        0.186 * rest +
        0.79 * dip -
        0.124 * joy +
        0.18 * lookY * interest,
      (play ? 0.17 : 0.285) * focus + 0.079 * sin(t * 1.53),
      lerp(lerp(tilt, 0.12 * cos(t * 4) - 0.21 * focus, joy), 0.244, rest) + 0.15 * side * hello,
    );
    eyes.forEach(({ eye, lids, k }) => {
      const openness = hello > 0.23 ? (k === side ? 0 : 1) : open;
      lids.visible = openness < 0.56;
      eye.visible = !lids.visible;
      eye.scale.y = Math.max(0.61, openness);
    });
    mouth.visible = play || love || eat || hello > 0.23 || (!sleep && curious > 0.64);
    mouth.position.y = 0.004 * sin(t * (eat ? 14 : 6));
    ears.forEach((e, i) => {
      const flick = pow(Math.max(0, cos(3 * t + i * 2)), 22);
      e.rotation.z = (i ? -1 : 1) * (0.32 + 0.025 * sin(t * 2.4) + 0.117 * flick + 0.31 * rest);
      e.rotation.x = lerp(0.045 * sin(t * 3 + i) + (i ? 1 : -1) * 0.2 * focus, -0.22, rest);
    });
    tail.position.y = lerp(0.294 - 0.09 * sit, 0.103, rest);
    const curl = lerp(
      0.56 * sin(t * 2.35 - 1.2) + 0.29 * sin(t * 4.7) + 0.15 * joy,
      0.24 + 0.06 * sin(t * 1.9),
      rest,
    );
    bends[0] = Math.max(0, -curl);
    bends[1] = Math.max(0, curl);
    tail.rotation.set(
      lerp(-0.5 * sit + 0.15 * pace + 0.083 * sin(t * 2.2), -0.3, rest),
      lerp(-0.28 * sit + 0.31 * sin(t * 2.72), -0.93, rest),
      lerp(0.15 - 0.24 * sit + 0.13 * sin(t * 2.84), -0.36, rest),
    );
    for (const { leg, k, front } of legs) {
      const step = phase + (k < 0 ? pi : 0) + (front ? 0 : pi);
      const wave = front && k === side && play;
      const greet = front && k === side ? hello : 0;
      const curl = front ? hug : 0;
      const swing = 0.68 * pace * sin(step);
      leg.rotation.set(
        wave ? -1.66 + 0.33 * sin(t * 7) : swing - 1.25 * curl - 1.9 * greet,
        0.32 * k * greet,
        wave ? 0.55 * k : k * (0.06 * sit - 0.28 * curl + (0.37 + 0.22 * sin(t * 12)) * greet),
      );
      leg.position.z = front ? 0.139 + 0.066 * rest : -0.181 + 0.102 * sit;
      leg.position.x = k * (front ? 0.096 : 0.139 + 0.035 * sit);
      leg.scale.y = lerp(front ? 1 : 1 - 0.32 * sit, 0.54, rest);
      leg.position.y = 0.264 * leg.scale.y + Math.max(0, cos(step)) * 0.06 * pace;
    }
  }
  return { root, dress, pose };
}
